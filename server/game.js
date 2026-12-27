const {randomInt}=require('node:crypto')
const R=require('../src/rules')
const Replay=require('../src/replay')
const choose=require('../src/bots')
const {RoomError}=require('./store')

function check(ok,reason='invalid'){if(!ok)throw new RoomError(reason)}
function shuffle(){
 const cards=[...R.deck]
 for(let i=cards.length-1;i>0;i--){
  const j=randomInt(i+1)
  ;[cards[i],cards[j]]=[cards[j],cards[i]]
 }
 return cards
}
function start(room,now){
 const n=room.seats.length
 check((!room.state||room.awaitingReady)&&room.seats.every(s=>s.kind==='robot'||s.kind==='human'&&s.ready),'ready')
 if(room.state?.round>=100){
  ;(room.archives??=[]).push({receipts:room.receipts,draws:room.draws,prices:room.prices,totals:room.state.totals})
  delete room.state
  delete room.latestReplay
  room.series=(room.series||0)+1
 }
 if(!room.state){
  const seats=room.seats.map((s,i)=>i)
  if(room.opening)check(room.opening.first!==null,'ready')
  const cards=room.opening?.cards||shuffle().slice(0,n)
  room.draws=[{seats,cards,leaders:R.leaders(seats,cards)}]
  delete room.opening
  room.receipts=[]
 }
 room.state=R.startDeal(shuffle(),room.state,room.draws.at(-1).leaders[0],room.prices,n,room.randomSeats,randomInt)
 if(room.pointsPay===true)room.state.pointsPay=true
 room.sounds=[['deal',1]]
 delete room.recording
 room.covered=room.seats.map(()=>false)
 room.locked=true
 room.awaitingReady=false
 room.paused=false
 room.turnStart=now
 room.nextBot=now+700
}
function absent(s,now){return s.kind==='human'&&(s.onScreen===false||now-s.seen>=5000)}
function canCancelOpening(room,now){
 return !!room.opening&&room.seats.some((s,i)=>room.opening.cards[i]===null&&absent(s,now)&&
  now-Math.max(room.opening.started,s.onScreen===false?s.hiddenSince??s.seen:s.seen)>=60000)
}
function status(room,now){
 const {seat,phase}=room.state,s=room.seats[seat]
 const away=room.seats.map(s=>absent(s,now))
 const actingRobot=phase!=='end'&&(s.kind==='robot'||room.covered[seat])
 const deadline=phase!=='end'&&!actingRobot&&away[seat]?Math.max(s.onScreen===false?s.hiddenSince??s.seen:s.seen,room.turnStart)+60000:null
 const decision=!room.auto&&!room.paused&&deadline!==null&&now>=deadline
 return {away,actingRobot,deadline,decision,paused:room.paused||decision&&away[0]}
}
// Older live rooms stored a numeric opening deadline. Require fresh acknowledgement there too.
function unconfirmed(room){
 return room.seats.flatMap((s,i)=>s.kind==='human'&&!room.seenPair?.includes(i)?[i]:[])
}
function viewFor(room,me,now=Date.now()){
 if(!room.state)return null
 const {phase,round,dealer,first,head,turn,totals}=room.state
 const {draws,receipts,covered}=room
 const view=R.view(room.state,me)
 view.pendingAck=false
 const waiting=phase==='pair'&&me!==room.state.seat
 if(room.openAt){
  delete view.head;view.discard=[]
  view.pendingAck=unconfirmed(room).includes(me)
  view.waitingCount=unconfirmed(room).length
 }
 return {...view,phase:room.openAt?'show':phase,round,dealer,first,...(phase==='pair'||room.openAt?{}:{head}),turn,
  replay:Replay.project(room.latestReplay,me),sounds:structuredClone(room.sounds||[]),
  bills:R.scoring.bills(room.state),headBonus:R.scoring.bonus(room.state,me),wasDark:me===room.state.seat&&phase==='play'&&room.state.wasDark,
  ...structuredClone({totals,draws,receipts,covered}),...status(room,now),
  ...(waiting?{actingRobot:false,covered:covered.map(()=>false)}:{}),
  ...(room.openAt?{actingRobot:false,deadline:null,decision:false}:{})}
}
function receiptFor(state){
 const {round,order,winners,dark,scores,net,transfers,winningDiscard}=R.scoring.receipt(state)
 if(net.reduce((a,b)=>a+b,0)!==0)throw Error('Unbalanced receipt')
 return {round,...(order?{order}:{}),winners,dark,scores,net,...(winningDiscard?{winningDiscard}:{}),...(state.winner===null?{pointsDecision:true}:{}),transfers:transfers.map(({kind,from,to,amount,factor,waived,source,card,cover})=>
  ({kind,from,to,amount,factor,waived,
   // Older room receipts omitted the payer marker and used factor alone for assists.
   ...(factor>1&&cover===null&&['publicHead','publicSpeto'].includes(kind)?{cover:null}:{}),
   ...(kind==='publicSpeto'&&R.scoring.special(card)?{card,...(source==='add'&&cover?{source,cover}:{})}:{})}))}
}
function move(room,action,now){
 let next
 try{next=R.apply(room.state,action)}catch(e){
  if(e.message==='Illegal move')throw new RoomError('illegal')
  throw e
 }
 ;(room.sounds??=[]).push(...Replay.record(room,room.state,action,next))
 if(room.state.phase==='pair'){
  // A substitute decides only this offer. Never mark the holder's next turn.
  room.covered[room.state.seat]=false
  if(action.type==='reveal'&&room.seats.some(s=>s.kind==='human')){
   room.openAt=true
   room.pairVersion=room.version+1
   room.seenPair=[]
  }
 }
 room.state=next
 room.nextBot=now+700
 if(next.phase==='end'){
  const receipt=receiptFor(next)
  receipt.playedAt=now
  receipt.players=room.seats.map((s,i)=>s.kind==='human'?{name:s.name,playerId:s.playerId||room.id+'.'+i,...s.profile}:null)
  room.receipts.push(receipt)
  room.awaitingReady=true
  for(const s of room.seats)s.ready=s.kind==='robot'
  return receipt
 }
 if(next.phase==='pick'&&(action.type!=='reveal'||room.openAt)){
  room.turnStart=now
  if(!absent(room.seats[next.seat],now))room.covered[next.seat]=false
 }
}
function cover(room,now){
 room.covered[room.state.seat]=true
 room.nextBot=now+700
}
function acknowledgement(room,{version,round,series=0}){
 if(!round)return {version}
 const source=series===(room.series||0)?room:room.archives[series]
 return {version,receipt:structuredClone(source.receipts[round-1])}
}
function applyCommand(room,me,{id,version,action},now=Date.now()){
 check(room.seats[me]?.kind==='human','forbidden')
 check(typeof id==='string'&&id.length>0&&id.length<=128&&typeof action?.type==='string')
 const key=me+':'+id
 const prior=room.accepted?.[key]
 if(prior)return acknowledgement(room,prior)
 const ack=action.type==='ack'
 // Acknowledgements commute within this deal, even when two phones tap together.
 const drawing=action.type==='openingCard'&&room.opening&&version>=room.opening.revision
 check(version===room.version||Number.isInteger(version)&&version<room.version&&(ack&&version>=room.pairVersion||drawing),'stale')
 let receipt
 if(action.type==='beginOpening'){
  check(me===0,'forbidden')
  check(!room.opening&&(!room.state||room.awaitingReady&&room.state.round>=100)&&room.seats.every(s=>s.kind==='robot'||s.kind==='human'&&s.ready),'ready')
  const pile=shuffle()
  room.opening={cards:room.seats.map(s=>s.kind==='robot'?pile.pop():null),first:null,started:now,revision:room.version+1}
  room.locked=true
 }else if(action.type==='cancelOpening'){
  check(me===0,'forbidden');check(canCancelOpening(room,now),'illegal')
  delete room.opening
  room.locked=!!room.state
  for(const s of room.seats)s.ready=s.kind==='robot'
 }else if(action.type==='openingCard'){
  const draw=room.opening
  check(draw&&draw.cards[me]===null,'illegal')
  draw.cards[me]=shuffle().find(c=>!draw.cards.includes(c))
  if(draw.cards.every(Boolean))draw.first=R.leaders(draw.cards.map((_,i)=>i),draw.cards)[0]
 }else if(action.type==='start'){
  check(me===0,'forbidden')
  start(room,now)
 }else if(ack){
  check(room.openAt&&unconfirmed(room).includes(me),'illegal')
  ;(room.seenPair??=[]).push(me)
  if(!unconfirmed(room).length){
   delete room.openAt
   delete room.seenPair
   delete room.pairVersion
   room.turnStart=now;room.nextBot=now+700
  }
 }else{
  check(room.state&&!room.openAt&&room.state.phase!=='end','illegal')
  const {decision,paused,actingRobot}=status(room,now)
  if(['pause','resume','robot','wait'].includes(action.type)){
   check(me===0,'forbidden')
   if(action.type==='resume'){
    check(room.paused)
    room.paused=false
   }else{
    check(decision)
    if(action.type==='pause')room.paused=true
    if(action.type==='wait')room.turnStart=now
    if(action.type==='robot')cover(room,now)
   }
  }else{
   check(!paused,'paused')
   check(me===room.state.seat&&!actingRobot,'forbidden')
   receipt=move(room,action,now)
  }
 }
 const result={version:++room.version}
 if(receipt){result.round=receipt.round;result.series=room.series||0}
 room.accepted??={}
 room.accepted[key]=result
 return acknowledgement(room,result)
}
function tick(room,now=Date.now()){
 if(!room.state||room.state.phase==='end')return false
 if(room.openAt)return false
 const {actingRobot,deadline,paused}=status(room,now)
 if(paused)return false
 if(actingRobot&&now>=room.nextBot){
  move(room,choose(R.view(room.state,room.state.seat)),now)
 }else if(room.auto&&deadline!==null&&now>=deadline){
  cover(room,now)
 }else return false
 room.version++
 return true
}
module.exports={applyCommand,viewFor,tick,canCancelOpening}
