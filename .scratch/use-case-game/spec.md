# Spec: เกมฝึกสร้าง Use Case Diagram ("คลินิกสุขใจ และผองเพื่อน")

Label: ready-for-agent
สถานะ: พร้อมส่งต่อเข้าช่วงสร้าง · ปรับปรุง 2026-12-12 หลังรอบ grilling (ศัพท์ทั้งหมดอยู่ใน `CONTEXT.md` ที่ root ของโปรเจกต์ · เหตุผลของการตัดสินใจเดิมอยู่ในตั๋วที่ [map.md](map.md) ลิงก์ไว้)

## Problem Statement

อาจารย์สอนวิชา OOP (Python) ให้ นศ. ปี 1 วิศวกรรมคอมพิวเตอร์ 2 กลุ่ม กลุ่มละ 60 คน หลังสอน slide Use Case Diagram แล้ว นศ. ยังสร้าง diagram จากโจทย์ไม่แม่น ปัญหาที่เจอบ่อยมี 2 ด้านพอ ๆ กัน:

- **เลือกของผิดมาเป็น use case:** ใส่ขั้นตอนย่อย งานภายในระบบ ปุ่มหรือหน้าจอ หรืองานนอกระบบ ลงไปเป็น use case (ระดับ use case ต่ำเกินไป)
- **วาดความสัมพันธ์ผิด:** สับสน «include» กับ «extend» หันลูกศรผิดทิศ ใช้ include/extend แทนลำดับเวลา ลากเส้นธรรมดาระหว่าง use case และวาง actor ไว้ในกรอบระบบ

อาจารย์ไม่มีเวลาตรวจ diagram ของ นศ. 120 คนทีละคนหลายรอบ นศ. จึงไม่ได้ feedback เร็วพอจะแก้ความเข้าใจผิดก่อนนำไปใช้ในโปรเจกต์หรือการสอบ และอาจารย์มองไม่เห็นว่าทั้งห้องเข้าใจผิดตรงไหนมากที่สุด

## Solution

เกมบนเว็บที่ให้ นศ. ประกอบ use case diagram จากโจทย์ที่ยากขึ้นทีละระดับ 4 ระดับ แล้วตรวจกับเฉลยของโจทย์ทันทีใน browser เมื่อผิด เกมบอกว่าผิดที่ไหนพร้อมคำใบ้เป็นคำถามภาษาคน (ไม่บอกคำตอบตรง ๆ และไม่แสดงรหัสกฎ) ถ้าผิดที่ตำแหน่งเดิมครบ 3 ครั้ง เกมจึงเฉลยจุดนั้นพร้อมเหตุผล นศ. เล่นจนผ่านได้ทุกคน ผลที่เห็นคือ ผ่าน/ยังไม่ผ่าน จำนวนรอบตรวจ และจำนวนเฉลยจุดที่ใช้ ไม่มีคะแนนตัวเลข

- **ระดับ 1–2:** มีด่านคัดการ์ดก่อน (ตัดสินว่าข้อความแต่ละชิ้นจากโจทย์เป็นอะไร) แล้วจึงประกอบ diagram ด้วยชิ้นที่ถูกเท่านั้น
- **ระดับ 3–4:** ประกอบ diagram ทันทีจากชุดชิ้นส่วนที่มีการ์ดหลอกปน

นศ. เปิดเกมจาก CE-CodeClass (LMS ของอาจารย์) ทุกรอบตรวจถูกส่งเข้า LMS อาจารย์จึงเห็นรายคนว่าใครผ่านโจทย์ไหน และเห็นจุดผิดรวมของห้องได้สด ๆ ระหว่างคาบ ถ้าเปิดเกมตรง ๆ โดยไม่ผ่าน LMS จะเป็นโหมดฝึกซึ่งเล่นได้ครบแต่ไม่ส่งผล

การใช้ในชั้นเรียน: Pre-test → สอน slide → ระดับ 1 เล่นพร้อมกันในคาบ (อาจารย์ดูจุดผิดรวมแล้วหยุดอธิบาย) → ระดับ 2–4 เป็นการบ้านเดี่ยว ~1 สัปดาห์ → Post-test

## User Stories

### นักศึกษา: เข้าเกมและเลือกโจทย์

1. As a นศ., I want to open the game with one click from my course page in CE-CodeClass, so that I do not need another login and my results reach the teacher automatically.
2. As a นศ., I want to see all four โจทย์ laid out as a path in recommended order with my pass status on each, so that I know what I have finished and what to do next.
3. As a นศ., I want every level to be open without unlocking, so that losing my browser data never blocks me from a level I am assigned.
4. As a นศ., I want the next recommended level to be marked, so that I follow the intended easy-to-hard order without being forced to.
5. As a นศ., I want to read the story of the system (โจทย์) inside an illustrated scene, so that I understand who uses the system and what they want before I start.
6. As a นศ., I want all instructions, card text, hints and buttons in Thai while UML terms (Actor, Use Case, «include», «extend», Generalization, System boundary) stay in English, so that I understand the game and also learn the terms used in exams and textbooks.

### นักศึกษา: ด่านคัดการ์ด (ระดับ 1–2)

7. As a นศ., I want to drag each การ์ด into one of the boxes Actor / Use Case / ส่วนบังคับที่ใช้ร่วม «include» / ส่วนเสริมตามเงื่อนไข «extend» / ชนิดย่อย Generalization / ไม่ใช่ use case (ขั้นตอนย่อย·งานในระบบ·UI) / งานนอกระบบ, so that I practise deciding what belongs on a use case diagram.
8. As a นศ., I want immediate feedback on each card with a plain-language reason, so that I learn why a step like "กดปุ่มยืนยัน" is not a use case.
9. As a นศ., I want to move on to the diagram stage as soon as every card is placed, with no score threshold, so that I am not stuck on the warm-up.
10. As a นศ., I want the diagram stage to give me only the correct pieces after card sorting, so that in early levels I can focus on placement and arrows.

### นักศึกษา: ด่านประกอบ diagram

11. As a นศ., I want to place actors and use cases on a board with a visible system boundary, so that I build the diagram the way it is drawn in UML.
12. As a นศ., I want to draw a line between two pieces and choose its type (เส้นธรรมดา / «include» / «extend» / Generalization), so that I practise every relationship kind.
13. As a นศ., I want arrows to show their direction clearly (including the hollow triangle for generalization), so that I can see which way I drew them.
14. As a นศ., I want to move and delete pieces and lines, so that I can fix mistakes without restarting.
15. As a นศ. in levels 3–4, I want the palette to contain decoy cards that clearly do not belong, so that I practise choosing what goes on the diagram without help.
16. As a นศ., I want actors drawn as cartoon characters in levels 1–2 and as UML stick figures in levels 3–4, so that I move from friendly visuals to the notation I will draw myself.
17. As a นศ., I want to press "ตรวจ" as many times as I like, so that I can learn by trying.
18. As a นศ., I want each check to mark exactly where my diagram is wrong (missing, extra, wrong type, wrong direction or wrong place), so that I know what to look at.
19. As a นศ., I want a hint phrased as a question (e.g. "ถ้าผู้ป่วยไม่ขอล่าม การจองยังสมบูรณ์ไหม?") to appear automatically on the first and second time a spot is wrong, so that I think it through instead of guessing.
20. As a นศ., I want to never see rule codes such as R12, so that feedback reads like a person talking to me.
21. As a นศ., I want the game to reveal the correct answer for a spot, with its reason, on the third time that spot is wrong, so that I am never stuck forever.
22. As a นศ., I want changing my answer at the same spot (e.g. flipping the arrow, then switching to «include», then deleting the line) to count toward the same three tries, so that guessing randomly does not keep me stuck.
23. As a นศ., I want a revealed spot to still require me to fix the board myself, so that I actually draw the correct relationship.
24. As a นศ., I want suggestions (e.g. an optional piece I left out) to be shown separately from mistakes and to not block passing, so that I know which feedback is required.
25. As a นศ., I want to see "ผ่าน" with my number of checks and reveals used when no mistakes remain, so that I know I have finished the โจทย์.
26. As a นศ., I want to see no numeric score and no leaderboard, so that I focus on understanding rather than competing.
27. As a นศ., I want a hint character in the scene (e.g. พี่พยาบาล in the clinic) to deliver hints in a speech bubble, so that feedback feels part of the game world.

### นักศึกษา: ความคืบหน้าและการเล่นซ้ำ

28. As a นศ., I want my unfinished diagram, card sorting, and counts to be saved in my browser automatically, so that I can close the game and continue later during the homework week.
29. As a นศ. sharing a computer, I want my progress kept separate from a classmate's (by email), so that we do not overwrite each other.
30. As a นศ., I want a "เล่นใหม่" button after passing that starts a fresh การเล่น with an empty board and reset counts, so that I can practise again before the post-test.
31. As a นศ., I want to understand that if I switch computers or clear my browser data I will restart the โจทย์ I had not finished, so that I am not surprised.

### นักศึกษา: การส่งผลและโหมดฝึก

32. As a นศ., I want every check I make to be sent to CE-CodeClass in the background, so that I do not need to submit anything.
33. As a นศ. whose link has expired or whose internet dropped, I want the game to keep unsent checks and tell me clearly "ผลยังไม่ถูกส่ง — กลับไปกดเปิดเกมจาก CE-CodeClass อีกครั้ง" while letting me keep playing, so that I never lose results silently.
34. As a นศ., I want unsent checks to be sent automatically the next time I open the game from CE-CodeClass, so that my results arrive without extra steps.
35. As a นศ. who opened the game without going through CE-CodeClass, I want a banner on every screen saying "โหมดฝึก — ผลไม่ถูกส่งให้อาจารย์", so that I do not do my homework in a mode that does not count.
36. As a นศ., I want practice-mode progress to stay separate and never be credited to me later, so that the rules are the same for everyone.

### อาจารย์: การใช้ในชั้นเรียนและรายงาน

37. As an อาจารย์, I want a "เล่นเกม Use Case" button on the course page that launches the game for the signed-in student, so that students reach it from where they already work.
38. As an อาจารย์, I want a staff report page per course listing each student with which โจทย์ they passed, their checks and reveals for their first passing การเล่น, and how many times they replayed, so that I can give participation credit fairly.
39. As an อาจารย์, I want the report to use the first passing การเล่น rather than the best one, so that results reflect understanding before the student had seen the answers.
40. As an อาจารย์, I want the full history of every check kept and viewable, so that I can look into a specific student when needed.
41. As an อาจารย์, I want a class-wide view of the most common mistakes, grouped by ตำแหน่ง (e.g. "40 คนผิดที่คู่ ขอล่าม–จองนัดหมาย"), that I can refresh during class, so that I can stop and explain while level 1 is being played.
42. As an อาจารย์, I want the class-wide view to include students who have not passed yet, so that I see who is stuck, not only who has finished.
43. As an อาจารย์, I want to export the report to Excel, so that I can enter participation marks myself.
44. As an อาจารย์, I want the game not to write to the Gradebook/Scorebook, so that I stay in control of how much it counts (e.g. 2–5%).
45. As an อาจารย์, I want to demonstrate the game on the projector in practice mode, so that I can show the class how to play without affecting results.
46. As an อาจารย์, I want to measure improvement with the existing Pre/Post-test feature (before the slides, after the level 4 deadline), so that I know whether the game helped.

### อาจารย์และ TA: ตรวจเนื้อหาและทดลองเล่น

47. As an อาจารย์, I want a readable table per โจทย์ ("การ์ด | เป็นอะไร | เหตุผล | ทางเลือกที่ยอมรับ | อาจถกเถียงได้?"), so that I can review the answer key in a few hours without reading JSON.
48. As an อาจารย์, I want points where my slides disagree with UML (e.g. page 12 using «extend» as time order) flagged in the hospital answer key, so that I decide how the game treats them.
49. As an อาจารย์, I want to review the shared hint templates once and the scenario-specific hints per โจทย์, so that hint review stays small.
50. As a TA, I want to playtest the full game in practice mode and record where players get stuck and whether hints are understandable, so that problems are fixed before students play.

### ผู้ร่างโจทย์ (Claude)

51. As the scenario author, I want each โจทย์ stored as one data file with cards, answer key, optional pieces and lines, scenario-specific hints and scene, so that adding or fixing a โจทย์ needs no code change.
52. As the scenario author, I want an automated check that every โจทย์'s answer key passes with zero mistakes, still passes without its optional pieces, and flags every decoy placed on the board, so that broken answer keys are caught before release.

### ความปลอดภัย

53. As an อาจารย์, I want the game link token to be usable only to submit that student's game results in that course, never as a login session, so that a leaked URL cannot be used to take over an account.
54. As an อาจารย์, I want results submitted with a token for one student or course to be rejected for any other student or course, so that students cannot submit for each other.

## Implementation Decisions

### โครงสร้างโดยรวม

- เกมเป็น static HTML/JS เขียนเอง (ไม่ใช้ Game-Anything) อยู่ใน **repo แยก** จาก CE-CodeClass ตรวจคำตอบด้วยกฎกับเฉลยใน browser ทั้งหมด **ไม่ใช้ LLM**
- เสิร์ฟที่ path `/usecase-game/*` บนโดเมนเดียวกับ CE-CodeClass (same origin) แนะนำให้ใช้ `file_server` ของ Caddy ซึ่งเป็น reverse proxy ที่ใช้อยู่แล้ว ทางสำรองคือ mount เข้าโฟลเดอร์ public ของ Next.js แบบ gitignore/dockerignore (ตกลงตอน deploy)
- **ความเสี่ยงที่ยอมรับ:** เฉลยอยู่ฝั่ง client คนที่ตั้งใจอ่านโค้ดโกงได้ ยอมรับเพราะใช้เป็นคะแนนส่วนน้อย (หมายเหตุ: หลัก Student View ของ CE-CodeClass ที่ห้ามส่งเฉลยให้ นศ. ใช้กับข้อมูลใน LMS เกมนี้อยู่นอก LMS และตั้งใจยอมรับข้อยกเว้นนี้)

### โมดูลฝั่งเกม

- **เครื่องเล่น (การเล่น):** โมดูลหลักที่ไม่ผูกกับ DOM รับโจทย์และสถานะที่บันทึกไว้ รับคำสั่งแบบผู้เล่น (คัดการ์ด, วาง, ย้าย, ลากเส้น/เลือกชนิด, ลบ, ตรวจ, เล่นใหม่) และคืนสถานะใหม่กับผลรอบตรวจ ส่วนนี้คือ test seam ของเกม
- **ตัวตรวจ:** ฟังก์ชันภายในเครื่องเล่น เทียบกระดานกับเฉลย ให้ผลเป็นรายการ **จุดผิด** และ **ข้อแนะนำ** (ต่อยอดจาก `checkC()` ใน prototype แต่จัดประเภทใหม่ตามนิยามด้านล่าง)
- **คลังคำใบ้:** คำใบ้กลาง ~15–20 แบบ แยกตามชนิดจุดผิดและชนิดเส้น ใช้แทนชื่อชิ้นลงไปได้ บวกคำใบ้เฉพาะโจทย์ที่เขียนทับได้ทีละตำแหน่ง
- **ที่เก็บความคืบหน้า:** interface เดียว ตัวจริงใช้ localStorage ตัวทดสอบใช้หน่วยความจำ แยกข้อมูลตาม (email หรือโหมดฝึก) × โจทย์
- **ตัวส่งผล:** interface เดียว ตัวจริงเรียก LMS ตัวทดสอบเป็นตัวปลอม มีคิวรายการที่ส่งไม่สำเร็จเก็บผ่านที่เก็บความคืบหน้า
- **ส่วนแสดงผล:** หน้าเลือกโจทย์ ด่านคัดการ์ด กระดาน diagram ฉากและตัวละครผู้ใบ้ แถบโหมดฝึก แถบผลยังไม่ถูกส่ง

### นิยามการตรวจ (ตกลงรอบ grilling 2026-12-12)

- **ผ่าน** = กระดานไม่เหลือจุดผิดเลยเมื่อเทียบกับเฉลย ข้อแนะนำไม่ขวางการผ่าน จุดที่ถูกเฉลยไปแล้วก็ต้องแก้ให้ถูกก่อน ทุกคนจึงผ่านได้ถ้าเล่นจนจบ
- **จุดผิด** มี 4 ชนิด:
  - **ขาด:** ชิ้นหรือเส้นที่เฉลยบังคับ (ไม่ใช่ชิ้นทางเลือก) ไม่อยู่บนกระดาน
  - **เกิน:** ชิ้นหรือเส้นที่ไม่ควรมี เช่น การ์ดหลอก ขั้นตอนย่อย หรือ actor ต่อกับ use case ที่เฉลยไม่มี
  - **ผิดชนิด:** เส้นถูกคู่แต่ผิดชนิด เช่น «extend» แทน «include»
  - **ผิดทิศ/ผิดที่:** ลูกศรกลับด้าน, actor อยู่ในกรอบระบบ, use case อยู่นอกกรอบ, เส้นธรรมดาระหว่าง use case–use case หรือ actor–actor
- **ข้อแนะนำ:** ไม่ใส่ชิ้นหรือเส้นทางเลือก และข้อสังเกตตามกฎ HEURISTIC เช่น actor ต่อตรงกับส่วนเสริม (R15)
- **ตำแหน่ง** ของจุดผิด:
  - ขาด/ผิดชนิด/ผิดทิศ → ชิ้นหรือคู่ชิ้นในเฉลย (คู่ไม่สนทิศ)
  - เกิน → ตัวชิ้นหรือคู่ชิ้นที่เกิน
  - ไม่ขึ้นกับชนิดของความผิด
- **การนับ:** สะสมทุกรอบตรวจที่ตำแหน่งนั้นยังผิด ไม่ต้องติดกัน ภายในการเล่นครั้งเดียว ครั้งที่ 1–2 → **คำใบ้** (แสดงเอง), ครั้งที่ 3 ขึ้นไป → **เฉลยจุด** ใช้ `why` ของชิ้นหรือเส้นนั้นในเฉลย
- **ระดับ 1–2** ตรวจการวางและเส้น (ชุดชิ้นส่วนมีแต่ชิ้นที่ถูก), **ระดับ 3–4** ตรวจการคัด (การ์ดหลอกบนกระดาน) และการวาด
- กฎที่ใช้คือ R1–R15 จากงานค้นคว้า:
  - **HARD:** R7, R8, R9a, R11, R12, R13 (ตามเฉลยต่อโจทย์), R14 (ทิศ)
  - **HEURISTIC** (ยอมรับทางเลือก): R1–R6 ระดับ use case, R10 CRUD, ยืนยันตัวตน, การไม่ใช้ generalization, R15

### ข้อมูลโจทย์ (ไฟล์ละโจทย์)

รูปร่างข้อมูลต่อยอดจาก `ITEMS`/`KEY`/`OPTIONAL` ใน prototype:

```
items[]   { id, text (ไทย), kind: actor|uc|include|extend|gen|not|offline|decoy, why }
key       { assoc: [[actor, uc]], include: [[base, included]], extend: [[extending, base]],
            gen: [[child, parent]], separateSessions: [[uc, uc]] }   // separateSessions สำหรับ R13
optional  { pieces: [id], lines: [[type, from, to]] }               // ใส่หรือไม่ใส่ก็ผ่าน
hints     { "<ตำแหน่ง>": { "<ชนิดจุดผิด>": "คำใบ้เฉพาะโจทย์" } }      // เขียนเฉพาะ 5–8 จุดแก่นของโจทย์
scene     ฉาก SVG + ตัวละครผู้ใบ้
level, stages (sort+diagram | diagram)
```

- **เฉลยมีคำตอบเดียว** ไม่มีชุดคำตอบสำรอง ความกำกวมแก้ที่ตัวโจทย์แทน:
  - ชุดชิ้นส่วนห้ามมีชิ้นที่ถูกเท่ากันสองแบบ (เช่น ทั้ง "จัดการข้อมูลหนังสือ" และ "เพิ่ม/แก้/ลบหนังสือ")
  - การ์ดหลอกต้องผิดชัดเจน
- **โจทย์:**
  - 1 คลินิกสุขใจ (การ์ดน้อย, สอนเล่น)
  - 2 ร้านค้าออนไลน์ (ชื่อสมมติ)
  - 3 ระบบที่ นศ. ไม่คุ้น (ห้องสมุด/จองห้องประชุม — Claude เสนอตอนร่าง อาจารย์เลือก)
  - 4 โรงพยาบาลเต็มรูป (บอส) แปลงจาก slide หน้า 17–31, 37–47 ยึด R11–R13 จุดที่ slide ขัดกฎทำเครื่องหมายให้อาจารย์ตัดสิน
- ด่านคัดการ์ดระดับ 1–2: การ์ด 15–20 ใบ วางครบก็ไปต่อ ไม่มีเกณฑ์คะแนน ไม่ส่งข้อมูลเข้า LMS
- **ผู้ร่าง:** Claude, **ผู้ตรวจ:** อาจารย์ ผ่านตารางอ่านง่ายที่มีคอลัมน์ "อาจถกเถียงได้?"

### ความคืบหน้าและการเล่น

- เก็บใน localStorage ต่อ (email หรือโหมดฝึก) × โจทย์ ได้แก่ สถานะด่านคัดการ์ด กระดาน ตัวนับต่อตำแหน่ง จำนวนรอบตรวจ เฉลยจุดที่ใช้ เลข `runNo` และคิวรายการที่ยังไม่ถูกส่ง เปิดใหม่แล้วเล่นต่อได้ทันที
- ไม่ล็อกระดับ หน้าเลือกโจทย์แสดงเส้นทางตามลำดับ สถานะผ่าน และป้าย "แนะนำ"
- "เล่นใหม่" หลังผ่าน → การเล่นครั้งใหม่ (`runNo` + 1) ล้างกระดานและตัวนับทั้งหมด
- **โหมดฝึก:** ไม่มี token → แถบบอกโหมดทุกหน้าจอ เก็บความคืบหน้าแยก ไม่ส่งผล และไม่ย้ายไปนับรวมกับ email ใดภายหลัง

### สัญญาระหว่างเกมกับ CE-CodeClass

1. **เปิดเกม:** ปุ่ม "เล่นเกม Use Case" ในหน้ารายวิชา → `/usecase-game/?t=<token>`
   - token = `{ email, courseKey, purpose: "usecase-game", exp: 8 ชม. }` ลงลายเซ็น HMAC-SHA256 ต่อยอดจากกลไก HMAC ที่มีอยู่
   - **ข้อบังคับความปลอดภัย:**
     - ใช้ secret แยก หรือ key ที่ derive ด้วย purpose
     - LMS **ต้องไม่ยอมรับ token นี้เป็น session เด็ดขาด** และไม่สร้าง session token ซ้ำ
     - token อยู่ใน URL จึงอาจรั่วผ่าน history/log/Referer ได้ token จึงใช้สิทธิ์ได้แค่ส่งผลเกมของ email นั้นในรายวิชานั้น
2. **ส่งผล:** ส่งทุกรอบตรวจของด่านประกอบ diagram ไปที่ endpoint เดียว `POST /api/usecase-game/results` พร้อม token
   ```
   { scenario, level, runNo, checkNo, checkedAt, passed,
     mistakes: [{ spot, kind, label }],   // label = ข้อความไทยของตำแหน่ง ใช้แสดงในรายงาน
     revealsUsed }
   ```
   - ไม่มีการส่งแยกตอนผ่าน รอบตรวจที่ `passed: true` ถือเป็นผลตอนผ่าน
   - ไม่มี `hintsUsed` (คำใบ้แสดงเองทุกครั้ง ค่าจะซ้ำกับจำนวนจุดผิด)
   - LMS ตรวจลายเซ็น อายุ และ purpose แล้วเก็บทุกครั้ง ใช้ (email, scenario, runNo, checkNo) กันการบันทึกซ้ำเมื่อส่งรายการในคิวซ้ำ
3. **token หมดอายุหรือส่งไม่สำเร็จ:**
   - เกมเก็บรายการไว้ในคิวและแสดงแถบเตือน แต่ยังเล่นต่อได้
   - เมื่อเปิดใหม่ด้วย token ที่ **email ตรงกัน** จะส่งคิวทั้งหมด (`checkedAt` อาจเก่ากว่า token ใหม่ LMS ต้องรับได้)
   - email ไม่ตรง → ไม่ส่ง

### ฝั่ง CE-CodeClass (เพิ่มน้อยที่สุด ตามกฎใน CLAUDE.md ของ repo นั้น)

- ตารางเก็บรอบตรวจ 1 ตาราง: แก้ schema และเพิ่ม migration ตัวถัดไป
- ปุ่มเปิดเกมที่สร้าง token และ endpoint รับผลตามสัญญาข้อ 2
- **หน้ารายงาน staff 1 หน้า** (ใช้ route แบบ staff ของรายวิชา):
  - รายคน: สถานะผ่านต่อโจทย์ จำนวนรอบตรวจและเฉลยจุดของ **การเล่นครั้งแรกที่ผ่าน** และจำนวนการเล่นซ้ำ
  - **จุดผิดรวมของห้องตามตำแหน่ง** รวมคนที่ยังไม่ผ่าน รีเฟรชดูระหว่างคาบได้
  - ดูประวัติรายคนได้ และ export Excel
- **ไม่ผูก Gradebook/Scorebook**
- Pre/Post-test ใช้ระบบที่ CE-CodeClass มีอยู่แล้ว: ปรนัย 10–12 ข้อ Claude ร่าง (โจทย์ไม่ซ้ำเกม) อาจารย์ตรวจ แล้ว import JSON
- ทำใน branch แยก **อาจารย์ merge เอง**

### หน้าตาและภาษา

- แนว **"โลกของโจทย์"** อ้างอิง visual direction prototype ฉากคลินิก:
  - ฉากภาพประกอบต่อโจทย์ diagram อยู่บนกระดานในฉาก ตัวละครผู้ใบ้พูดผ่านกล่องคำพูด
  - ฟอนต์ Mitr พื้นครีม/ฟ้าอ่อน เส้นเข้ม #23324a ปุ่มเขียวหัวเป็ด
- ห้ามหน้าตาแบบ AI slop: กล่องสีเต็มจอ รหัสกฎ ธีมสำเร็จรูป (skill "impeccable" ใช้ได้ถ้าอาจารย์อนุญาต และต้องปิด telemetry)
- ภาษาไทยเป็นหลัก (ชื่อ use case แบบกริยา+กรรม) ศัพท์ UML เป็นภาษาอังกฤษ

### แผนสร้าง

| ช่วง | ภายใน | งาน | จุดตรวจรับ |
|---|---|---|---|
| 1 | ~16 ธ.ค. 2569 | เครื่องเล่น + ตัวตรวจ + คำใบ้กลาง/เฉลยจุด + ความคืบหน้า/เล่นใหม่ + โหมดฝึก + ระดับ 1 + ฉากคลินิก | อาจารย์เล่นระดับ 1 จนผ่าน |
| 2 | ~23 ธ.ค. | โจทย์/เฉลย/คำใบ้เฉพาะโจทย์ระดับ 2–4 + ฉาก + การ์ดหลอก/stick figure | อาจารย์ตรวจตารางเฉลย (~2–3 ชม.) |
| 3 (คู่ขนาน) | ~23 ธ.ค. | ฝั่ง CE-CodeClass + ตัวส่งผล/คิวฝั่งเกม | อาจารย์ลองบน dev แล้ว merge |
| 4 | ~30 ธ.ค. | ข้อสอบ Pre/Post + playtest โดย TA → แก้ | ตรวจข้อสอบ + สรุป playtest |
| กันชน | ~6 ม.ค. 2570 | งานค้าง + deploy | พร้อมใช้ในคาบ |

## Testing Decisions

- **test ที่ดี** ทดสอบพฤติกรรมที่มองเห็นจากภายนอกผ่าน seam เท่านั้น: ป้อนคำสั่งแบบผู้เล่นหรือ HTTP request แล้วตรวจผลลัพธ์ ไม่ตรวจโครงสร้างภายในหรือฟังก์ชันย่อย เพื่อให้ refactor ได้โดย test ไม่พัง
- **ฝั่งเกม: seam เดียว คือเครื่องเล่น** (Vitest ให้เหมือน CE-CodeClass)
  - การตรวจ: แต่ละชนิดจุดผิดและตำแหน่งที่ถูกต้อง, ข้อแนะนำไม่ขวางการผ่าน, ตำแหน่งเดิมผิดครั้งที่ 1–2 ได้คำใบ้และครั้งที่ 3 ได้เฉลยจุด, เปลี่ยนชนิดความผิดที่ตำแหน่งเดิมยังนับต่อ, เฉลยจุดแล้วยังต้องแก้เองจึงผ่าน
  - คำใบ้: ใช้คำใบ้เฉพาะโจทย์เมื่อมี ไม่มีก็ใช้คำใบ้กลาง และไม่มีรหัสกฎในข้อความ
  - ความคืบหน้า: บันทึกแล้วเปิดใหม่ได้สถานะเดิม, แยกตาม email, โหมดฝึกแยกและไม่ย้าย, เล่นใหม่ล้างตัวนับและเพิ่ม `runNo`
  - การส่งผล (ตัวส่งปลอม): ทุกรอบตรวจสร้างรายการตามสัญญา, ส่งไม่สำเร็จเข้าคิว, token ใหม่ email ตรงกันส่งคิวออก, email ไม่ตรงไม่ส่ง, โหมดฝึกไม่ส่ง, ด่านคัดการ์ดไม่ส่ง
  - **ความสอดคล้องของเฉลยทุกโจทย์:** วางตามเฉลยครบ → ผ่าน จุดผิดศูนย์, ตัดชิ้นและเส้นทางเลือกออก → ยังผ่าน, วางการ์ดหลอกแต่ละใบ → เป็นจุดผิด "เกิน", ทุก id ที่อ้างในเฉลยและคำใบ้มีอยู่จริง
  - ส่วนหน้าจอไม่ทำ unit test: ตรวจรับโดยอาจารย์ (ช่วง 1) และ playtest โดย TA (ช่วง 4)
- **ฝั่ง CE-CodeClass: ใช้ seam ที่มีอยู่** คือเรียก route handler ด้วย `NextRequest` บน pg-mem ผ่าน `setTestDb` และ `courseFixture()` (prior art: route test ของ graded-quizzes เช่น results/report)
  - token: ใช้เป็น session ไม่ได้, session cookie ใช้แทน token ไม่ได้, หมดอายุ/ลายเซ็นผิด/purpose ผิดถูกปฏิเสธ, ส่งให้ email หรือรายวิชาอื่นไม่ได้
  - รับผล: เก็บทุกรอบตรวจ, รายการที่ `checkedAt` เก่ากว่า token รับได้, ส่งซ้ำไม่บันทึกซ้ำ
  - รายงาน: ใช้การเล่นครั้งแรกที่ผ่าน, นับการเล่นซ้ำ, จุดผิดรวมตามตำแหน่งรวมคนที่ยังไม่ผ่าน, เฉพาะ staff เข้าได้, export ได้
  - ปฏิบัติตามข้อควรระวังของ pg-mem ใน CLAUDE.md ของ repo นั้น (เช่น ไม่ใช้ `DISTINCT ON`, `ON CONFLICT` ใช้ DELETE + INSERT)

## Out of Scope

- แก้ slide เดิม (อาจารย์จะขอให้ comment slide เป็นรอบแยก รวมประเด็นหน้า 12: extend ≠ ลำดับเวลา)
- Leaderboard คะแนนตัวเลข และการผูก Gradebook/Scorebook
- การตรวจด้วย LLM และการให้ นศ. พิมพ์ชื่อ use case เอง
- เฉลยที่รองรับหลายชุดคำตอบ
- การล็อกระดับตามลำดับ
- การเก็บความคืบหน้าระหว่างเล่นไว้ที่ LMS หรือซิงก์ข้ามเครื่อง
- การนำผลโหมดฝึกไปนับให้ นศ.
- ด่านโบนัส "แกะ use case จากเว็บจริง": ทำเฉพาะถ้าช่วงกันชนเหลือ ไม่ผูกมัด

## Further Notes

- **ตัดสินตอนสร้าง (เปิดไว้โดยตั้งใจ):** หัวข้อโจทย์ระดับ 3, วิธีวางไฟล์บน server จริง (Caddy `file_server` แนะนำ), ติดตั้ง skill "impeccable" หรือไม่
- ข้อเปิดเดิม "รายงานแสดงผลแบบไหน" ตัดสินแล้ว: ใช้การเล่นครั้งแรกที่ผ่าน
- ความสำเร็จวัดจาก: ส่วนต่าง Pre→Post-test ดีขึ้น และจุดผิดต่อโจทย์ลดลงจากระดับ 1 → 4
- prototype ทั้งสองไฟล์ในโฟลเดอร์ prototypes เป็นของทิ้ง (UI ถูกวิจารณ์ว่าเป็น AI slop) ใช้อ้างอิงพฤติกรรมเท่านั้น: แบบ B = ด่านคัดการ์ด, แบบ C = ด่านประกอบ diagram
- ศัพท์ทั้งหมด (ผ่าน, จุดผิด, ตำแหน่ง, รอบตรวจ, การเล่น, คำใบ้, เฉลยจุด, โหมดฝึก, การ์ดหลอก, ชุดชิ้นส่วน ฯลฯ) นิยามไว้ใน `CONTEXT.md` ที่ root ของโปรเจกต์
