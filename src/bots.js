const choose=((R)=>function choose(v){
 const value=a=>{
  if(a.type==='knock')return 10000
  if(a.type==='draw')return 0
  if(a.cards)return 100+2*R.sum(a.cards)-(a.type==='take'?R.sum(v.discard.slice(a.index+1))*2:0)
  if(a.type==='add')return 100+R.points(a.card)
  const c=a.card
  const near=v.hand.filter(x=>x!==c&&(R.rank(x)===R.rank(c)||
   x.at(-1)===c.at(-1)&&Math.abs(R.rank(x)-R.rank(c))<=2))
  return -100+R.points(c)-12*near.length
 }
 const moves=R.legal(v)
 return moves.reduce((best,x)=>value(x)>value(best)?x:best)
})(typeof module==='undefined'?Rules:require('./rules'))
if(typeof module!=='undefined')module.exports=choose
