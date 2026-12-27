const Session=(R=>{
 const key='dummy.v2.solo.v1'
 function shuffle(){
  const a=[...R.deck]
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 function start(data,cards,first,prices,names,randomSeats=true){
  const state=R.startDeal(cards,null,first,prices,4,randomSeats)
  state.pointsPay=true
  const archives=data.archives||[]
  if(data.version===2&&data.history.length)archives.push({names:[...names],prices:data.state.prices,randomSeats:data.state.randomSeats===true,history:data.history,...(data.handInfo?{handInfo:data.handInfo}:{})})
  delete data.handInfo
  delete data.recording
  delete data.latestReplay
  Object.assign(data,{version:2,state,history:[],archives,side:{aside:[],bundles:[],link:{}}})
 }
 function next(data,cards,names){
  const prev=data.state
  if(prev.phase!=='end')throw Error('Unfinished hand')
  if(prev.prices&&prev.round>=100){
   start(data,cards,(prev.dealer+1)%4,prev.prices,names,prev.randomSeats===true)
  }else data.state=R.startDeal(cards,prev)
  return data.state
 }
 function save(storage,data){
  try{
   const s=data.state
   if(data.version===2&&s.phase==='end'&&data.history.length===s.round-1){
    data.history.push(R.scoring.receipt(s))
    const info={at:Date.now()}
    if(data.latestReplay?.round===s.round)info.replay=(typeof module==='undefined'?Replay:require('./replay')).project(data.latestReplay,0)
    ;(data.handInfo??={})[s.round]=info
   }
   storage.setItem(key,JSON.stringify(data));return true
  }catch{return false}
 }
 const seat=i=>Number.isInteger(i)&&i>=0&&i<=3
 const integer=Number.isSafeInteger
 const cards=a=>Array.isArray(a)&&a.every(c=>R.deck.includes(c))
 const four=(a,check)=>Array.isArray(a)&&a.length===4&&a.every(check)
 const validOrder=a=>four(a,seat)&&a[0]===0&&new Set(a).size===4
 const fine=['full','link','assist','speto','fool']
 const awardKey=e=>e.kind==='publicSpeto'?e.kind+e.card:e.kind
 function validAward(e,transfer,table,prices){
  const share=i=>R.scoring.bonusRate(prices,table.dark&&table.winners[0]===e.to,
   !table.lines[i].some(l=>l.kind==='played'))
  if(e.kind==='reveal')return seat(e.to)&&integer(e.turn)&&e.turn>=1&&e.turn<=4&&
   cards(e.cards)&&e.cards.length===2&&e.cards.includes('2♣')&&e.cards.includes('Q♠')&&
   (transfer?seat(e.from)&&e.from!==e.to&&e.factor===1:e.from===null)
  if(!cards(e.cards)||!e.cards.includes(e.card)||!seat(e.to)||!integer(e.turn)||e.turn<1||
   !['take','add','meld'].includes(e.source)||e.kind==='publicSpeto'&&!R.scoring.special(e.card))return false
  if(e.cover===null)return transfer?seat(e.from)&&e.from!==e.to&&e.factor===share(e.from):e.from===null
  if(transfer&&e.factor!==[0,1,2,3].reduce((total,i)=>total+(i===e.to?0:share(i)),0))return false
  if(e.source==='add')return e.kind==='publicSpeto'&&e.cards.length===1&&R.scoring.linkTarget(e.cover)===e.card&&
   seat(e.from)&&e.from!==e.to
  if(e.source!=='take'||!e.cards.includes(e.cover))return false
  if(e.supportTurn===undefined)return e.from===R.offset(table,e.to,-1)
  const gap=e.turn-e.supportTurn
  return ['publicHead','publicSpeto'].includes(e.kind)&&integer(e.supportTurn)&&e.supportTurn>0&&gap>0&&gap<4&&
   e.from===R.offset(table,e.to,-gap)&&e.cards.some(c=>c!==e.cover&&c!==e.card)
 }
 function validReceipt(r,index,prices){
  if(r.order!==undefined&&!validOrder(r.order))return false
  if(r.round!==index+1||typeof r.dark!=='boolean'||!Array.isArray(r.winners)||!r.winners.length||
    !r.winners.every(seat)||!four(r.scores,integer)||!four(r.net,integer)||!Array.isArray(r.transfers))return false
  if(r.winningDiscard!==undefined){
   const play=r.winningDiscard
   if(!play||!seat(play.from)||r.winners.length!==1||r.winners.includes(play.from)||!R.deck.includes(play.card))return false
  }
  const net=[0,0,0,0],awards=new Map()
  for(const e of r.transfers){
   if(R.scoring.isAward(e)){
    if(!R.scoring.isShared(prices)||!validAward(e,true,r,prices)||e.waived||e.amount!==prices[e.kind]*e.factor)return false
    if(e.source==='add'&&e.cover&&!r.lines[e.from].some(l=>l.kind==='played'&&l.cards.includes(e.cover)&&
     l.group.includes(e.card)&&r.lines[e.to].some(t=>t.kind==='played'&&t.cards.includes(e.card)&&t.group.includes(e.cover))))return false
    const key=awardKey(e),details=JSON.stringify([e.to,e.turn,e.source,e.card,e.cards,e.cover])
    if(!awards.has(key))awards.set(key,{details,payers:new Set(),count:e.cover?1:3})
    const award=awards.get(key)
    if(award.details!==details||award.payers.has(e.from))return false
    award.payers.add(e.from)
   }else if(![...fine,'hold','dummy','closedSpeto','unopened','win','dark','both','suit','darkSuit'].includes(e.kind))return false
   if(!cards(e.cards)||
     !seat(e.from)||!seat(e.to)||!integer(e.amount)||e.amount<0||!integer(e.factor)||
     typeof e.waived!=='boolean'||(e.turn!==undefined&&!integer(e.turn)))return false
   if(!e.waived){net[e.from]-=e.amount;net[e.to]+=e.amount}
  }
  for(const {payers,count} of awards.values())if(payers.size!==count)return false
  return four(r.lines,(list,i)=>net[i]===r.net[i]&&Array.isArray(list)&&list.every(l=>
   ['played','head','held','down'].includes(l.kind)&&cards(l.cards)&&
   (['head','played'].includes(l.kind)?cards(l.group)&&l.cards.every(c=>l.group.includes(c)):l.group===undefined)&&integer(l.points))&&
   list.reduce((n,l)=>n+l.points,0)===r.scores[i])
 }
 function validEvents(s){
  const shared=R.scoring.isShared(s.prices),seen=new Set()
  for(const g of s.groups){
   if(g.spetoTurn!==undefined&&(!integer(g.spetoTurn)||g.spetoTurn<1||g.spetoTurn>s.turn||
    g.spetoLink===undefined||R.offset(s,s.dealer,g.spetoTurn-1)!==g.owners[g.cards.indexOf(g.spetoLink)]))return false
   if(g.spetoLink===undefined)continue
   const target=R.scoring.linkTarget(g.spetoLink),j=g.cards.indexOf(g.spetoLink)
   if(!shared||!target||j<0)return false
   const set=R.rank(g.cards[0])===R.rank(g.cards[1])
   if(set){
    if(!s.houseRules||R.rank(target)!==R.rank(g.cards[0])||g.cards.filter(c=>c!==target).length!==3)return false
   }else if((target==='Q♠'?g.spetoLink!=='J♠':g.spetoLink!=='3♣')||
    (target==='Q♠'?j:g.cards.length-1-j)<(s.houseRules?2:3))return false
   const k=g.cards.indexOf(target)
   if(k>=0){
    const award=s.events.find(e=>e.kind==='publicSpeto'&&e.source==='add'&&e.card===target)
    if(!award)return false
    // An old undated link may already have settled before the upgrade.
    if(g.spetoTurn===undefined)continue
    // Preserve already paid white sets from versions through 0.31.
    if(s.whiteSets&&set&&award.turn-g.spetoTurn>=s.hands.length&&award.from===g.owners[j])continue
    const self=g.owners[j]===g.owners[k]
    if(award.turn<g.spetoTurn||!self&&award.turn===g.spetoTurn||
     award.from!==(self?null:R.scoring.linkPayer(g,target,award.turn,s.hands.length,s.whiteSets)))return false
   }
  }
  if(s.spetoPickups!==undefined&&(!shared||!s.spetoPickups||typeof s.spetoPickups!=='object'||
   Array.isArray(s.spetoPickups)||Object.entries(s.spetoPickups).some(([c,i])=>!R.scoring.special(c)||!seat(i))))return false
  for(const e of s.events){
   if(!integer(e.turn)||!cards(e.cards))return false
   if(shared&&R.scoring.isAward(e)){
    const key=awardKey(e)
    if(!validAward(e,false,s)||seen.has(key))return false
    if(e.source==='add'&&e.cover&&!s.groups.some(g=>g.spetoLink===e.cover&&g.cards.includes(e.card)&&
     g.owners[g.cards.indexOf(e.cover)]===e.from))return false
    if(e.kind==='reveal'&&s.earlyPair){
     if(e.turn!==1||e.cards.some(c=>s.stock.includes(c)||s.head===c)||
      !s.turn&&!e.cards.every(c=>s.hands[e.to].includes(c)))return false
    }else if(e.kind==='reveal'){
     if(e.cards.some(c=>s.stock.includes(c)||s.head===c)||e.to!==R.offset(s,s.dealer,e.turn-1)||e.turn>s.turn+1||
      e.turn>s.turn&&(s.phase!=='pick'||s.seat!==e.to||!e.cards.every(c=>s.hands[e.to].includes(c))))return false
    }else if(e.turn>s.turn||e.kind==='publicHead'&&e.card!==s.head||
     !s.groups.some(g=>e.cards.every(c=>g.owners[g.cards.indexOf(c)]===e.to)))return false
    seen.add(key)
   }else if(!(shared?['full','link','fool']:[...fine,'head']).includes(e.kind)||
    !(e.kind==='head'?e.from===null:seat(e.from))||!(['link','full'].includes(e.kind)?e.to===null:seat(e.to)))return false
  }
  return !shared||s.groups.every(g=>g.cards.every(c=>
   (c!==s.head||seen.has('publicHead'))&&(!R.scoring.special(c)||seen.has('publicSpeto'+c))))
 }
 function validTable(data,s){
  return R.scoring.valid(s.prices)&&integer(s.round)&&s.round>0&&integer(s.turn)&&s.turn>=0&&
   typeof s.wasDark==='boolean'&&R.deck.includes(s.head)&&Array.isArray(s.events)&&validEvents(s)&&
   Array.isArray(data.history)&&data.history.length===s.round-(s.phase==='end'?0:1)&&data.history.every((r,i)=>validReceipt(r,i,s.prices))&&
   Array.isArray(data.archives)&&data.archives.every(a=>four(a.names,n=>typeof n==='string'&&!/[<>&"]/u.test(n))&&
    R.scoring.valid(a.prices)&&Array.isArray(a.history)&&a.history.every((r,i)=>validReceipt(r,i,a.prices)))
 }
 function restore(storage){
  try{
   const data=JSON.parse(storage.getItem(key)),s=data.state
   const {first=0}=s
   if(s.randomSeats===undefined?s.order!==undefined:typeof s.randomSeats!=='boolean'||!validOrder(s.order)||
    !s.randomSeats&&s.order.some((id,i)=>id!==i))return null
   if((data.version===2?!validTable(data,s):data.version!==1||s.prices!==undefined||![1,2,3,4].includes(s.round))||
    !['en','th'].includes(data.locale)||!seat(s.seat)||!seat(s.dealer)||
    !seat(first)||s.dealer!==(first+s.round-1)%4||
    !['pair','pick','play','end'].includes(s.phase))return null
   if(!Array.isArray(s.hands)||s.hands.length!==4||!s.hands.every(Array.isArray)||
    !Array.isArray(s.stock)||!Array.isArray(s.discard)||!Array.isArray(s.groups)||
    !Array.isArray(s.totals)||s.totals.length!==4||!s.totals.every(Number.isSafeInteger))return null
   if(s.lastChance!==undefined){
    if(s.lastChance!==true||!s.houseRules||s.stock.length||s.phase==='end'||s.down||
     s.phase==='pick'&&!s.lastDiscard||!R.legal(R.view(s,s.seat)).length)return null
   }else if(s.phase==='end'?!s.down&&s.stock.length:(s.phase==='pick'&&!s.stock.length)||s.down)return null
   if(s.down?!seat(s.winner)||s.seat!==s.winner:s.winner!==null)return null
   if(s.hands.some((h,i)=>i===s.winner?h.length!==0:!h.length))return null
   if(s.awaitPair!==undefined&&(s.awaitPair!==true||!s.earlyPair||s.phase!=='pick'||s.turn||
    s.discard.length!==1||s.discard[0]!==s.head||s.events.length!==1||s.events[0].kind!=='reveal'))return null
   if(s.support!==undefined&&(!s.houseRules||!s.support||Array.isArray(s.support)||
    Object.entries(s.support).some(([c,p])=>!s.discard.includes(c)||!seat(p?.i)||!integer(p.turn)||
     p.turn<1||p.turn>s.turn||R.offset(s,s.dealer,p.turn-1)!==p.i)))return null
   const pending=s.phase==='pair'
   if(s.earlyPair!==undefined&&(s.earlyPair!==true||!R.scoring.isShared(s.prices)))return null
   if(pending&&(!s.earlyPair||s.turn||s.discard.length||s.events.length||s.groups.length||
    !s.hands.every(h=>h.length===7)||!R.view(s,s.seat).canReveal))return null
   const all=[...s.hands.flat(),...s.stock,...s.discard,...(pending?[s.head]:[]),...s.groups.flatMap(g=>g.cards),...(s.down?[s.down]:[])]
   if(all.length!==52||!R.deck.every(c=>all.includes(c)))return null
   for(const g of s.groups){
    if(g.opener!==undefined&&!seat(g.opener))return null
    if(!Array.isArray(g.cards)||g.owners.length!==g.cards.length||!g.owners.every(seat)||
       !R.groups(g.cards).some(x=>x.length===g.cards.length))return null
    if(g.opener===undefined)g.opener=g.owners.find(i=>g.owners.filter(j=>j===i).length>=3)??g.owners[0]
    if(R.rank(g.cards[0])!==R.rank(g.cards[1])&&g.cards.some((c,i)=>R.rank(c)!==R.rank(g.cards[0])+i))return null
   }
   if(data.side!==undefined){
    const {aside,bundles,link}=data.side
    if(!Array.isArray(aside)||new Set(aside).size!==aside.length||!aside.every(c=>s.hands[0].includes(c)))return null
    if(!Array.isArray(bundles)||!bundles.every(g=>Array.isArray(g)&&g.every(c=>aside.includes(c))))return null
    if(!link||typeof link!=='object'||Array.isArray(link))return null
    if(Object.entries(link).some(([c,i])=>!aside.includes(c)||!Number.isInteger(i)||!s.groups[i]))return null
   }
   // Discard attribution is optional for games saved before 0.12.
   if(data.version===2){
    const prev=s.pickup||s.winningPickup
    if(prev&&((s.pickup&&s.phase!=='play')||(s.winningPickup&&!s.down)||
     prev.i!==R.offset(s,s.seat,-1)||!s.groups.some(g=>g.opener===s.seat&&g.cards.includes(prev.card))))return null
    if(s.lastDiscard&&(s.phase==='play'||s.lastDiscard.card!==s.discard.at(-1)||
     s.lastDiscard.i!==(s.phase==='end'?s.seat:R.offset(s,s.seat,-1))))return null
    if(s.phase==='end'){
     const saved=data.history.at(-1),expected=R.scoring.receipt(s)
     // Earlier receipts can recover the public discard from the completed hand.
     if(saved.winningDiscard===undefined&&expected.winningDiscard)saved.winningDiscard=expected.winningDiscard
     if(JSON.stringify(saved)!==JSON.stringify(expected))return null
    }
   }
   for(const field of ['lastDiscard','pickup','winningPickup']){
    const prev=s[field]
    if(prev&&(!seat(prev.i)||!R.deck.includes(prev.card)))delete s[field]
   }
   if(data.version===2)for(const book of [data,...data.archives]){
    for(const [round,info] of Object.entries(book.handInfo||{})){
     const receipt=book.history[Number(round)-1]
     if(!receipt||String(receipt.round)!==round||info.at!==undefined&&(!integer(info.at)||info.at<0))return null
     if(info.adjustment){
      if(typeof info.adjustment.note!=='string'||info.adjustment.note.length>400)return null
      applyScoreRows(receipt,info.adjustment.rows)
     }
    }
   }
   return data
  }catch{return null}
 }
 const editKinds=['fool','publicHead','publicSpeto','dummy','dark','full','link']
 function scoreRows(receipt){
  const grouped=[]
  for(const [index,event] of receipt.transfers.entries()){
   const {from,...terms}=event
   const key=JSON.stringify(terms)
   const existing=grouped.find(row=>row.key===key&&!row.from.includes(from))
   if(existing)existing.from.push(from)
   else grouped.push({key,index,kind:event.kind,from:[from],to:event.to,
    base:event.amount/event.factor,factor:event.factor,enabled:!event.waived})
  }
  return grouped.map(({key,...row})=>row)
 }
 function applyScoreRows(receipt,rows){
  const net=[...receipt.net],transfers=[]
  for(const original of receipt.transfers){
   if(!original.waived){net[original.from]+=original.amount;net[original.to]-=original.amount}
  }
  if(!Array.isArray(rows)||rows.length>receipt.transfers.length+100)throw Error('Invalid adjustments')
  for(const row of rows){
   const original=receipt.transfers[row.index]
   const amount=row.base*row.factor
   if(!(original?Number.isInteger(row.index)&&original.kind===row.kind:row.index===undefined&&editKinds.includes(row.kind))||
    !seat(row.to)||!Array.isArray(row.from)||!row.from.length||row.from.length>3||new Set(row.from).size!==row.from.length||
    row.from.some(i=>!seat(i)||i===row.to)||typeof row.enabled!=='boolean'||!Number.isFinite(row.base)||row.base<0||
    !integer(row.factor)||row.factor<1||!integer(amount)||amount>10000000)throw Error('Invalid adjustment')
   for(const from of row.from){
    transfers.push({...original,kind:row.kind,cards:original?.cards||[],from,to:row.to,amount,factor:row.factor,waived:!row.enabled})
    if(row.enabled){net[from]-=amount;net[row.to]+=amount}
   }
  }
  return {...receipt,transfers,net}
 }
 function displayReceipt(book,receipt){
  const edit=book?.handInfo?.[receipt.round]?.adjustment
  return edit?applyScoreRows(receipt,edit.rows):receipt
 }
 function adjust(data,receipt,rows,note,book=data){
  const original=book.history?.[receipt.round-1]
  if(data.version!==2||book!==data&&!data.archives.includes(book)||original?.round!==receipt.round||
   typeof note!=='string'||note.length>400)throw Error('Invalid hand')
  const adjusted=applyScoreRows(original,rows)
  const metadata=(book.handInfo??={})[receipt.round]??={}
  const changed=JSON.stringify(metadata.adjustment?.rows??scoreRows(original))!==JSON.stringify(rows)||
   (metadata.adjustment?.note||'')!==note
  if(changed){
   const entry={id:crypto.randomUUID(),timestamp:Date.now(),appVersion:'VERSION_HERE',round:original.round,
    rulesSnapshot:structuredClone(book.prices||data.state.prices),origNet:[...original.net],adjustedNet:adjusted.net,
    origTransfers:structuredClone(original.transfers),adjustedTransfers:adjusted.transfers,note}
   // Keep the latest feedback locally; the actual adjusted score remains attached to every saved hand.
   data.ruleFeedback=[...(Array.isArray(data.ruleFeedback)?data.ruleFeedback.slice(-29):[]),entry]
  }
  if(!note&&JSON.stringify(rows)===JSON.stringify(scoreRows(original)))delete metadata.adjustment
  else metadata.adjustment={rows:structuredClone(rows),note}
 }
 return {save,restore,key,shuffle,start,next,scoreRows,editKinds,applyScoreRows,displayReceipt,adjust}
})(typeof module==='undefined'?Rules:require('./rules'))
if(typeof module!=='undefined')module.exports=Session
