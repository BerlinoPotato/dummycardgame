// Cartoon & Illustrated Front + Back Card Deck Renderer for Dummy 2.0
// Default ('classic') uses the real shipped production printCard() fronts from src/deck.js!
// Paid cartoon decks render cohesive playful cartoon fronts + matching backs live on every card.

const CartoonDecks = (() => {
 const SUIT_COLOR = {
  'cartoon-cast': { '♠': '#1e293b', '♣': '#0f5132', '♥': '#e11d48', '♦': '#ea580c' },
  'neko-pop':     { '♠': '#2e1065', '♣': '#15803d', '♥': '#e11d48', '♦': '#d97706' },
  'monopoly-pop': { '♠': '#0f172a', '♣': '#148056', '♥': '#d93a3a', '♦': '#2563eb' }
 }

 const CARD_BG = {
  'cartoon-cast': '#fffdf9',
  'neko-pop':     '#fffaf3',
  'monopoly-pop': '#ffffff'
 }

 function suitPath(suit, cx, cy, s, col) {
  const k = s / 24
  if (suit === '♠') return `<g transform="translate(${cx},${cy}) scale(${k})"><path d="M0-12 C7-4 12 1 12 6 A6 6 0 0 1 1.8 10.2 L4 14 H-4 L-1.8 10.2 A6 6 0 0 1 -12 6 C-12 1 -7-4 0-12Z" fill="${col}"/></g>`
  if (suit === '♥') return `<g transform="translate(${cx},${cy}) scale(${k})"><path d="M0 12 C-8 6 -13 0 -13-5.5 A6.5 6.5 0 0 1 0-7.5 A6.5 6.5 0 0 1 13-5.5 C13 0 8 6 0 12Z" fill="${col}"/></g>`
  if (suit === '♦') return `<g transform="translate(${cx},${cy}) scale(${k})"><path d="M0-13 L11 0 L0 13 L-11 0 Z" fill="${col}"/></g>`
  return `<g transform="translate(${cx},${cy}) scale(${k})"><circle cx="0" cy="-6" r="5.6" fill="${col}"/><circle cx="-6" cy="2" r="5.4" fill="${col}"/><circle cx="6" cy="2" r="5.4" fill="${col}"/><path d="M-2.2 3 L-4.5 13 H4.5 L2.2 3 Z" fill="${col}"/></g>`
 }

 // Playful illustrated cartoon court emblem (or real character medallion on J/Q/K/A/Speto!)
 function centerArt(rank, suit, deckId, col, artPack) {
  const isSpeto = (rank === 'Q' && suit === '♠') || (rank === '2' && suit === '♣')
  const softFill = deckId === 'neko-pop' ? '#fef3c7' : deckId === 'monopoly-pop' ? '#f1f5f9' : '#f8fafc'

  // Neko Pop: adorable cartoon cat ears & paws on every court / Ace / Speto card!
  if (deckId === 'neko-pop') {
   if (['J', 'Q', 'K', 'A'].includes(rank) || isSpeto) {
    const badgeImg = isSpeto || rank === 'Q' ? artPack['char-cat'] : rank === 'K' ? artPack['char-bee'] : rank === 'J' ? artPack['char-bank'] : artPack['char-pim']
    const ring = isSpeto ? '#f59e0b' : col
    return `
     <rect x="26" y="34" width="88" height="128" rx="14" fill="${softFill}" stroke="${ring}" stroke-width="2.2" opacity=".9"/>
     <path d="M44 62 L52 40 L66 56 M96 62 L88 40 L74 56" fill="#fde68a" stroke="${ring}" stroke-width="2" stroke-linejoin="round"/>
     <clipPath id="cp_${rank}_${suit.codePointAt(0)}"><circle cx="70" cy="96" r="34"/></clipPath>
     <circle cx="70" cy="96" r="36" fill="#fff" stroke="${ring}" stroke-width="3"/>
     <image href="${badgeImg}" x="36" y="62" width="68" height="68" clip-path="url(#cp_${rank}_${suit.codePointAt(0)})" preserveAspectRatio="xMidYMid slice"/>
     ${suitPath(suit, 70, 146, 20, col)}
     ${isSpeto ? `<circle cx="100" cy="48" r="10" fill="#f59e0b"/><text x="100" y="52" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">★</text>` : ''}`
   }
  }

  // Cartoon Cast: vibrant anime character portraits on J/Q/K/A/Speto!
  if (deckId === 'cartoon-cast') {
   if (['J', 'Q', 'K', 'A'].includes(rank) || isSpeto) {
    const imgKey = (rank === 'Q' && suit === '♠') ? 'char-queen'
     : rank === 'Q' ? 'char-pim'
     : rank === 'K' ? 'char-bee'
     : rank === 'J' ? 'char-bank'
     : isSpeto ? 'char-cat'
     : 'char-nok'
    const ring = isSpeto ? '#eab308' : col
    return `
     <rect x="24" y="32" width="92" height="132" rx="12" fill="${softFill}" stroke="${ring}" stroke-width="2"/>
     <clipPath id="cc_${rank}_${suit.codePointAt(0)}"><rect x="30" y="38" width="80" height="94" rx="9"/></clipPath>
     <image href="${artPack[imgKey]}" x="30" y="38" width="80" height="94" clip-path="url(#cc_${rank}_${suit.codePointAt(0)})" preserveAspectRatio="xMidYMid slice"/>
     <rect x="30" y="38" width="80" height="94" rx="9" fill="none" stroke="${ring}" stroke-width="1.8"/>
     ${suitPath(suit, 70, 148, 22, col)}
     ${isSpeto ? `<rect x="44" y="24" width="52" height="18" rx="9" fill="#eab308"/><text x="70" y="36.5" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1e293b">SPETO</text>` : ''}`
   }
  }

  // Monopoly Pastel Pop: cheerful big oversized graphic court & suit emblems!
  if (deckId === 'monopoly-pop') {
   if (['J', 'Q', 'K', 'A'].includes(rank) || isSpeto) {
    const tagBg = isSpeto ? '#fef08a' : (suit === '♥' || suit === '♦') ? '#fee2e2' : '#e0f2fe'
    return `
     <rect x="24" y="34" width="92" height="128" rx="14" fill="${tagBg}"/>
     ${suitPath(suit, 70, 86, 46, col)}
     <text x="70" y="144" text-anchor="middle" font-family="Noto Sans Thai,system-ui,sans-serif" font-size="28" font-weight="600" fill="${col}">${rank}</text>
     ${isSpeto ? `<circle cx="98" cy="48" r="11" fill="#eab308"/><text x="98" y="52" text-anchor="middle" font-size="12" fill="#1e293b">★</text>` : ''}`
   }
  }

  // Number cards (2..10): clean, super-readable playful cartoon center pip showcase!
  const n = rank === '10' ? 10 : +rank
  const coords = {
   2: [[70, 62], [70, 134]],
   3: [[70, 56], [70, 98], [70, 140]],
   4: [[48, 62], [92, 62], [48, 134], [92, 134]],
   5: [[48, 60], [92, 60], [70, 98], [48, 136], [92, 136]],
   6: [[48, 56], [92, 56], [48, 98], [92, 98], [48, 140], [92, 140]],
   7: [[48, 54], [92, 54], [70, 76], [48, 100], [92, 100], [48, 142], [92, 142]],
   8: [[48, 52], [92, 52], [70, 74], [48, 98], [92, 98], [70, 122], [48, 144], [92, 144]],
   9: [[48, 50], [92, 50], [48, 82], [92, 82], [70, 98], [48, 114], [92, 114], [48, 146], [92, 146]],
   10: [[48, 48], [92, 48], [70, 66], [48, 84], [92, 84], [48, 112], [92, 112], [70, 130], [48, 148], [92, 148]]
  }[n] || [[70, 98]]

  const pipSize = n >= 8 ? 19 : n >= 5 ? 22 : 26
  return coords.map(([x, y]) => suitPath(suit, x, y, pipSize, col)).join('')
 }

 function renderFront(card, deckId, artPack) {
  if (!deckId || deckId === 'classic') return printClassicCard(card)
  const suit = card.slice(-1)
  const rank = card.slice(0, -1)
  const col = (SUIT_COLOR[deckId] || SUIT_COLOR['cartoon-cast'])[suit] || '#1e293b'
  const bg = CARD_BG[deckId] || '#ffffff'
  const is10 = rank === '10'
  return `<svg viewBox="0 0 140 196" xmlns="http://www.w3.org/2000/svg" aria-label="${card}" style="width:100%;height:100%;display:block">
   <rect width="140" height="196" rx="7" fill="${bg}"/>
   <text x="${is10 ? 15 : 17}" y="30" text-anchor="middle" font-family="Noto Sans Thai,system-ui,sans-serif" font-size="${is10 ? 22 : 25}" font-weight="600" fill="${col}">${rank}</text>
   ${suitPath(suit, 17, 47, 17, col)}
   ${centerArt(rank, suit, deckId, col, artPack)}
   <g transform="rotate(180 70 98)">
    <text x="${is10 ? 15 : 17}" y="30" text-anchor="middle" font-family="Noto Sans Thai,system-ui,sans-serif" font-size="${is10 ? 22 : 25}" font-weight="600" fill="${col}">${rank}</text>
    ${suitPath(suit, 17, 47, 17, col)}
   </g>
  </svg>`
 }

 // Crisp playful cartoon matching card backs (SVG inline so zero broken URLs)
 function renderBack(deckId, artPack) {
  if (!deckId || deckId === 'classic') {
   return `<img alt="card back" draggable="false" src="${artPack['back-classic']}">`
  }
  if (deckId === 'cartoon-cast') {
   return `<svg viewBox="0 0 140 196" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
    <rect width="140" height="196" rx="7" fill="#ffffff"/>
    <rect x="6" y="6" width="128" height="184" rx="5" fill="#2563eb"/>
    <rect x="11" y="11" width="118" height="174" rx="4" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="6 4"/>
    <circle cx="70" cy="98" r="38" fill="#1d4ed8" stroke="#fef08a" stroke-width="3"/>
    <clipPath id="bk_cast"><circle cx="70" cy="98" r="34"/></clipPath>
    <image href="${artPack['logo-dummy']}" x="36" y="64" width="68" height="68" clip-path="url(#bk_cast)"/>
    <circle cx="28" cy="28" r="5" fill="#fef08a"/><circle cx="112" cy="28" r="5" fill="#fef08a"/>
    <circle cx="28" cy="168" r="5" fill="#fef08a"/><circle cx="112" cy="168" r="5" fill="#fef08a"/>
   </svg>`
  }
  if (deckId === 'neko-pop') {
   return `<svg viewBox="0 0 140 196" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
    <rect width="140" height="196" rx="7" fill="#ffffff"/>
    <rect x="6" y="6" width="128" height="184" rx="5" fill="#e11d48"/>
    <rect x="12" y="12" width="116" height="172" rx="4" fill="none" stroke="#fde68a" stroke-width="2"/>
    <circle cx="70" cy="98" r="36" fill="#fffbeb" stroke="#fde68a" stroke-width="3"/>
    <clipPath id="bk_neko"><circle cx="70" cy="98" r="33"/></clipPath>
    <image href="${artPack['char-cat']}" x="37" y="65" width="66" height="66" clip-path="url(#bk_neko)" preserveAspectRatio="xMidYMid slice"/>
    <text x="70" y="34" text-anchor="middle" font-size="14" fill="#fde68a">✦ ✦ ✦</text>
    <text x="70" y="172" text-anchor="middle" font-size="14" fill="#fde68a">✦ ✦ ✦</text>
   </svg>`
  }
  // monopoly-pop
  return `<svg viewBox="0 0 140 196" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
   <rect width="140" height="196" rx="7" fill="#ffffff"/>
   <rect x="6" y="6" width="128" height="184" rx="5" fill="#d93a3a"/>
   <path d="M70 22 L116 98 L70 174 L24 98 Z" fill="#b91c1c" stroke="#fecaca" stroke-width="2.5"/>
   <circle cx="70" cy="98" r="28" fill="#ffffff"/>
   <path d="M70 79 C78 88 83 94 83 99 A7 7 0 0 1 71.8 104 L74.5 112 H65.5 L68.2 104 A7 7 0 0 1 57 99 C57 94 62 88 70 79Z" fill="#d93a3a"/>
  </svg>`
 }

 // Crisp tall rectangular mini-card (real 5:7 playing card proportions — NEVER square!)
 function renderMiniRect(card, isHead) {
  const suit = card.slice(-1)
  const rank = card.slice(0, -1)
  const red = /[♥♦]/.test(suit)
  return `<span class="rectMiniCard ${red ? 'red' : ''} ${isHead ? 'isHead' : ''}">
   <span class="rmRank">${rank}</span>
   <span class="rmSuit">${suit}</span>
  </span>`
 }

 return { renderFront, renderBack, renderMiniRect }
})()
