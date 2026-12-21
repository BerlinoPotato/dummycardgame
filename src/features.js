let lastSeat=-1,toastTimer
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
 toast.hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2000)
 cue('turn')
}
function enhance(){
 el('organize').hidden=!state.hands[0].some(c=>!aside.includes(c))||!human()||state.phase!=='play'
 el('organize').textContent=t('Arrange','จัดชุด')

 document.querySelectorAll('.glow12').forEach(b=>b.classList.remove('glow12'))
 if(state.phase==='end'){el('announce').hidden=true;return}
 const seat=botLine?.i??state.seat
 const active=seat===0?el('who'):el('seat'+(seat-1))
 active.classList.add('glow12')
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
 d.innerHTML='<h2>'+t('Player names','ชื่อผู้เล่น')+'</h2><form>'+[0,1,2,3].map(i=>'<label>'+[t('You','คุณ'),'Pim','Nok','Bank'][i]+'<input maxlength="16" required></label>').join('')+'<div class="buttons"><button type="button">'+t('Cancel','ยกเลิก')+'</button><button class="primary">'+t('Save','บันทึก')+'</button></div></form>'
 const fields=[...d.querySelectorAll('input')]
 fields.forEach((b,i)=>{b.value=name(i);b.oninput=()=>b.setCustomValidity('')})
 d.querySelector('button').onclick=()=>d.close()
 d.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  for(const b of fields)if(!b.value.trim()||/[<>&"']/u.test(b.value)){b.setCustomValidity(t('Use letters or numbers','กรุณาใช้ตัวอักษรหรือตัวเลข'));b.reportValidity();return}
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
 table.insertAdjacentHTML('beforebegin',(blunder&&state.down?'<p class="oops">ทิ้งโง่ · '+name(blunder.i)+' '+blunder.card+' → '+name(state.winner)+'</p>':'')+'<div id="steps12"><ol>'+order.slice(0,3).map(item).join('')+'</ol><ul>'+item(order[3])+'</ul></div>')
 const b=button('',()=>{toggle(table.hidden);cue('open')},d.querySelector('.buttons'))
 function toggle(scorecard){
  table.hidden=!scorecard
  el('steps12').hidden=scorecard
  b.textContent=scorecard?t('Podium','อันดับ'):t('Scorecard','คะแนน')
 }
 toggle(!!review?.scorecard)
 el('next').before(b)
 if(!review)cue(blunder&&state.down?'oops':'victory')
}
