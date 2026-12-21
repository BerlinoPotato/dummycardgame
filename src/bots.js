const choose=((R)=>{
 const triples=R.groups(R.deck).filter(g=>g.length===3)
 const matches=new Map(R.deck.map(c=>[c,triples.filter(g=>g.includes(c))]))
 const next=v=>(v.seat+1)%v.counts.length
 function finish(v){
  const plans=(typeof module==='undefined'?finishPlans:require('./finish'))(v)
  // Every other card becomes public, so minimize the award left face down.
  const missed=({card})=>(v.head===card?v.prices.publicHead:0)+(R.scoring.special(card)?v.prices.publicSpeto:0)
  if(v.prices)plans.sort((a,b)=>missed(a)-missed(b))
  return plans[0]
 }

 function risks(v,card){
  const unavailable=new Set([...v.hand,...v.groups.flatMap(g=>g.cards)])
  const pile=new Set(v.discard),size=v.counts[next(v)]
  const holder=c=>v.spetoPickups?.[c]??(v.revealed?.cards.includes(c)?v.revealed.seat:null)
  for(const c of ['2♣','Q♠']){
   if(holder(c)!==null&&holder(c)!==next(v)&&!pile.has(c))unavailable.add(c)
  }
  const link=v.groups.some(g=>R.fits(g.cards,card))
  let head=false,speto=false,full=false,feed=0,close=false
  for(const group of matches.get(card)){
   const others=group.filter(c=>c!==card)
   if(others.some(c=>unavailable.has(c)))continue
   const visible=others.filter(c=>pile.has(c))
   if(visible.length===2){full=true;continue}
   // A pickup must use a held card and leave a face-down card.
   const carried=visible.length?v.discard.length-1-v.discard.indexOf(visible[0]):0
   const held=2-visible.length
   if(v.prices&&(size<held||size+carried<=held))continue
   feed+=visible.length?8:1
   if(size+carried===held+1)close=true
   if(visible.includes(v.head))head=true
   if(group.some(c=>R.scoring.special(c)&&(c===card||pile.has(c)||
    holder(c)===next(v))))speto=true
  }
  return {head,speto,full,link,feed,close}
 }

 // Keep the pair and deadwood tradeoff, but compare it with the cost of
 // losing a complete group and the immediate consequences of the discard.
 function discard(v){
  const late=v.remaining<6,pressure=v.counts[next(v)]<=3?5:1.4
  const grouped=new Set(R.groups(v.hand).flat())
  let best={score:-Infinity}
  for(const card of v.hand){
   const r=risks(v,card)
   const near=v.hand.filter(x=>x!==card&&(R.rank(x)===R.rank(card)||
    x.at(-1)===card.at(-1)&&Math.abs(R.rank(x)-R.rank(card))<=2))
   let score=R.points(card)*(late?1.6:1)-near.length*(late?4:14)-r.feed*pressure
   if(v.prices){
    if(grouped.has(card))score-=45
    if(r.link||r.full)score-=300
    if(v.remaining){
     if(r.close)score-=130
     if(r.head||r.speto)score-=180
    }
   }
   if(score>best.score)best={score,move:{type:'discard',card}}
  }
  return best
 }

 // Project a legal contribution without reconstructing any opponent hand.
 function after(v,m){
  const groups=v.groups.slice(),cards=m.cards||[m.card]
  const discard=m.type==='take'?v.discard.slice(0,m.index):v.discard
  const pool=[...v.hand,...v.discard.slice(discard.length)]
  if(m.type==='add'){
   const g=groups[m.index],left=R.rank(m.card)<R.rank(g.cards[0])
   groups[m.index]={...g,cards:left?[m.card,...g.cards]:[...g.cards,m.card]}
  }else groups.push({cards,owners:cards.map(()=>v.seat)})
  return {...v,phase:'play',discard,groups,hand:pool.filter(c=>!cards.includes(c))}
 }

 function contribution(v,m,result){
  const cards=m.cards||[m.card],p=v.prices
  const award=cards.some(c=>c===v.head&&p.publicHead||R.scoring.special(c)&&p.publicSpeto)
  const publicCards=result.groups.flatMap(g=>g.cards)
  const open=m.cards&&R.deck.some(c=>!publicCards.includes(c)&&R.fits(cards,c))
  const carried=m.type==='take'?v.discard.slice(m.index).filter(c=>!cards.includes(c)):[]
  // A pickup also gets a discard this turn. An optional private meld
  // can wait while its ends offer opponents links, especially short hands.
  let score=R.sum(cards)+cards.length*5-2*R.sum(carried)
  if(award)score+=110
  if(open&&v.remaining>=6)score-=m.type==='take'?20:v.counts[next(v)]<=3?100:75
  return score
 }

 function choose(v){
  const legal=R.legal(v)
  if(legal.length<=1)return legal[0]
  if(v.phase==='play'){
   const plan=finish(v)
   if(plan)return plan.steps[0]
  }
  if(v.canReveal&&v.prices.reveal)return legal.find(m=>m.type==='reveal')
  let best=v.phase==='pick'?{score:0,move:legal[0]}:discard(v)
  for(const move of legal){
   if(!move.cards&&move.type!=='add')continue
   const result=after(v,move)
   if(move.type==='take'&&finish(result))return move
   const score=v.prices?contribution(v,move,result)+discard(result).score:
    100+2*R.sum(move.cards||[move.card])-(move.type==='take'?2*R.sum(v.discard.slice(move.index+1)):0)
   if(score>best.score)best={move,score}
  }
  return best.move
 }
 choose.risks=risks
 return choose
})(typeof module==='undefined'?Rules:require('./rules'))
if(typeof module!=='undefined')module.exports=choose
