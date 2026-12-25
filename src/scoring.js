function tableScoring({groups,rank,sum,played,offset,fits}){
 const defaults=Object.freeze({win:50,head:50,full:50,link:50,assist:50,speto:50,fool:100,hold:100,dark:2,both:4,suit:2,darkSuit:4,stack:true})
 const sharedDefaults=Object.freeze({win:100,head:50,publicHead:50,publicSpeto:50,reveal:50,full:50,link:50,fool:50,hold:50,dark:2,both:4,suit:2,darkSuit:4,stack:true})
 const isShared=p=>!!p&&Object.hasOwn(p,'publicHead')
 const baseRates={head:0,full:0,link:0,assist:0,speto:0,fool:0,hold:0,dark:1,both:1,suit:1,darkSuit:1}
 const winOnly=(win=defaults.win)=>({win,...baseRates,stack:true})
 const isWinOnly=p=>Object.keys(baseRates).every(k=>p[k]===baseRates[k])
 const special=c=>c==='2♣'||c==='Q♠'
 const linkTarget=c=>c==='J♠'||/^Q[♥♦♣]$/.test(c)?'Q♠':c==='3♣'||/^2[♠♥♦]$/.test(c)?'2♣':null
 function linkPayer(g,card,turn,count){
  const elapsed=turn-g.spetoTurn
  return linkTarget(g.spetoLink)===card&&elapsed>=0&&elapsed<count?g.owners[g.cards.indexOf(g.spetoLink)]:null
 }
 // The top of the pile can change before another player uses the exposed pair.
 function publicSupport(s,cards,card){
  const publicCards=s.discard.filter(c=>cards.includes(c)&&c!==card)
  // The Head itself supplies the first exposed card. A Speto in hand needs two others.
  const required=card===s.head?1:2
  if(publicCards.length<required)return null
  const cover=publicCards.at(-1),source=s.support?.[cover]
  if(!source||source.i===s.seat||s.turn-source.turn>=s.hands.length)return null
  return {from:source.i,cover,supportTurn:source.turn}
 }
 const valid=(p)=>{
  const keys=Object.keys(isShared(p)?sharedDefaults:defaults)
  const options=isShared(p)?['foolAll','darkBonuses'].filter(k=>Object.hasOwn(p,k)):[]
  return p&&typeof p.stack==='boolean'&&options.every(k=>typeof p[k]==='boolean')&&
   Object.keys(p).length===keys.length+options.length&&
  keys.every(k=>Object.hasOwn(p,k)&&(k==='stack'||Number.isInteger(p[k])&&
   (['dark','both','suit','darkSuit'].includes(k)?p[k]>=1&&p[k]<=16:p[k]>=0&&p[k]<=9999)))
 }
 const isAward=e=>e.kind==='publicHead'||e.kind==='publicSpeto'||e.kind==='reveal'
 const isHead=e=>e.kind==='head'||e.kind==='publicHead'
 const opened=(s,i)=>s.groups.some(g=>g.owners.includes(i))
 // Called on the legal move's private copy before any pile changes.
 function record(s,a){
  const i=s.seat
  function event(kind,from,to,cards,turn=s.turn){
   s.events.push({kind,from,to,cards:[...cards],turn})
  }
  if(a.type==='reveal')event('reveal',null,i,['2♣','Q♠'],s.turn+1)
  if(a.type==='draw'||a.type==='take'){
   s.turn++
   s.wasDark=!opened(s,i)
  }
  if(isShared(s.prices)&&['take','meld','add'].includes(a.type)){
   const prev=s.lastDiscard
   const covered=a.type==='take'&&prev&&prev.card===s.discard.at(-1)&&
    a.cards.includes(prev.card)&&(!s.houseRules||a.cards.some(c=>c!==prev.card&&s.discard.includes(c)))&&i===offset(s,prev.i)
   const cards=a.cards||[a.card]
   function award(kind,card){
    const g=kind==='publicSpeto'&&a.type==='add'&&s.groups[a.index]
    const payer=g?linkPayer(g,card,s.turn,s.hands.length):null
    const pair=a.type==='take'&&s.houseRules&&publicSupport(s,cards,card)
    const linked=payer!==null&&payer!==i
    s.events.push({kind,card,cards:[...cards],source:a.type,turn:s.turn,to:i,
     ...(pair||{from:linked?payer:covered?prev.i:null,cover:linked?g.spetoLink:covered?prev.card:null})})
   }
   for(const card of cards){
    if(card===s.head)award('publicHead',card)
    if(special(card))award('publicSpeto',card)
   }
  }else if(a.type==='take'){
   const prev=s.lastDiscard
   if(a.cards.includes(s.head))event('head',null,i,a.cards)
   if(prev&&prev.card===s.discard.at(-1)&&a.cards.includes(prev.card)&&(!s.houseRules||a.cards.some(c=>c!==prev.card&&s.discard.includes(c)))&&i===offset(s,prev.i)){
    const cards=[prev.card,...a.cards.filter(c=>c!==prev.card)]
    if(cards.includes(s.head)&&prev.card!==s.head)event('assist',prev.i,i,cards,s.turn-1)
    if(cards.some(special))event('speto',prev.i,i,cards,s.turn-1)
   }
  }
  if(a.type==='discard'){
   const c=a.card,full=groups([...s.discard,c]).find(g=>g.length===3&&g.includes(c))
   if(full)event('full',i,null,[c,...full.filter(x=>x!==c)])
   const link=s.groups.find(g=>groups([...g.cards,c]).some(x=>x.length===g.cards.length+1))
   if(link)event('link',i,null,[c,...link.cards])
  }
  if(a.type==='knock'&&s.pickup){
   const g=s.groups.find(g=>g.cards.includes(s.pickup.card))
   event('fool',s.pickup.i,i,[s.pickup.card,...g.cards.filter(c=>c!==s.pickup.card)],s.turn-1)
  }
 }
 const bonus=(s,i)=>s.events.some(e=>isHead(e)&&e.to===i)?s.prices.head-(s.houseRules&&!special(s.head)?sum([s.head]):0):0
 const score=s=>played(s).map((n,i)=>n-sum(s.hands[i])+bonus(s,i))
 function bonusRate(prices,dark,unopened){
  return dark&&prices.darkBonuses?Math.max(prices.dark,unopened?prices.both:1):1
 }
 function receipt(s){
  const p=s.prices,scores=score(s),w=s.winner,net=s.hands.map(()=>0),transfers=[]
  const seats=[...s.hands.keys()],opponents=seats.length-1
  const winners=s.phase!=='end'?[]:w!==null?[w]:seats.filter(i=>scores[i]===Math.max(...scores))
  const lines=seats.map(i=>{
   const list=[]
   for(const g of s.groups){
    const cards=g.cards.filter((_,j)=>g.owners[j]===i)
    if(cards.length)list.push({kind:'played',cards,group:g.cards,points:sum(cards)})
   }
   const head=s.events.find(e=>isHead(e)&&e.to===i)
   if(head&&s.houseRules){
    const line=list.find(l=>l.cards.includes(s.head))
    line.points+=bonus(s,i)
    line.head=s.head
   }else if(head&&p.head)list.push({kind:'head',cards:[s.head],group:head.cards,points:p.head})
   if(s.hands[i].length)list.push({kind:'held',cards:s.hands[i],points:-sum(s.hands[i])})
   if(i===w)list.push({kind:'down',cards:[s.down],points:0})
   return list
  })
  function pay(e,amount,factor=1,waived=false){
   if(!amount)return
   for(const to of e.to===null?seats:[e.to]){
    if(to===e.from)continue
    transfers.push({...e,to,amount,factor,waived})
    if(!waived){net[e.from]-=amount;net[to]+=amount}
   }
  }
  const dark=w!==null&&s.wasDark
  function award(e,rate){
   // A covering payer owes the sum of the original opponents' shares.
   const multiply=dark&&e.to===w&&e.kind!=='reveal'
   let total=0
   for(const from of seats)if(from!==e.to){
    const factor=bonusRate(p,multiply,!opened(s,from))
    if(e.from===null)pay({...e,from},rate*factor,factor)
    else total+=factor
   }
   if(e.from!==null)pay(e,rate*total,total)
  }
  for(const e of s.events.filter(isAward))award(e,p[e.kind])
  // Keep the winner on the original event. Compare the full table cost before waiving fines.
  const fines=s.events.filter(e=>e.kind!=='head'&&!isAward(e))
   .map(e=>e.kind==='fool'&&p.foolAll?{...e,to:null}:e)
  const cost=e=>p[e.kind]*(e.kind==='speto'||e.to===null?opponents:1)
  for(const e of fines){
   const best=fines.filter(x=>x.turn===e.turn).reduce((a,b)=>cost(b)>cost(a)?b:a)
   pay(e,p[e.kind]*(e.kind==='speto'?opponents:1),e.kind==='speto'?opponents:1,!p.stack&&best!==e)
  }
  if(s.houseRules&&s.phase==='end'&&w!==null){
   function closing(kind){
    award({kind,from:null,to:w,cards:[s.down],turn:s.turn},p.publicSpeto)
   }
   if(special(s.down))closing('closedSpeto')
   if(s.groups.some(g=>fits(g.cards,s.down)))closing('dummy')
  }
  if(s.phase==='end')for(const i of seats){
   for(const c of s.hands[i].filter(special))pay({kind:'hold',cards:[c],from:i,to:null},p.hold)
   if(w===null&&s.pointsPay===true&&!winners.includes(i)){
    // Absolute seat order is stable even when clients rotate their view.
    const unopened=s.houseRules&&!opened(s,i)
    const loss=unopened?p.win*2:p.win
    const share=Math.floor(loss/winners.length),extra=loss%winners.length
    winners.forEach((to,j)=>pay({kind:unopened?'unopened':'win',cards:[],from:i,to},share+Number(j<extra),unopened?2:1))
   }
   if(w===null||i===w)continue
   const cards=lines[w].filter(l=>l.kind==='played').flatMap(l=>l.cards)
   const color=new Set(cards.map(c=>c.at(-1))).size===1
   const options=['win']
   if(dark)options.push('dark')
   if(dark&&!opened(s,i))options.push('both')
   if(color)options.push(dark?'darkSuit':'suit')
   const factor=k=>k==='win'?1:p[k]
   const kind=options.reduce((a,b)=>factor(b)>factor(a)?b:a)
   const unopened=s.houseRules&&!dark&&!opened(s,i)
   const multiplier=factor(kind)*(unopened?2:1)
   pay({kind:unopened?'unopened':kind,cards,from:i,to:w},p.win*multiplier,multiplier)
  }
  const winningDiscard=s.down&&s.winningPickup?{from:s.winningPickup.i,card:s.winningPickup.card}:null
  return {round:s.round,...(s.order?{order:[...s.order]}:{}),winners,dark:!!dark,scores,lines,net,transfers,...(winningDiscard?{winningDiscard}:{})}
 }
 // Only confirmed amounts and seats cross the room boundary.
 function bills(s){
  if(!s.prices)return s.phase==='end'&&s.winner!==null?[{kind:'win',from:[],to:[s.winner],amount:0}]:[]
  const rows=new Map(),pending=s.lastDiscard?s.turn:s.pickup?s.turn-1:null
  const {transfers,winners}=receipt(s)
  for(const e of transfers){
   if(e.waived||(!s.prices.stack&&s.phase!=='end'&&e.turn===pending&&!isAward(e)))continue
   const key=JSON.stringify([e.kind,e.turn,e.cards,e.card,e.amount,e.factor])
   if(!rows.has(key))rows.set(key,{kind:e.kind,from:[],to:[],amount:e.amount,turn:e.turn})
   const row=rows.get(key)
   if(!row.from.includes(e.from))row.from.push(e.from)
   if(!row.to.includes(e.to))row.to.push(e.to)
  }
  const list=[...rows.values()]
  const unpaid=winners.filter(i=>!list.some(e=>['win','unopened','dark','both','suit','darkSuit'].includes(e.kind)&&e.to.includes(i)))
  if(unpaid.length)list.push({kind:'win',from:[],to:unpaid,amount:0})
  return list
 }
 return {bonusRate,bills,defaults,sharedDefaults,isShared,isAward,special,linkTarget,linkPayer,winOnly,isWinOnly,valid,record,score,receipt,bonus}
}
if(typeof module!=='undefined')module.exports=tableScoring
