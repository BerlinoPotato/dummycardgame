const el=id=>document.getElementById(id),main=document.querySelector('main')
const R=Rules
let store,invalid=false
try{store=localStorage;invalid=store.getItem(Session.key)!==null&&!Session.restore(store)}catch{}
let data=Session.restore(store)||{state:R.deal(Session.shuffle()),locale:'en',version:1}
let state=data.state,selected=[],pick=-1,choice=null,notice='',timer,ready=location.protocol==='file:',saved=false
const t=(en,th)=>data.locale==='th'?th:en
const name=i=>[t('You','คุณ'),'Pim','Nok','Bank'][i]
const human=()=>state.seat===0&&state.phase!=='end'
const moves=()=>R.legal(R.view(state,0))
const same=(x,y)=>x.length===y.length&&x.every(c=>y.includes(c))
function persist(){
 data.state=state
 saved=!invalid&&Session.save(store,data)
}
function clear(){
 selected=[];pick=-1;choice=null;notice=''
}
function face(c,live){
 const tag=live?'button':'span'
 return '<'+tag+' class="card" aria-label="'+c+'" '+(live?'data-card="'+c+'" aria-pressed="'+(selected.includes(c)||state.discard[pick]===c)+'"':'')+'>'+printCard(c)+'</'+tag+'>'
}
function tile(g,i){
 const count=g.cards.length,run=R.rank(g.cards[0])!==R.rank(g.cards[1])
 const kind=run?t('Run','เรียง'):count===3?t('Triple','ตอง'):t('Four of a kind','สี่ใบ')
 const totals=[0,0,0,0]
 g.cards.forEach((c,j)=>totals[g.owners[j]]+=R.points(c))
 const owner=g.opener??g.owners.find(n=>g.owners.filter(x=>x===n).length>=3)
 const credit=[...new Set([owner,...g.owners])].map(j=>name(j)+' +'+totals[j]).join(' · ')
 const valid=moves().some(x=>x.type==='add'&&x.index===i&&selected.length===1&&selected[0]===x.card)
 return '<button class="pack '+(valid?'ready':'')+'" data-group="'+i+'" aria-label="'+kind+' '+g.cards.join(' ')+' '+credit+'" '+(valid?'':'disabled')+'><b>'+kind+'</b><div class="strip">'+g.cards.map((c,j)=>face(c,false).replace('class="card"','class="card'+(g.owners[j]!==owner?' added':'')+'"')).join('')+'</div><small>'+credit+'</small></button>'
}
function status(){
 el('offline').textContent=ready?t('Offline ready','พร้อมเล่นออฟไลน์'):t('Offline copy unavailable','ยังเล่นออฟไลน์ไม่ได้')
 el('offline').dataset.offline=ready?'ready':'unavailable'
 el('storage').textContent=saved?'':invalid?t('Unreadable save kept. New game will replace it.','ข้อมูลเดิมอ่านไม่ได้ เกมใหม่จะแทนที่ข้อมูลเดิม'):t('Progress cannot be saved','บันทึกเกมไม่ได้')
}
function fit(){
 for(const id of ['hand','cards']){
  const box=el(id),kids=[...box.children]
  box.classList.remove('long')
  if(!kids.length)continue
  for(const b of kids)b.style.marginLeft=''
  const space=box.clientWidth-10, gap=parseFloat(getComputedStyle(box).columnGap)
  const width=kids.at(-1).getBoundingClientRect().width
  const fixed=id==='cards'?kids[0].offsetWidth+gap+14:0
  const count=kids.length-(id==='cards'?1:0)
  if(count<=1)continue
  const step=Math.max(23,Math.min(width+gap,(space-width-fixed)/(count-1)))
  kids.slice(id==='cards'?2:1).forEach(b=>b.style.marginLeft=(step-width-gap)+'px')
  if(box.scrollWidth>box.clientWidth)box.classList.add('long')
 }
}
window.addEventListener('resize',fit)
function selectedMove(){
 if(!human())return
 if(choice)return choice
 return moves().find(a=>a.type==='knock'||a.type==='meld'&&same(a.cards,selected))
}
function render(){
 const s=state,live=human(),draw=s.phase==='pick',end=s.phase==='end',a=selectedMove()
 document.documentElement.lang=data.locale
 el('meta').textContent=t('Hand ','ตาที่ ')+s.round+' / 4 · '+t('Solo','เล่นคนเดียว')
 el('lang').textContent=t('ไทย','EN');el('menu').textContent=t('Game','เกม')
 main.classList.toggle('melds',s.groups.length>0)
 el('seats').innerHTML=[1,2,3].map(i=>'<div id="seat'+(i-1)+'" class="seat '+(!end&&s.seat===i?'active':'')+'"><img alt="" src="'+portrait(i-1)+'"><div><b>'+name(i)+'</b><small>'+(!end&&s.seat===i?t('Playing · ','กำลังเล่น · '):'')+s.hands[i].length+t(' cards',' ใบ')+'</small></div></div>').join('')
 el('pile').textContent=t('Stock · Discards from oldest to newest','กองจั่ว · ไพ่ทิ้งจากเก่าไปใหม่')
 el('cards').innerHTML='<button class="back" aria-label="'+t('Draw','จั่ว')+'" '+(live&&draw?'':'disabled')+'>'+printCard('back')+'<strong>'+s.stock.length+'</strong></button>'+s.discard.map(c=>face(c,live&&draw)).join('')
 el('groups').classList.toggle('shown',!!s.groups.length)
 el('groups').innerHTML=s.groups.map(tile).join('')||(live&&!draw?'<small>'+t('Drop a group here','วางชุดไพ่ที่นี่')+'</small>':'')
 el('hand').innerHTML=s.hands[0].map(c=>face(c,live)).join('')||(s.down?'<div class="card">'+printCard('back')+'</div>':'')
 el('who').classList.toggle('active',live);el('who').textContent=name(0)+' · '+s.hands[0].length
 el('score').textContent='+'+R.played(s)[0]+' − '+R.sum(s.hands[0])+(s.winner===0?' + 50':'')+' = '+R.score(s)[0]+t(' pts',' แต้ม')
 const options=moves().filter(x=>draw?x.type==='take'&&x.index===pick:x.type==='add'&&selected.length===1&&selected.includes(x.card))
 el('choices').replaceChildren()
 if(options.length>1)options.forEach(x=>{
  const b=document.createElement('button')
  b.textContent=draw?x.cards.join(' '):s.groups[x.index].cards.join(' ')
  b.setAttribute('aria-pressed',JSON.stringify(x)===JSON.stringify(choice))
  b.onclick=()=>{choice=x;render()};el('choices').append(b)
 })
 const labels={draw:t('Draw','จั่ว'),take:t('Take','เก็บ'),discard:t('Discard','ทิ้ง'),add:t('Lay off','ฝาก'),meld:t('Meld','ลงชุด'),knock:t('Knock','น็อก')}
 let line=notice||(!live?name(s.seat)+t(' is playing',' กำลังเล่น'):draw?t('Draw or choose a discard.','จั่วหรือเก็บไพ่'):t('Play a group or discard one card.','ลงชุดหรือทิ้งไพ่หนึ่งใบ'))
 if(live&&pick>=0)line=(choice?t('Take ','เก็บ '):t('Choose a group · ','เลือกชุด · '))+s.discard.slice(pick).join(' ')
 else if(live&&a?.type==='knock')line=t('Discard face down to knock.','คว่ำไพ่ใบสุดท้ายเพื่อน็อก')
 else if(live&&selected.length>1&&!a)line=t('Select equal ranks or a suited run. Keep a discard.','เลือกตองหรือเรียงดอกเดียวกัน และเหลือไพ่ทิ้ง')
 else if(live&&options.length&&selected.length&&!choice)line=t('Tap a group to add, or discard.','แตะชุดเพื่อฝาก หรือทิ้งไพ่')
 el('status').textContent=line
 const single=!draw&&selected.length===1
 el('hint').hidden=el('action').hidden=!live
 el('hint').textContent=selected.length||pick>=0||choice?t('Clear','ยกเลิก'):t('Suggest','แนะนำ')
 el('action').textContent=a?labels[a.type]:single?labels.discard:draw?labels.take:labels.meld
 el('action').disabled=!a&&!single
 el('hint').onclick=()=>{
  if(selected.length||pick>=0||choice)clear()
  else{
   choice=choose(R.view(s,0));selected=choice.cards?.filter(c=>s.hands[0].includes(c))||[choice.card].filter(Boolean)
   if(choice.type==='take')pick=choice.index
  }
  render()
 }
 el('action').onclick=()=>perform(a||{type:'discard',card:selected[0]})
 document.querySelector('.back').onclick=()=>perform({type:'draw'})
 document.querySelectorAll('.pack').forEach(b=>b.onclick=()=>addCard(selected[0],+b.dataset.group))
 document.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>{
  const c=b.dataset.card
  if(b.parentNode.id==='cards')claim(c)
  else if(!draw){
   choice=null;notice='';selected=selected.includes(c)?selected.filter(x=>x!==c):[...selected,c];render()
  }
  document.querySelector('[data-card="'+c+'"]')?.focus({preventScroll:true})
 })
 fit();status()
 if(end&&!el('results').open)results()
}
function claim(c){
 clear()
 const index=state.discard.indexOf(c),list=moves().filter(a=>a.type==='take'&&a.index===index)
 if(list.length){pick=index;if(list.length===1)choice=list[0]}
 else notice=t('Use at least two matching cards already in hand.','ต้องใช้ไพ่ในมืออย่างน้อยสองใบที่เข้าชุด')
 render()
}
function addCard(card,index){
 const a=moves().find(x=>x.type==='add'&&x.index===index&&x.card===card)
 if(a)perform(a)
 else {clear();notice=t('Open first and match the group.','ต้องเกิดก่อน และฝากไพ่ให้เข้าชุด');render()}
}

function schedule(){
 clearTimeout(timer)
 if(!human()&&state.phase!=='end'&&!el('panel').open)
  timer=setTimeout(()=>perform(choose(R.view(state,state.seat))),950)
}
function perform(a){
 const i=state.seat
 const verb={draw:t(' draws',' จั่วไพ่'),take:t(' takes ',' เก็บ '),discard:t(' discards ',' ทิ้ง '),meld:t(' plays ',' ลง '),add:t(' adds ',' ฝาก '),knock:t(' knocks',' น็อก')}
 const card=a.type==='take'?state.discard[a.index]:a.card||a.cards?.join(' ')||''
 state=R.apply(state,a);clear()
 if(i)notice=name(i)+verb[a.type]+card
 persist();render()
 if(i&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const seat=el('seat'+(i-1)).getBoundingClientRect()
  const target=document.querySelector(a.type==='discard'?'#cards .card:last-child':a.type==='draw'?'.back':'#groups')||el('cards')
  const pos=target.getBoundingClientRect(),fly=document.createElement('div')
  fly.className='card ghost';fly.innerHTML=printCard(a.cards?.[0]||a.card||'back')
  const from={left:seat.x+seat.width/2-22+'px',top:seat.y+seat.height/2-31+'px'}
  const to={left:pos.x+pos.width/2-22+'px',top:pos.y+pos.height/2-31+'px'}
  fly.style.width='44px';document.body.append(fly)
  fly.animate(a.type==='draw'?[to,from]:[from,to],{duration:370,easing:'ease-out'}).onfinish=()=>fly.remove()
 }
 schedule()
}
function standings(){
 const scores=R.score(state)
 return '<table><tr><th>'+t('Player','ผู้เล่น')+'</th><th>'+t('Hand','ตานี้')+'</th><th>'+t('Total','รวม')+'</th></tr>'+
 state.hands.map((_,i)=>'<tr><td>'+name(i)+'</td><td>'+(i&&state.phase!=='end'?'—':scores[i])+'</td><td>'+state.totals[i]+'</td></tr>').join('')+'</table>'
}
function begin(previous){
 clearTimeout(timer);clear()
 if(!previous)invalid=false
 state=R.deal(Session.shuffle(),previous);persist();render();schedule()
}
function results(){
 const d=el('results'),final=state.round===4
 const result=state.down?name(state.winner)+t(' knocked',' น็อก'):t('Stock exhausted','กองจั่วหมด')
 d.innerHTML='<h2>'+result+'</h2>'+standings()+(final?'<p>'+t('Match winner · ','ผู้ชนะ · ')+R.players(state).map(name).join(' & ')+'</p>':'')+
 '<div class="buttons"><button id="next" class="primary">'+(final?t('New match','เกมใหม่'):t('Next hand','ตาถัดไป'))+'</button></div>'
 d.oncancel=e=>e.preventDefault()
 let confirmed=false
 el('next').onclick=()=>{
  if(final&&invalid&&!confirmed){
   confirmed=true
   el('next').textContent=t('Replace unreadable save?','แทนที่เกมที่อ่านไม่ได้?')
   return
  }
  d.close();begin(final?null:state)
 }
 d.showModal()
}
el('lang').onclick=()=>{data.locale=t('th','en');notice='';persist();render()}
el('panel').onclose=schedule
el('menu').onclick=()=>{
 clearTimeout(timer)
 const d=el('panel')
 d.innerHTML='<h2>Dummy · 0.4.1</h2>'+standings()+'<p>'+t('Draw or take a discard and all newer cards. Use the chosen card immediately with two or more cards already in hand.','จั่วหรือเก็บไพ่พร้อมใบที่ทิ้งตามมา ใช้ใบที่เก็บเข้าชุดกับไพ่ในมือเดิมอย่างน้อยสองใบ')+'</p><p>'+
 t('Play three or four equal ranks or a run of 3+ in one suit (ace high). After opening, add to any group. Keep one card to discard.','ลงไพ่แต้มเดียวกันสามหรือสี่ใบ หรือเรียงดอกเดียวกันอย่างน้อยสามใบ A สูงสุด เมื่อเกิดแล้วฝากได้ทุกชุด เหลือไพ่ทิ้งหนึ่งใบ')+'</p><p>'+
 t('Played cards count for you, held cards against you. Knock +50. Highest total after four hands wins.','ลงไพ่ได้แต้ม ไพ่ในมือหักแต้ม น็อก +50 แต้ม รวมสี่ตาใครแต้มสูงสุดชนะ')+'</p><p>2♣ Q♠ = 50 · A = 15 · 10–K = 10 · 2–9 = 5</p>'+
 (location.protocol==='file:'?'':'<a href="./index.html" download="Dummy.html">'+t('Download offline game','ดาวน์โหลดเกมออฟไลน์')+'</a>')+
 '<div class="buttons"><button id="restart">'+t('New match','เกมใหม่')+'</button><button id="close" class="primary">'+t('Resume','เล่นต่อ')+'</button></div>'
 el('close').onclick=()=>d.close()
 el('restart').onclick=()=>{
  el('restart').textContent=t('Replace saved match?','แทนที่เกมที่บันทึกไว้?')
  el('restart').onclick=()=>{d.close();begin(null)}
 }
 d.showModal()
}

let drag,suppress=false
main.addEventListener('click',e=>{if(suppress&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true)
main.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 suppress=false
 const b=e.target.closest('#hand button,#cards button')
 if(!human()||!b||b.disabled)return
 b.setPointerCapture(e.pointerId)
 const rect=b.getBoundingClientRect()
 drag={id:e.pointerId,b,c:b.dataset.card,hand:b.parentNode.id==='hand',x:e.clientX,y:e.clientY,rect}
})
function unmark(){main.querySelectorAll('.over,.target').forEach(b=>b.classList.remove('over','target'))}
main.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const a=drag
 if(!a.ghost){
  if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<6)return
  suppress=true;a.ghost=a.b.cloneNode(true);a.ghost.classList.add('ghost')
  Object.assign(a.ghost.style,{width:a.rect.width+'px',margin:'0'})
  document.body.append(a.ghost);a.b.classList.add('source')
 }
 Object.assign(a.ghost.style,{left:a.rect.left+e.clientX-a.x+'px',top:a.rect.top+e.clientY-a.y+'px'})
 unmark()
 const dst=document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand .card,#hand,.pack,#groups,#cards')
 if(dst&&dst!==a.b)dst.classList.add(dst.matches('.card')?'target':'over')
})
function drop(e){
 if(!drag||drag.id!==e.pointerId)return
 const a=drag;drag=null
 if(!a.ghost)return
 a.ghost.remove();a.b.classList.remove('source');unmark()
 if(e.type!=='pointerup'||!a.b.isConnected)return
 const dst=document.elementFromPoint(e.clientX,e.clientY)
 if(!dst)return
 const hand=dst.closest('#hand'),target=dst.closest('#hand .card'),pack=dst.closest('.pack')
 if(a.hand&&target){
  const h=state.hands[0],i=h.indexOf(a.c),j=h.indexOf(target.dataset.card)
  ;[h[i],h[j]]=[h[j],h[i]];persist();render()
 }else if(!a.hand&&hand){
  if(a.c)claim(a.c);else perform({type:'draw'})
 }else if(a.hand&&state.phase==='play'){
  if(dst.closest('#cards'))perform(state.hands[0].length===1?{type:'knock'}:{type:'discard',card:a.c})
  else if(dst.closest('#groups')){
   const list=moves().filter(x=>x.type==='meld'&&x.cards.includes(a.c))
   const meld=list.find(x=>same(x.cards,selected))
   if(meld)perform(meld)
   else if(pack)addCard(a.c,+pack.dataset.group)
   else if(list.length===1)perform(list[0])
   else {clear();notice=t('Select a complete group first.','เลือกไพ่ให้ครบชุดก่อน');render()}
  }
 }
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(ev,drop)
if(!ready&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  ready=true;status()
 }).catch(()=>status())
}
persist();render();schedule()
