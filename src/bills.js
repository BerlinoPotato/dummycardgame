// Display preferences never change the table's agreed rates.
function preference(key,value,min,max,fallback){
 try{
  if(Number.isInteger(value)&&value>=min&&value<=max)localStorage.setItem('dummy.'+key,value)
  const n=Number(localStorage.getItem('dummy.'+key))
  if(Number.isInteger(n)&&n>=min&&n<=max)return n
 }catch{}
 return fallback
}
const duration=value=>preference('noticeSeconds',value,1,60,3)
function displaySettings(){
 const columns=handColumns()
 return '<div class="displaySettings"><label>'+t('Groups per row','กลุ่มต่อแถว')+
  '<select data-columns>'+[3,4].map(n=>'<option'+(n===columns?' selected':'')+'>'+n+'</option>').join('')+'</select></label><label>'+t('Notice duration (seconds)','เวลาแจ้งเตือน (วินาที)')+
  '<input data-duration type="number" required inputmode="numeric" min="1" max="60" value="'+duration()+'"></label></div>'
}
document.addEventListener('input',e=>{
 const x=e.target
 if(x.matches('[data-columns]')){
  handColumns(Number(x.value));docks=[]
  if(main.style.visibility!=='hidden'){persist();sizeHand()}
 }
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
 const [title,body]=billQueue.shift(),box=document.createElement('section')
 box.id='bill';box.setAttribute('role','status')
 box.innerHTML='<button type="button">×</button><strong></strong><div></div><progress max="1" value="1"></progress>'
 box.firstChild.setAttribute('aria-label',t('Close','ปิด'))
 box.firstChild.onclick=nextBill
 box.children[1].textContent=title
 box.children[2].textContent=body
 const start=performance.now(),ms=duration()*1000
 const mount=()=>{
  const parent=document.querySelector('dialog[open]:modal')||document.body
  if(box.parentNode!==parent)parent.append(box)
 }
 mount()
 billTick=setInterval(()=>{
  const left=1-(performance.now()-start)/ms
  if(left<=0)return nextBill()
  mount();box.lastChild.value=left
 },50)
}
function announceBills(before,after,who){
 const prior=before.map(x=>JSON.stringify(x)),labels=ruleLabels()
 for(const row of after){
  const index=prior.indexOf(JSON.stringify(row))
  if(index!==-1){prior.splice(index,1);continue}
  const {kind,from,to,amount}=row
  const win=['win','dark','both','suit','darkSuit'].includes(kind)
  const action={link:t('Dummy discard','ทิ้งดัมมี่'),full:t('Full set discard','ทิ้งเต็มชุด')}[kind]||labels[kind]
  const payer=from.map(who).join(', '),receiver=to.map(who).join(', ')
  const title=win?receiver+' · '+action:action
  const count=from.length*to.length
  const body=!amount?'':payer+t(' pays ',' จ่าย ')+signedPoints(amount)+
   (count>1?' × '+count+' = '+signedPoints(amount*count):'')+t(' to ',' ให้ ')+receiver
  billQueue.push([title,body])
 }
 if(!el('bill'))nextBill()
}
