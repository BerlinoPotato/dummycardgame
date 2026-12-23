// Find a legal partition for each possible face-down card. The view contains
// the player's hand and public groups only. A private arrangement is optional.
function finishPlans(view,firstOnly=false){
 if(view.phase!=='play'||!view.hand.length)return []
 const rules=typeof module==='undefined'?Rules:require('./rules')
 const {hand,groups}=view
 const opened=rules.opened(view)
 const options=rules.groups(hand).map(cards=>({cards,steps:[{type:'meld',cards}],opens:true}))
 // A link using a bridge must include all intervening cards, nearest first.
 // Extensions of new groups are already covered by the longer meld options.
 groups.forEach((g,index)=>{
  const held=new Set(hand)
  const first=g.cards[0],last=g.cards.at(-1)
  function chain(cards){
   const steps=[]
   for(const card of cards){
    steps.push({type:'add',card,index})
    options.push({cards:steps.map(a=>a.card),steps:[...steps]})
   }
  }
  if(rules.rank(first)===rules.rank(last)){
   for(const c of hand)if(rules.rank(c)===rules.rank(first))chain([c])
   return
  }
  for(const [end,delta] of [[first,-1],[last,1]]){
   const cards=[]
   for(let rank=rules.rank(end)+delta;rank>=0&&rank<13;rank+=delta){
    const card=rules.deck.find(c=>rules.rank(c)===rank&&c.at(-1)===end.at(-1))
    if(!held.has(card))break
    cards.push(card)
   }
   chain(cards)
  }
 })
 options.sort((a,b)=>b.cards.length-a.cards.length)
 const byCard=new Map(hand.map(c=>[c,options.filter(o=>o.cards.includes(c))]))
 const dead=new Set()
 function cover(rest,canLink){
  if(!rest.length)return canLink?[]:null
  const key=Number(canLink)+rest.join(' ')
  if(dead.has(key))return null
  let choices
  for(const c of rest){
   const available=byCard.get(c).filter(o=>o.cards.every(x=>rest.includes(x)))
   if(!choices||available.length<choices.length)choices=available
   if(!choices.length)break
  }
  for(const group of choices){
   const tail=cover(rest.filter(x=>!group.cards.includes(x)),canLink||!!group.opens)
   if(tail)return group.opens?[...group.steps,...tail]:[...tail,...group.steps]
  }
  dead.add(key)
  return null
 }
 if(hand.length===1)return [{card:hand[0],steps:[]}]
 const plans=[]
 for(const card of hand){
  const steps=cover(hand.filter(c=>c!==card),opened)
  if(steps)plans.push({card,steps})
  if(firstOnly&&steps)break
 }
 return plans
}
if(typeof module!=='undefined')module.exports=finishPlans
