Brief id: swafto-anchor-v1. Persona: Kirana / MSME shop owner, semi-urban, budget Android, Hindi + local (Odia), mid tech comfort. Synthetic, role-played; not real user research.

0. Screens opened:
- D:/SWAFTO/code base/design/audit/screens/J1b-09-today-od.png
- D:/SWAFTO/code base/design/audit/screens/J2-03-sale-saved-od.png
- D:/SWAFTO/code base/design/audit/screens/J8-01-dayclose-top-od.png

Data state: J1b-09 is Today before any entry (9:45, opening cash only). J2-03 is right after saving a Rs 250 cash sale (9:45). J8-01 is the start of the day close (9:49) with a Rs 90 udhar sale.

Money check, as I would do it in my day-book:
- J1b-09 shows 'ଏବେ ବାକ୍ସରେ ₹3,000.00' and 'ଆଜି ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ବିକ୍ରି ନାହିଁ' (no sale today).
- J2-03 shows 'ସାଇତା ହେଲା ₹250.00 · ନଗଦ' and 'ଏପର୍ଯ୍ୟନ୍ତ ମୋଟ ₹250.00'.
- J8-01 shows opening '₹3,000.00', cash sale '₹250.00' (1 entry) and udhar sale '₹90.00'.
- The 3,000 and 250 agree across the screens. The Rs 90 udhar is on J8-01 only, and J1b-09 shows no sale. This is possibly different seeded days or moments, so I do not rate it a defect.

A. Frictions
1. J1b-09-today-od.png | 'ସାଇତା ହେଲା' chip in the header, next to 'ଆଜି ଏପର୍ଯ୍ୟନ୍ତ କିଛି ଲେଖା ହୋଇନାହିଁ' | The 'saved' chip sits on a day where nothing is written. I wonder what was saved. A shopkeeper may think the day is already done. | 2
2. J1b-09-today-od.png | 'ଏବେ ବାକ୍ସରେ ₹3,000.00' with the line 'ଏପର୍ଯ୍ୟନ୍ତ କିଛି ଦିଆଯାଇନାହିଁ' | Four tiles (ବିକ୍ରି, ଉଧାର ବିକ୍ରି, ଆଦାୟ, ଖର୍ଚ୍ଚ) and no tile for money I take home. I would have to enter home money as an expense (known fact). That mixes home money with shop cost in my book. Supplier payment sits under 'ଆଦାୟ' (known fact), which is the wrong word for paying a supplier. | 3
3. J2-03-sale-saved-od.png | 'ବିକ୍ରିର ଫେରସ୍ତ କିମ୍ବା ବଦଳ' and 'ବିକ୍ରିରେ ଜିନିଷ ଯୋଡ଼ନ୍ତୁ' beside a keypad showing 'ପରିମାଣ ₹0.00' | After saving I get two half-clear links and a screen that is still ready for the next sale. I can see the Rs 250 saved. I am not sure whether I must press 'ଯୋଡ଼ନ୍ତୁ' again. The words may not read naturally in Odia (needs a human test). | 2
4. J8-01-dayclose-top-od.png | '10 ରୁ 3 ସମ୍ପୂର୍ଣ୍ଣ' and 'ଆରମ୍ଭ ନଗଦ ... ପ୍ରଥମ ପାଦ ଭାବେ ଗଣାଯାଏ' | The close is a 10-step list, and I only have a few entries on a small shop day. The long list with 'ଆଜି କିଛି ନାହିଁ' repeated feels heavy at night when I am tired. Per the known fact, the close shows the expected figure before I count. That tempts me to just match the number instead of counting the real cash. | 3
5. J1b-09-today-od.png | tabs 'ଆଜି', 'ଖାତା', 'ରିପୋର୍ଟ' and the 'ଖୋଲା' button | Per the known fact, language is reached only by scrolling Today. I would not find it on my own if the phone came in the wrong language. 'ଖୋଲା' is unclear to me: does it mean open the day, or opened? Entries can also stay 'waiting' after the network returns (known fact). I would not trust the figure on a patchy connection. | 3

B. SUS (raw 1-5; score not computed)
1. Use frequently: 3. Entering a sale on J2-03 is quick with the big keypad. The 10-step close on J8-01 makes me hesitate to use it every night.
2. Unnecessarily complex: 3. Today on J1b-09 is simple, with four tiles. The close on J8-01 has '10 ରୁ 3' steps, which is a lot.
3. Easy to use: 3. The big numbers and 'ନଗଦ / UPI / ଉଧାର' switch on J2-03 are easy. Home money and the supplier word are not.
4. Need a technical person: 3. I could do the sale myself. I would ask my son about language, 'waiting' entries and the close.
5. Well integrated: 3. The Rs 3,000 and Rs 250 carry through the screens. Home money and the supplier payment are squeezed into other tiles.
6. Too much inconsistency: 2. Colours and layout stay the same on all three. The 'ସାଇତା ହେଲା' chip on an empty Today (J1b-09) is odd.
7. Learn quickly: 3. Sale entry is quick to learn. The close is not.
8. Cumbersome: 3. A sale is light. The nightly close list on J8-01 is long.
9. Confident: 3. I trust the Rs 250 saved line. I am not sure about the close and the 'waiting' entries.
10. Need to learn a lot first: 3. The sale is easy to learn. What goes in 'ଆଦାୟ' versus 'ଖର୍ଚ୍ଚ' needs explaining.

Not scored (needs a human test): Odia glyph shapes, digit legibility, whether the translated copy reads naturally, sunlight legibility and touch accuracy on a Rs 7,000 phone.

Riskiest assumption to validate with at least 5 real shopkeepers: that a night close with this many steps, and an expected figure shown before counting, still gets a real cash count from a tired shopkeeper.

Run provenance: claude-sonnet-5-5, brief swafto-anchor-v1, 2026-11-27.
