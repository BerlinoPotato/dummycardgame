let lastSeat=-1,toastTimer
const soundGroups={
 Hand:['select','lift','insert','keep','group','split'],
 Play:['deal','draw','take','meld','add','discard','reveal','knock'],
 Alerts:['turn','penalty','victory','oops'],
 Menu:['open','zoom','scroll','rename']
}
const soundTypes=Object.values(soundGroups).flat()
const modes=['Wood','Paper','Bell','Off']
function soundChoices(saved){
 const defaults={Hand:'Wood',Play:'Paper',Alerts:'Bell',Menu:'Wood'}
 for(const group in defaults)if(modes.includes(saved?.[group]))defaults[group]=saved[group]
 return defaults
}
function playSound(type,count){
 type=({place:'insert',save:'keep',back:'open'})[type]||type
 const group=Object.keys(soundGroups).find(k=>soundGroups[k].includes(type))
 const mode=voices[group]
 if(!mode||mode==='Off')return
 if(mode==='Bell'&&melodies[type])return melody(type)
 if(mode==='Paper'&&['deal','draw','take','meld'].includes(type))return paper(type,count)
 const i=soundTypes.indexOf(type),time=ctx.currentTime
 const end=time+(mode==='Bell'?.31:mode==='Wood'?.1:.15)
 const gain=ctx.createGain(),osc=ctx.createOscillator()
 const hz=(mode==='Bell'?570:mode==='Wood'?320:200)*Math.pow(1.055,i)
 osc.type=mode==='Bell'?'sine':mode==='Wood'?'triangle':'sawtooth'
 osc.frequency.setValueAtTime(hz,time)
 osc.frequency.exponentialRampToValueAtTime(hz*(i%2?.54:1.44),end)
 gain.gain.setValueAtTime(.0001,time)
 gain.gain.exponentialRampToValueAtTime(mode==='Paper'?.034:.12,time+.007)
 gain.gain.exponentialRampToValueAtTime(.0001,end)
 osc.connect(gain).connect(ctx.destination);osc.start(time);osc.stop(end)
 if(type==='deal')trackDealSound(osc)
}
function soundLabel(type){
 const labels={
  select:t('Select','เลือก'),lift:t('Lift','ยก'),insert:t('Insert','แทรก'),keep:t('Keep','เก็บไว้'),group:t('Group','จัดกลุ่ม'),split:t('Split','แยก'),
  deal:t('Deal','แจก'),draw:t('Draw','จั่ว'),take:t('Take','เก็บ'),meld:t('Meld','เกิด'),add:t('Lay off','ฝาก'),discard:t('Discard','ทิ้ง'),
  head:t('Turn up Head','เปิดไพ่หัว'),reveal:t('Show pair','โชว์คู่'),knock:t('Knock','น็อค'),turn:t('Turn','ถึงตา'),penalty:t('Deduction','หักคะแนน'),
  victory:t('Win','ชนะ'),oops:t('Winning discard','ตีโง่'),open:t('Open','เปิด'),zoom:t('Zoom','ขยาย'),scroll:t('Scroll','เลื่อน'),rename:t('Rename','เปลี่ยนชื่อ')
 }
 return labels[type]
}
function soundButton(parent){
 const title=t('Action sounds','เสียงการเล่น')
 button(title,()=>{
  const d=document.createElement('dialog')
  d.id='sounds';document.body.append(d)
  const h=document.createElement('h2')
  h.textContent=title;d.append(h)
  const master=button('',()=>{
   el('sound').click();speakerIcon(master)
   if(Room.active)Lobby.home()
  },d)
  master.id='master';speakerIcon(master)
  const names={Hand:'ในมือ',Play:'เล่นไพ่',Alerts:'แจ้งเตือน',Menu:'เมนู'}
  for(const [group,types] of Object.entries(soundGroups)){
   const row=document.createElement('section'),label=document.createElement('label'),select=document.createElement('select')
   label.textContent=t(group,names[group]);label.append(select);row.append(label)
   select.dataset.sound=group
   modes.forEach((m,i)=>select.add(new Option(t(m,['ไม้','กระดาษ','ระฆัง','ปิด'][i]),m)))
   select.value=voices[group]
   select.onchange=()=>{voices[group]=select.value;persist();cue(types[0])}
   for(const type of types)button(soundLabel(type),()=>cue(type,3),row).dataset.tone=type
   d.append(row)
  }
  button(t('Done','เสร็จ'),()=>d.close(),d,'primary').id='soundsDone'
  d.onclose=()=>d.remove();d.showModal()
 },parent).id='actionSounds'
}
const melodies={turn:[523,659],lift:[410,510],open:[550,730],place:[660,880],group:[523,659,784],save:[740,990],scroll:[360],oops:[490,330,248,174],victory:[523,659,784,1047,988,1047],rename:[600,745],back:[480,380]}
function melody(id){
 const speed=id==='oops' ? .145 : id==='victory' ? .115 : .065
 melodies[id].forEach((hz,i)=>{
  const start=ctx.currentTime+i*speed,end=start+speed*1.7,o=ctx.createOscillator(),g=ctx.createGain()
  o.type=id==='oops'?'triangle':'sine';o.frequency.setValueAtTime(hz,start)
  if(id==='oops')o.frequency.exponentialRampToValueAtTime(hz*.63,end)
  g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(id==='oops' ? .13:.067,start+.01);g.gain.exponentialRampToValueAtTime(.001,end)
  o.connect(g).connect(ctx.destination);o.start(start);o.stop(end)
 })
}
function announce(){
 const i=state.seat,toast=el('announce')
 lastSeat=i
 toast.textContent=i===0&&!aliases[0]?t('Your turn','ตาคุณ'):name(i)+t('’s turn',' · ถึงตาเล่น')
 toast.hidden=i===0
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2000)
 cue('turn')
}
function enhance(){

 main.classList.toggle('inviteTurn',human()&&!beforeHead())
 document.querySelectorAll('.glow12').forEach(b=>b.classList.remove('glow12'))
 if(state.phase==='end'||beforeHead()){el('announce').hidden=true;return}
 const seat=botLine?.i??state.seat
 const active=seat===0?el('who'):el('seat'+(seat-1))
 if(seat)active.classList.add('glow12')
 if(!botLine&&lastSeat!==seat&&!el('opening').open&&!main.inert)announce()
 refreshArrows()
}
function refreshArrows(){
 for(const rail of document.querySelectorAll('.rack,#shelf')){
  const host=rail.parentElement
  if(!rail.id||!host)continue
  const key=rail.id
  function update(){
   const y=rail.scrollHeight>rail.clientHeight+3&&rail.scrollWidth<=rail.clientWidth+3
   const pos=y?rail.scrollTop:rail.scrollLeft,len=y?rail.clientHeight:rail.clientWidth,range=(y?rail.scrollHeight:rail.scrollWidth)-len
   for(const direction of [-1,1]){
    const id=key+(direction<0?'Prev':'More')
    let a=el(id)
    if(!a){
     a=button('',()=>{},host,'arrow12');a.id=id
    }
    a.hidden=!len||(direction<0?pos<=2:pos>=range-2)
    a.textContent=y?(direction<0?'↑':'↓'):(direction<0?'‹':'›')
    a.setAttribute('aria-label',direction<0?t('Previous sets','ชุดก่อนหน้า'):t('More sets','ชุดถัดไป'))
    a.style.left=(direction<0?rail.offsetLeft:rail.offsetLeft+rail.clientWidth-31)+'px'
    a.style.top=(rail.offsetTop+rail.clientHeight*.5-15)+'px'
    a.onclick=()=>{cue('scroll');rail.scrollBy({[y?'top':'left']:direction*len*.72,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
   }
  }
  rail.onscroll=update;update()
 }
}
window.addEventListener('resize',()=>{refreshArrows()})
function editNames(){
 clearTimeout(timer);const d=el('rename')
 d.classList.add('clubProfileEditor')
 d.innerHTML='<h2>'+t('Profile, Badge & Status','โปรไฟล์ สีป้าย & สถานะ')+'</h2><form><div class="profileBody">'+[0,1,2,3].map(i=>'<label class="profileName">'+[t('You','คุณ'),t('Pim','พิม'),t('Nok','นก'),t('Bank','แบงก์')][i]+'<input data-name-index="'+i+'" maxlength="16" required></label>').join('')+'</div><div class="buttons"><button type="button" data-profile-cancel>'+t('Cancel','ยกเลิก')+'</button><button class="primary">'+t('Save','บันทึก')+'</button></div></form>'
 const fields=[...d.querySelectorAll('[data-name-index]')]
 const statusLabel=document.createElement('label')
 statusLabel.textContent=t('Status','สถานะ')
 const status=document.createElement('input');status.maxLength=32;status.value=clubStatus()
 status.id='profileStatus';statusLabel.append(status)
 const body=d.querySelector('.profileBody');body.prepend(statusLabel)
 const suggestions=document.createElement('div');suggestions.className='quickStatus'
 for(const text of (data.locale==='th'?['วันนี้มือขึ้น','อย่าทิ้งโง่นะ','เล่นชิลๆ','สายน็อคมืด']:['Feeling lucky','No fool discards!','Just chilling','Dark knock fan'])){
  const item=button(text,()=>{status.value=text;status.focus()},suggestions)
  item.type='button'
 }
 statusLabel.after(suggestions)
 const colors=fields.map((field,seat)=>{
  const group=document.createElement('fieldset')
  group.setAttribute('aria-label',field.parentNode.textContent+' · '+t('Badge color','สีป้าย'))
  const value=clubSeatColor(seat)
  field.style.backgroundColor=value
  for(const [i,color] of clubPalette.entries()){
  const label=document.createElement('label'),radio=document.createElement('input')
  radio.name=seat?'seatColor'+seat:'seatColor';radio.type='radio';radio.value=color;radio.checked=color===value
  radio.onchange=()=>field.style.backgroundColor=color
  radio.setAttribute('aria-label',t(['Lilac','Pink','Mint','Sky','Cream','Peach'][i],['ม่วง','ชมพู','มิ้นต์','ฟ้า','ครีม','พีช'][i]))
  label.style.backgroundColor=color;label.append(radio);group.append(label)
  }
  group.className='profileColors';field.parentNode.before(group)
  return group
 })
 fields.forEach((b,i)=>{b.value=name(i);b.oninput=()=>b.setCustomValidity('')})
 d.querySelector('[data-profile-cancel]').onclick=()=>d.close()
 d.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  for(const b of fields)if(!b.value.trim()||/[<>&"']/u.test(b.value)){b.setCustomValidity(t('Use letters or numbers','กรุณาใช้ตัวอักษรหรือตัวเลข'));b.reportValidity();return}
  const seatColors=colors.map(group=>group.querySelector(':checked').value)
  try{localStorage.setItem('dummy.v2.profile',JSON.stringify({status:status.value.trim(),pastelColor:seatColors[0],seatColors}))}catch{}
  aliases=fields.map((b,i)=>b.value.trim()===defaultName(i)?'':b.value.trim());d.close();persist();cue('rename');render()
 }
 d.onclose=schedule;d.showModal()
}
function showResults(d,final,review){
 const blunder=state.winningPickup
 const points=final?state.totals:R.score(state)
 const order=[0,1,2,3].sort((a,b)=>points[b]-points[a])
 const rank=i=>order.findIndex(j=>points[j]===points[i])+1
 const item=i=>'<li data-rank="'+rank(i)+'"><b>#'+rank(i)+'</b>'+(i?'<img alt="" src="'+portrait(i-1)+'">':'<span class="me12">♠</span>')+'<strong>'+name(i)+'</strong><em>'+points[i]+' <small>'+t('pts','แต้ม')+'</small></em></li>'
 const heading=final?t('Final results','ผลการแข่งขัน'):t('Hand ','ตาที่ ')+state.round
 const winners=final?order.filter(i=>rank(i)===1):state.down?[state.winner]:[]
 const text=winners.length?winners.map(name).join(' & ')+' · WIN':t('Stock exhausted','กองจั่วหมด')
 d.classList.add('pod12')
 d.querySelector('h2').innerHTML=heading+'<small>'+text+'</small>'
 const table=d.querySelector('table');table.hidden=true
 table.insertAdjacentHTML('beforebegin','<div id="steps12"><ol>'+order.slice(0,3).map(item).join('')+'</ol><ul>'+item(order[3])+'</ul></div>')
 if(blunder&&state.down){
  const line=winningDiscardLine({winners:[state.winner],winningDiscard:{from:blunder.i,card:blunder.card},transfers:[]},tableSeats.map(name))
  if(line)d.querySelector('#steps12').before(line)
 }
 const b=button('',()=>{toggle(table.hidden);cue('open')},d.querySelector('.buttons'))
 function toggle(scorecard){
  table.hidden=!scorecard
  el('steps12').hidden=scorecard
  b.textContent=scorecard?t('Podium','อันดับ'):t('Scorecard','คะแนน')
 }
 toggle(!!review?.scorecard)
 el('next').before(b)
}
