const tableSeats=[0,1,2,3]
const amount=n=>n>0?'+'+n:String(n)
const signedPoints=n=>amount(n)+t(' points',' คะแนน')
function ruleLabels(){
 return {
  unopened:t('Unopened loss','แพ้มืด'),dummy:t('Closing link','คว่ำดัมมี่'),closedSpeto:t('Closing Speto','คว่ำสเปโต'),
  win:t('Win','ชนะ'),head:t('Head','แต้มพิเศษหัว'),full:t('Full meld','ตีเต็ม'),link:t('Public link','ตีดัมมี่'),
  publicHead:t('Public Head','เกิดหัว'),publicSpeto:t('Public Speto','เกิดสเปโต'),reveal:t('Show both Spetos','โชว์สเปโตคู่'),
  assist:t('Head assist','ตีปี้หัว'),speto:t('Speto assist','ตีปี้สเปโต'),fool:t('Winning discard','ตีโง่'),
  hold:t('Held Speto','อมสเปโต'),dark:t('Dark win','ชนะมืด'),both:t('Both dark','มืดชนมืด'),
  suit:t('One suit','น็อคสี'),darkSuit:t('Dark suit','น็อคมืดสี'),stack:t('Combine deductions','หักคะแนนทุกกรณี'),
  played:t('Played','ลงไพ่'),held:t('Held','ไพ่ในมือ'),down:t('Face down','คว่ำน็อค')
 }
}
const commonKeys=['publicHead','publicSpeto','full','link','reveal','hold','fool']
document.addEventListener('input',e=>{
 const x=e.target,box=x.closest('#rates')
 if(!box)return
 const common=box.querySelector('[data-common]')
 if(!common)return
 if(x===common&&x.value!==''&&x.validity.valid){
  for(const k of commonKeys)box.querySelector('[name="'+k+'"]').value=x.value
 }else if(commonKeys.includes(x.name))common.value=''
})
function rates(prices,locked=false){
 const labels=ruleLabels()
 const each=t('points each','คะแนนต่อคน'),picker=t('points to picker','คะแนนให้ผู้เก็บ')
 const unit={win:each,publicHead:each,publicSpeto:each,reveal:each,head:t('card points','แต้มไพ่'),full:each,link:each,assist:picker,
  speto:t('points × 3 to picker','คะแนน × 3 ให้ผู้เก็บ'),fool:t('points to winner','คะแนนผู้ชนะเท่านั้น'),hold:each}
 const shared=R.scoring.isShared(prices)
 const order=shared?['win',...commonKeys,'stack','head','dark','both','suit','darkSuit']:Object.keys(R.scoring.defaults)
 const amount=commonKeys.every(k=>prices[k]===prices.publicHead)?prices.publicHead:''
 const common=shared&&!locked?'<label class="commonPrice">'+t('Set next seven','ตั้ง 7 รายการถัดไป')+
  '<input data-common type="number" inputmode="numeric" min="0" max="9999" value="'+amount+'"></label>':''
 const headings=shared?{
  win:t('Base points per player','คะแนนพื้นฐานต่อคน'),
  reveal:t('Special points per player','คะแนนพิเศษต่อคน'),
  head:t('Card points','คะแนนไพ่')
 }:{}
 if(shared)Object.assign(unit,{
  win:t('Losers → winners','ผู้แพ้ → ผู้ชนะ'),
  publicHead:t('Others → player','คนอื่น → ผู้เกิดหัว'),publicSpeto:t('Others → player','คนอื่น → ผู้เกิดสเปโต'),
  full:t('Discarder → others','ผู้ทิ้ง → คนอื่น'),link:t('Discarder → others','ผู้ทิ้ง → คนอื่น'),
  reveal:t('Others → player','คนอื่น → ผู้โชว์'),hold:t('Holder → others','ผู้ถือ → คนอื่น')})
 return '<div id="rates">'+order.map(k=>{
  if(k==='fool'&&R.scoring.isShared(prices)){
   const disabled=locked?' disabled':''
   return '<div class="foolRate"><span>'+labels.fool+'</span>'+
    '<select name="foolAll" aria-label="'+t('Who scores on a winning discard','ผู้ได้คะแนนจากตีโง่')+'"'+disabled+'>'+
    '<option value="winner">'+t('Winner','ผู้ชนะเท่านั้น')+'</option>'+
    '<option value="all"'+(prices.foolAll?' selected':'')+'>'+t('All others','ผู้เล่นอื่นทุกคน')+'</option></select>'+
    '<span>'+t('points','คะแนน')+'</span><input name="fool" aria-label="'+t('Winning discard points per player','คะแนนตีโง่ต่อคน')+
    '" required type="number" inputmode="numeric" min="0" max="9999" value="'+prices.fool+'"'+disabled+'></div>'
  }
  const scope=shared&&k==='dark'?'<label class="scope"><span>'+t('Dark win multiplier applies to','น็อคมืด คูณคะแนนส่วนไหน')+'</span>'+
   '<select name="darkBonuses"'+(locked?' disabled':'')+'><option value="win">'+t('Win only','เฉพาะค่าชนะ')+'</option>'+
   '<option value="all"'+(prices.darkBonuses?' selected':'')+'>'+t('Win + all bonuses','ค่าชนะและโบนัสทุกใบ')+'</option></select></label>':''
  const multi=!unit[k]&&k!=='stack'
  return (headings[k]?'<h3>'+headings[k]+'</h3>':'')+(k==='publicHead'?common:'')+(k==='dark'?'<h3>'+t('Knock · losers → winner · 1 = off','น็อค · ผู้แพ้ → ผู้ชนะ · 1 = ปิด')+'</h3>':'')+
   '<label><span>'+labels[k]+(unit[k]?' · '+unit[k]:multi?' ×':'')+'</span><input name="'+k+'" '+(locked?'disabled ':'')+
   (k==='stack'?'type="checkbox" '+(prices[k]?'checked':''):'required type="number" inputmode="numeric" min="'+(multi?1:0)+'" max="'+(multi?16:9999)+'" value="'+prices[k]+'"')+'></label>'+scope
 }).join('')+(shared?'<p>'+t('On new hands, opening three queens without Q♠ or three twos without 2♣ makes you pay everyone’s share if another player adds that Speto before the hand ends. Runs keep the one-lap limit.','ตาใหม่ หากเปิดตองแหม่มขาวหรือตองสองขาวแล้วคนอื่นฝาก Q♠ หรือ 2♣ ที่ขาด ผู้เปิดจ่ายแทนทุกคนจนจบตา ชุดเรียงยังจำกัดหนึ่งรอบ')+'</p><p>'+t('For a Head or Speto assist, only the assisting player loses points. They pay the sum of the shares after any Dark win multipliers.','กรณีตีปี้หัวหรือตีปี้สเปโต หักคะแนนเฉพาะผู้ตีปี้ โดยรวมยอดของคู่แข่งแต่ละคนหลังคิดตัวคูณน็อคมืดแล้ว')+'</p>':'')+'</div>'
}
function readRates(container){
 const values={}
 for(const x of container.querySelectorAll('input[name],select[name=foolAll],select[name=darkBonuses]')){
  values[x.name]=x.tagName==='SELECT'?x.value==='all':x.type==='checkbox'?x.checked:x.valueAsNumber
 }
 return values
}
function seatingOption(randomSeats,locked=false){
 return '<label>'+t('Shuffle seats between hands','สลับที่นั่งทุกตา')+
  '<input id="randomSeats" type="checkbox"'+(randomSeats?' checked':'')+(locked?' disabled':'')+'></label>'
}
function setupTable(prices=R.scoring.isShared(state.prices)?state.prices:R.scoring.sharedDefaults,randomSeats=true){
 const d=el('opening')
 const drawHTML=d.innerHTML
 d.classList.add('sheet')
 d.innerHTML='<h2 id="drawTitle">'+t('Table rules','กติกาโต๊ะ')+'</h2><form><div class="buttons"><span>'+t('0 = off','0 = ปิด')+'</span><button type="button" id="setupLang">'+t('ไทย','EN')+'</button></div>'+
  displaySettings()+seatingOption(randomSeats)+rates(prices)+'<div class="buttons"><button class="primary" id="startTable">'+t('Start','เริ่มเกม')+'</button></div></form>'
 guideButton()
 const form=d.querySelector('form')
 const shuffle=form.querySelector('#randomSeats')
 d.oncancel=e=>e.preventDefault()
 el('setupLang').onclick=()=>{
  if(!form.reportValidity())return
  const values=readRates(form)
  data.locale=t('th','en');d.close();d.innerHTML=drawHTML;setupTable(values,shuffle.checked)
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const values=readRates(form)
  if(!R.scoring.valid(values))return
  d.close();d.classList.remove('sheet');d.innerHTML=drawHTML;openingDraw(values,shuffle.checked)
 }
 Room.entry(d.querySelector('.buttons'))
 d.showModal();d.scrollTop=0
}
function showRates(d,prices,back,randomSeats=state.randomSeats){
 d.classList.add('sheet')
 d.innerHTML='<h2>'+t('Table rules','กติกาโต๊ะ')+'</h2>'+seatingOption(randomSeats,true)+rates(prices,true)+'<div class="buttons"></div>'
 button(t('Back','กลับ'),back,d.lastChild).id='returnMenu'
 d.scrollTop=0
}
function tableHistory(d,back,archive=null){
 const book=archive===null?{names:tableSeats.map(name),history:data.history,prices:state.prices}:data.archives[archive]
 const {names,history,prices}=book
 const again=()=>tableHistory(d,back,archive)
 d.classList.add('sheet')
 d.innerHTML='<h2>'+t('History','ประวัติ')+' · '+history.length+'</h2><table><tr>'+
  [t('Player','ชื่อ'),t('Wins','ชนะ'),t('Dark','มืด'),t('Cards','ไพ่'),t('Net points','คะแนนสุทธิ')].map(x=>'<th>'+x+'</th>').join('')+'</tr>'+
  tableSeats.map(i=>{
   const wins=history.filter(r=>r.winners.includes(i)),total=k=>history.reduce((n,r)=>n+r[k][i],0)
   return '<tr>'+[names[i],wins.length,wins.filter(r=>r.dark).length,total('scores'),signedPoints(total('net'))].map(v=>'<td>'+v+'</td>').join('')+'</tr>'
  }).join('')+'</table><div class="buttons"></div><div class="hands"></div>'
 const controls=d.querySelector('.buttons'),list=d.lastChild
 button(t('Back','กลับ'),back,controls)
 button(t('Rules','กติกา'),()=>showRates(d,prices,again,archive===null?state.randomSeats:book.randomSeats===true),controls)
 for(const r of history.slice().reverse()){
  const label=t('Hand ','ตาที่ ')+r.round+' · '+r.winners.map(i=>names[i]).join(' & ')+(r.dark?' · '+t('Dark','มืด'):'')
  const current=archive===null&&d===el('results')&&r.round===state.round
  button(label,()=>current?tableResults():receipt(d,r,names,again),list).id='hand'+r.round
 }
 if(archive===null)data.archives.forEach((a,i)=>{
  button(t('Session ','ชุดที่ ')+(i+1)+' · '+a.history.length+t(' hands',' ตา'),()=>tableHistory(d,again,i),list).id='archive'+i
 })
 d.scrollTop=0
}
function receiptCard(c){
 const rank=c.slice(0,-1),suit=c.at(-1)
 const classes='receiptCard'+(rank==='10'?' ten':'')+(/[♥♦]/u.test(suit)?' redSuit':'')
 return '<span class="'+classes+'"><span>'+rank+'</span><span>'+suit+'</span></span>'
}
const receiptCards=cards=>cards.map(receiptCard).join(' ')
function setupReceiptActions(d,controls){
 const body=d.querySelector('#receipt')
 d.prepend(body.querySelector('h2'))
 body.tabIndex=0
 body.setAttribute('aria-label',t('Hand summary','สรุปผล'))
 const rows=[...body.querySelectorAll('details')]
 if(!rows.length)return
 const more=button('',()=>{
  // Keep the first visible row in place when earlier rows change height.
  const prior=body.scrollTop
  const atEnd=prior>0&&body.scrollHeight-body.clientHeight-prior<=1
  const top=body.getBoundingClientRect().top
  const anchor=rows.find(row=>row.getBoundingClientRect().bottom>top)
  const y=anchor?.offsetTop
  const open=!rows.every(row=>row.open)
  for(const row of rows)row.open=open
  if(atEnd)body.scrollTop=body.scrollHeight
  else if(anchor)body.scrollTop=prior+anchor.offsetTop-y
  sync()
 },controls)
 function sync(){
  const expanded=rows.every(row=>row.open)
  more.textContent=expanded?t('Less','ย่อ'):t('Details','รายละเอียด')
  more.setAttribute('aria-expanded',String(expanded))
 }
 more.id='receiptDetails'
 more.setAttribute('aria-controls','receipt')
 for(const row of rows)row.ontoggle=sync
 sync()
}
function netLabel(n){return signedPoints(n)}
function moneyClass(n){return n<0?'debit':n>0?'credit':'even'}
function paymentGroups(transfers,seat){
 const rows=[]
 for(const e of transfers){
  // Discards and held cards deduct from one player. Awards and wins add to one.
  // Room history lacks event identity, so leave its entries separate.
  const singleFrom=['hold','full','link','fool'].includes(e.kind)
  const key=JSON.stringify([e.kind,e.turn,singleFrom?e.from:e.to,e.cards,e.card,e.source,e.cover,e.amount,e.factor,e.waived])
  const match=e.cards&&rows.find(g=>g.key===key&&!(singleFrom?g.targets.includes(e.to):g.payers.includes(e.from)))
  if(match){
   if(singleFrom)match.targets.push(e.to)
   else match.payers.push(e.from)
  }else rows.push({key,event:e,payers:[e.from],targets:[e.to]})
 }
 return rows.filter(g=>g.payers.includes(seat)||g.targets.includes(seat))
}
const spetoName=c=>t('',c==='Q♠'?'แหม่มใหญ่ ':c==='2♣'?'สองใหญ่ ':'')
function paymentText(e,payers,names,targets=[e.to]){
 const from=payers.map(i=>names[i]).join(' · '),to=names[e.to]
 const label=ruleLabels(),award=['publicHead','publicSpeto'].includes(e.kind)
 const covered=award&&(e.cover===undefined?e.factor>1:!!e.cover)
 const linked=covered&&e.kind==='publicSpeto'&&e.source==='add'&&e.card&&R.scoring.linkTarget(e.cover)===e.card
 const win=['win','dark','both','suit','darkSuit'].includes(e.kind)
 const card=linked?null:covered?e.cover:award?e.card:win||e.kind==='unopened'||e.kind==='reveal'?null:e.cards?.[0]
 const special=e.kind==='publicSpeto'?e.card:e.kind==='hold'?card:null
 const extra=R.scoring.special(special)?(spetoName(special)+(e.cards&&card===special?'':special)).trim():''
 const title=covered?label[e.kind==='publicHead'?'assist':'speto']:
  e.kind==='publicSpeto'&&extra?t(label.publicSpeto,'เกิด'):
  e.kind==='hold'&&extra?t(label.hold,'อม'):label[e.kind]
 const action=title+(extra?' '+extra:'')
 const actor=['dummy','closedSpeto'].includes(e.kind)||win||e.kind==='reveal'||award&&!covered?to:from
 const cause=linked?t(from+' enabled '+to+' to link '+e.card,from+' ถูกฝากสเปโต '+spetoName(e.card)+e.card):
  e.kind==='fool'?from+' '+label.fool:
  e.kind==='win'?t(to+' won',to+' ชนะ'):actor+t(' · ',' ')+action
 const delta=e.waived?0:e.amount
 const changes=payers.map(i=>names[i]+' '+amount(-delta*targets.length))
  .concat(targets.map(i=>names[i]+' '+amount(delta*payers.length)))
 return {cause,card:R.deck.includes(card)&&e.cards?.includes(card)?card:null,direction:changes.join(' · ')}
}
function paymentBalance(r,seat){
 const sum=key=>r.transfers.reduce((n,x)=>n+(!x.waived&&x[key]===seat?x.amount:0),0)
 return '<div class="balance"><b class="credit"><small>'+t('Points added','คะแนนเพิ่ม')+'</small>'+signedPoints(sum('to'))+
  '</b><b class="debit"><small>'+t('Points deducted','คะแนนลด')+'</small>'+signedPoints(-sum('from'))+
  '</b><b class="'+moneyClass(r.net[seat])+'"><small>'+t('Net points','คะแนนสุทธิ')+'</small>'+netLabel(r.net[seat])+'</b></div>'
}
function netChart(body,r,names,openSeat){
 const section=document.createElement('section')
 section.id='netChart'
 section.innerHTML='<h3>'+t('Net points','คะแนนสุทธิ')+'</h3><div class="netPlot"></div>'
 const scale=Math.max(1,...r.net.map(Math.abs))
 r.net.forEach((value,i)=>{
  const col=button('',()=>openSeat(i),section.lastChild,'netCol '+moneyClass(value))
  const text=amount(value)
  col.style.setProperty('--length',Math.abs(value)/scale*36+'%')
  col.innerHTML='<span class="netTrack"><span class="netFill"></span><b></b></span><span class="netName"></span>'
  const label=col.querySelector('b')
  label.textContent=text
  // Fit signed numbers to each column without shortening the amount.
  label.style.fontSize='min(1em,'+(150/text.length)+'cqw)'
  col.lastChild.textContent=names[i]
  col.setAttribute('aria-label',names[i]+' '+signedPoints(value))
 })
 body.append(section)
}
function receiptBreakdown(r,names,seat,out){
 const label=ruleLabels()
 function row(title,n,why,value=''){
  return '<details><summary><span>'+title+'</span><b class="'+(value?moneyClass(n):n<0?'loss':'')+'">'+(value||amount(n))+'</b></summary><p>'+why+'</p></details>'
 }
 const lines=r.lines[seat].map(l=>{
  const values=l.cards.map(c=>receiptCard(c)+' '+amount(l.kind==='held'?-R.points(c):c===l.head?l.points-R.sum(l.cards.filter(x=>x!==c)):R.points(c))).join(' · ')
  const why=l.kind==='head'?receiptCard(l.cards[0])+' → '+receiptCards(l.group):l.kind==='down'?receiptCard(l.cards[0]):values+
   (l.group&&l.group.length!==l.cards.length?' → '+receiptCards(l.group):'')
  return row(l.kind==='played'?receiptCards(l.cards):label[l.kind],l.points,why)
 }).join('')
 const payments=paymentGroups(r.transfers,seat).map(({event:e,payers,targets})=>{
  const {cause,card}=paymentText(e,payers,names,targets)
  const paid=payers.includes(seat),count=paid?targets.length:payers.length
  const n=e.waived?0:e.amount*count*(paid?-1:1)
  const others=paid?targets:payers
  const direction=(paid?t('Paid to ','จ่ายให้ '):t('From ','รับจาก '))+(others.length===names.length-1?t('everyone','ทุกคน'):others.map(i=>names[i]).join(', '))
  const title='<strong>'+cause+(card?' '+receiptCard(card):'')+'</strong><small>'+direction+'</small>'
  const factor=e.factor*count
  const why=(e.turn!==undefined?t('Turn ','รอบ ')+e.turn+' · ':'')+receiptCards(e.cards)+
   (e.waived?' · '+t('No change','คะแนนไม่เปลี่ยน'):factor>1?' · '+signedPoints((paid?-1:1)*e.amount/e.factor)+' × '+factor:'')
  return row(title,n,why,signedPoints(n))
 }).join('')
 return '<div class="people"></div>'+paymentBalance(r,seat)+
  '<h3><span>'+t('Score breakdown','รายละเอียดคะแนน')+'</span></h3>'+(payments||'—')+
  (out?'':'<h3><span>'+t('Card points','คะแนนไพ่')+' · '+r.scores[seat]+'</span></h3>'+lines)
}
function receipt(d,r,names,back,seat=back?r.winners[0]:null){
 const label=ruleLabels(),won=r.winners.map(i=>names[i]).join(' & ')
 const out=r.lines.some(ls=>ls.some(l=>l.kind==='down'))
 const cards=r.lines[r.winners[0]].filter(l=>l.kind==='played').flatMap(l=>l.cards)
 d.classList.add('sheet')
 d.innerHTML='<div id="receipt"><h2>'+won+' · '+(r.dark?label.dark:t('WIN','ชนะ'))+'</h2><p class="reason">'+t('Hand ','ตาที่ ')+r.round+' · '+
  (out?t('First out','ไพ่หมดก่อน'):t('Stock exhausted','กองจั่วหมด'))+'</p><div class="winning">'+cards.map(c=>printCard(c)).join('')+
  '</div></div><div class="buttons"></div>'
 const body=d.querySelector('#receipt')
 function openSeat(i){
  receipt(d,r,names,back,i)
  d.querySelectorAll('.people button')[i].focus()
 }
 if(seat===null)netChart(body,r,names,openSeat)
 else{
  if(!back)button(t('‹ Summary','‹ สรุปผล'),()=>{
   receipt(d,r,names)
   d.querySelectorAll('.netCol')[seat].focus()
  },body).id='backToNet'
  body.insertAdjacentHTML('beforeend',receiptBreakdown(r,names,seat,out))
  const tabs=body.querySelector('.people')
  names.forEach((n,i)=>{
   const b=button(n,()=>openSeat(i),tabs)
   b.setAttribute('aria-pressed',i===seat)
  })
 }
 const controls=d.lastChild
 if(back)button(t('Back','กลับ'),back,controls)
 else{
  setupReceiptActions(d,controls)
  if(d===el('results')){
   addTableButton(d,d.querySelector('h2'))
   replayButton(d.querySelector('h2'))
   speaker(d.querySelector('h2'),'summarySound')
  }
  button(t('History','ประวัติ'),()=>tableHistory(d,()=>tableResults()),controls).id='history'
  button((state.round>=100?t('New session','เริ่มชุดใหม่'):t('Next hand','ตาถัดไป')),()=>{d.close();d.replaceChildren();begin(state)},controls,'primary').id='next'
 }
 d.scrollTop=0
}
function tableResults(){
 const d=el('results')
 d.className='sheet';d.oncancel=e=>e.preventDefault()
 receipt(d,data.history[state.round-1]||R.scoring.receipt(state),tableSeats.map(name))
 if(!d.open)d.showModal()
}

// Only the last uninterrupted turn is public here. Old saves can lack a replay.
function lastPlays(s,film){
 const plays=[]
 if(!s.down)return plays
 if(s.wasDark)return s.groups.flatMap(g=>{
  const cards=g.cards.filter((_,i)=>g.owners[i]===s.winner)
  return cards.length?[cards]:[]
 })
 if(film?.round!==s.round||!Array.isArray(film.steps))return plays
 for(let i=film.steps.length-1;i>=0;i--){
  const step=film.steps[i]
  if(step?.seat!==s.winner||!Array.isArray(step.moves))break
  for(const m of [...step.moves].reverse()){
   if(m.type==='draw'||m.type==='discard')return plays
   if(m.type==='add')plays.unshift([m.card])
   if(m.type==='take'||m.type==='meld')plays.unshift(m.cards)
   if(m.type==='take')return plays
  }
 }
 return plays
}
function winningTable(){
 const r=data.history[state.round-1]||R.scoring.receipt(state)
 const won=r.winners.map(i=>name(i)).join(' & ')
 const a=document.createElement('section')
 a.id='endReview'
 const down=state.down
 const dummy=down&&state.groups.some(g=>R.fits(g.cards,down))
 const special=down&&R.scoring.special(down)
 const closing=dummy&&!special?t('Closed with a Dummy ','คว่ำมี้ '):t('Closed with ',special?'คว่ำ':'คว่ำด้วย ')
 const reason=down?[
  r.dark?t('Dark knock','น็อคมืด'):'',
  !r.dark||special||dummy?closing+spetoName(down)+down+(dummy&&special?t(' and made a Dummy',' และเป็นดัมมี่ด้วย'):''):''
 ].filter(Boolean).join(' · '):r.scores[r.winners[0]]+t(' card points',' แต้ม')
 const faceUp=c=>R.deck.includes(c)?printCard(c).replace('alt=""','alt="'+c+'"'):''
 const plays=lastPlays(state,data.latestReplay)
 const shown=plays.filter(Array.isArray).map(cards=>'<div class="last"><div class="shown">'+cards.map(faceUp).join('')+'</div></div>').join('')
 const cards=down?'<div class="exposed">'+shown+'<div class="closing"><div class="shown">'+faceUp(down)+'</div>'+t('Closing','ไพ่คว่ำ')+'</div></div>':''
 a.innerHTML='<div class="endhead"></div><div id="winningPlay"><h2></h2><p></p>'+cards+'<div class="endbuttons"></div></div>'
 a.querySelector('h2').textContent=won+(r.winners.length>1?t(' tie',' เสมอ'):t(' wins','ชนะ'))
 a.querySelector('p').textContent=reason
 document.body.append(a)
 const toggle=button('',()=>{a.classList.toggle('minimized');sync()},a.firstChild)
 toggle.id='inspect'
 toggle.setAttribute('aria-controls','winningPlay')
 function sync(){
  const hide=a.classList.contains('minimized')
  toggle.setAttribute('aria-expanded',String(!hide))
  toggle.textContent=hide?won+t(' · Winning hand',' · ดูไพ่ชนะ'):t('Collapse','ย่อ')
  toggle.insertAdjacentHTML('beforeend','<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7l6 6 6-6"/></svg>')
 }
 sync()

 speaker(a.firstChild,'finishSound')
 const actions=a.querySelector('.endbuttons')
 button(t('Summary','สรุปผล'),()=>{a.remove();tableResults()},actions,'primary').id='toChart'
 button((state.round>=100?t('New session','เริ่มชุดใหม่'):t('Next hand','ตาถัดไป')),()=>{a.remove();begin(state)},actions).id='goNext'
}
