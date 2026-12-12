# Map: เกมฝึกกำหนด Use Case จากโจทย์

Label: wayfinder:map

## Destination

Spec ของ **เกม/กิจกรรมบนเว็บ 1 ชิ้น** ที่ฝึก นศ. ปี 1 (CE, วิชา OOP Python) ให้สร้าง use case diagram ได้ครบและแม่น — Actor, Use Case, ความสัมพันธ์ (include/extend/generalization) — จากโจทย์ ละเอียดพอส่งต่อให้คนหรือ AI สร้างได้ทันที

## Notes

- ผู้ใช้: อาจารย์ผู้สอน (ภาษาไทย) — สื่อสารเป็นภาษาไทย
- บริบท: 2 sections × 60 คน, นศ. มี notebook ทุกคน, มี projector, เวลาเล่นไม่จำกัด (ในคาบ/การบ้านได้)
- กำหนดส่ง: ต้องใช้ภายใน ~3–4 สัปดาห์ (นับจาก 2026-12-09) → รวมเวลาเขียนโปรแกรม เกมต้องสร้างได้เร็ว
- เนื้อหาเดิม: `68 Python OOP-07 Use Case Diagram.pptx` — ทฤษฎี (หน้า 1–16), โจทย์โรงพยาบาล (17–31), วิธี 3 ขั้น หา Actor → Use Case → ความสัมพันธ์ (32–47)
- ไอเดียตั้งต้นของอาจารย์: ให้ นศ. เอาหน้าเว็บจริงมา "แกะ" หา use case (reverse-engineering)
- ตัวเลือกเครื่องมือ: https://github.com/HKUDS/Game-Anything (ปล่อย 2026-12-06, ต้อง WSL บน Windows)
- Skills: /grilling, /domain-modeling, /prototype (สำหรับกลไกเกม), /research
- Wayfinder = วางแผน ไม่ลงมือสร้างเกม
- เกมจะอยู่ใน CE-CodeClass: `C:\Users\Terry\Desktop\Code\grader` (Next.js 16, Postgres) — อ่าน CLAUDE.md, docs/features.md, docs/architecture.md ของ repo นั้นก่อนตัดสินเรื่องการฝัง; repo เป็น public

## Decisions so far

- [ด่านโบนัสแกะเว็บจริง (amendment ใน ช่วงการสร้างฯ)](issues/16-build-phases.md) — ทำเฉพาะถ้าช่วงกันชนเหลือ ไม่ผูกมัด
- [ช่วงการสร้างและการทดลองเล่นก่อนแจก](issues/16-build-phases.md) — 4 ช่วง+กันชน ถึง ~6 ม.ค. 2027: แกน+ระดับ 1 → โจทย์/เฉลย ∥ เชื่อม LMS → Pre/Post+playtest โดย TA → deploy
- [ภาษาและศัพท์ในเกม](issues/15-ui-language.md) — ไทยเป็นหลัก (ชื่อ use case/โจทย์/คำใบ้/ปุ่ม), ศัพท์ UML เป็นอังกฤษ (Actor, «include», «extend», Generalization)
- [วัดผลว่าเกมช่วยจริงไหม](issues/14-measure-learning.md) — Pre/Post-test ใน CE-CodeClass: ก่อนสอน slide / หลังส่งระดับ 4, 10–12 ข้อ Claude ร่าง (โจทย์ไม่ซ้ำเกม) อาจารย์ตรวจ
- [สัญญาระหว่างเกมกับ CE-CodeClass](issues/13-game-lms-contract.md) — ลิงก์ token HMAC → เกม static same-origin (repo แยก) → POST ผลต่อโจทย์; LMS เพิ่มตารางผล + หน้ารายงาน staff + export Excel, ไม่ผูก Gradebook
- [รูปแบบการเล่นในชั้นเรียน](issues/11-play-format.md) — ระดับ 1 เล่นพร้อมกันในคาบหลัง slide Use Case Diagram (อาจารย์ดูจุดผิดรวมสด), ระดับ 2–4 การบ้านเดี่ยว ~1 สัปดาห์
- [รูปแบบการฝังเกมใน CE-CodeClass](issues/12-lms-integration-shape.md) — ผูกหลวม: เกม static แยก ตรวจใน browser, LMS แค่เปิดเกม (ส่งตัวตน) + รับผล API จุดเดียว; เล่นฝึกได้โดยไม่ผ่าน LMS
- [เปิดเกมจากที่ไหน](issues/10-hosting.md) — ใน CE-CodeClass (LMS ของอาจารย์) และส่งผลเข้า LMS อัตโนมัติ (แทนใบผ่านด่าน — แก้ตั๋วผลการเล่นแล้ว)
- [อาจารย์ต้องเห็นผลการเล่นของนักศึกษาไหม](issues/09-teacher-results.md) — (amended) ส่งผลเข้า CE-CodeClass อัตโนมัติ แทนใบผ่านด่าน; ใช้เป็นคะแนนเข้าร่วม/ส่วนน้อย
- [หน้าตาเกมจริง (ไม่ใช่ AI slop)](issues/08-visual-direction.md) — โลกของโจทย์แบบภาพประกอบ, diagram บนกระดานในฉาก, ตัวละครให้คำใบ้; actor เป็นตัวการ์ตูนระดับ 1–2 แล้วเป็น stick figure ระดับ 3–4
- [เกมตรวจคำตอบอย่างไร](issues/04-answer-checking-model.md) — กฎ+เฉลยตายตัว ไม่ใช้ AI; ใบ้เป็นคำถามภาษาคน ไม่โชว์รหัสกฎ, ผิดจุดเดิม 3 ครั้งจึงเฉลย; ผลเป็น ผ่าน/ยังไม่ผ่าน + จำนวนรอบ ไม่มีคะแนนตัวเลข
- [การเชื่อมด่านคัดการ์ดเข้าสู่ด่านประกอบ diagram](issues/07-stage-b-to-c-handoff.md) — ลดตัวช่วยตามระดับ: ระดับ 1–2 คัดการ์ด → diagram ด้วยชิ้นที่ถูก; ระดับ 3–4 ข้ามคัดการ์ด วาดจาก palette ที่มีการ์ดหลอก
- [สร้างเกมด้วย Game-Anything หรือเขียนเอง](issues/06-build-tool-choice.md) — เขียนเองเป็น static HTML/JS ด้วย Claude Code, ยืมแนวคิด playtest/verify ของ GA; Claude สร้างต่อ อาจารย์ตรวจทีละช่วง
- [คลังโจทย์ในเกม](issues/05-scenario-bank.md) — 4 โจทย์ไล่ระดับ คลินิก → ร้านค้า → ระบบไม่คุ้น → โรงพยาบาล (บอส); Claude ร่างโจทย์+เฉลย อาจารย์ตรวจ
- [กลไกหลักของเกม (core loop)](issues/03-core-game-mechanic.md) — 2 ด่าน: คัดการ์ด → ประกอบ diagram แล้วตรวจ; แบบแกะเว็บจริงเลื่อนไปเป็นโบนัส
- [เกณฑ์ที่ช่วยให้กำหนด Use Case ได้แม่น + นิยามความสัมพันธ์ที่ถูกต้อง](issues/01-use-case-identification-criteria.md) — กฎตรวจได้ R1–R15 (HARD ตาม UML vs HEURISTIC หลายคำตอบ); ปัญหาหลัก = ระดับต่ำเกิน + «extend»; feedback แบบ checklist ได้ผล
- [Game-Anything ใช้สร้างเกมนี้ได้จริงไหม](issues/02-game-anything-feasibility.md) — ไม่เหมาะ: ปฏิเสธเกมการศึกษา/quiz, ไม่มี drag-connect, ไม่มีไทย/เก็บคะแนน, Windows ไม่พร้อม → เขียนเว็บเกมเองเร็วกว่า

## Not yet specified

_(ว่าง — ทางไปถึงปลายทางชัดแล้ว ดู [spec.md](spec.md))_


## Out of scope

- แก้ไข slide เดิม — รวมถึงหน้า 12 ที่อธิบาย «extend» เป็น "ต้องทำงานแรกก่อนจึงทำงานที่สอง" (ซึ่งเป็นลำดับเวลา ไม่ใช่ความหมาย extend ใน UML) — บันทึกไว้ให้อาจารย์พิจารณาเอง; ปลายทางคือ spec เกม ไม่ใช่ slide
- Comment/ปรับ slide Use Case Diagram — อาจารย์จะขอเป็นรอบแยกภายหลัง (งานต่อเนื่อง ไม่ใช่ส่วนของ spec เกม)
