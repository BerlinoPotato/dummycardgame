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
 function choices(id,label,values,value){
  const group=node('fieldset','',box(),'roomChoices');group.id=id
  node('legend',label,group)
  for(const [v,text] of values){
   const item=node('label','',group),input=node('input','',item)
   input.type='radio';input.name=id;input.value=v;input.checked=String(v)===String(value)
   item.append(document.createTextNode(text))
  }
  return group
 }
 const chosen=group=>group.querySelector(':checked').value
 function sheet(title,back=home){
  const d=box()
  d.replaceChildren();d.classList.remove('roomLobbyPage','roomInvitePage');d.dataset.view=back?'edit':'home'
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
 const solo=()=>{location.hash='home'}
 function recent(){
  const d=document.createElement('dialog');d.id='roomRecent';d.className='sheet historyReview'
  document.body.append(d)
  const back=()=>d.close()
  d.onclose=()=>d.remove()
  recentHistory(d,back,back,7);d.showModal()
 }
 function inviteRecent(roomId,person){
  const r=Room.current,seat=RecentPlayers.inviteSeat(r,person)
  if(r?.id!==roomId||seat<0)return home()
  Room.command('invite',{...revision(r),seat},reply=>badge(reply.invite),home)
 }
 const profile=()=>({playerId:RecentPlayers.publicId(),status:clubStatus(),pastelColor:clubSeatColor(0),avatarId:clubAppearance().avatarId})
 function unavailable(){
  sheet(t('Play Together','เล่นด้วยกัน'),solo)
  node('p',t('This copy plays Solo offline. Shared tables are available on the room server.','เวอร์ชันนี้เล่นคนเดียวได้ออฟไลน์ เล่นด้วยกันได้เมื่อเปิดผ่านเซิร์ฟเวอร์ห้อง'))
 }
 let tab='host'
 function tabs(){
  const bar=node('div','',box(),'roomTabs')
  for(const [key,label] of [['host',t('Host Table','โต๊ะของฉัน')],['join',t('Join Code','เข้าร่วมด้วยรหัส')]]){
   action('roomTab'+key,label,()=>{tab=key;home()},bar).setAttribute('aria-pressed',key===tab)
  }
  return bar
 }
 function arrangeLobby(){
  const d=box(),header=d.firstElementChild
  const body=node('article','',d,'roomContent')
  const footer=node('footer','',d,'roomActions')
  const home=el('solo')
  if(home){home.className='roomHome';header.prepend(home)}
  for(const child of [...d.children]){
   if(child===header||child===body||child===footer)continue
   if(['dealRoom','inviteOpen','preview','create','authorize'].includes(child.id))footer.append(child)
   else body.append(child)
  }
  d.classList.add('roomLobbyPage')
 }
 function roundAction(b,icon){
  const caption=b.textContent
  const art=document.createElement('img');art.alt='';art.src=clubAsset(icon)
  b.classList.add('roomRoundAction');b.replaceChildren(art)
  node('span',caption,b)
  return b
 }
 function entry(){
  if(tab==='join'){
  node('h3',t('Enter invite code and PIN','กรอกรหัสเชิญและ PIN'))
  const code=field('code',t('Invite code','รหัสเชิญ')),pin=field('pin','PIN','','password')
  code.inputMode=pin.inputMode='numeric';code.maxLength=6;pin.maxLength=4
  action('preview',t('View table','ดูโต๊ะ'),()=>preview({code:code.value,pin:pin.value}))
  return
  }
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
  const count=choices('count',t('Seats','ที่นั่ง'),[[3,3],[4,4]],3)
  action('create',t('Create','สร้าง'),()=>Room.command('create',{leave,title:title.value,name:host.value,count:+chosen(count),robots:0,profile:profile()},home),box(),true)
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
     const x=choices('guestSeat',t('Seat','ที่นั่ง'),options,options[0][0])
     const n=field('guestName',t('Your name','ชื่อคุณ'))
     read=()=>({seat:+chosen(x),name:n.value})
    }else{
     node('p',(seat+1)+' · '+r.seats[seat].name)
     const key=r.locked&&field('transfer',t('Recovery key','รหัสกู้คืน'),'','password')
     read=()=>key?{recovery:key.value}:{}
    }
    action('join',t('Join','เข้าร่วม'),()=>Room.command('join',{...fields,...read(),profile:profile()},()=>{tab='host';home()}),box(),true)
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
  const x=choices('kind',t('Seat type','ประเภท'),[['open',t('Open','ว่าง')],['reserved',t('Reserved','จอง')],['robot',t('Robot','หุ่นยนต์')]],s.kind==='human'?'reserved':s.kind)
  const n=field('reserved',t('Name','ชื่อ'),s.kind==='robot'?'':s.name)
  x.onchange=()=>n.parentNode.hidden=chosen(x)!=='reserved';x.onchange()
  action('saveSeat',t('Save','บันทึก'),()=>Room.command('seat',{...revision(r),seat:i,kind:chosen(x),name:n.value},home,()=>{
   if(Room.current?.id===r.id&&!Room.current.locked&&Room.current.me===0)edit(i)
   else home()
  }),box(),true)
 }
 async function badge(a){
  const r=Room.current
  sheet(r.title);language(()=>badge(a))
  box().classList.add('roomInvitePage')
  const url=location.origin+location.pathname+'#join/'+a.code+'?pin='+a.pin
  node('h3',a.seat===null?t('Open seats','ที่นั่งว่าง'):r.seats[a.seat].name+' · '+(a.seat+1))
  const art=node('div');art.id='qr'
  node('p',r.seats.length+t(' players · Win ',' คน · ชนะ ')+signedPoints(r.prices.win)+t(' · Until ',' · ถึง ')+new Date(a.expires).toLocaleTimeString())
  field('code',t('Invite code','รหัสเชิญ'),a.code).readOnly=true
  field('pin','PIN',a.pin).readOnly=true
  field('inviteLink',t('Link','ลิงก์'),url).readOnly=true
  const feedback=node('p');feedback.setAttribute('role','status')
  async function copy(){
   try{await navigator.clipboard.writeText(url);feedback.textContent=t('Invite link copied','คัดลอกลิงก์เชิญแล้ว')}
   catch{el('inviteLink')?.select();feedback.textContent=t('Select Copy to copy the link','เลือกคัดลอกเพื่อคัดลอกลิงก์')}
  }
  el('inviteLink').onclick=copy
  const actions=node('footer','',box(),'roomActions')
  roundAction(action('copyInvite',t('Copy','คัดลอก'),copy,actions),'link')
  roundAction(action('shareInvite',t('Share link','แชร์ลิงก์'),async()=>{
   if(navigator.share){
    try{await navigator.share({title:r.title,url});return}catch(e){if(e.name==='AbortError')return}
   }
   await copy()
  },actions),'share')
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
 function settlement(r,receipt,interactive=false){
  const card=node('section','',box(),'settlement')
  const who=i=>r.seats[i].name
  node('h3','WIN · '+receipt.winners.map(who).join(', ')+' · '+receipt.round,card)
  const names=r.seats.map(s=>s.name)
  const cause=winningDiscardLine(receipt,names)
  if(cause)card.append(cause)
  if(interactive){
   let lines
   function show(i){
    lines.replaceChildren()
    node('h4',names[i],lines);lines.insertAdjacentHTML('beforeend',paymentBalance(receipt,i))
    node('h4',t('Score breakdown','รายละเอียดคะแนน'),lines)
    for(const x of receipt.transfers.filter(x=>x.from===i||x.to===i)){
     const {cause,direction}=paymentText(x,[x.from],names)
     const entry=node('details','',lines,'payment')
     node('summary',cause+' · '+signedPoints(x.waived?0:x.amount*(x.from===i?-1:1)),entry)
     const factor=x.source==='add'&&x.cover&&x.factor>1?signedPoints(x.amount/x.factor)+' × '+x.factor+' = '+signedPoints(x.amount):''
     node('p',direction+(factor?' · '+factor:''),entry)
    }
   }
   netChart(card,receipt,names,show)
   lines=node('section','',card,'roomTransfers')
   show(r.me)
   return
  }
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
 function refreshPresence(g){
  if(!box().open||editing())return
  Room.current.seats.forEach((s,i)=>{
   const status=el('presence'+i)
   if(!status)return
   const p=g?.covered?.[i]||s.kind==='robot'?'bot':Room.current.presence?.[i]||
    (s.kind!=='human'?'open':g?.away?.[i]?'offScreen':'onScreen')
   status.textContent=({bot:t('Robot','บอต'),onScreen:t('On screen','อยู่หน้าจอ'),offScreen:t('Off-screen','ไม่อยู่หน้าจอ'),open:t('Waiting','รอผู้เล่น')})[p]
   status.parentElement.dataset.presence=p
  })
 }
 function home(){
  // Room rules can also return here directly from the score sheet.
  if(finalView)leaveFinalView()
  const r=Room.current,g=r?.game
  const focus=box().contains(document.activeElement)&&document.activeElement.id
  const bar=sheet(t('Play Together','เล่นด้วยกัน'),null)
  language()
  if(g&&r.awaitingReady)addTableButton(box(),bar)
  if(g&&!r.awaitingReady)action('resumeTable',t('Close','ปิด'),()=>box().close(),bar)
  action('solo',t('Home','หน้าหลัก'),solo,bar)
  const tabBar=tabs()
  if(!r||tab==='join'){entry();arrangeLobby();return}
  if(RecentPlayers.list(0).length)action('recentRoomPlayers',t('Recent players','ผู้เล่นที่เคยเล่น'),recent)
  const host=r.me===0,waiting=!g||r.awaitingReady
  if(g){
   action('roomSound',el('sound').getAttribute('aria-label'),()=>{el('sound').click();home()})
   soundButton(box())
   replayButton(box())
   if(g.decision&&host)for(const [type,label] of [['wait',t('Wait','รอ')],['pause',t('Pause','พัก')],['robot',t('Use robot','ใช้หุ่นยนต์')]])action(type,label,()=>Room.game({type}))
   else if(g.paused&&host)action('resume',t('Resume','เล่นต่อ'),()=>Room.game({type:'resume'}))
   if(r.awaitingReady)settlement(r,g.receipts.at(-1),true)
   const history=node('details')
   node('summary',t('First draw & history','จั่วหาเจ้ามือและประวัติ'),history)
   for(const draw of g.draws)node('p',draw.seats.map((i,j)=>r.seats[i].name+' '+draw.cards[j]).join(' · '),history)
   for(const receipt of g.receipts.slice(0,r.awaitingReady?-1:undefined)){
    settlement(r,receipt);history.append(box().lastChild)
   }
  }
  prices(r,host&&!r.locked)
  const grid=node('section','',box(),'roomSeatGrid')
  const tableTitle=node('div','',grid,'roomTableCaption')
  node('span',r.title,tableTitle);node('span',r.seats.length+t(' seats',' คน'),tableTitle)
  tabBar.after(grid)
  r.seats.forEach((s,i)=>{
   const row=node('div','',grid,'roomSeatPod')
   const avatar=node('img','',row);avatar.alt=''
   avatar.src=clubAsset('char-'+(s.profile?.avatarId||['bee','pim','nok','bank'][i]))
   if(s.profile?.pastelColor)row.style.backgroundColor=s.profile.pastelColor
   const portrait=node('span','',row,'roomPortrait')
   portrait.append(avatar);node('i','',portrait,'presenceBadge').setAttribute('aria-hidden','true')
   const total=g?' · '+t('Card points','คะแนนไพ่')+' '+amount(g.totals[i]):''
   const label=node('span',(i+1)+' · '+(s.name||t('Open','ว่าง'))+(i===r.me?t(' (you)',' (คุณ)'):'')+(waiting&&s.ready?' ✓':'')+total,row)
   if(s.profile?.status)node('small',s.profile.status,row)
   node('small','',row).id='presence'+i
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
  refreshPresence(g)
  if(waiting){
   const on=r.seats[r.me].ready
   action('ready',on?t('Ready ✓','พร้อม ✓'):t('Ready','พร้อม'),()=>Room.command('ready',{ready:!on}),grid.querySelectorAll('.roomSeatPod')[r.me],!on).setAttribute('aria-pressed',on)
   if(host){
    const inviteSeat=r.seats.findIndex((s,i)=>i>0&&['open','reserved'].includes(s.kind))
    roundAction(action('inviteOpen',t('Invite','บัตรเชิญ'),()=>el('invite'+inviteSeat)?.click()),'qr').disabled=inviteSeat<0
    roundAction(action('dealRoom',g?.round>=100?t('New session','เริ่มชุดใหม่'):g?t('Next hand','ตาถัดไป'):t('Deal room','เริ่มแจกไพ่'),()=>Room.game({type:!g||g.round>=100?'beginOpening':'start'}),box(),true),'cards').disabled=!r.seats.every(s=>s.ready)
   }
  }
  if(!host){
   const d=node('details')
   node('summary',t('Recovery key','รหัสกู้คืน'),d)
   node('code',Room.read('recovery.'+r.id)||'—',d)
  }else if(waiting)action('newRoom',t('New table','โต๊ะใหม่'),()=>{
   sheet(t('Leave this seat?','ออกจากที่นั่งนี้?'));create()
  })
  grid.style.backgroundImage='url("'+clubAsset('table-'+clubAppearance().themeId)+'")'
  arrangeLobby()
  if(focus)el(focus)?.focus({preventScroll:true})
 }
 return {home,error,editing,preview,refreshPresence,unavailable,inviteRecent}
})()
