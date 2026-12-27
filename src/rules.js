const Rules=(()=>{
 const suits=['♠','♥','♦','♣'],ranks='2 3 4 5 6 7 8 9 10 J Q K A'.split(' ')
 const deck=suits.flatMap(s=>ranks.map(r=>r+s))
 const rank=c=>ranks.indexOf(c.slice(0,-1))
 const points=c=>['2♣','Q♠'].includes(c)?50:rank(c)===12?15:rank(c)>=8?10:5
 const sum=h=>h.reduce((n,c)=>n+points(c),0)
 function leaders(seats,cards){
  const draws=cards.map(card=>rank(card)*4-suits.indexOf(card.at(-1))),high=Math.max(...draws)
  return seats.filter((seat,i)=>draws[i]===high)
 }
 // Player IDs index hands, totals, membership and receipts. Only order changes.
 function offset(s,i,steps=1){
  const n=s.order?.length??s.hands?.length??s.counts?.length??s.scores.length
  return s.order?s.order[(s.order.indexOf(i)+steps+n)%n]:(i+steps+n)%n
 }
 function roundOrder(count,prev,randomSeats,randomInt){
  const ids=Array.from({length:count},(_,i)=>i)
  if(!randomSeats||!prev)return ids
  // With player 0 at the bottom there are just two or six distinct circles.
  const previous=prev.order??ids,choices=[]
  function place(order,remaining){
   if(!remaining.length&&order.some((id,j)=>id!==previous[j]))choices.push(order)
   for(const id of remaining)place([...order,id],remaining.filter(i=>i!==id))
  }
  place([0],ids.slice(1))
  return choices[randomInt(choices.length)]
 }
 function deal(cards,prev,first=0,prices=prev?.prices,count=4,randomSeats=prev?.randomSeats,randomInt=n=>Math.floor(Math.random()*n)){
  if(![3,4].includes(count)||prev&&prev.hands.length!==count)throw Error('Invalid seat count')
  if(count===3){
   if(prices===undefined)prices=scoring.winOnly()
   if(!scoring.valid(prices)||!(scoring.isShared(prices)||scoring.isWinOnly(prices)))throw Error('Invalid three-seat prices')
  }
  if(cards.length!==52||!deck.every(c=>cards.includes(c))||prev&&(prev.phase!=='end'||!prev.prices&&prev.round>=4)||prices&&!scoring.valid(prices))throw Error('Invalid deal')
  if(prev)first=prev.first??0
  if(!Number.isInteger(first)||first<0||first>=count)throw Error('Invalid starting seat')
  const dealer=prev?(prev.dealer+1)%count:first
  const seating=randomSeats===undefined?{}:{randomSeats,order:roundOrder(count,prev,randomSeats,randomInt)}
  const hands=Array.from({length:count},()=>[]),dealt=count===3?27:28
  const table={hands,...seating}
  cards.slice(0,dealt).forEach((c,i)=>hands[offset(table,dealer,i)].push(c))
  return {...(scoring.isShared(prices)?{houseRules:true,whiteSets:true}:{}),...(prev?.pointsPay===true?{pointsPay:true}:{}),...table,stock:cards.slice(dealt+1),discard:[cards[dealt]],groups:[],seat:dealer,dealer,first,
   ...(prices?{prices:{...prices},events:[],turn:0,head:cards[dealt],wasDark:false}:{}),
   phase:'pick',round:prev?prev.round+1:1,totals:prev?[...prev.totals]:Array(count).fill(0),down:null,winner:null}
 }
 // Old saved hands keep their turn-based offer. New deals reserve the Head.
 function startDeal(...args){
  const s=deal(...args)
  if(!scoring.isShared(s.prices))return s
  s.earlyPair=true
  const holder=s.hands.findIndex(h=>h.includes('2♣')&&h.includes('Q♠'))
  if(holder!==-1){s.phase='pair';s.seat=holder;s.discard=[]}
  return s
 }
 function view(s,i){
  const shared=scoring.isShared(s.prices),shown=shared&&s.events.find(e=>e.kind==='reveal')
  const revealed=shown?{seat:shown.to,cards:shown.cards}:s.revealed??null
  // A reveal records the upcoming pick. The final opponent still plays after drawing.
  const completed=s.turn-(s.phase==='play'?1:0)
  const pairExpired=shown?completed>=shown.turn-1+s.hands.length:s.pairExpired
  const canReveal=shared&&!revealed&&i===s.seat&&(s.phase==='pair'||!s.earlyPair&&s.phase==='pick'&&s.turn<s.hands.length)&&
   s.hands[i].includes('2♣')&&s.hands[i].includes('Q♠')
  const prev=s.lastDiscard
  return structuredClone({seat:s.phase==='pair'&&i!==s.seat?s.dealer:s.seat,hand:s.hands[i],counts:s.hands.map(h=>h.length),groups:s.groups,
    ...(s.order?{order:s.order}:{}),
    ...(s.lastChance?{lastChance:true}:{}),
    ...(s.houseRules?{houseRules:true}:{}),
    ...(s.earlyPair?{earlyPair:true}:{}),
    ...(shared?{...(s.phase==='pair'?{}:{head:s.head}),prices:s.prices,revealed,canReveal}:{}),
    ...(pairExpired?{pairExpired:true}:{}),
    ...(shared&&s.spetoPickups?{spetoPickups:s.spetoPickups}:{}),
    ...(shared&&prev&&prev.card===s.discard.at(-1)?{lastDiscard:{i:prev.i,card:prev.card}}:{}),
    discard:s.discard,remaining:s.stock.length,phase:i===s.seat?s.phase:'wait'})
 }
 function groups(hand){
  const out=[]
  for(const r of ranks){
   const set=suits.map(s=>r+s).filter(c=>hand.includes(c))
   if(set.length>=3)out.push(set)
   if(set.length===4)set.forEach(c=>out.push(set.filter(k=>c!==k)))
  }
  for(const suit of suits){
   let run=[]
   for(const r of ranks){
    const c=r+suit
    if(!hand.includes(c)){run=[];continue}
    run.push(c)
    for(let i=0;i<=run.length-3;i++)out.push(run.slice(i))
   }
  }
  return out
 }
 function fits(cards,card){
  const first=cards[0],last=cards.at(-1)
  if(rank(first)===rank(last))return rank(card)===rank(first)
  return card.at(-1)===first.at(-1)&&(rank(card)===rank(first)-1||rank(card)===rank(last)+1)
 }
 const opened=v=>v.groups.some(g=>g.owners.includes(v.seat))
 function after(v,m){
  const groups=v.groups.slice(),cards=m.cards||[m.card]
  const discard=m.type==='take'?v.discard.slice(0,m.index):v.discard
  const pool=[...v.hand,...v.discard.slice(discard.length)]
  if(m.type==='add'){
   const g=groups[m.index],left=rank(m.card)<rank(g.cards[0])
   groups[m.index]={...g,cards:left?[m.card,...g.cards]:[...g.cards,m.card]}
  }else groups.push({cards,owners:cards.map(()=>v.seat)})
  return {...v,phase:'play',discard,groups,hand:pool.filter(c=>!cards.includes(c))}
 }
 function canFinish(v){
  const plans=typeof module==='undefined'?finishPlans:require('./finish')
  return plans(v,true).length>0
 }
 function legal(v){return options(v,false)}
 function options(v,finishing){
  if(v.phase==='pair')return v.canReveal?[{type:'pass'},{type:'reveal'}]:[]
  const h=v.hand,out=[]
  if(v.phase==='pick'){
   if(v.remaining)out.push({type:'draw'})
   if(v.canReveal)out.push({type:'reveal'})
   v.discard.forEach((card,index)=>{
    const pool=[...h,...v.discard.slice(index)]
    for(const cards of groups(pool))
     if(cards.includes(card)&&cards.some(c=>h.includes(c))&&pool.length>cards.length)out.push({type:'take',index,cards})
   })
  }else if(v.phase==='play'){
   if(h.length===1)return [{type:'knock'}]
   if(finishing||opened(v))for(const cards of groups(h))if(cards.length<h.length)out.push({type:'meld',cards})
   if(opened(v)){
    v.groups.forEach(({cards},index)=>{
     for(const card of h)if(fits(cards,card))out.push({type:'add',card,index})
    })
   }
   for(const card of h)out.push({type:'discard',card})
  }
  if(v.lastChance)return out.filter(m=>['take','meld','add'].includes(m.type)&&canFinish(after(v,m)))
  return out
 }
 // Grow local copies only. Planning a link never grants permission to play it.
 function privateLinks(s,aside,preferred={}){
  const hand=s.hands[0],targets=s.groups.map(g=>[...g.cards]),link={},choices=[]
  const pending=aside.filter(c=>hand.includes(c))
  // Recheck preferences after each extension, even when a bridge came later in aside.
  while(pending.length){
   let i=pending.findIndex(c=>targets[preferred[c]]&&fits(targets[preferred[c]],c))
   if(i<0)i=pending.findIndex(c=>preferred[c]===undefined&&targets.some(t=>fits(t,c)))
   if(i<0)i=pending.findIndex(c=>targets.some(t=>fits(t,c)))
   if(i<0)break
   const [card]=pending.splice(i,1),index=preferred[card]
   link[card]=targets[index]&&fits(targets[index],card)?index:targets.findIndex(t=>fits(t,card))
   const cards=targets[link[card]]
   if(rank(card)<rank(cards[0]))cards.unshift(card)
   else cards.push(card)
  }
  targets.forEach((cards,index)=>{
   for(const card of hand)if(link[card]===index||fits(cards,card))choices.push({type:'add',card,index})
  })
  return {link,choices}
 }
 function played(s){
  const result=s.hands.map(()=>0)
  for(const g of s.groups)g.cards.forEach((c,j)=>result[g.owners[j]]+=points(c))
  return result
 }
 const scoring=(typeof module==='undefined'?tableScoring:require('./scoring'))({groups,rank,sum,played,offset,fits})
 const score=s=>s.prices?scoring.score(s):played(s).map((n,i)=>n-sum(s.hands[i])+(s.winner===i?50:0))
 const players=s=>s.totals.flatMap((n,i)=>n===Math.max(...s.totals)?[i]:[])
 function extensionSteps({cards,index}){
  if(!Number.isInteger(index)||!Array.isArray(cards)||cards.length<2||cards.length>10)throw Error('Illegal move')
  return cards.map(card=>({type:'add',card,index}))
 }
 function apply(input,action){
  if(action?.type==='extend'){
   if(action.cards?.length>=input.hands[input.seat].length)throw Error('Illegal move')
   return extensionSteps(action).reduce((s,a)=>step(s,a,false),input)
  }
  return action?.type==='turn'?applyTurn(input,action.moves):step(input,action,false)
 }
 function applyTurn(input,moves){
  if(input.phase==='pair'||!Array.isArray(moves)||!moves.length||moves.length>52)throw Error('Illegal move')
  const finishing=moves.at(-1)?.type==='knock'
  let next=input
  for(const [i,a] of moves.entries()){
   const final=a?.type==='discard'||a?.type==='knock'
   if(a?.type==='draw'||final!==(i===moves.length-1))throw Error('Illegal move')
   next=step(next,a,finishing)
  }
  return next
 }
 function step(input,action,finishing){
  const a=options(view(input,input.seat),finishing).find(x=>JSON.stringify(x)===JSON.stringify(action))
  if(!a)throw Error('Illegal move')
  const s=structuredClone(input),i=s.seat,h=s.hands[i]
  if(s.prices)scoring.record(s,a)
  if(s.phase==='pair'){
   s.seat=s.dealer;s.phase='pick';s.discard=[s.head]
   return s
  }
  const remove=c=>h.splice(h.indexOf(c),1)
  if(a.type==='take'||a.type==='draw'){
   const prev=s.lastDiscard
   if(prev&&(!s.houseRules||a.index===s.discard.length-1)&&i===offset(s,prev.i)&&a.cards?.includes(prev.card)&&prev.card===s.discard.at(-1))s.pickup=prev
   else delete s.pickup
   delete s.lastDiscard
  }
  if(a.type==='draw'){h.push(s.stock.pop());s.phase='play'}
  if(a.cards){
   if(a.type==='take'){
    const picked=s.discard.splice(a.index)
    // Only the public pile and pickup meld identify carried specials.
    if(scoring.isShared(s.prices))for(const c of picked){
     if(scoring.special(c)&&!a.cards.includes(c))(s.spetoPickups??={})[c]=i
    }
    if(s.support)for(const card of picked)delete s.support[card]
    h.push(...picked)
   }
   a.cards.forEach(remove)
   const group={cards:a.cards,owners:a.cards.map(()=>i),opener:i}
   s.groups.push(group)
   if(s.houseRules){
    for(const target of ['Q♠','2♣']){
     if(a.cards.includes(target)||!fits(a.cards,target))continue
     group.spetoLink=a.cards.find(c=>scoring.linkTarget(c)===target)
     group.spetoTurn=s.turn
    }
   }
   s.phase='play'
  }
  if(a.type==='add'){
   const g=s.groups[a.index],side=rank(a.card)<rank(g.cards[0])?'unshift':'push'
   remove(a.card);g.cards[side](a.card);g.owners[side](i)
   // The owner alone can't distinguish a later extension from an original meld.
   const target=scoring.linkTarget(a.card)
   if(target&&!g.cards.includes(target)&&scoring.isShared(s.prices)&&fits(g.cards,target)){g.spetoLink=a.card;g.spetoTurn=s.turn}
  }
  if(a.type==='knock'||a.type==='discard'){
   if(a.type==='knock'){
    s.down=h.pop();s.winner=i
    if(s.pickup)s.winningPickup=s.pickup
   }else{
    remove(a.card);s.discard.push(a.card)
    if(s.houseRules)(s.support??={})[a.card]={i,turn:s.turn}
    s.lastDiscard={i,card:a.card}
   }
   delete s.pickup
   if(!s.down&&!s.stock.length&&s.houseRules){
    const next=offset(s,i)
    const candidate={...s,phase:'pick',seat:next,lastChance:true}
    if(legal(view(candidate,next)).length)return candidate
   }
   delete s.lastChance
   if(s.down||!s.stock.length){
    s.phase='end';s.totals=score(s).map((n,j)=>s.totals[j]+n)
   }else{s.phase='pick';s.seat=offset(s,i)}
  }
  return s
 }
 return {deck,deal,startDeal,after,offset,rank,leaders,groups,view,legal,fits,privateLinks,opened,extensionSteps,apply,applyTurn,score,played,players,points,sum,scoring}
})()
if(typeof module!=='undefined')module.exports=Rules
