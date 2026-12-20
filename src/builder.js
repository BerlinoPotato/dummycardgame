function revealCard(card){
 const dialog=el('drawReveal')
 el('revealTitle').textContent=t('You drew ','คุณจั่วได้ ')+card
 el('newFace').innerHTML=printCard(card)
 el('showTray').setAttribute('aria-label',t('Continue to My sets','ไปที่จัดชุดไพ่'))
 const done=()=>{
  clearTimeout(timeout)
  if(!dialog.open)return
  dialog.close()
  openBuilder(card)
 }
 el('showTray').onclick=done
 dialog.oncancel=e=>{e.preventDefault();done()}
 dialog.showModal()
 const timeout=setTimeout(done,2000)
}

function openBuilder(drawnCard){
 if(!human()||state.phase!=='play')return
 const d=el('builder'),hand=state.hands[0],free=hand.filter(c=>!aside.includes(c))
 if(d.open||!free.length)return
 const bins=[[]];let active=0,held=null
 const valid=group=>R.groups(group).some(g=>same(g,group))
 function move(c,to,keyboard=false){
  bins.forEach((arr,i)=>bins[i]=arr.filter(x=>x!==c))
  if(to>=0){bins[to].push(c);active=to}
  cue(to>=0&&valid(bins[to])?'group':'place');draw()
  if(keyboard)d.querySelector('[data-c="'+c+'"]').focus()
 }
 function cards(cs){return cs.map(c=>'<button class="mini12" data-c="'+c+'" aria-label="'+c+'">'+printCard(c)+'</button>').join('')}
 function draw(){
  const left=d.querySelector('#bins')?.scrollLeft||0
  const top=d.querySelector('#free12')?.scrollTop||0
  const placed=bins.flat(),rest=free.filter(c=>!placed.includes(c))
  const rows=bins.map((g,i)=>{
   const status=valid(g)?t('Ready','ครบ'):g.length?t('Incomplete','ยังไม่ครบ'):t('Drop here','วางที่นี่')
   return `<div class="bin12 ${i===active?'chosen':''}" data-bin="${i}">
    <button class="binTitle" aria-pressed="${active===i}">${t('Set ','ชุด ')}${i+1} · ${status}</button>
    <div>${cards(g)}</div>
   </div>`
  })
  d.innerHTML=`<div class="buildTop">
   <h2 id="builderTitle">${t('My sets','จัดชุดไพ่')}</h2>
   <button id="plus12">+ ${t('Set','ชุด')}</button>
  </div>
  <div id="bins">${rows.join('')}</div>
  <div id="free12" data-bin="-1">${cards(rest)}</div>
  <div class="buttons">
   <button id="back12">${t('Cancel','ยกเลิก')}</button>
   <button id="keep12" class="primary">${t('Keep private','เก็บส่วนตัว')}</button>
  </div>`
  if(drawnCard){
   const marked=d.querySelector('[data-c="'+drawnCard+'"]')
   if(marked){
    marked.dataset.new=t('New','ใหม่')
    marked.setAttribute('aria-label',marked.dataset.new+' '+drawnCard)
   }
  }
  el('bins').scrollLeft=left
  el('free12').scrollTop=top
  el('plus12').disabled=bins.length>=Math.max(1,Math.floor(free.length/3))
  el('plus12').onclick=()=>{bins.push([]);active=bins.length-1;cue('open');draw();d.querySelector('.chosen .binTitle').focus()}
  el('keep12').disabled=!placed.length||bins.some(g=>g.length&&!valid(g))
  el('keep12').onclick=()=>{for(const g of bins.filter(x=>x.length))setAside(g);d.close();cue('save')}
  el('back12').onclick=()=>{cue('back');d.close()}
  d.querySelectorAll('.binTitle').forEach(b=>b.onclick=()=>{active=+b.parentElement.dataset.bin
   d.querySelectorAll('.bin12').forEach((box,i)=>{
    box.classList.toggle('chosen',i===active)
    box.querySelector('.binTitle').setAttribute('aria-pressed',i===active)
   })
  })
  d.querySelectorAll('[data-c]').forEach(b=>{
   b.onclick=e=>{if(!e.detail)move(b.dataset.c,b.closest('#free12')?active:-1,true)}
   b.onpointerdown=e=>{
    if(!e.isPrimary||held||e.button!==0)return
    b.setPointerCapture(e.pointerId);held={id:e.pointerId,x:e.clientX,y:e.clientY,from:+b.closest('[data-bin]').dataset.bin}
   }
   b.onpointermove=e=>{
    if(held?.id!==e.pointerId)return
    if(!held.ghost&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>5){
     cue('lift');held.ghost=b.cloneNode(true);held.ghost.classList.add('floater');d.append(held.ghost)
    }
    if(held.ghost)Object.assign(held.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'})
   }
   b.onpointercancel=b.onlostpointercapture=e=>{
    if(held?.id!==e.pointerId)return
    held.ghost?.remove();held=null
   }
   b.onpointerup=e=>{
    if(held?.id!==e.pointerId)return
    const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bin]')
    const to=held.ghost?(dest?+dest.dataset.bin:held.from):held.from===-1?active:-1
    held.ghost?.remove();const from=held.from;held=null
    if(from!==to)move(b.dataset.c,to)
   }
  })
 }
 d.oncancel=()=>cue('back')
 d.onclose=()=>{if(!d.open)d.replaceChildren()}
 draw();d.showModal()
 if(drawnCard)d.querySelector('[data-new]')?.scrollIntoView({block:'nearest'})
}
el('organize').onclick=()=>openBuilder()
