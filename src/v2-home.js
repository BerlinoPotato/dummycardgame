const openingMarkup=el('opening').innerHTML
const clubPrefsKey='dummy.v2.clubPreferences'
function saveClubPreferences(){
 try{localStorage.setItem(clubPrefsKey,JSON.stringify({locale:data.locale,aliases,sound,voices}))}catch{}
}
function restoreClubPreferences(){
 data.locale=/^th(?:-|$)/i.test(navigator.language)?'th':'en'
 try{
  const p=JSON.parse(localStorage.getItem(clubPrefsKey))
  if(!p)return
  if(p.locale==='en'||p.locale==='th')data.locale=p.locale
  if(typeof p.sound==='boolean')sound=p.sound
  voices=soundChoices(p.voices)
  if(Array.isArray(p.aliases)&&p.aliases.length===4)
   aliases=p.aliases.map(n=>typeof n==='string'&&n.length<=16&&!/[<>&"']/u.test(n)?n.trim():'')
 }catch{}
}
const clubIcons={
 people:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 4a3 3 0 0 1 0 6m2 4a6 6 0 0 1 4 5"/>',
 spade:'<path d="M12 2C10 6 3 9 3 14a5 5 0 0 0 8 3c0 2-1 4-3 5h8c-2-1-3-3-3-5a5 5 0 0 0 8-3c0-5-7-8-9-12Z" fill="currentColor" stroke="none"/>',
 rules:'<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 guide:'<path d="M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1Zm0 0v15"/>',
 history:'<path d="M3 10a9 9 0 1 1 1 7m-1-7V4m0 6h6m3-4v6l4 2"/>',
 settings:'<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="8" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="19" r="2"/>',
 edit:'<path d="m5 16-1 4 4-1L20 7l-3-3Z"/>'
}
function clubIcon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+clubIcons[name]+'</svg>'
}
function clubAction(id,icon,title,subtitle){
 const label='<span class="clubIcon">'+clubIcon(icon)+'</span><span class="clubLabel"><strong>'+title+'</strong>'+
  (subtitle?'<small>'+subtitle+'</small>':'')+'</span>'
 return '<button type="button" id="'+id+'">'+label+(subtitle?'<span class="clubChevron" aria-hidden="true">›</span>':'')+'</button>'
}
function renderClub(){
 const home=el('clubHome'),history=data.history||[],hasTable=Boolean(restored)||data.version===2
 const focused=home.contains(document.activeElement)?document.activeElement.id:null
 document.documentElement.lang=data.locale
 home.innerHTML='<div class="clubShell"><div class="clubTop"><h1 id="clubTitle">Dummy Club</h1><div><button id="clubLang">'+t('ไทย','EN')+'</button><button id="clubSound"></button></div></div>'+
  '<div class="clubBody"><section class="clubProfile"><div class="clubBrand"><i class="clubLogo" aria-hidden="true"></i><div><h2>'+t('Thai Dummy','ไพ่ดัมมี่')+'</h2><p>'+t('Solo card game','ไพ่ดัมมี่แบบเล่นคนเดียว')+'</p></div></div>'+
  '<div class="clubPlayer"><i class="clubAvatar" aria-hidden="true"></i><div><strong id="clubPlayerName"></strong><small>'+t('Local player','ผู้เล่นในเครื่อง')+'</small></div><button id="clubNames" aria-label="'+t('Edit names','แก้ไขชื่อ')+'">'+clubIcon('edit')+'</button></div>'+
  '<dl class="clubStats" aria-label="'+t('Current table','โต๊ะปัจจุบัน')+'">'+[[amount(history.reduce((n,r)=>n+r.net[0],0)),t('Table points','คะแนนโต๊ะ')],[history.filter(r=>r.winners.includes(0)).length+' / '+history.length,t('Wins / hands','ชนะ / ตา')],['VERSION_HERE',t('Version','เวอร์ชัน')]].map(([value,label])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></section>'+
  '<div class="clubModes">'+clubAction('clubPlay','spade',hasTable?t('Resume Solo','เล่นต่อ'):t('Play Solo','เล่นคนเดียว'),hasTable?t('Hand ','ตาที่ ')+state.round:t('Four seats · Standard rules','สี่ที่นั่ง · กติกามาตรฐาน'))+
  clubAction('clubSetup','rules',t('New Table & Rules','ตั้งโต๊ะใหม่และกติกา'),t('Set points and seating','ตั้งคะแนนและที่นั่ง'))+'</div>'+
  '<div class="clubQuick">'+clubAction('clubHistory','history',t('History','ประวัติ'))+clubAction('clubGuide','guide',t('Guide','คู่มือ'))+clubAction('clubSettings','settings',t('Settings','ตั้งค่า'))+'</div></div></div>'
 el('clubPlayerName').textContent=name(0)
 el('clubLang').onclick=()=>{data.locale=t('th','en');persist();renderClub()}
 speakerIcon(el('clubSound'))
 el('clubSound').onclick=()=>el('sound').click()
 el('clubNames').onclick=editNames
 el('clubPlay').onclick=()=>{
  if(!hasTable)return openingDraw(R.scoring.sharedDefaults,true)
  leaveClub();render();schedule()
 }
 el('clubSetup').onclick=()=>hasTable?clubReplacement():setupTable()
 el('clubHistory').onclick=clubHistory
 el('clubSettings').onclick=clubSettings
 guideButton(el('clubGuide'))
 Room.entry(home.querySelector('.clubModes'))
 if(focused)el(focused)?.focus({preventScroll:true})
}
function clubPanel(){
 const d=el('panel')
 d.className='sheet clubSheet'
 d.onclose=()=>{d.replaceChildren();d.classList.remove('clubSheet')}
 return d
}
function clubReplacement(){
 const d=clubPanel()
 d.innerHTML='<h2>'+t('Start a new table?','ตั้งโต๊ะใหม่หรือไม่')+'</h2><p>'+t('Dealing replaces this hand. Completed hands remain in History.','การแจกไพ่จะแทนที่ตาปัจจุบัน ผลของตาที่จบแล้วจะอยู่ในประวัติ')+'</p><div class="buttons"></div>'
 button(t('Back','กลับ'),()=>d.close(),d.lastChild)
 button(t('Set up table','ตั้งโต๊ะ'),()=>{d.close();setupTable()},d.lastChild,'primary')
 d.showModal()
}
function clubHistory(){
 const d=clubPanel(),back=()=>d.close()
 if(data.history?.length||data.archives?.length)tableHistory(d,back)
 else{
  d.innerHTML='<h2>'+t('History','ประวัติ')+'</h2><p>'+t('Finish a hand to see its result here.','เมื่อจบตาแล้วจะดูผลได้ที่นี่')+'</p>'
  button(t('Back','กลับ'),back,d)
 }
 d.showModal()
}
function clubSettings(){
 const d=clubPanel()
 d.innerHTML='<h2>'+t('Settings','ตั้งค่า')+'</h2>'+displaySettings()+motionSettings()+'<div class="buttons"></div>'
 soundButton(d.lastChild)
 button(t('Back','กลับ'),()=>d.close(),d.lastChild);d.showModal()
}
function closeClubSetup(){
 const d=el('opening')
 d.close();d.className='';d.innerHTML=openingMarkup;renderClub()
 el('clubSetup').focus()
}
function leaveClub(){
 el('clubHome').querySelector('#together')?.remove()
 document.body.classList.remove('atClub')
 el('clubHome').hidden=true;main.inert=false;main.style.visibility=''
}
function openClub(focus=true){
 clearTimeout(timer);clearBills()
 leaveFinalView();el('endReview')?.remove()
 document.body.classList.add('atClub')
 el('clubHome').hidden=false;main.inert=true
 for(const d of [el('results'),el('panel')])if(d.open)d.close()
 renderClub()
 if(focus)el('clubPlay').focus({preventScroll:true})
}
el('menu').addEventListener('click',()=>{
 const panel=el('panel'),bar=el('close')?.parentElement
 if(!Room.active&&panel.open&&bar&&!el('clubReturnHome')){
  const home=button(t('Home','หน้าหลัก'),openClub,bar)
  home.id='clubReturnHome';bar.prepend(home)
 }
})
if(Room.init())main.style.visibility='hidden'
else if(restored){restoreFans(data.side);persist();render();schedule()}
else{restoreClubPreferences();openClub(false)}
