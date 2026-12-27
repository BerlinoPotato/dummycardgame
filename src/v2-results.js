function resultAvatar(i){
 const defaults=['bee','pim','nok','bank']
 const id=Room.active?Room.current?.seats[i]?.profile?.avatarId||defaults[i]:
  i===0&&typeof clubAppearance==='function'?clubAppearance().avatarId:defaults[i]
 const asset=typeof clubAsset==='function'?clubAsset('char-'+id):''
 return asset?'<img class="resultPortrait" alt="" src="'+asset+'">':'<span class="resultPortrait" aria-hidden="true">'+['♠','♥','♦','♣'][i]+'</span>'
}
function resultAction(parent,label,icon,action,id){
 const node=button('',action,parent,'resultAction')
 const asset={'↻':'replay','♠':'cards','‹':'back','✓':'check','±':'sliders','◷':'history','▶':'replay','✎':'edit'}[icon]
 node.innerHTML='<span aria-hidden="true">'+(asset?clubIcon(asset):icon)+'</span><b></b>'
 node.lastChild.textContent=label
 if(id)node.id=id
 return node
}
function historyTabs(d,session,back,recent){
 const nav=document.createElement('nav');nav.className='historyTabs'
 const current=button(t('This table','โต๊ะนี้'),session,nav),other=button(t('Recent players','ผู้เล่นที่เคยเล่น'),()=>recentHistory(d,session,back,7),nav)
 current.id='sessionTab';other.id='recentTab'
 current.setAttribute('aria-pressed',!recent);other.setAttribute('aria-pressed',recent)
 d.firstElementChild.after(nav)
}
function recentHistory(d,session,back,days){
 d.classList.add('historyReview')
 const online=Room.active
 const books=online?[]:[...(data.archives||[]),{...data,names:tableSeats.map(name)}]
 const since=Date.now()-days*86400000,players=new Map()
 for(const p of RecentPlayers.list(days))players.set('online:'+p.playerId,p)
 for(const book of books)for(const receipt of book.history||[]){
  const meta=book.handInfo?.[receipt.round]
  if(days&&!(meta?.at>=since))continue
  const r=Session.displayReceipt(book,receipt)
  book.names.forEach((label,i)=>{
   const key=i+' '+label
   const p=players.get(key)||{i,label,hands:0,wins:0,dark:0,points:0}
   p.hands++;p.points+=r.net[i]
   if(r.winners.includes(i)){p.wins++;if(r.dark)p.dark++}
   players.set(key,p)
  })
 }
 d.innerHTML='<h2>'+t('History','ประวัติ')+'</h2><div class="historyPeriod"></div><div class="recentList"></div><div class="buttons"></div>'
 if(!online)historyTabs(d,session,back,true)
 else d.firstChild.textContent=t('Recent players','ผู้เล่นที่เคยเล่น')
 const period=d.querySelector('.historyPeriod')
 for(const n of [7,30,90,0]){
  const b=button(n?n+t(' days',' วัน'):t('All','ทั้งหมด'),()=>recentHistory(d,session,back,n),period)
  b.setAttribute('aria-pressed',n===days)
 }
 const list=d.querySelector('.recentList')
 if(!players.size)list.textContent=t('No hands in this period','ไม่มีตาที่เล่นในช่วงนี้')
 for(const p of [...players.values()].sort((a,b)=>b.points-a.points)){
  const b=button('',()=>resultProfile(p,()=>recentHistory(d,session,back,days)),list)
  b.dataset.profile=p.playerId||p.i;b.innerHTML=profilePortrait(p)+'<span></span><strong>'+amount(p.points)+'</strong>'
  b.children[1].textContent=p.label+' · '+p.wins+'/'+p.hands
 }
 button(t('Back','กลับ'),back,d.lastChild)
}
function profilePortrait(p){
 if(!p.playerId)return resultAvatar(p.i)
 const portrait=['bee','pim','nok','bank'].includes(p.avatarId)?p.avatarId:'bee'
 return '<img class="resultPortrait" alt="" src="'+clubAsset('char-'+portrait)+'">'
}
function resultProfile(p,onChange){
  const modal=document.createElement('dialog');modal.className='recentProfile'
  modal.setAttribute('aria-label',p.label)
  modal.innerHTML=profilePortrait(p)+'<h2></h2><p></p><b>'+amount(p.points)+' '+t('points','คะแนน')+'</b>'
  modal.querySelector('h2').textContent=p.label
  modal.querySelector('p').textContent=p.hands+t(' hands · ',' ตา · ')+p.wins+t(' wins · ',' ชนะ · ')+p.dark+t(' dark wins',' ชนะมืด')
  if(p.playerId){
   if(/^#[a-f0-9]{6}$/i.test(p.pastelColor))modal.querySelector('img').style.backgroundColor=p.pastelColor
   if(p.status){const status=document.createElement('p');status.textContent=p.status;modal.append(status)}
   if(p.lastPlayedAt!==null){
    const last=document.createElement('p');last.textContent=t('Last played ','เล่นล่าสุด ')+new Date(p.lastPlayedAt).toLocaleDateString(data.locale)
    modal.append(last)
   }
   const room=Room.current
   if(RecentPlayers.inviteSeat(room,p)>=0)resultAction(modal,t('Invite','เชิญ'),'✓',()=>{
    modal.close();el('roomRecent')?.close();Lobby.inviteRecent(room.id,p)
   })
  }
  if(p.i===0&&p.label===name(0)&&typeof clubStatus==='function'&&clubStatus()){
   const status=document.createElement('p');status.textContent=clubStatus();modal.prepend(status)
  }
  if(p.i===0&&p.label===name(0))resultAction(modal,t('Edit profile','แก้โปรไฟล์'),'✎',()=>{
   modal.close();editNames()
   if(onChange)el('rename').addEventListener('close',onChange,{once:true})
  })
  resultAction(modal,t('Close','ปิด'),'✓',()=>modal.close(),'profileClose')
  document.body.append(modal);modal.onclose=()=>modal.remove();modal.showModal()
 }
function drawTools(host,repaint){
 const soundToggle=button('',()=>{el('sound').click();speakerIcon(soundToggle)},host)
 speakerIcon(soundToggle)
 button(t('ไทย','EN'),()=>{
  data.locale=t('th','en');document.documentElement.lang=data.locale
  if(Room.active)Room.write('locale',data.locale);else saveClubPreferences()
  repaint()
 },host)
 const settings=button('',()=>{
  const d=document.createElement('dialog');d.className='drawPreferences'
  d.innerHTML='<h2>'+t('Settings','ตั้งค่า')+'</h2>'+displaySettings()+motionSettings()+'<div class="buttons"></div>'
  soundButton(d.lastChild);button(t('Close','ปิด'),()=>d.close(),d.lastChild)
  document.body.append(d);d.onclose=()=>d.remove();d.showModal()
 },host)
 settings.setAttribute('aria-label',t('Settings','ตั้งค่า'));settings.innerHTML=clubIcon('menu')
}
function drawCrown(){
 return '<strong class="drawCrown" aria-label="'+t('Winner','ผู้ชนะ')+'">'+clubIcon('headCrown')+'</strong>'
}
function closeRoomOpening(){el('roomOpening')?.remove()}
function showRoomOpening(room,onDraw,onDeal,onCancel){
 const opening=room.opening
 if(!opening)return closeRoomOpening()
 let box=el('roomOpening')
 if(!box){
  box=document.createElement('dialog');box.id='roomOpening';box.className='clubDraw'
  box.oncancel=e=>e.preventDefault();document.body.append(box)
 }
 const {me,seats}=room,{cards,first}=opening,done=first!=null
 const indices=seats.map((_,i)=>i).filter(i=>i!==me)
 const presence=(i)=>({bot:'⚙',offScreen:'◐',open:'○',onScreen:'●'}[room.presence?.[i]]||'●')
 function badge(i){
  const node=document.createElement('b');node.className='drawBadge'
  const profile=seats[i].profile,asset=profile?.avatarId
  const photo=document.createElement('img');photo.className='resultPortrait';photo.alt=''
  const avatar=['bee','pim','nok','bank','queen','cat'].includes(asset)?asset:['bee','pim','nok','bank'][i]
  photo.src=clubAsset('char-'+avatar)
  if(clubPalette.includes(profile?.pastelColor))node.style.backgroundColor=profile.pastelColor
  const dot=document.createElement('small');dot.textContent=presence(i);dot.className=room.presence?.[i]||'onScreen'
  dot.setAttribute('aria-label',room.presence?.[i]||t('Present','อยู่'))
  const n=document.createElement('span');n.textContent=seats[i].name;node.append(photo,dot,n)
  return node
 }
 async function submit(action){
  const key=JSON.stringify([cards,first,me])
  if(box.dataset.pending===key)return
  box.dataset.pending=key
  box.querySelectorAll('[data-command]').forEach(b=>b.disabled=true)
  try{await action()}catch{
   if(box.isConnected)box.querySelector('p').textContent=t('Could not send. Try again.','ส่งไม่ได้ กรุณาลองใหม่')
  }finally{
   if(box.isConnected&&box.dataset.pending===key){
    delete box.dataset.pending
    box.querySelectorAll('[data-command]').forEach(b=>b.disabled=false)
   }
  }
 }
 function face(i){
  const own=i===me&&!cards[i],node=document.createElement(own?'button':'span')
  node.className='drawFace'+(cards[i]?'':' waiting')
  if(cards[i]){
   node.setAttribute('aria-label',cards[i]);node.innerHTML=printCard(cards[i])
   if(first===i)node.insertAdjacentHTML('beforeend',drawCrown())
  }else node.textContent=own?t('Tap to draw','แตะเพื่อจั่ว'):t('Waiting','รอจั่ว')
  if(own){node.dataset.command='draw';node.onclick=()=>submit(onDraw)}
  return node
 }
 box.innerHTML='<header><h2></h2></header><div class="drawOpps"></div><div class="drawCenter"><p aria-live="polite"></p><button class="drawStock"></button></div><div class="drawMine"></div><footer class="resultActions"></footer>'
 box.firstChild.firstChild.textContent=t('Draw first','จั่วหาคนเริ่ม')
 const hud=document.createElement('div');hud.className='drawHud';box.firstChild.append(hud)
 drawTools(hud,()=>showRoomOpening(room,onDraw,onDeal,onCancel))
 const opponents=box.querySelector('.drawOpps')
 for(const i of indices){const section=document.createElement('section');section.append(badge(i),face(i));opponents.append(section)}
 box.querySelector('.drawMine').append(face(me),badge(me))
 const note=box.querySelector('p')
 note.textContent=done?seats[first].name+t(' starts!',' เริ่มก่อน!'):cards[me]?t('Waiting for players','รอผู้เล่น'):t('Tap the center deck to draw','แตะกองไพ่กลางเพื่อจั่ว')
 if(done){
  const tie=cards.filter((card,i)=>card&&i!==first&&R.rank(card)===R.rank(cards[first])).sort((a,b)=>'♠♥♦♣'.indexOf(a.at(-1))-'♠♥♦♣'.indexOf(b.at(-1)))[0]
  if(tie)note.insertAdjacentHTML('beforeend',' · '+receiptCard(cards[first])+' &gt; '+receiptCard(tie))
 }
 const stock=box.querySelector('.drawStock')
 stock.innerHTML=printCard('back')+'<b>'+(52-cards.filter(Boolean).length)+'</b>'
 stock.setAttribute('aria-label',t('Draw high card','จั่วไพ่หาคนเริ่ม'))
 stock.disabled=!!cards[me]
 if(!stock.disabled){stock.dataset.command='draw';stock.onclick=()=>submit(onDraw)}
 if(done&&me===0)resultAction(box.lastChild,t('Deal cards','เริ่มแจกไพ่'),'♠',()=>submit(onDeal),'roomDealCards').dataset.command='deal'
 if(opening.canCancel&&onCancel)resultAction(box.lastChild,t('Return to lobby','กลับห้อง'),'‹',()=>submit(onCancel)).dataset.command='cancel'
 if(!box.open)box.showModal()
}
function scoreEditor(original,names,onSave,book=data){
 if(Room.active||!book.history?.includes(original))return
 const d=document.createElement('dialog'),savedEdit=book.handInfo?.[original.round]?.adjustment
 let rows=structuredClone(savedEdit?.rows||Session.scoreRows(original))
 d.id='adjustDialog';d.setAttribute('aria-labelledby','adjustTitle')
 d.innerHTML='<header><h2 id="adjustTitle">'+t('Adjust points','ปรับคะแนน')+'</h2><button id="adjAdd">'+t('+ Add','+ เพิ่ม')+'</button></header>'+
  '<div id="adjLiveStrip"></div><div class="adjustScroll"><div id="adjAddWrap" hidden></div><div id="adjListWrap"></div><label>'+t('Rule note','บันทึกกติกา')+'<textarea maxlength="400"></textarea></label></div><p class="adjustStatus" role="status"></p><footer class="resultActions"></footer>'
 document.body.append(d)
 const note=d.querySelector('textarea'),labels=ruleLabels()
 note.value=savedEdit?.note||''
 const originalRows=Session.scoreRows(original)
 const others=to=>tableSeats.filter(i=>i!==to)
 const fresh=()=>({kind:'fool',from:others(original.winners[0]),to:original.winners[0],base:50,factor:1,enabled:true})
 let draft=fresh()
 function display(){
  const result=Session.applyScoreRows(original,rows)
  el('adjLiveStrip').innerHTML=result.net.map((n,i)=>'<div>'+resultAvatar(i)+'<span></span><strong>'+amount(n)+'</strong><small>'+(n===original.net[i]?'':amount(n-original.net[i]))+'</small></div>').join('')
  el('adjLiveStrip').querySelectorAll('div>span:not(.resultPortrait)').forEach((cell,i)=>cell.textContent=names[i])
 }
 function editRow(parent,row,isNew=false){
  const wrap=document.createElement('section');wrap.className='adjustRule'
  const top=document.createElement('header'),line=document.createElement('div')
  line.className='adjustLine';wrap.append(top,line);parent.append(wrap)
  if(isNew){
   const kinds=document.createElement('fieldset');kinds.innerHTML='<legend>'+t('Rule','กติกา')+'</legend>'
   Session.editKinds.forEach(kind=>{
    const opt=document.createElement('label'),input=document.createElement('input')
    input.type='radio';input.name='newRule';input.checked=kind===row.kind
    if(kind===Session.editKinds[0])input.id='adjAddCard'
    input.onchange=()=>row.kind=kind;opt.append(input,labels[kind]);kinds.append(opt)
   });top.append(kinds)
  }else{
   const title=document.createElement('b');title.textContent=labels[row.kind]||row.kind;top.append(title)
   const card=original.transfers[row.index]?.cards?.[0];if(card)top.insertAdjacentHTML('beforeend',receiptCard(card))
  }
  const toggle=button('',()=>{row.enabled=!row.enabled;refresh()},top,'adjustOn')
  toggle.setAttribute('aria-label',labels[row.kind]||row.kind)
  const payer=button('',()=>{
   const opts=[others(row.to),...others(row.to).map(i=>[i])]
   row.from=opts[(opts.findIndex(ids=>ids.join()===row.from.join())+1)%opts.length];refresh()
  },line,'adjustPayer')
  line.append('→')
  const receiver=button('',()=>{
   const all=row.from.length===3
   row.to=(row.to+1)%4
   row.from=all?others(row.to):row.from.filter(i=>i!==row.to)
   if(!row.from.length)row.from=[others(row.to)[0]]
   refresh()
  },line,'adjustReceiver')
  const multiplier=button('',()=>{const values=[1,2,4,8];row.base=Math.round(row.base);row.factor=values[(values.indexOf(row.factor)+1)%4];refresh()},line)
  const minus=button('−',()=>{row.base=Math.max(0,row.base-50);refresh()},line)
  const value=document.createElement('output');line.append(value)
  button('+',()=>{row.base=Math.min(9999,row.base+50);refresh()},line)
  function refresh(updateScores=true){
   toggle.textContent=row.enabled?'✓':'−';toggle.setAttribute('aria-pressed',row.enabled)
   payer.innerHTML=row.from.map(resultAvatar).join('');payer.setAttribute('aria-label',t('Payers','ผู้จ่าย')+' '+row.from.map(i=>names[i]).join(', '))
   receiver.innerHTML=resultAvatar(row.to);receiver.setAttribute('aria-label',t('Receiver','ผู้รับ')+' '+names[row.to])
   multiplier.textContent='×'+row.factor;value.textContent=row.base;minus.disabled=row.base===0
   const prior=originalRows.find(r=>r.index===row.index)
   wrap.classList.toggle('edited',!isNew&&JSON.stringify(prior)!==JSON.stringify(row))
wrap.classList.toggle('disabled',!row.enabled);if(updateScores)display()
  }
  refresh(false)
 }
 function list(){el('adjListWrap').replaceChildren();for(const row of rows)editRow(el('adjListWrap'),row);display()}
 const add=el('adjAddWrap')
 function addRule(){
  add.hidden=false;add.replaceChildren();draft=fresh();editRow(add,draft,true)
  button(t('Add rule','เพิ่มรายการ'),()=>{
   if(rows.length>=original.transfers.length+100)return
   rows.unshift(draft);add.hidden=true;list()
  },add).id='adjCreate'
  add.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});el('adjAddCard').focus({preventScroll:true})
 }
 el('adjAdd').onclick=addRule
 resultAction(d.lastChild,t('Back','กลับ'),'‹',()=>d.close())
 resultAction(d.lastChild,t('Reset','รีเซ็ต'),'↻',()=>{rows=Session.scoreRows(original);note.value='';add.hidden=true;list()})
 resultAction(d.lastChild,t('Save','บันทึก'),'✓',()=>{
  const before=book.handInfo?.[original.round]?.adjustment
  const priorFeedback=data.ruleFeedback
  Session.adjust(data,original,rows,note.value,book)
  if(!Session.save(store,data)){
   const meta=book.handInfo[original.round]
   if(before)meta.adjustment=before;else delete meta.adjustment
   if(priorFeedback)data.ruleFeedback=priorFeedback;else delete data.ruleFeedback
   d.querySelector('.adjustStatus').textContent=t('Could not save changes','บันทึกไม่ได้');return
  }
  d.close();onSave()
 },'adjSave')
 list();d.onclose=()=>d.remove();d.showModal()
}
