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
 button(t('Set up table','ตั้งโต๊ะ'),()=>{d.close();clubScreens.setup()},d.lastChild,'primary')
 d.showModal()
}
function clubHistory(){
 const d=clubPanel(),back=()=>d.close()
 if(data.history?.length||data.archives?.length)tableHistory(d,back)
 else if(RecentPlayers.list(0).length){
  const recent=()=>recentHistory(d,empty,back,7)
  const empty=()=>{
   d.innerHTML='<h2>'+t('History','ประวัติ')+'</h2><p>'+t('No completed hands at this table','ยังไม่มีตาที่จบในโต๊ะนี้')+'</p>'
   historyTabs(d,empty,back,false);button(t('Back','กลับ'),back,d)
  }
  recent()
 }else{
  d.innerHTML='<h2>'+t('History','ประวัติ')+'</h2><p>'+t('Finish a hand to see its result here.','เมื่อจบตาแล้วจะดูผลได้ที่นี่')+'</p>'
  button(t('Back','กลับ'),back,d)
 }
 d.showModal()
}
function clubSettings(){clubSettingsPage()}
function closeClubSetup(){
 const d=el('opening')
 d.close();d.className='';d.innerHTML=openingMarkup;clubScreens.home()
 el('clubSetup')?.focus()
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
 clubScreens.home()
 if(focus)el('clubPlay').focus({preventScroll:true})
}
el('menu').addEventListener('click',()=>{
 const panel=el('panel'),bar=el('close')?.parentElement
 if(!Room.active&&panel.open&&bar&&!el('clubReturnHome')){
  const home=button(t('Home','หน้าหลัก'),openClub,bar)
  home.id='clubReturnHome';bar.prepend(home)
 }
})
if(!restored)restoreClubPreferences()
if(Room.init())main.style.visibility='hidden'
else if(location.hash==='#home'){
 if(restored)restoreFans(data.side)
 history.replaceState(null,'',location.href.split('#')[0])
 openClub(false)
}
else if(restored){restoreFans(data.side);persist();render();schedule()}
else{openClub(false)}
