function clubAsset(key) {
 const type = key.split('-')[0]
 const directory = key.includes('-') && {char:'avatars',table:'tables',rule:'rules',back:'cards',logo:'brand',art:'brand'}[type]
 const path='assets/' + (directory ? directory+'/'+key+(directory==='brand'?'.png':'.jpg') : 'icons/'+key+'.svg')
 return typeof clubArt==='undefined' ? path : clubArt[path] || path
}
function clubAppearance() { return {...clubScreens.appearance} }
function clubIcon(key) { return '<img class="gIcon" src="'+clubAsset(key==='people'?'users':key)+'" alt="">' }
function renderClub() { clubScreens.refresh() }
const clubScreens = (() => {
 const P = new Proxy({}, {get: (_,key)=>clubAsset(key)})
 const I = new Proxy({}, {get: (_,key)=>clubIcon(key)})
 const t = (thai,english)=>data.locale==='th'?thai:english
 const signed = amount
 const hasTable = ()=>Boolean(restored)||data.version===2
 const miniCard = c=>CartoonDecks.renderMiniRect(c,false)
 const cardImg = (card,deck=(app.previewDeck || app.deckId))=>card==='back'?CartoonDecks.renderBack(deck,P):CartoonDecks.renderFront(card,deck,P)
 const seatAvatar = ()=>P['char-'+(app.page==='shop' && app.previewAvatar || app.avatarId)]
 const currentThemeImg = ()=>app.previewTheme === 'custom' ? app.customTableImg : P['table-'+(app.previewTheme || app.themeId)]
const ASSETS = {
  avatars: [
   { id: 'bee', nameTh: 'บี (คุณ)', nameEn: 'Bee (You)', roleTh: 'ตัวละครหลัก', roleEn: 'Starter Hero', price: 0, img: P['char-bee'], pastel: '#ede9fe' },
   { id: 'pim', nameTh: 'พิม', nameEn: 'Pim', roleTh: 'สาวช่างสังเกต', roleEn: 'Coral Strategist', price: 0, img: P['char-pim'], pastel: '#fde8ec' },
   { id: 'nok', nameTh: 'นก', nameEn: 'Nok', roleTh: 'จอมคำนวณ', roleEn: 'Sharp Analyst', price: 0, img: P['char-nok'], pastel: '#e6f6ec' },
   { id: 'bank', nameTh: 'แบงก์', nameEn: 'Bank', roleTh: 'สายลุยใจถึง', roleEn: 'Bold Risk-Taker', price: 0, img: P['char-bank'], pastel: '#e4f2fb' },
   { id: 'queen', nameTh: 'แหม่มใหญ่', nameEn: 'Spade Queen', roleTh: 'ราชินีโพดำ', roleEn: 'Royal Speto', price: 39, img: P['char-queen'], pastel: '#fef3c7' },
   { id: 'cat', nameTh: 'แมวกวักนำโชค', nameEn: 'Lucky Cat', roleTh: 'มาสคอตนำโชค', roleEn: 'Lucky Mascot', price: 39, img: P['char-cat'], pastel: '#ffedd5' }
  ],
  themes: [
   { id: 'mint', nameTh: 'มินต์โมโนโพลี', nameEn: 'Monopoly Mint', descTh: 'มินต์อ่อนสบายตา ลายขอบครีม', descEn: 'Calm pastel mint & cream corner trim', price: 0, img: P['table-mint'], isDark: false, header: '#d93a3a' },
   { id: 'cafe', nameTh: 'คาเฟ่ริมทะเล', nameEn: 'Seaside Cafe', descTh: 'ไม้โอ๊คอ่อน หวายสาน และขอบฟ้า', descEn: 'Sunlit pale oak & rattan coastal table', price: 0, img: P['table-cafe'], isDark: false, header: '#d93a3a' },
   { id: 'sakura', nameTh: 'สวนซากุระ', nameEn: 'Sakura Linen', descTh: 'ผ้าลินินครีมอ่อน กลีบซากุระมุมโต๊ะ', descEn: 'Soft blush linen with corner blossoms', price: 49, img: P['table-sakura'], isDark: false, header: '#d93a3a' },
   { id: 'sky', nameTh: 'ฟ้าสแกนดิเนเวีย', nameEn: 'Nordic Sky', descTh: 'ผ้าทอสีฟ้าพาสเทล สะอาดตา', descEn: 'Pastel sky-blue minimalist woven mat', price: 49, img: P['table-sky'], isDark: false, header: '#d93a3a' },
   { id: 'emerald', nameTh: 'มรกตคลาสสิก', nameEn: 'Classic Emerald', descTh: 'สักหลาดเขียวมรกตทอละเอียด', descEn: 'Tournament dark emerald baize', price: 49, img: P['table-emerald'], isDark: true, header: '#148056' },
   { id: 'teak', nameTh: 'ไม้สักไทย', nameEn: 'Royal Teak', descTh: 'โต๊ะสีเข้ม', descEn: 'Dark felt', price: 79, img: P['table-teak'], isDark: true },
   { id: 'velvet', nameTh: 'กำมะหยี่มิดไนท์', nameEn: 'Midnight Velvet', descTh: 'โต๊ะสีเข้ม', descEn: 'Dark felt', price: 79, img: P['table-velvet'], isDark: true },
   { id: 'crimson', nameTh: 'ไพลินแดง', nameEn: 'Crimson Club', descTh: 'โต๊ะสีเข้ม', descEn: 'Dark felt', price: 79, img: P['table-crimson'], isDark: true },
   { id: 'custom', nameTh: 'อัปโหลดรูปโต๊ะเอง', nameEn: 'Custom Photo Table', descTh: 'ใช้รูปโปรดของคุณเป็นพื้นโต๊ะไพ่', descEn: 'Upload your own photo as table surface', price: 99, img: null, isDark: false, header: '#d93a3a', isCustom: true }
  ],
  decks: [
   { id: 'classic', nameTh: 'ชุดมาตรฐาน (เดิม)', nameEn: 'Production Classic', descTh: 'หน้าไพ่มาตรฐานจริง + หลังลายมรกต', descEn: 'Your classic production fronts + emerald back', price: 0 },
   { id: 'cartoon-cast', nameTh: 'ดัมมี่การ์ตูน', nameEn: 'Cartoon Cast', descTh: 'หน้าไพ่ตัวละครการ์ตูน + หลังน้ำเงิน', descEn: 'Illustrated character court fronts + blue back', price: 49 },
   { id: 'neko-pop', nameTh: 'แมวกวักคาวาอี้', nameEn: 'Lucky Neko Pop', descTh: 'หน้าไพ่แมวกวักน่ารัก + หลังแดงทอง', descEn: 'Cute Lucky Cat cartoon fronts + crimson back', price: 49 },
   { id: 'monopoly-pop', nameTh: 'โมโนโพลีพาสเทล', nameEn: 'Pastel Board Pop', descTh: 'หน้าไพ่สีสดตัวใหญ่ + หลังแดงโมโนโพลี', descEn: 'Oversized cheerful cartoon fronts + red back', price: 39 }
  ]
 }

 function circAct({ icon, label, tone = '', size = '', attrs = '', disabled = false }) {
  return `<button class="circAct ${tone} ${size}" ${attrs} ${disabled ? 'disabled' : ''}>
   <span class="circOrb">${icon}</span>
   <span class="circCap">${label}</span>
  </button>`
 }

 // === Shared Header ===
 function topBarHTML({ title, backTo = 'home', stepper = -1, rightHTML = '' }) {
  const steps = [
   { k: 'setup-rules', th: 'กติกา', en: 'Rules' },
   { k: 'shop-themes', th: 'โต๊ะ', en: 'Table' },
   { k: 'shop-decks', th: 'ชุดไพ่', en: 'Decks' },
   { k: 'shop-avatars', th: 'ตัวละคร', en: 'Avatar' }
  ]
  const pct = stepper < 0 ? 0 : [14, 40, 68, 100][stepper]
  return `<div role="banner" class="topBar">
   <div class="topBarRow">
    ${backTo ? `<button id="setupHome" class="circleBack" data-nav="${backTo}" aria-label="${t('กลับ', 'Back')}">${I.back}</button>` : `<img src="${P['logo-dummy']}" style="width:40px;height:40px;object-fit:contain" alt="">`}
    <h1 class="topBarTitle" id="clubTitle">${title}</h1>
    <div style="display:flex;gap:6px;align-items:center">
     ${rightHTML}
     <button class="circleAction" id="${app.page==='home'?'clubLang':'setupLang'}" data-act="toggleLang">${t('EN', 'ไทย')}</button>
    </div>
   </div>
   ${stepper >= 0 ? `<div class="stepper">
    <div class="stepLabels">${steps.map((s, i) => `<button class="${i === stepper ? 'active' : ''}" data-step="${s.k}">${t(s.th, s.en)}</button>`).join('')}</div>
    <div class="stepTrack"><div class="stepFill" style="width:${pct}%"></div>${steps.map((_, i) => `<span class="stepDot ${i < stepper ? 'done' : i === stepper ? 'active' : ''}"></span>`).join('')}</div>
   </div>` : ''}
  </div>`
 }

 function renderHome() {
  const receipts=[...(data.archives||[]),data].flatMap(book=>(book.history||[]).map(r=>Session.displayReceipt(book,r)))
  const totalNet=receipts.reduce((n,r)=>n+r.net[0],0)
  const wins=receipts.filter(r=>r.winners.includes(0)).length
  return `
   ${topBarHTML({
    title: 'Dummy Club',
    backTo: null,
    rightHTML: `<button class="circleAction ${sound ? '' : 'muted'}" style="width:38px;padding:0" id="clubSound" data-act="toggleSound" aria-label="${t('เสียง', 'Sound')}">${sound ? I.soundOn : I.soundOff}</button>`
   })}
   <div class="pageBody dummyBg">
    <section class="softCard">
     <div class="heroLogoRow">
      <img class="heroLogoImg" src="${P['logo-dummy']}" alt="Dummy Logo">
      <div style="flex:1;min-width:0">
       <div style="font-size:21px;font-weight:500;color:#1e293b;line-height:1.2">${t('ดัมมี่ออนไลน์ · ออฟไลน์', 'Thai Dummy')}</div>
       <div style="font-size:15px;color:#5b6778;margin-top:2px">${t('เล่นคนเดียวฟรี หรือสร้างห้องชวนเพื่อน', 'Solo offline or private friend room')}</div>
      </div>
     </div>
     <div class="heroPlayerBar">
      <img class="heroAvatar" src="${seatAvatar(0)}" alt="">
      <div style="flex:1;min-width:0">
       <b id="clubPlayerName" style="font-size:18px;display:block;line-height:1.2"></b>
       <div id="clubPlayerStatus" style="font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
      </div>
      <button class="circleAction" style="width:36px;height:36px;padding:0" id="clubNames" data-act="openNames" aria-label="${t('แก้ไขโปรไฟล์และสถานะ', 'Edit profile & status')}">${I.edit}</button>
     </div>
     <div class="heroStats">
      <div class="heroStatBox"><b class="${totalNet<0?'negative':''}">${signed(totalNet)}</b><small>${t('คะแนน', 'Points')}</small></div>
      <div class="heroStatBox"><b>${wins} / ${receipts.length}</b><small>${t('ชนะ / ตา', 'Wins')}</small></div>
      <div class="heroStatBox"><b>VERSION_HERE</b><small>${ready ? t('ออฟไลน์','Offline') : t('เวอร์ชัน','Version')}</small></div>
     </div>
    </section>

    <div class="modeGrid clubModes">
     <button class="modeCard" id="clubPlay" data-nav="table">
      <div class="modeIcon" style="background:#e6f6ee;color:#148056">${I.spade}</div>
      <div>
       <h3>${t('เล่นคนเดียว (Solo)', 'Play Solo')}</h3>
       <p id="clubSoloDetail">${t('เล่นคนเดียวฟรีแบบออฟไลน์','Free offline play')}</p>
      </div>
      <span class="modeTag" style="background:#148056;color:#ffffff">${hasTable() ? t('เล่นต่อ','Resume') : t('เล่น','Play')}</span>
     </button>

     <button class="modeCard" id="clubSetup" data-nav="setup-rules">
      <div class="modeIcon" style="background:#fdecec;color:#d93a3a">${I.sliders}</div>
      <div>
       <h3>${t('ตั้งโต๊ะใหม่ & กติกา', 'New Table & Rules')}</h3>
       <p>${t('ปรับคะแนน เลือกโต๊ะ ชุดไพ่ และตัวละคร', 'Customize rules, table, deck & avatar')}</p>
      </div>
     </button>

     <button class="modeCard" id="together" data-nav="lobby">
      <div class="modeIcon" style="background:#e4f2fb;color:#1d4ed8">${I.users}</div>
      <div>
       <h3>${t('เล่นด้วยกัน (ห้องส่วนตัว)', 'Play Together')}</h3>
       <p>${t('3–4 คน · เชิญด้วย QR หรือ PIN', '3–4 seats · Invite via QR or PIN')}</p>
      </div>
      <span class="modeTag" style="background:#e4f2fb;color:#1d4ed8">${t('ห้องเพื่อน', 'Room')}</span>
     </button>
    </div>

    <div class="quickRow">
     <button class="quickTile" id="clubShop" data-nav="shop"><span class="qi" style="background:#fdecec;color:#d93a3a">${I.shop}</span>${t('ร้านค้า', 'Shop')}</button>
     <button class="quickTile" id="clubHistory" data-nav="history"><span class="qi" style="background:#e4f2fb;color:#1d4ed8">${I.history}</span>${t('ประวัติ', 'History')}</button>
     <button class="quickTile" id="clubGuide" data-act="openGuide"><span class="qi" style="background:#e6f6ee;color:#148056">${I.guide}</span>${t('คู่มือ', 'Guide')}</button>
     <button class="quickTile" id="clubSettings" data-act="openSettings"><span class="qi" style="background:#eef2f5;color:#475569">${I.settings}</span>${t('ตั้งค่า', 'Settings')}</button>
    </div>
   </div>`
 }

 function renderSetupRules() {
  const p = app.prices
  const special7 = [
   { k: 'publicHead', th: 'เกิดหัว', en: 'Public Head', subTh: 'คนอื่นจ่ายผู้เกิดหัว', subEn: 'Others pay Head opener' },
   { k: 'publicSpeto', th: 'เกิดสเปโต', en: 'Public Speto', subTh: `${miniCard('Q♠')} / ${miniCard('2♣')} · รวมคว่ำสเปโต/ดัมมี่`, subEn: `${miniCard('Q♠')} / ${miniCard('2♣')} + closing bonuses` },
   { k: 'reveal', th: 'โชว์สเปโตคู่', en: 'Show Speto Pair', subTh: `ได้ ${miniCard('Q♠')} + ${miniCard('2♣')} ตอนแจก`, subEn: `Dealt ${miniCard('Q♠')} + ${miniCard('2♣')} together` },
   { k: 'full', th: 'ตีเต็ม', en: 'Full Meld', subTh: 'ผู้ทิ้งทำตองในกองกลาง', subEn: 'Completes triple in pile' },
   { k: 'link', th: 'ตีดัมมี่', en: 'Public Link', subTh: 'ผู้ทิ้งไพ่ที่ฝากชุดเปิดได้', subEn: 'Discard extends public set' },
   { k: 'fool', th: 'ตีโง่', en: 'Winning Discard', subTh: p.foolAll ? 'จ่ายผู้เล่นอื่นทุกคน' : 'จ่ายผู้ชนะเท่านั้น', subEn: p.foolAll ? 'Pays all others' : 'Pays winner only' },
   { k: 'hold', th: 'อมสเปโต', en: 'Held Speto', subTh: 'ถือสเปโตค้างมือตอนจบตา', subEn: 'Held Speto penalty' }
  ]
  const multipliers = [
   { k: 'head', th: 'แต้มไพ่หัว', en: 'Head card value', subTh: 'แทนแต้มปกติของใบหัว', subEn: 'Replaces pip value' },
   { k: 'dark', th: 'น็อคมืด', en: 'Dark win', subTh: 'คูณยอดผู้แพ้ที่เกิดแล้ว', subEn: 'Vs opened losers', multi: true },
   { k: 'both', th: 'มืดชนมืด', en: 'Both dark', subTh: 'คูณยอดผู้แพ้ที่ยังไม่เกิด', subEn: 'Vs unopened losers', multi: true },
   { k: 'suit', th: 'น็อคสี', en: 'One suit', subTh: 'ลงไพ่ดอกเดียวกันหมด', subEn: 'All plays same suit', multi: true },
   { k: 'darkSuit', th: 'น็อคมืดสี', en: 'Dark suit', subTh: 'น็อคมืด + ดอกเดียวกันหมด', subEn: 'Dark + one suit', multi: true }
  ]

  return `
   ${topBarHTML({
    title: t('ตั้งกติกาโต๊ะ', 'Table Rules'), backTo: 'home', stepper: 0,
    rightHTML: `<button class="circleAction" data-nav="draw">${t('เริ่มเกม', 'Start')}</button>`
   })}
   <div class="screenCol dummyBg">
    <div class="pageBody">
     <div class="sectionTitle"><span>${t('เลือก 1 ใน 2 รูปแบบ', 'Pick 1 of 2 Styles')}</span><span style="font-size:14px;color:#5b6778">${t('แตะฝั่งที่ต้องการ', 'Tap either side')}</span></div>

    <div class="choiceStage">
     <button class="choiceOpt ${!p.foolAll ? 'active' : ''}" data-rule="foolAll:0">
      <img class="ruleArtImg" src="${P['rule-fool-win']}" alt="">
      <b>${t('ตีโง่: ผู้ชนะเท่านั้น', 'Fool: Winner Only')}</b>
      <small>${t('จ่ายให้ผู้ชนะคนเดียว', 'Pays only the winner')}</small>
      <span class="choicePillTag">${!p.foolAll ? t('เลือกอยู่', 'Selected') : t('เลือก', 'Choose')}</span>
     </button>
     <span class="orOrb">${t('หรือ', 'OR')}</span>
     <button class="choiceOpt ${p.foolAll ? 'active' : ''}" data-rule="foolAll:1">
      <img class="ruleArtImg" src="${P['rule-fool-all']}" alt="">
      <b>${t('ตีโง่: จ่ายทุกคน', 'Fool: All Others')}</b>
      <small>${t('จ่ายผู้เล่นอื่นทุกคน', 'Pays every opponent')}</small>
      <span class="choicePillTag">${p.foolAll ? t('เลือกอยู่', 'Selected') : t('เลือก', 'Choose')}</span>
     </button>
    </div>

    <div class="choiceStage">
     <button class="choiceOpt ${!p.darkBonuses ? 'active' : ''}" data-rule="darkBonuses:0">
      <img class="ruleArtImg" src="${P['rule-dark-win']}" alt="">
      <b>${t('น็อคมืด: เฉพาะชนะ', 'Dark: Win Only')}</b>
      <small>${t('โบนัสคิดอัตราปกติ', 'Bonuses stay base rate')}</small>
      <span class="choicePillTag">${!p.darkBonuses ? t('เลือกอยู่', 'Selected') : t('เลือก', 'Choose')}</span>
     </button>
     <span class="orOrb">${t('หรือ', 'OR')}</span>
     <button class="choiceOpt ${p.darkBonuses ? 'active' : ''}" data-rule="darkBonuses:1">
      <img class="ruleArtImg" src="${P['rule-dark-all']}" alt="">
      <b>${t('น็อคมืด: คูณโบนัส', 'Dark: Win + All')}</b>
      <small>${t('คูณหัว สเปโต ดัมมี่ด้วย', 'Multiplies all bonuses')}</small>
      <span class="choicePillTag">${p.darkBonuses ? t('เลือกอยู่', 'Selected') : t('เลือก', 'Choose')}</span>
     </button>
    </div>

    <div class="sectionTitle"><span>${t('ตัวเลือกเสริม (เปิด / ปิดอิสระ)', 'Extra Switches (On / Off)')}</span></div>
    <div class="toggleGrid">
     <button class="toggleCard ${p.stack ? 'on' : ''}" data-rule="toggle:stack">
      <img class="ruleArtImg" src="${P['rule-stack']}" alt="">
      <b>${t('หักรวมทุกข้อ', 'Combine Fines')}</b>
      <small>${t('ผิดหลายข้อคิดรวมหมด', 'Apply every fine')}</small>
      <span class="switchTrack"><span class="switchThumb"></span></span>
     </button>
     <button class="toggleCard ${app.randomSeats ? 'on' : ''}" data-rule="toggle:randomSeats">
      <img class="ruleArtImg" src="${P['rule-shuffle']}" alt="">
      <b>${t('สลับที่นั่งทุกตา', 'Shuffle Seats')}</b>
      <small>${t('สุ่มลำดับใหม่ทุกตา', 'Randomize each hand')}</small>
      <span class="switchTrack"><span class="switchThumb"></span></span>
     </button>
    </div>

    <div class="sectionTitle"><span>${t('อัตราคะแนน', 'Point Rates')}</span><span style="font-size:14px;color:#5b6778">0 = ${t('ปิด', 'off')}</span></div>
    <div class="rateGroupCard">
     <div class="rateRow">
      <div><b>${t('ชนะ (Win)', 'Win')}</b><small>${t('ผู้แพ้แต่ละคนจ่ายให้ผู้ชนะ', 'Each loser pays winner')}</small></div>
      <button class="rateChip accent" data-edit-rate="win">${p.win}</button>
     </div>

     <div class="rateRow" style="background:#f8fbf9">
      <div>
       <b>${t('7 รายการพิเศษใช้ค่าเดียวกัน', 'Same rate for all 7 specials')}</b>
       <small>${app.sameSpecialRate ? t('แตะตัวเลขเพื่อปรับพร้อมกันทั้ง 7 ข้อ', 'Tap number to adjust all 7 at once') : t('ตั้งแยกทีละรายการด้านล่าง', 'Customizing each rule below')}</small>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
       ${app.sameSpecialRate ? `<button class="rateChip accent" data-edit-rate="_common">${p.publicHead}</button>` : ''}
       <button class="switchTrack ${app.sameSpecialRate ? 'on' : ''}" style="margin:0" data-act="toggleSameRate" aria-label="${t('ใช้ค่าเดียวกัน', 'Use same value')}"><span class="switchThumb"></span></button>
      </div>
     </div>
     ${app.sameSpecialRate
      ? `<div class="sharedPillsWrap" style="background:#f8fbf9">${special7.map(it => `<span class="sharedTag">${t(it.th, it.en)} · ${p[it.k]}</span>`).join('')}</div>`
      : special7.map(it => `<div class="rateRow">
         <div><b>${t(it.th, it.en)}</b><small>${t(it.subTh, it.subEn)}</small></div>
         <button class="rateChip ${p[it.k] === 0 ? 'off' : ''}" data-edit-rate="${it.k}">${p[it.k]}</button>
        </div>`).join('')}
    </div>

     <div class="rateGroupCard">
      <div class="rateGroupHead"><span>${t('แต้มไพ่หัว & ตัวคูณน็อค (1 = ปิด)', 'Head & Win Multipliers (1 = off)')}</span></div>
      ${multipliers.map(it => {
       const val = p[it.k], off = (it.multi && val === 1) || (!it.multi && val === 0)
       return `<div class="rateRow">
        <div><b>${t(it.th, it.en)}</b><small>${t(it.subTh, it.subEn)}</small></div>
        <button class="rateChip ${off ? 'off' : ''}" data-edit-rate="${it.k}">${it.multi ? '×' + val : val}</button>
       </div>`
      }).join('')}
     </div>
    </div>
    <div class="pinnedActions">
     ${circAct({ icon: I.shop, label: t('โต๊ะ & ชุดไพ่', 'Themes'), attrs: 'data-nav="shop"' })}
     ${circAct({ icon: I.cards, label: t('จั่วหาคนเริ่ม', 'Start Draw'), tone: 'crimson', attrs: 'id="startTable" data-nav="draw"' })}
    </div>
   </div>`
 }

 function renderShop() {
  const stepMap = { themes: 1, decks: 2, avatars: 3 }
  const isPro = !!app.owned._proBundle
  const curImg = currentThemeImg()
  return `
   ${topBarHTML({
    title: t('ปรับแต่ง & ร้านค้า', 'Customize & Shop'), backTo: app.shopOrigin, stepper: stepMap[app.shopTab],
    rightHTML: `<button class="circleAction" data-nav="draw">${t('เล่นเลย', 'Play')}</button>`
   })}
   <div class="pageBody dummyBg">
    <input type="file" id="customTableUpload" accept="image/*" style="display:none">

    <div class="livePreviewStage" style="background-image:url('${curImg}')">
     <div class="stageCardFan">
      <div class="stageCard" style="transform:rotate(-10deg) translateY(4px)">${cardImg('back')}</div>
      <div class="stageCard isHeadCard" style="transform:rotate(-3deg)">${cardImg('4♣')}</div>
      <div class="stageCard spetoGlint" style="transform:rotate(4deg)">${cardImg('Q♠')}</div>
      <div class="stageCard" style="transform:rotate(11deg) translateY(4px)">${cardImg('K♥')}</div>
     </div>
     <img src="${seatAvatar(0)}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;box-shadow:0 4px 12px rgba(0,0,0,0.28)" alt="">
     <span class="stageLabel">${app.previewTheme || app.previewAvatar || app.previewDeck ? t('ดูตัวอย่างเท่านั้น','Preview only') : t('พรีวิวโต๊ะ + ชุดไพ่จริง', 'Live Table & Deck Preview')}</span>
    </div>

    <div class="shopTabs">
     <button class="${app.shopTab === 'themes' ? 'active' : ''}" data-shoptab="themes">${I.table} ${t('โต๊ะไพ่', 'Tables')}</button>
     <button class="${app.shopTab === 'decks' ? 'active' : ''}" data-shoptab="decks">${I.cards} ${t('ชุดไพ่', 'Decks')}</button>
     <button class="${app.shopTab === 'avatars' ? 'active' : ''}" data-shoptab="avatars">${I.crown} ${t('ตัวละคร', 'Avatars')}</button>
    </div>

    ${!isPro ? `<div class="softCard" style="display:flex;align-items:center;gap:12px;padding:12px 14px">
     <div style="flex:1;min-width:0">
      <div style="font-size:17px;font-weight:500;color:#1e293b">${t('Solo Pro ตลอดชีพ', 'Solo Pro Lifetime')}</div>
      <div style="font-size:14px;color:#5b6778">${t('ยังไม่เปิดขาย · ดูตัวอย่างได้', 'Purchases unavailable · Preview the collection')}</div>
     </div>
     <button class="pillBtn crimson" style="min-height:40px;padding:6px 16px;font-size:15.5px;flex:none" disabled>฿199</button>
    </div>` : `<div class="softCard" style="padding:10px 14px;background:#e6f6ee;color:#148056;font-size:15.5px;display:flex;align-items:center;gap:8px">${I.crown} ${t('Solo Pro ใช้งานอยู่ — ปลดล็อกทั้งหมดแล้ว', 'Solo Pro Active — Everything unlocked')}</div>`}

    ${app.shopTab === 'themes' ? `<div class="showcaseGrid">
     ${ASSETS.themes.map(th => {
      const owned = !!app.owned[th.id] || isPro, eq = app.themeId === th.id
      const bgImg = th.isCustom ? (app.customTableImg || P['table-cafe']) : th.img
      return `<div class="showcaseItem ${eq ? 'equipped' : ''}">
       <div class="tableSampleBox" style="background-image:url('${bgImg}')">
        ${th.isCustom && !app.customTableImg
         ? `<div style="background:rgba(255,255,255,0.92);padding:6px 12px;border-radius:999px;font-size:13.5px;display:inline-flex;align-items:center;gap:5px;color:#1e293b">${I.upload.replace('class="gIcon"','class="gIcon sm"')} ${t('เลือกรูป', 'Pick Photo')}</div>`
         : `<div class="sampleMiniFan">
            <div class="sampleMiniCard" style="transform:rotate(-8deg)">${cardImg('back')}</div>
            <div class="sampleMiniCard" style="transform:rotate(0deg) translateY(-2px)">${cardImg('Q♠')}</div>
            <div class="sampleMiniCard" style="transform:rotate(8deg)">${cardImg('A♥')}</div>
           </div>`}
       </div>
       <b>${t(th.nameTh, th.nameEn)}</b>
       <small>${t(th.descTh, th.descEn)}</small>
       <button class="showcasePill ${eq ? 'active' : owned ? 'owned' : ''}" ${owned ? 'data-equip-theme': 'data-preview-theme'}="${th.id}">
        ${th.isCustom ? (app.customTableImg ? t('เปลี่ยนรูปตัวอย่าง', 'Change preview photo') : t('ดูตัวอย่างรูป','Preview photo') + ' · ฿' + th.price)
         : eq ? t('กำลังใช้', 'Active') : owned ? t('เลือกใช้', 'Select') : t('ดูตัวอย่าง','Preview') + ' · ฿' + th.price}
       </button>
      </div>`
     }).join('')}
    </div>` : ''}

    ${app.shopTab === 'decks' ? `<div class="showcaseGrid">
     ${ASSETS.decks.map(d => {
      const owned = !!app.owned[d.id] || isPro, eq = app.deckId === d.id
      return `<div class="showcaseItem ${eq ? 'equipped' : ''}">
       <div class="deckPairPreview">
        <div class="deckPairCard" style="transform:rotate(-9deg) translateY(3px)">${cardImg('back', d.id)}</div>
        <div class="deckPairCard" style="transform:rotate(0deg)">${cardImg('Q♠', d.id)}</div>
        <div class="deckPairCard" style="transform:rotate(9deg) translateY(3px)">${cardImg('K♥', d.id)}</div>
       </div>
       <b>${t(d.nameTh, d.nameEn)}</b>
       <small>${t(d.descTh, d.descEn)}</small>
       <button class="showcasePill ${eq ? 'active' : owned ? 'owned' : ''}" ${owned ? 'data-equip-deck': 'data-preview-deck'}="${d.id}">
        ${eq ? t('กำลังใช้', 'Active') : owned ? t('เลือกใช้', 'Select') : t('ดูตัวอย่าง','Preview') + ' · ฿' + d.price}
       </button>
      </div>`
     }).join('')}
    </div>` : ''}

    ${app.shopTab === 'avatars' ? `<div class="showcaseGrid">
     ${ASSETS.avatars.map(av => {
      const owned = !!app.owned[av.id] || isPro, eq = app.avatarId === av.id
      return `<div class="showcaseItem ${eq ? 'equipped' : ''}" style="background:${eq ? '#ffffff' : '#ffffff'}">
       <img class="avatarThumb" src="${av.img}" alt="">
       <b>${t(av.nameTh, av.nameEn)}</b>
       <small>${t(av.roleTh, av.roleEn)}</small>
       <button class="showcasePill ${eq ? 'active' : owned ? 'owned' : ''}" ${owned ? 'data-equip-avatar': 'data-preview-avatar'}="${av.id}">
        ${eq ? t('กำลังใช้', 'Active') : owned ? t('เลือกใช้', 'Select') : t('ดูตัวอย่าง','Preview') + ' · ฿' + av.price}
       </button>
      </div>`
     }).join('')}
    </div>` : ''}
   </div>`
 }

  const specials = ['publicHead','publicSpeto','reveal','full','link','fool','hold']
 const app = {
  page:'home', shopTab:'themes', shopOrigin:'home', prices:{...R.scoring.sharedDefaults}, randomSeats:true,
  sameSpecialRate:true, themeId:'mint', avatarId:'bee', deckId:'classic', owned:{}
 }
 const appearanceKey = 'dummy.v2.appearance'
 const collections = {theme:ASSETS.themes, deck:ASSETS.decks, avatar:ASSETS.avatars}
 let stored = {}
 try { stored = JSON.parse(localStorage.getItem(appearanceKey)) || {} } catch {}
 for(const [type,items] of Object.entries(collections)){
  const key = type+'Id'
  for(const item of items.filter(item=>item.price===0)) app.owned[item.id]=true
  if(items.some(item=>item.id===stored[key] && item.price===0)) app[key]=stored[key]
 }
 function appearance(){return {themeId:app.themeId,avatarId:app.avatarId,deckId:app.deckId}}
 function applyAppearance(){
  setTableDeck(app.deckId)
  document.documentElement.style.setProperty('--club-table-image','url("'+P['table-'+app.themeId]+'")')
  document.documentElement.style.setProperty('--club-avatar-image','url("'+P['char-'+app.avatarId]+'")')
 }
 function resetPreview(){
  delete app.previewTheme;delete app.previewAvatar;delete app.previewDeck
  if(app.customTableImg)URL.revokeObjectURL(app.customTableImg)
  app.customTableImg=''
 }
 function paint(preserve=false){
  const host=el('clubHome'), oldScroll=preserve ? host.querySelector('.pageBody')?.scrollTop : 0
  const active=host.contains(document.activeElement)?document.activeElement:null
  const focus=active?.id ? '#'+CSS.escape(active.id) : active?.dataset && Object.keys(active.dataset).length ?
   '['+[...active.attributes].find(a=>a.name.startsWith('data-'))?.name+'="'+CSS.escape(Object.values(active.dataset)[0])+'"]' : null
  document.documentElement.lang=data.locale
  const html=app.page==='preferences' ? clubGuideScreen({app,I,t,topBarHTML,circAct,currentThemeImg,miniCard}) :
   app.page==='home'?renderHome():app.page==='setup-rules'?renderSetupRules():renderShop()
  host.innerHTML='<div class="clubShell">'+html+'</div>'
  host.onclick=click
  if(app.page==='home'){
   const profile=clubProfile('')
   host.querySelector('.heroPlayerBar').style.backgroundColor=profile.pastelColor
   el('clubPlayerName').textContent=name(0)
   if(hasTable())el('clubSoloDetail').textContent=t('เล่นต่อตาที่ ','Resume Hand ')+state.round+t(' กับ ',' vs ')+[1,2,3].map(name).join(', ')
   el('clubPlayerStatus').textContent=profile.status || t('แตะเพื่อตั้งสถานะของคุณ','Tap to set your status')
   el('clubPlayerStatus').style.color=profile.status?'#0f6b47':'#94a3b8'
   el('clubSound').setAttribute('aria-pressed',String(sound))
  }
  if(app.page==='setup-rules'){
   for(const group of host.querySelectorAll('.choiceStage')){
    group.setAttribute('role','radiogroup')
    group.setAttribute('aria-label',group.querySelector('b').textContent.split(':')[0])
    for(const choice of group.querySelectorAll('[data-rule]')){
     const selected=choice.classList.contains('active')
     choice.setAttribute('role','radio');choice.setAttribute('aria-checked',String(selected))
     choice.tabIndex=selected?0:-1
    }
    group.onkeydown=event=>{
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return
     event.preventDefault()
     const next=group.querySelector('[aria-checked="false"]'), key=next.dataset.rule
     next.click();host.querySelector('[data-rule="'+key+'"]')?.focus({preventScroll:true})
    }
   }
   for(const sw of host.querySelectorAll('.toggleCard,[data-act="toggleSameRate"]')){
    sw.setAttribute('role','switch');sw.setAttribute('aria-checked',String(sw.classList.contains('on')))
   }
  }
  if(app.page==='shop'){
   const picker=el('customTableUpload')
   picker.onchange=()=>{
    const file=picker.files[0]
    if(!file || !file.type.startsWith('image/'))return
    const src=URL.createObjectURL(file), image=new Image()
    image.onload=()=>{
     if(app.page!=='shop'){URL.revokeObjectURL(src);return}
     if(app.customTableImg)URL.revokeObjectURL(app.customTableImg)
     app.customTableImg=src;app.previewTheme='custom';paint(true)
    }
    image.onerror=()=>URL.revokeObjectURL(src)
    image.src=src
   }
  }
  const scroll=host.querySelector('.pageBody')
  if(oldScroll && scroll)scroll.scrollTop=oldScroll
  if(preserve && focus)host.querySelector(focus)?.focus({preventScroll:true})
 }
 function home(){resetPreview();app.page='home';paint(true)}
 function preferences(mode){
  resetPreview();app.page='preferences';app.settingsMode=mode;app.guideTab=0;paint()
 }
 function setup(){
  resetPreview()
  app.prices={...(R.scoring.isShared(state.prices)?state.prices:R.scoring.sharedDefaults)}
  app.randomSeats=state.randomSeats!==false
  app.sameSpecialRate=specials.every(key=>app.prices[key]===app.prices.publicHead)
  app.page='setup-rules';paint()
 }
 function editRate(key){
  const dialog=clubPanel(),val=app.prices[key==='_common'?'publicHead':key]
  const multiplier=['dark','both','suit','darkSuit'].includes(key),min=multiplier?1:0,max=multiplier?16:9999
  const trigger=el('clubHome').querySelector('[data-edit-rate="'+key+'"]')
  const label=trigger.closest('.rateRow').querySelector('b').textContent
  dialog.innerHTML='<form class="clubRateForm"><h2></h2><input required type="number" inputmode="numeric" id="clubRateNumber"><input type="range"><div class="buttons"><button type="button"></button><button id="clubSaveRate" class="primary"></button></div></form>'
  dialog.querySelector('h2').textContent=label
  const [number,range]=dialog.querySelectorAll('input')
  for(const field of [number,range]){
   field.min=min;field.max=max;field.step=1;field.value=val;field.setAttribute('aria-label',label)
  }
  range.oninput=()=>{number.value=range.value}
  number.oninput=()=>{if(number.validity.valid)range.value=number.value}
  const cancel=dialog.querySelector('button')
  cancel.textContent=t('ยกเลิก','Cancel');cancel.onclick=()=>dialog.close()
  el('clubSaveRate').textContent=t('บันทึก','Save')
  dialog.querySelector('form').onsubmit=event=>{
   event.preventDefault()
   if(!number.reportValidity())return
   for(const k of key==='_common'?specials:[key])app.prices[k]=number.valueAsNumber
   dialog.close();paint(true)
   el('clubHome').querySelector('[data-edit-rate="'+key+'"]')?.focus({preventScroll:true})
  }
  dialog.showModal();number.focus();number.select()
 }
 function click(event){
  if(app.page==='preferences' && clubGuideEvents(event,app,paint))return
  const button=event.target.closest('button')
  if(!button){
   if(event.target.closest('.heroPlayerBar'))editNames()
   return
  }
  const {nav,act,step,shoptab,rule,editRate:key}=button.dataset
  if(nav==='home')return home()
  if(nav==='lobby'){location.hash='together';return}
  if(nav==='history')return clubHistory()
  if(nav==='table'){
   if(!hasTable())return setup()
   leaveClub();render();schedule();return
  }
  if(nav==='draw'){
   if(app.shopOrigin==='home' && app.page==='shop'){
    if(hasTable()){leaveClub();render();schedule();return}
    return setup()
   }
   if(R.scoring.valid(app.prices))openingDraw({...app.prices},app.randomSeats)
   return
  }
  if(nav==='setup-rules' && ['home','preferences'].includes(app.page))return hasTable()?clubReplacement():setup()
  if(nav==='setup-rules' || step==='setup-rules'){
   if(app.shopOrigin==='home' && app.page==='shop')return hasTable()?clubReplacement():setup()
   app.page='setup-rules';paint();return
  }
  if(nav==='shop' || step?.startsWith('shop-') || shoptab){
   if(app.page!=='shop')app.shopOrigin=app.page
   app.page='shop';app.shopTab=shoptab || step?.slice(5) || 'themes';paint();return
  }
  if(act==='toggleLang'){
   data.locale=data.locale==='th'?'en':'th';persist();paint(true);return
  }
  if(act==='toggleSound')return el('sound').click()
  if(act==='openSettings')return preferences('settings')
  if(act==='openGuide')return preferences('guide')
  if(act==='openNames')return editNames()
  if(act==='toggleSameRate'){
   app.sameSpecialRate=!app.sameSpecialRate
   if(app.sameSpecialRate)for(const k of specials)app.prices[k]=app.prices.publicHead
   paint(true);return
  }
  if(rule){
   const [field,value]=rule.split(':')
   if(field==='toggle'){
    if(value==='randomSeats')app.randomSeats=!app.randomSeats
    else app.prices.stack=!app.prices.stack
   } else app.prices[field]=value==='1'
   paint(true);return
  }
  if(key)return editRate(key)
  for(const [type,items] of Object.entries(collections)){
   const title=type[0].toUpperCase()+type.slice(1), choice=button.dataset['equip'+title] || button.dataset['preview'+title]
   if(!choice)continue
   const item=items.find(i=>i.id===choice)
   if(!item)return
   if(item.isCustom){el('customTableUpload').click();return}
   if(item.price>0){app['preview'+title]=item.id;paint(true);return}
   delete app['preview'+title];app[type+'Id']=item.id
   try{localStorage.setItem(appearanceKey,JSON.stringify(appearance()))}catch{}
   applyAppearance();paint(true);return
  }
 }
 applyAppearance()
 return {home,setup,preferences,refresh:()=>paint(true),get appearance(){return appearance()}}
})()
