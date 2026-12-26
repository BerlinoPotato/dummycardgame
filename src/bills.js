// Display preferences never change the table's agreed rates.
function preference(key,value,min,max,fallback){
 try{
  if(Number.isInteger(value)&&value>=min&&value<=max)localStorage.setItem('dummy.v2.'+key,value)
  const n=Number(localStorage.getItem('dummy.v2.'+key))
  if(Number.isInteger(n)&&n>=min&&n<=max)return n
 }catch{}
 return fallback
}
const duration=value=>preference('noticeSeconds',value,1,60,3)
const motionChoices={deal:[225,450,675],pickup:[225,500,600]}
function motionTime(kind,value){
 const choices=motionChoices[kind],fallback=kind==='deal'?225:500
 const saved=preference('motion.'+kind,choices.includes(value)?value:undefined,choices[0],choices[2],fallback)
 return choices.includes(saved)?saved:fallback
}
function motionSettings(){
 const labels=[t('Fast','เร็ว'),t('Normal','ปกติ'),t('Slow','ช้า')]
 return Object.entries(motionChoices).map(([kind,choices])=>{
  const title=kind==='deal'?t('Opening deal','แจกไพ่ต้นเกม'):t('Draw or pick up','จั่วหรือเก็บไพ่')
  const current=motionTime(kind)
  return '<fieldset class="motionSettings"><legend>'+title+'</legend>'+choices.map((ms,i)=>
   '<label><input type="radio" name="motion-'+kind+'" data-motion="'+kind+'" value="'+ms+'"'+(ms===current?' checked':'')+'>'+labels[i]+'</label>'
  ).join('')+'</fieldset>'
 }).join('')
}
function displaySettings(){
 return '<div class="displaySettings"><label>'+t('Notice duration (seconds)','เวลาแจ้งเตือน (วินาที)')+
  '<input data-duration type="number" required inputmode="numeric" min="1" max="60" value="'+duration()+'"></label></div>'
}
document.addEventListener('input',e=>{
 const x=e.target
 if(x.matches('input[data-motion]:checked'))motionTime(x.dataset.motion,Number(x.value))
 if(x.matches('[data-duration]')&&x.validity.valid)duration(x.valueAsNumber)
})
const billQueue=[]
let billTick
function clearBills(){
 billQueue.length=0;clearInterval(billTick);el('bill')?.remove()
}
function nextBill(){
 clearInterval(billTick);el('bill')?.remove()
 if(!billQueue.length)return
 const {reason,players,change,source,compact}=billQueue.shift(),box=document.createElement('section')
 box.id='bill';box.setAttribute('role','status')
 box.innerHTML='<button type="button"><svg aria-hidden="true" viewBox="0 0 28 28"><circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" pathLength="1" stroke-dasharray="1"/></svg>×</button><strong></strong>'
 const ring=box.querySelector('circle')
 box.firstChild.setAttribute('aria-label',t('Close','ปิด'))
 box.firstChild.onclick=nextBill
 const label=box.lastChild
 label.textContent=compact?compact.full:reason+players+change+source
 // Preserve the full accessible text when wide names would cover the cards.
 const full=label.textContent
 const start=performance.now(),ms=duration()*1000
 const mount=()=>{
  const parent=document.querySelector('dialog[open]:modal')||main.querySelector('.felt')
  if(box.parentNode!==parent){
   parent.append(box)
   label.textContent=full
   if(label.offsetHeight>42){
    const part=text=>{const span=document.createElement('span');span.textContent=text;return span}
    if(compact)label.replaceChildren(reason,part(players),compact.cost)
    else label.replaceChildren(reason,part(players),change,part(source))
    label.setAttribute('aria-label',full)
   }
  }
 }
 mount()
 billTick=setInterval(()=>{
  const left=1-(performance.now()-start)/ms
  if(left<=0)return nextBill()
  mount();ring.setAttribute('stroke-dashoffset',1-left)
 },50)
}
function announceBills(before,after,who,seats=state.hands.length){
 if(state.phase==='end'){clearBills();return}
 const prior=before.map(x=>JSON.stringify(x))
 for(const row of after){
  const index=prior.indexOf(JSON.stringify(row))
  if(index!==-1){prior.splice(index,1);continue}
  const {from,to,amount}=row
  const rule=ruleLabels()[row.kind]
  const reason=rule?rule+' - ':''
  if(rule&&from.length===1&&to.length===seats-1&&!to.includes(from[0])){
   const payer=who(from[0])
   const full=t(reason+payer+' pays everyone '+amount+' points each',payer+reason+payer+'เสีย '+amount+' คะแนนให้ทุกคน')
   billQueue.push({reason,players:payer,compact:{full,cost:t(' pays '+amount+' each',' จ่ายคนละ '+amount)}})
   continue
  }
  const everyone=to.length===1&&from.length===seats-1&&!from.includes(to[0])
  const source=everyone?t('everyone','ทุกคน'):from.map(who).join(', ')
  const points=amount*from.length
  const each=to.length>1?t(' each','ต่อคน'):''
  const connector=points?t(' from ',everyone?'จาก':'จาก '):''
  billQueue.push({reason,players:to.map(who).join(', '),change:' '+signedPoints(points)+each+connector,source:points?source:''})
 }
 if(!el('bill'))nextBill()
}
