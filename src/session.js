const Session=(R=>{
 const key='dummy.solo.v1'
 function shuffle(){
  const a=[...R.deck]
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 function save(storage,data){
  try{storage.setItem(key,JSON.stringify(data));return true}catch{return false}
 }
 const seat=i=>Number.isInteger(i)&&i>=0&&i<=3
 function restore(storage){
  try{
   const data=JSON.parse(storage.getItem(key)),s=data.state
   const {first=0}=s
   if(data.version!==1||!['en','th'].includes(data.locale)||!seat(s.seat)||!seat(s.dealer)||
    !seat(first)||![1,2,3,4].includes(s.round)||s.dealer!==(first+s.round-1)%4||
    !['pick','play','end'].includes(s.phase))return null
   if(!Array.isArray(s.hands)||s.hands.length!==4||!s.hands.every(Array.isArray)||
    !Array.isArray(s.stock)||!Array.isArray(s.discard)||!Array.isArray(s.groups)||
    !Array.isArray(s.totals)||s.totals.length!==4||!s.totals.every(Number.isSafeInteger))return null
   if(s.phase==='end'?!s.down&&s.stock.length:(s.phase==='pick'&&!s.stock.length)||s.down)return null
   if(s.down?!seat(s.winner)||s.seat!==s.winner:s.winner!==null)return null
   if(s.hands.some((h,i)=>i===s.winner?h.length!==0:!h.length))return null
   const all=[...s.hands.flat(),...s.stock,...s.discard,...s.groups.flatMap(g=>g.cards),...(s.down?[s.down]:[])]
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
   for(const field of ['lastDiscard','pickup','winningPickup']){
    const prev=s[field]
    if(prev&&(!seat(prev.i)||!R.deck.includes(prev.card)))delete s[field]
   }
   return data
  }catch{return null}
 }
 return {save,restore,key,shuffle}
})(typeof module==='undefined'?Rules:require('./rules'))
if(typeof module!=='undefined')module.exports=Session
