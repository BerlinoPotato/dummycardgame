function guideButton(trigger){
 el('manual')?.remove()
 const d=document.createElement('dialog')
 d.id='manual';d.setAttribute('aria-labelledby','bookTitle');document.body.append(d)

 const b=el('setupLang')
 const g=trigger||document.createElement('button')
 if(!trigger){
 g.type='button';g.id='readGuide'
 g.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.5"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>'+t('Guide','คู่มือ')
 b.before(g)
 }
 g.onclick=()=>{show(0);d.showModal();d.querySelector('button').focus()}
 function show(i){
 const pages=[
 [t('App','วิธีใช้'),t('Your first hand','เริ่มเล่นตาแรก'),'8♥ 8♦ 8♣',[
 [t('Set up a table','ตั้งค่าโต๊ะ'),t('Tap a blue rate to type an exact value or use the slider. Choose whether to shuffle seats and press Start, then draw for the first seat. Changing seats does not change the point rates.','แตะตัวเลขสีฟ้าเพื่อพิมพ์คะแนนหรือเลื่อนแถบ เลือกว่าจะสลับที่นั่งทุกตาหรือไม่ แล้วกด เริ่มเกม เพื่อจับไพ่หาผู้เล่นคนแรก การสลับที่นั่งไม่เปลี่ยนอัตราคะแนน')],
 [t('Draw or take','จั่วหรือเก็บ'),t('Tap the deck to draw. Drag it or use the arrow keys to move it. To take from the middle, select a discard and the cards that complete a meld. Check the highlighted cards before confirming Take.','แตะสำรับเพื่อจั่ว ลากสำรับหรือใช้ปุ่มลูกศรเพื่อย้ายตำแหน่ง หากต้องการเก็บไพ่จากกองกลางโดยเลือกไพ่ที่เข้าชุดกับไพ่ในมือ ตรวจไพ่ที่เลือกแล้วกด เก็บ')],
 [t('Arrange your hand','จัดไพ่ในมือ'),t('Drag a card to a space in any of three rows or onto another group. Hold before dragging to move the whole group. Group and Split only arrange your hand. Meld puts cards on the table.','ลากไพ่ไปวางในสามแถวหรือวางบนกลุ่มอื่น กดค้างแล้วลากเพื่อย้ายทั้งกลุ่ม ปุ่มจัดกลุ่มและแยกใช้จัดไพ่ในมือเท่านั้น กด เกิด เมื่อต้องการลงไพ่บนโต๊ะ')],
 [t('End a turn','จบตาเล่น'),t('Select a card and tap Discard. When you can play everything except the last card, use WIN to close face down.','เลือกไพ่หนึ่งใบแล้วกด ทิ้ง หากลงไพ่ได้จนเหลือใบสุดท้าย ให้กด WIN เพื่อคว่ำไพ่น็อค')],
 [t('Read the result','ดูผลและคะแนน'),t('In Summary, tap a player’s bar to see each payment. Open a row to check the cards and calculation.','ในหน้าสรุปผล แตะแท่งคะแนนของผู้เล่นเพื่อดูรายการรับจ่าย แตะแต่ละรายการเพื่อดูไพ่และวิธีคิดคะแนน')]
 ]],
 [t('Rules','กติกา'),t('How a hand works','กติกาแต่ละตา'),'10♥ J♥ Q♥',[
 [t('Sets and runs','ตองและเรียง'),t('A set has three or four cards of the same rank. A run needs at least three consecutive cards of one suit. Ace is high. Q♥ K♥ A♥ works, A♥ 2♥ 3♥ does not.','ตองคือไพ่แต้มเดียวกัน 3 ใบ เพิ่มเป็น 4 ใบได้ ชุดเรียงต้องมีอย่างน้อย 3 ใบดอกเดียวกัน A สูงสุด จึงเรียง Q♥ K♥ A♥ ได้ แต่ A♥ 2♥ 3♥ ไม่ได้')],
 [t('Dark win bonuses','โบนัสน็อคมืด'),t('Win only keeps bonuses at base value. Win + all bonuses also multiplies the winner’s Head, Speto and Dummy awards, including the closing card. By default, each opened opponent pays twice and each unopened opponent pays four times. Win payments stay the same in either mode.','เฉพาะค่าชนะคิดโบนัสตามปกติ หากเลือกค่าชนะและโบนัสทุกใบ จะคูณโบนัสหัว สเปโต และดัมมี่ของผู้ชนะด้วย รวมไพ่คว่ำ โดยปกติคู่แข่งที่เกิดแล้วจ่าย 2 เท่า ยังไม่เกิดจ่าย 4 เท่า ค่าชนะเท่ากันทั้งสองแบบ')],
 [t('Speto pair','สเปโตคู่'),t('If dealt Q♠ and 2♣, decide whether to show them before the first middle card opens. Both cards stay in your hand.','ถ้าได้ Q♠ และ 2♣ ตอนแจก ให้เลือกว่าจะโชว์ก่อนเปิดไพ่หัวหรือไม่ ไพ่ทั้งสองใบยังอยู่ในมือ')],
 [t('Opening and taking','เก็บไพ่และเกิดชุดแรก'),t('Open with a discard and at least one card already in your hand. Take all newer discards too. If you draw before opening, keep your sets private unless you can win this turn.','ใช้ไพ่ที่เก็บกับไพ่เดิมในมืออย่างน้อย 1 ใบเพื่อเกิดชุดแรก ต้องเก็บไพ่ที่ทิ้งตามมาด้วย ถ้ายังไม่เกิดแล้วจั่ว จะลงชุดได้เมื่อน็อคมืดในตานั้นเท่านั้น')],
 [t('Laying off','การฝากไพ่'),t('After opening, extend any public group. For example, add K♥ to 10♥ J♥ Q♥. Leave one card to discard or close.','เมื่อเกิดแล้วฝากได้ทุกชุด เช่น ฝาก K♥ ต่อท้าย 10♥ J♥ Q♥ ต้องเหลือไพ่ 1 ใบไว้ทิ้งหรือคว่ำน็อค')],
 [t('Speto and responsibility','สเปโตและการจ่ายแทน'),t('Q♠ and 2♣ are Spetos. Expose three queens without Q♠ or three twos without 2♣ and you cover everyone if an opponent adds that Speto before your next turn. With four players and no multiplier, three shares of 50 cost you 150. Runs keep the one-lap limit.','Q♠ และ 2♣ คือสเปโต หากเปิดตองแหม่มขาวหรือตองสองขาวแล้วคนอื่นฝากสเปโตที่ขาด ผู้เปิดจ่ายแทนทุกคนหากยังไม่ถึงตาตัวเองอีกครั้ง เช่น โต๊ะ 4 คน หากไม่มีตัวคูณ คนละ 50 ผู้เปิดจ่ายรวม 150 คะแนน ชุดเรียงยังจำกัดหนึ่งรอบ')],
 [t('Knocking or running out of stock','น็อคหรือไพ่หมดกอง'),t('Close with one card face down after playing the rest. After the last draw and discard, only the next player can take to knock. Otherwise the highest card score wins.','เมื่อลงไพ่จนเหลือใบเดียว ให้คว่ำใบนั้นเพื่อน็อค หลังจั่วใบสุดท้ายแล้วทิ้ง คนถัดไปเท่านั้นที่เก็บเพื่อน็อคได้ ถ้าไม่น็อคให้วัดแต้มไพ่')],
 [t('Card values and payments','แต้มไพ่และการจ่ายคะแนน'),t('Spetos count 50 each, aces 15, 10 through K count 10, other cards 5. Card values and payments are separate. Check Table rules for the agreed rates.','สเปโตใบละ 50 แต้ม A ได้ 15 แต้ม ไพ่ 10 ถึง K ได้ 10 แต้ม ที่เหลือใบละ 5 แต้ม แต้มไพ่กับคะแนนรับจ่ายเป็นคนละส่วน ดูอัตราที่ใช้ในกติกาโต๊ะ')]
 ]],
 [t('Bots','บอท'),t('How bots play','บอทเล่นอย่างไร'),'Q♥ Q♦ Q♣',[
 [t('What a bot can see','บอทเห็นอะไรบ้าง'),t('Each bot sees its own hand, public groups, discards, revealed cards and card counts. It knows how many cards remain in the deck. It cannot see the next card or anyone else’s hidden hand.','บอทเห็นไพ่ของตัวเอง ชุดที่เปิด ไพ่ที่ทิ้ง ไพ่ที่โชว์ และจำนวนไพ่ที่เหลือในมือแต่ละคนและในกอง บอทไม่เห็นไพ่ใบถัดไปหรือไพ่ที่คนอื่นถือซ่อนไว้')],
 [t('Fair dealing','การสับและแจกไพ่'),t('The game shuffles and deals separately from bot decisions. Bots cannot choose their draw, change the deck order or share hidden hands. They use the same legal moves as players.','เกมสับและแจกไพ่แยกจากการตัดสินใจของบอท บอทเลือกใบที่จะจั่ว เปลี่ยนลำดับไพ่ หรือส่งข้อมูลไพ่ลับให้กันไม่ได้ ทุกคนใช้กติกาเดียวกัน')],
 [t('How bots decide','การเลือกเดินไพ่'),t('A bot looks for a way to finish, weighs melds and risky discards, and is more cautious when an opponent has one or two cards left. It can misjudge what someone holds.','บอทหาทางน็อค ประเมินชุดที่ลงได้และความเสี่ยงของไพ่ที่จะทิ้ง เมื่อคู่แข่งเหลือ 1–2 ใบ บอทจะระวังการเปิดทางให้ฝากมากขึ้น แต่ยังเดาไพ่ผิดได้')],
 [t('Strategy · White sets','กลยุทธ์ · ตองขาว'),t('If Q♠ is unaccounted for, prefer holding Q♥ Q♦ Q♣. Do the same with twos when 2♣ is missing. A bot may open if the Speto is visibly secured, or if a winning plan or score justifies the risk.','ถ้ายังไม่รู้ว่า Q♠ อยู่ไหน บอทจะพยายามเก็บ Q♥ Q♦ Q♣ ไว้ เช่นเดียวกับตองสองที่ขาด 2♣ อาจเปิดได้เมื่อเห็นว่าสเปโตถูกใช้ไปแล้ว หรือเมื่อแผนน็อคหรือคะแนนคุ้มกับความเสี่ยง')]
 ]]]
 const [label,title,cards,items]=pages[i]
 d.innerHTML='<div class="bookTop"><h2 id="bookTitle">'+t('Dummy guide','คู่มือ Dummy')+'</h2><button type="button" id="closeBook">'+t('Back','กลับ')+'</button></div><nav>'+pages.map(([name],j)=>'<button aria-pressed="'+(i===j)+'">'+name+'</button>').join('')+'</nav><article><div class="bookHero"><h3>'+title+'</h3><div aria-hidden="true">'+cards.split(' ').map(printCard).join('')+'</div></div>'+items.map(([q,a],j)=>'<details '+(j?'':'open')+'><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</article>'
 el('closeBook').onclick=()=>d.close()
 const tabs=d.querySelectorAll('nav button')
 tabs.forEach((btn,j)=>btn.onclick=()=>{show(j);d.querySelectorAll('nav button')[j].focus()})
 }
}
