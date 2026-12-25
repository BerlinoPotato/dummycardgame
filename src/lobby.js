const Lobby=(()=>{
 const box=()=>el('room')
 const editing=()=>box().open&&box().dataset.view==='edit'
 const action=(id,label,fn,scope=box(),primary=false)=>{
  const b=button(label,fn,scope,primary?'primary':'')
  if(id)b.id=id
  return b
 }
 function node(tag,text='',parent=box(),cls=''){
  const n=document.createElement(tag)
  n.className=cls;n.textContent=text;parent.append(n);return n
 }
 function field(id,label,value='',type='text'){
  const x=node('input','',node('label',label))
  x.id=id;x.type=type;x.maxLength=type==='password'?256:32;x.value=value;x.autocomplete='off'
  return x
 }
 function select(id,label,values,value){
  const x=node('select','',node('label',label));x.id=id
  for(const [v,text] of values)x.add(new Option(text,v))
  x.value=value
  return x
 }
 function sheet(title,back=home){
  const d=box()
  d.replaceChildren();d.dataset.view=back?'edit':'home'
  document.documentElement.lang=data.locale
  const bar=node('div','',d,'roomBar')
  node('h2',title,bar).id='roomTitle'
  if(back)action('roomBack',t('Back','กลับ'),back,bar)
  const msg=node('p');msg.id='roomError';msg.setAttribute('role','alert')
  d.oncancel=e=>{
   if(back){e.preventDefault();back()}
   else if(!Room.current?.game||Room.current.awaitingReady)e.preventDefault()
  }
  if(!d.open)d.showModal()
  d.scrollTop=0
  return bar
 }
 function language(redraw=home){
  action('roomLang',t('ไทย','English'),()=>{
   data.locale=t('th','en');Room.write('locale',data.locale)
   if(Room.current?.game)render()
   redraw()
  },box().firstChild)
 }
 function error(reason){
  if(!box().open)home()
  el('roomError').textContent=({
   name:t('Use a unique name, 1–32 characters.','ใช้ชื่อไม่ซ้ำ 1–32 ตัวอักษร'),
   stale:t('Table changed. Check again.','โต๊ะเปลี่ยนแล้ว โปรดตรวจสอบอีกครั้ง'),
   hosting:t('Finish your hand before switching tables.','เล่นตานี้ให้จบก่อนเปลี่ยนโต๊ะ'),
   switch:t('Seat changed. Open the invite again.','ที่นั่งเปลี่ยนแล้ว กรุณาเปิดคำเชิญอีกครั้ง'),
   invite:t('Check the invite or recovery key.','ตรวจคำเชิญหรือรหัสกู้คืน'),
   forbidden:t('Access denied. Check your key or seat.','ตรวจรหัสหรือที่นั่ง'),
   network:t('Disconnected · retrying','ขาดการเชื่อมต่อ · กำลังลองใหม่'),
   limit:t('Try again in one minute.','ลองใหม่อีกหนึ่งนาที')
  })[reason]||t('Unable to apply. Check your choices.','ทำรายการไม่ได้ กรุณาตรวจสอบ')
 }
 const solo=()=>location.replace(location.pathname+'#solo')
 function entry(){
  node('h3',t('Join with invite','เข้าร่วมด้วยคำเชิญ'))
  const code=field('code',t('Invite code','รหัสเชิญ')),pin=field('pin','PIN','','password')
  code.inputMode=pin.inputMode='numeric';code.maxLength=6;pin.maxLength=4
  action('preview',t('View table','ดูโต๊ะ'),()=>preview({code:code.value,pin:pin.value}))
  if(!Room.admin){
   const k=field('adminKey',t('Host key','รหัสเจ้าบ้าน'),'','password')
   action('authorize',t('Host','เจ้าบ้าน'),()=>Room.command('admin',{key:k.value},home))
  }else create()
 }
 function create(){
  const leave=Room.current?.id
  node('h3',t('New table','โต๊ะใหม่'))
  const title=field('titleRoom',t('Table','โต๊ะ'),t('Friday table','โต๊ะวันศุกร์'))
  const host=field('hostName',t('Your name','ชื่อคุณ'))
  const count=select('count',t('Seats','ที่นั่ง'),[[3,3],[4,4]],3)
  action('create',t('Create','สร้าง'),()=>Room.command('create',{leave,title:title.value,name:host.value,count:+count.value,robots:0},home),box(),true)
 }
 function preview(credentials){
  Room.command('preview',credentials,({room:r,seat,leaving})=>{
   function show(){
    sheet(r.title,leaving?()=>location.reload():home);language(show);prices(r,false)
    if(leaving?.hosting)return error('hosting')
    if(leaving)node('p',t('Joining will disconnect this device from ','การเข้าร่วมจะตัดการเชื่อมต่ออุปกรณ์นี้จากโต๊ะ ')+leaving.title)
    const fields={...credentials,leave:leaving?.id}
    let read
    if(seat===null){
     const options=r.seats.flatMap((s,i)=>s.kind==='open'?[[i,i+1]]:[])
     if(!options.length)return error('invite')
     const x=select('guestSeat',t('Seat','ที่นั่ง'),options,options[0][0])
     const n=field('guestName',t('Your name','ชื่อคุณ'))
     read=()=>({seat:+x.value,name:n.value})
    }else{
     node('p',(seat+1)+' · '+r.seats[seat].name)
     const key=r.locked&&field('transfer',t('Recovery key','รหัสกู้คืน'),'','password')
     read=()=>key?{recovery:key.value}:{}
    }
    action('join',t('Join','เข้าร่วม'),()=>Room.command('join',{...fields,...read()},home),box(),true)
   }
   show()
  })
 }
 // A poll may update Room.current while a confirmation remains open.
 function revision(r){return {room:r.id,version:r.version}}
 function edit(i){
  const r=Room.current,s=r.seats[i]
  sheet(t('Seat ','ที่นั่ง ')+(i+1))
  if(s.kind==='human')node('p',t('Saving removes this player.','การบันทึกจะนำผู้เล่นนี้ออก'))
  const x=select('kind',t('Seat type','ประเภท'),[['open',t('Open','ว่าง')],['reserved',t('Reserved','จอง')],['robot',t('Robot','หุ่นยนต์')]],s.kind==='human'?'reserved':s.kind)
  const n=field('reserved',t('Name','ชื่อ'),s.kind==='robot'?'':s.name)
  x.onchange=()=>n.parentNode.hidden=x.value!=='reserved';x.onchange()
  action('saveSeat',t('Save','บันทึก'),()=>Room.command('seat',{...revision(r),seat:i,kind:x.value,name:n.value},home,()=>{
   if(Room.current?.id===r.id&&!Room.current.locked&&Room.current.me===0)edit(i)
   else home()
  }),box(),true)
 }
 async function badge(a){
  const r=Room.current
  sheet(r.title);language(()=>badge(a))
  const url=location.origin+'/#invite='+a.token
  node('h3',a.seat===null?t('Open seats','ที่นั่งว่าง'):r.seats[a.seat].name+' · '+(a.seat+1))
  const art=node('div');art.id='qr'
  node('p',r.seats.length+t(' players · Win ',' คน · ชนะ ')+signedPoints(r.prices.win)+t(' · Until ',' · ถึง ')+new Date(a.expires).toLocaleTimeString())
  field('code',t('Invite code','รหัสเชิญ'),a.code).readOnly=true
  field('pin','PIN',a.pin).readOnly=true
  field('inviteLink',t('Link','ลิงก์'),url).readOnly=true
  action('copyInvite',t('Copy link','คัดลอกลิงก์'),async e=>{
   const b=e.currentTarget
   try{await navigator.clipboard.writeText(url);b.textContent=t('Copied','คัดลอกแล้ว')}catch{el('inviteLink')?.select()}
  })
  try{
   const {qrcode}=await import('./src/vendor/qrcode.mjs')
   const qr=qrcode(0,'M');qr.addData(url);qr.make();art.innerHTML=qr.createSvgTag(4,16)
  }catch{art.textContent=t('QR unavailable','ไม่มีคิวอาร์')}
 }
 function prices(r,editable){
  const p=r.prices
  node('p',ruleLabels().win+' '+signedPoints(p.win)+t(' each · ',' ต่อคน · ')+(r.auto?t('Auto robot','แทนอัตโนมัติ'):t('Host decides','เจ้าบ้านเลือก'))+' · 60s')
  const full=r.seats.length===4||R.scoring.isShared(p)
  if(!editable&&!full)return
  const details=node('details')
  node('summary',t('Table rules','กติกาโต๊ะ'),details)
  details.insertAdjacentHTML('beforeend',seatingOption(r.randomSeats,!editable))
  if(full){
   details.insertAdjacentHTML('beforeend',rates(p,!editable,true))
   const fields=details.querySelector('#rates')
   describeRuleEffects(fields)
   if(editable)mountRateEditors(fields)
  }else{
   const x=field('winPrice',t('Win','ชนะ'),p.win,'number')
   x.name='win';x.min=0;x.max=9999
   const fields=node('div','',details)
   fields.id='rates';fields.append(x.parentNode)
   mountRateEditors(fields)
  }
  if(editable){
   const auto=field('autoRobot',t('Auto robot','แทนอัตโนมัติ'),'','checkbox')
   auto.checked=r.auto;details.append(auto.parentNode)
   action('saveRules',t('Save','บันทึก'),()=>{
    const prices={...p,...readRates(details)}
    Room.command('settings',{prices,auto:auto.checked,randomSeats:details.querySelector('#randomSeats').checked},home)
   },details,true)
  }
 }
 function settlement(r,receipt){
  const card=node('section','',box(),'settlement')
  const who=i=>r.seats[i].name
  node('h3','WIN · '+receipt.winners.map(who).join(', ')+' · '+receipt.round,card)
  const names=r.seats.map(s=>s.name)
  const cause=winningDiscardLine(receipt,names)
  if(cause)card.append(cause)
  receipt.net.forEach((n,i)=>{
   node('b',who(i),card)
   card.insertAdjacentHTML('beforeend',paymentBalance(receipt,i))
  })
  if(receipt.transfers.length)node('h4',t('Score breakdown','รายละเอียดคะแนน'),card)
  for(const x of receipt.transfers){
   const {cause,direction}=paymentText(x,[x.from],names)
   const line=node('p',cause,card,'payment')
   const shares=x.source==='add'&&x.cover&&x.factor>1?signedPoints(x.amount/x.factor)+' × '+x.factor+' = ':''
   node('small',direction+(x.waived?' · '+t('No change','คะแนนไม่เปลี่ยน'):shares?' · '+shares+signedPoints(x.amount):''),line)
  }
  if(receipt.pointsDecision){
   node('h4',t('Card points','คะแนนไพ่'),card)
   receipt.scores.forEach((s,i)=>node('p',who(i)+' · '+s,card))
  }
 }
 function presence(g,i){
  return g?.covered[i]?t(' · Robot',' · หุ่นยนต์'):g?.away[i]?t(' · Away',' · ไม่อยู่'):''
 }
 function refreshPresence(g){
  if(!box().open||editing())return
  g.away.forEach((_,i)=>{el('presence'+i).textContent=presence(g,i)})
 }
 function home(){
  // Room rules can also return here directly from the score sheet.
  if(finalView)leaveFinalView()
  const r=Room.current,g=r?.game
  const focus=box().contains(document.activeElement)&&document.activeElement.id
  const bar=sheet(r?.title||t('Play Together','เล่นด้วยกัน'),null)
  language()
  if(g&&r.awaitingReady)addTableButton(box(),bar)
  if(g&&!r.awaitingReady)action('resumeTable',t('Close','ปิด'),()=>box().close(),bar)
  action('solo',t('Solo','เล่นคนเดียว'),solo)
  box().insertAdjacentHTML('beforeend',displaySettings())
  if(!r)return entry()
  const host=r.me===0,waiting=!g||r.awaitingReady
  if(g){
   action('roomSound',el('sound').getAttribute('aria-label'),()=>{el('sound').click();home()})
   soundButton(box())
   replayButton(box())
   if(g.decision&&host)for(const [type,label] of [['wait',t('Wait','รอ')],['pause',t('Pause','พัก')],['robot',t('Use robot','ใช้หุ่นยนต์')]])action(type,label,()=>Room.game({type}))
   else if(g.paused&&host)action('resume',t('Resume','เล่นต่อ'),()=>Room.game({type:'resume'}))
   if(r.awaitingReady)settlement(r,g.receipts.at(-1))
   const history=node('details')
   node('summary',t('First draw & history','จั่วหาเจ้ามือและประวัติ'),history)
   for(const draw of g.draws)node('p',draw.seats.map((i,j)=>r.seats[i].name+' '+draw.cards[j]).join(' · '),history)
   for(const receipt of g.receipts.slice(0,r.awaitingReady?-1:undefined)){
    settlement(r,receipt);history.append(box().lastChild)
   }
  }
  prices(r,host&&!r.locked)
  r.seats.forEach((s,i)=>{
   const row=node('div','',box(),'roomBar')
   const total=g?' · '+t('Card points','คะแนนไพ่')+' '+amount(g.totals[i]):''
   const label=node('span',(i+1)+' · '+(s.name||t('Open','ว่าง'))+(i===r.me?t(' (you)',' (คุณ)'):'')+(waiting&&s.ready?' ✓':'')+total,row)
   if(g)node('span',presence(g,i),label).id='presence'+i
   if(i&&host){
    if(!r.locked)action('edit'+i,t('Edit','แก้ไข'),()=>edit(i),row)
    if(s.kind!=='robot')action('invite'+i,s.kind==='human'?t('Reissue','ออกใหม่'):s.kind==='open'?t('Room invite','เชิญเข้าโต๊ะ'):t('Invite badge','บัตรเชิญ'),()=>{
     const issue=()=>Room.command('invite',{...revision(r),seat:i},reply=>badge(reply.invite),home)
     if(s.kind!=='human')return issue()
     sheet(s.name)
     node('p',r.locked?t('Transfer needs the guest’s recovery key.','ต้องใช้รหัสกู้คืนของผู้เล่น'):t('This disconnects the current guest.','ผู้เล่นเดิมจะถูกตัดการเชื่อมต่อ'))
     action('reissue',t('Reissue','ออกใหม่'),issue)
    },row)
   }
  })
  if(waiting){
   const on=r.seats[r.me].ready
   action('ready',on?t('Ready ✓','พร้อม ✓'):t('Ready','พร้อม'),()=>Room.command('ready',{ready:!on}),box(),!on).setAttribute('aria-pressed',on)
   if(host)action('dealRoom',g?.round>=100?t('New session','เริ่มชุดใหม่'):g?t('Next hand','ตาถัดไป'):t('Deal','แจกไพ่'),()=>Room.game({type:'start'}),box(),true).disabled=!r.seats.every(s=>s.ready)
  }
  if(!host){
   const d=node('details')
   node('summary',t('Recovery key','รหัสกู้คืน'),d)
   node('code',Room.read('recovery.'+r.id)||'—',d)
  }else if(waiting)action('newRoom',t('New table','โต๊ะใหม่'),()=>{
   sheet(t('Leave this seat?','ออกจากที่นั่งนี้?'));create()
  })
  if(focus)el(focus)?.focus({preventScroll:true})
 }
 return {home,error,editing,preview,refreshPresence}
})()
