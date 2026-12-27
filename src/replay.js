// Keep an accepted turn atomic. Its intermediate private plans never enter a frame.
const Replay=(R=>{
 function changes(before,after){
  const old=R.scoring.bills(before).map(x=>JSON.stringify(x))
  return R.scoring.bills(after).filter(row=>{
   const i=old.indexOf(JSON.stringify(row))
   if(i<0)return true
   old.splice(i,1)
   return false
  })
 }
 function record(book,before,action,after){
  if(action.type==='pass')return [] // No public step, sound or seat for a private pass.
  const {seat,round}=before
  const moves=action.type==='extend'?R.extensionSteps(action):action.type==='turn'?action.moves:[action]
  const charges=changes(before,after).map(({kind,from,to,amount})=>({kind,from,to,amount}))
  const sounds=moves.map(a=>[a.type,a.cards?.length||1])
  if(charges.some(x=>['hold','full','link','assist','speto'].includes(x.kind)))sounds.push(['penalty',1])
  if(after.phase==='end')sounds.push([after.winningPickup?'oops':'victory',1])

  // Take the deal before the first accepted move. Old games already in progress
  // have no reliable initial hands, so omit playback for those games.
  if(before.turn===0&&!before.events.length&&['pair','pick'].includes(before.phase)){
   book.recording=structuredClone({round,order:before.order||[...before.hands.keys()],
    dealer:before.dealer,hands:before.hands,discard:before.discard,remaining:before.stock.length,steps:[]})
  }
  const film=book.recording
  if(film?.round===round&&Array.isArray(film.steps)){
   const step={seat,moves,charges,hand:after.hands[seat],remaining:after.stock.length}
   if(moves.some(a=>a.type==='take'||a.type==='discard'))step.discard=after.discard
   if(moves.some(a=>a.cards||a.type==='add'))step.groups=after.groups
   film.steps.push(structuredClone(step))
   if(before.phase==='pair'){
    film.steps.push({seat:after.dealer,moves:[{type:'head'}],charges:[],hand:[...after.hands[after.dealer]],
     remaining:after.stock.length,discard:[...after.discard]})
   }
  }
  if(after.phase==='end'){
   book.latestReplay=film?.round===round?film:null
   delete book.recording
  }
  return sounds
 }
 function project(film,me){
  if(!film?.steps?.length||!Array.isArray(film.hands?.[me]))return null
  const {round,order,dealer,discard,remaining,hands,steps}=film
  return structuredClone({round,order,dealer,discard,remaining,hand:hands[me],counts:hands.map(h=>h.length),
   steps:steps.map(({hand,...publicStep})=>({...publicStep,count:hand.length,...(publicStep.seat===me?{hand}:{})}))})
 }
 function frames(film){
  const {dealer,discard,remaining,hand,counts,steps}=film
  const list=[{seat:dealer,discard,remaining,hand,counts,groups:[],moves:[{type:'deal'}],charges:[],net:counts.map(()=>0)}]
  for(const step of steps){
   const prev=list.at(-1),counts=[...prev.counts],net=[...prev.net]
   counts[step.seat]=step.count
   for(const x of step.charges){
    for(const i of x.from)net[i]-=x.amount*x.to.length
    for(const i of x.to)net[i]+=x.amount*x.from.length
   }
   list.push({...prev,...step,counts,net})
  }
  return list
 }
 function newSounds(old,game){
  if(!game)return []
  return (game.sounds||[]).slice(old?.round===game.round?old.sounds?.length||0:0)
 }
 return {record,project,frames,newSounds}
})(typeof module==='undefined'?Rules:require('./rules'))
if(typeof module!=='undefined')module.exports=Replay

// A separate read-only table keeps the live hand, selections and room polls intact.
function replayButton(parent){
 const film=Room.active?Room.current.game.replay:Replay.project(data.latestReplay,0)
 if(!film)return
 button(t('Replay','ดูย้อนหลัง'),()=>showReplay(film,Room.active?Room.current.me:0),parent).id='replay'
}
function showReplay(film,me,recordedNames){
 const frames=Replay.frames(film),last=frames.length-1,n=film.order.length
 const head=film.discard[0]||film.steps.find(step=>step.moves.some(move=>move.type==='head'))?.discard?.[0]
 const names=recordedNames||Array.from({length:n},(_,i)=>name((i+n-me)%n))
 const d=document.createElement('dialog')
 d.id='playback'
 d.setAttribute('aria-labelledby','replayTitle')
 d.innerHTML='<div class="playbackTitle"><h2 id="replayTitle"></h2></div>'+
  '<section class="playbackTable"><div id="replaySeats"></div><div id="replayPile"></div>'+
  '<div id="replayStock"></div><div id="replayGroups"></div><button id="replayMe"></button><div id="replayHand"></div></section>'+
  '<section class="playbackInfo" aria-live="polite"><strong id="replayStep"></strong><div id="replayScore"></div></section>'+
  '<div class="playbackBar"><input type="range" min="0" id="seek"></div>'
 d.querySelector('#replaySeats').after(d.querySelector('.playbackInfo'))
 document.body.append(d)
 el('replayTitle').textContent=t('Replay · Hand ','ดูย้อนหลัง · ตาที่ ')+film.round
 button(t('Exit','ออก'),()=>d.close(),d.firstChild).id='replayExit'
 const bar=d.lastChild,seek=el('seek')
 seek.max=last;seek.setAttribute('aria-label',t('Move','จังหวะ'))
 let index=0,clock
 const back=button('‹',()=>{pause();paint(index-1)},bar)
 back.id='replayBack';back.setAttribute('aria-label',t('Previous','ก่อนหน้า'))
 const play=button(t('Play','เล่น'),()=>{
  if(clock)return pause()
  if(index===last)paint(0)
  play.textContent=t('Pause','หยุดชั่วคราว')
  clock=setInterval(()=>paint(index+1),1150)
 },bar,'primary')
 play.id='replayPlay'
 const forward=button('›',()=>{pause();paint(index+1)},bar)
 forward.id='replayForward';forward.setAttribute('aria-label',t('Next','ถัดไป'))
 function pause(){clearInterval(clock);clock=null;play.textContent=t('Play','เล่น')}
 function cards(parent,list){
  for(const card of list){
   const node=document.createElement('span')
   node.innerHTML=printCard(card);node.setAttribute('aria-label',card)
   parent.append(node)
  }
 }
 function paint(k){
  index=k;seek.value=k;back.disabled=!k;forward.disabled=k===last
  if(k===last)pause()
  const f=frames[k],player=i=>names[i]+' · '+f.counts[i]
  const opponents=el('replaySeats')
  opponents.replaceChildren()
  const inspect=i=>{pause();inspectSeat(i,{groups:f.groups,counts:f.counts,names,me,head})}
  for(let j=1;j<n;j++){
   const i=R.offset(film,me,j),node=document.createElement('button')
   node.dataset.seat=i
   node.setAttribute('aria-label',player(i))
   const avatar=tableAvatar((i+n-me)%n,true),heading=document.createElement('b')
   heading.textContent=player(i);node.append(avatar,heading)
   node.classList.toggle('playing',i===f.seat)
   const rack=document.createElement('div')
   rack.className='replayRack'
   for(const g of f.groups){
    const list=g.cards.filter((_,k)=>g.owners[k]===i)
    if(!list.length)continue
    const pack=document.createElement('div');cards(pack,list);rack.append(pack)
   }
   node.append(rack);node.onclick=()=>inspect(i);opponents.append(node)
  }
  const own=el('replayMe')
  own.replaceChildren(tableAvatar(0,true),document.createTextNode(player(me)))
  own.classList.toggle('playing',me===f.seat);own.onclick=()=>inspect(me)
  const pile=el('replayPile'),groups=el('replayGroups'),hand=el('replayHand')
  pile.replaceChildren();cards(pile,f.discard)
  const stock=el('replayStock')
  stock.innerHTML=printCard('back')
  const quantity=document.createElement('b')
  quantity.textContent=f.remaining;stock.append(quantity)
  stock.setAttribute('aria-label',t('Stock ','กองจั่ว ')+f.remaining)
  hand.replaceChildren();cards(hand,f.hand)
  groups.replaceChildren()
  for(const g of f.groups){
   const ownCards=g.cards.filter((_,k)=>g.owners[k]===me)
   if(!ownCards.length)continue
   const group=document.createElement('div')
   cards(group,ownCards);groups.append(group)
  }
  for(const row of [hand,groups,pile])row.scrollLeft=row.scrollWidth
  const text=f.moves.map(a=>{
   const detail=a.type==='reveal'?'2♣ Q♠':a.type==='draw'&&f.seat===me?f.hand.at(-1):a.card||a.cards?.join(' ')
   return [soundLabel(a.type),detail].filter(Boolean).join(' ')
  }).join(' · ')
  el('replayStep').textContent=(k+1)+' / '+frames.length+' · '+names[f.seat]+' · '+text
  const labels=ruleLabels(),score=el('replayScore')
  const row=(ids,points)=>ids.map(i=>names[i]+' '+signedPoints(points)).join(' · ')
  score.textContent=f.charges.length?'':t('No point change','คะแนนไม่เปลี่ยน')
  for(const x of f.charges){
   const line=document.createElement('div')
   line.textContent=[labels[x.kind],row(x.from,-x.amount*x.to.length),row(x.to,x.amount*x.from.length)].filter(Boolean).join(' · ')
   score.append(line)
  }
  if(k===last){
   const net=document.createElement('b')
   net.textContent=(!f.remaining&&f.moves.at(-1).type==='discard'?t('Stock exhausted · ','กองจั่วหมด · '):'')+
    t('Points','คะแนน')+' · '+film.order.map(i=>row([i],f.net[i])).join(' · ')
   score.append(net)
  }
 }
 seek.oninput=()=>{pause();paint(+seek.value)}
 d.onclose=()=>{pause();d.remove()}
 d.showModal();paint(0)
}
