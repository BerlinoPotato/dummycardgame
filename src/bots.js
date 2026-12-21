const choose=((R)=>{
 const triples=R.groups(R.deck).filter(g=>g.length===3)
 function discard(v,moves){
  const unavailable=new Set([...v.hand,...v.groups.flatMap(g=>g.cards)])
  const pile=new Set(v.discard),late=v.remaining<6
  const pressure=v.counts[(v.seat+1)%v.counts.length]<=3?5:1.4
  function value(c){
   let risk=0
   for(const group of triples){
    if(!group.includes(c))continue
    const [a,b]=group.filter(x=>x!==c)
    if(unavailable.has(a)||unavailable.has(b))continue
    // One pile card means the next player needs only one matching card in hand.
    const exposed=Number(pile.has(a))+Number(pile.has(b))
    risk+=exposed===0?1:exposed===1?8:0
   }
   const near=v.hand.filter(x=>x!==c&&(R.rank(x)===R.rank(c)||
    x.at(-1)===c.at(-1)&&Math.abs(R.rank(x)-R.rank(c))<=2))
   return R.points(c)*(late?1.6:1)-near.length*(late?4:14)-risk*pressure
  }
  let best,high=-Infinity
  for(const move of moves){
   const score=value(move.card)
   if(score>high){best=move;high=score}
  }
  return best
 }
 return function choose(v){
 const value=a=>{
  if(a.type==='knock')return 10000
  if(a.type==='draw')return 0
  if(a.cards)return 100+2*R.sum(a.cards)-(a.type==='take'?R.sum(v.discard.slice(a.index+1))*2:0)
  if(a.type==='add')return 100+R.points(a.card)
 }
 const legal=R.legal(v),moves=legal.filter(a=>a.type!=='discard')
 if(!moves.length)return discard(v,legal)
 return moves.reduce((best,x)=>value(x)>value(best)?x:best)
 }
})(typeof module==='undefined'?Rules:require('./rules'))
if(typeof module!=='undefined')module.exports=choose
