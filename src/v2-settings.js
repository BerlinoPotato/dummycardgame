const clubPalette=['#ede9fe','#fde8ec','#e6f6ec','#e4f2fb','#fef3c7','#ffedd5']
function clubProfile(defaultColor=clubPalette[0]){
 let record
 try{record=JSON.parse(localStorage.getItem('dummy.v2.profile'))}catch{}
 return {
  status:typeof record?.status==='string'?record.status.slice(0,32):'',
  pastelColor:clubPalette.includes(record?.pastelColor)?record.pastelColor:defaultColor,
  seatColors:[0,1,2,3].map(i=>clubPalette.includes(record?.seatColors?.[i])?record.seatColors[i]:
   i===0&&clubPalette.includes(record?.pastelColor)?record.pastelColor:clubPalette[i])
 }
}
function clubStatus(){return clubProfile().status}
function clubSeatColor(i){return clubProfile().seatColors[i]}
function clubSettingsPage(){clubScreens.preferences('settings')}
function clubGuideScreen({app,I,t,topBarHTML,circAct,currentThemeImg,miniCard}) {
  function motionRadios(kind,label){
   const labels=[t('เร็ว','Fast'),t('ปกติ','Norm'),t('ช้า','Slow')]
   return '<fieldset class="voiceChoices" aria-label="'+label+'">'+motionChoices[kind].map((ms,i)=>
    '<label><input type="radio" data-motion="'+kind+'" name="motion-'+kind+'" value="'+ms+'" '+(motionTime(kind)===ms?'checked':'')+'><span>'+labels[i]+'</span></label>').join('')+'</fieldset>'
  }
  function renderCurvedFan(cards){
   return '<div class="guideFan">'+cards.map(card=>printCard(card)).join('')+'</div>'
  }
  const pages = [
   { tabTh: 'วิธีใช้', tabEn: 'App', cards: ['8♥', '8♦', '8♣'], items: [
    [t('จัดไพ่ในมือ', 'Fan Hand & Grouping'), t('แตะเลือกไพ่ให้เด้งขึ้นเล็กน้อย แล้วกด <span class="kw">จัดกลุ่ม</span> หรือ <span class="kw">แยก</span> เพื่อเรียงชุดส่วนตัวในมือได้ตามใจ', 'Tap cards to lift gently, then tap <span class="kw">Group</span> or <span class="kw">Aside</span> to arrange private sets.')],
    [t('เก็บไพ่และเกิดชุดแรก', 'Collect & Meld'), t('แตะไพ่ในกองกลางที่เข้าชุดกับไพ่ในมือ ตรวจชุด <span class="kw">เปิดเกิดลงโต๊ะ</span> และไพ่ที่เก็บเข้ามือก่อนกด <span class="kw">เก็บไพ่</span>', 'Tap any matching discard to preview <span class="kw">Expose Meld</span> and carried cards before tapping <span class="kw">Collect</span>.')],
    [t('จบตาหรือน็อค WIN', 'Discard or WIN'), t('แตะเลือกไพ่ 1 ใบแล้วกด <span class="kw">ทิ้งไพ่</span> หรือเมื่อลงได้หมดเหลือใบเดียว ปุ่ม <span class="kw">WIN</span> จะขึ้นมาให้ตรวจก่อนน็อคอัตโนมัติ', 'Tap 1 card to <span class="kw">Discard</span>, or once your hand can close, <span class="kw">WIN</span> appears automatically.')]
   ]},
   { tabTh: 'กติกา', tabEn: 'Rules', cards: ['Q♠', '2♣'], items: [
    [`${t('สเปโตคู่', 'Speto Pair')} ${miniCard('Q♠')} + ${miniCard('2♣')}`, t(`ได้ ${miniCard('Q♠')} และ ${miniCard('2♣')} พร้อมกันตอนแจก เลือกโชว์รับ <span class="kw">+150</span> ก่อนเปิดไพ่หัวได้ทันที`, `Dealt ${miniCard('Q♠')} and ${miniCard('2♣')} together? Show for <span class="kw">+150</span> before the Head opens.`)],
    [t('ความรับผิดชอบ 1 รอบ', 'One-Lap Cover'), t('เปิด <span class="kw">ตองขาว</span> หรือเรียงรอสเปโต หากคนอื่นฝากสเปโตก่อนถึงตาคุณอีกครั้ง คุณจ่ายแทนทุกคน', 'Expose <span class="kw">white triples</span> or open Speto runs and cover everyone if linked within one lap.')],
    [t('แต้มไพ่', 'Card Values'), t('สเปโต <span class="kw">50</span> · A <span class="kw">15</span> · 10–K <span class="kw">10</span> · 2–9 <span class="kw">5</span> แต้มไพ่แยกจากคะแนนรับจ่าย', 'Spetos <span class="kw">50</span> · A <span class="kw">15</span> · 10–K <span class="kw">10</span> · 2–9 <span class="kw">5</span>.')]
   ]},
   { tabTh: 'บอท', tabEn: 'Bots', cards: ['Q♥', 'Q♦', 'Q♣'], items: [
    [t('ยุติธรรม 100%', '100% Fair Bots'), t('บอทเห็นเฉพาะ <span class="kw">ไพ่ในมือตัวเอง</span> ชุดที่เปิด ไพ่ทิ้ง และจำนวนไพ่เท่านั้น ไม่แอบดูไพ่ลับ', 'Bots only see <span class="kw">their own hand</span>, public melds, discards, and counts.')],
    [t('กลยุทธ์ตองขาว', 'White Triples'), t('บอทจะเก็บ <span class="kw">ตองแหม่มขาว/สองขาว</span> ไว้จนกว่าสเปโตจะปลอดภัย หรือคุ้มกับแผนน็อค', 'Bots hold vulnerable <span class="kw">white triples</span> unless the Speto is accounted for.')]
   ]}
  ]
  const p = pages[app.guideTab], voiceModes = ['Wood', 'Paper', 'Bell', 'Off'], voiceLabels = [t('ไม้', 'Wood'), t('กระดาษ', 'Paper'), t('ระฆัง', 'Bell'), t('ปิด', 'Off')]
  const groupNames = { Hand: t('ในมือ', 'Hand'), Play: t('เล่นไพ่', 'Play'), Alerts: t('แจ้งเตือน', 'Alerts'), Menu: t('เมนู', 'Menu') }

  return `
   ${topBarHTML({ title: app.settingsMode === 'guide' ? t('คู่มือ Dummy', 'Dummy Guide') : t('ตั้งค่า & เสียง', 'Settings & Audio'), backTo: 'home' })}
   <div class="screenCol dummyBg">
    <div class="pageBody">
     <div class="shopTabs" style="grid-template-columns:1fr 1fr">
     <button class="${app.settingsMode === 'guide' ? 'active' : ''}" data-setmode="guide">${I.guide} ${t('คู่มือ', 'Guide')}</button>
     <button class="${app.settingsMode === 'settings' ? 'active' : ''}" data-setmode="settings">${I.settings} ${t('ตั้งค่า', 'Settings')}</button>
    </div>

    ${app.settingsMode === 'guide' ? `
     <div class="shopTabs">${pages.map((pg, i) => `<button class="${i === app.guideTab ? 'active' : ''}" data-guidetab="${i}">${t(pg.tabTh, pg.tabEn)}</button>`).join('')}</div>
     <div class="softCard" style="background:url('${currentThemeImg()}') center/cover no-repeat;padding:16px;text-align:center">
      ${renderCurvedFan(p.cards, { pitch: 44, rotStep: 6 })}
      <div style="margin-top:8px"><span class="tableMsg">${t(p.tabTh, p.tabEn)} · Dummy VERSION_HERE</span></div>
     </div>
     ${p.items.map(([q, a], idx) => `<details class="breakdownItem" style="background:#ffffff;box-shadow:var(--shadow-soft)" ${idx === 0 ? 'open' : ''}>
      <summary>
       <span>${q}</span>
       <span style="opacity:.55">▾</span>
      </summary>
      <div class="detailBody">${a}</div>
     </details>`).join('')}
    ` : `
     <div class="rateGroupCard">
      <div class="rateGroupHead"><span>${t('เสียงการเล่น', 'Action Sounds')}</span><button class="switchTrack ${sound ? 'on' : ''}" style="margin:0" role="switch" aria-checked="${sound}" aria-label="${t('เสียงการเล่น', 'Action sounds')}" data-act="toggleSound"><span class="switchThumb"></span></button></div>
      ${Object.keys(voices).map(g => `<div class="rateRow">
       <div><b>${groupNames[g]}</b></div>
       <div style="display:flex;gap:8px;align-items:center">
        <fieldset class="voiceChoices" aria-label="${groupNames[g]}">${voiceModes.map((m,i)=>`<label><input type="radio" name="voice-${g}" data-voice="${g}" value="${m}" ${voices[g]===m?'checked':''}><span>${voiceLabels[i]}</span></label>`).join('')}</fieldset>
        <button class="circleBtn" style="width:36px;height:36px;background:#e6f6ee;color:#148056" aria-label="${t('ทดสอบเสียง', 'Test sound')} ${groupNames[g]}" data-test-sound="${g}">${I.play.replace('class="gIcon"','class="gIcon sm"')}</button>
       </div>
      </div>`).join('')}
     </div>

     <div class="rateGroupCard">
      <div class="rateGroupHead"><span>${t('ความเร็ว & การแจ้งเตือน', 'Motion & Notices')}</span></div>
      <div class="rateRow">
       <div><b>${t('แจกไพ่ต้นเกม', 'Opening Deal')}</b></div>
       <div class="segGroup">
        ${motionRadios('deal',t('แจกไพ่ต้นเกม','Opening deal'))}
       </div>
      </div>
      <div class="rateRow">
       <div><b>${t('จั่วหรือเก็บไพ่', 'Draw / Take')}</b></div>
       <div class="segGroup">
        ${motionRadios('pickup',t('จั่วหรือเก็บไพ่','Draw or take'))}
       </div>
      </div>
      <div class="rateRow">
       <div><b>${t('เวลาข้อความแจ้งเตือน (วิ)', 'Notice Fade (s)')}</b></div>
       <input type="number" min="1" max="60" value="${duration()}" data-duration aria-label="${t('เวลาแจ้งเตือน', 'Notice duration')}" id="noticeSecInput" style="width:68px;padding:6px 10px;border-radius:999px;border:0;background:#eef2f0;font-size:16.5px;text-align:center">
      </div>
     </div>`}
    </div>
    ${app.settingsMode === 'settings' ? `<div class="pinnedActions">
     ${circAct({ icon: I.edit, label: t('โปรไฟล์ & สถานะ', 'Profile'), attrs: 'data-act="openNames"' })}
     ${circAct({ icon: I.replay, label: t('เริ่มชุดใหม่', 'New Session'), tone: 'crimson', attrs: 'data-nav="setup-rules"' })}
    </div>` : ''}
   </div>`
 }
function clubGuideEvents(event,app,paint){
 const b=event.target.closest('button')
 if(!b)return false
 const {setmode,guidetab,testSound,act}=b.dataset
 if(setmode)app.settingsMode=setmode
 else if(guidetab!==undefined)app.guideTab=Number(guidetab)
 else if(testSound){cue(soundGroups[testSound][0]);return true}
 else if(act==='toggleSound'){
  el('sound').click()
  clubScreens.preferences('settings')
  return true
 }else return false
 paint(true)
 return true
}
document.addEventListener('change',event=>{
 const control=event.target
 if(!control.matches('#clubHome input[data-voice]:checked'))return
 const group=control.dataset.voice
 if(Object.hasOwn(soundGroups,group)&&modes.includes(control.value)){
  voices[group]=control.value;persist()
 }
})
