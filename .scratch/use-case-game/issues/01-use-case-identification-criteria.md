# เกณฑ์ที่ช่วยให้กำหนด Use Case ได้แม่น + นิยามความสัมพันธ์ที่ถูกต้อง

Type: research
Status: resolved
Blocked by: —

## Question

ผู้เริ่มเรียนพลาดอะไรบ่อยที่สุดเมื่อสกัด use case จากโจทย์ และมีเกณฑ์/heuristic ที่ตรวจสอบได้อะไรบ้างที่ช่วยตัดสินว่า "อะไรคือ use case ที่ถูกระดับ" (เช่น Cockburn goal levels / sea-level, Larman EBP & boss/size/coffee-break tests, actor-goal list, CRUD consolidation)? นิยาม «include», «extend», generalization ตาม UML spec ที่ถูกต้องคืออะไร และกรณีใช้ผิดที่พบบ่อย? มีงานสอน/วิจัยที่ใช้การ reverse-engineer use case จากเว็บ/แอปจริง หรือใช้เกมสอน use case/requirements บ้างไหม?

ผลลัพธ์ต้องเป็นรายการเกณฑ์ที่ "ตรวจได้" พอจะใช้เป็น rubric/เฉลยในเกม

## Answer

รายละเอียด + แหล่งอ้างอิง: [research/01-use-case-identification-criteria.md](../research/01-use-case-identification-criteria.md) — ได้ **กฎ R1–R15 ที่ตรวจได้** พร้อมตัวอย่างถูก/ผิด (โรงพยาบาล/ร้านออนไลน์)

- ข้อผิดพลาดอันดับ 1 ของมือใหม่: use case **ระดับต่ำเกินไป** (ขั้นตอนย่อย, งานภายในระบบ เช่น Save to DB, การกดปุ่ม/UI) — Cockburn, Larman; Bolloju & Leung 2006: ความสัมพันธ์ผิด 64% ของโครงงาน (ส่วนใหญ่ «extend»), งาน manual เป็น use case 57%
- เกณฑ์ระดับ: one-sitting/coffee-break (2–20 นาที), boss test, EBP (ได้ผลลัพธ์มีคุณค่า+ข้อมูลสมบูรณ์), ถาม "ทำไม?" ขึ้นระดับ / "อย่างไร?" ลงระดับ, ชื่อ กริยา+กรรม, รวม CRUD เป็น Manage X
- UML: «include» = บังคับเสมอ ลูกศร base→included; «extend» = เสริม/มีเงื่อนไข base สมบูรณ์ในตัว ลูกศร extending→base; **include/extend ไม่ใช่ลำดับเวลา** (ใช้ precondition) — ยืนยันข้อสังเกตเรื่อง slide หน้า 12
- กฎแบ่งเป็น **HARD** (ตาม spec: ทิศลูกศร, actor อยู่นอกระบบ, ไม่มีเส้นระหว่าง use case) กับ **HEURISTIC** (ต้องยอมรับหลายคำตอบ เช่น Login ไม่ใส่/ใส่เป็น include ก็ได้)
- การสอน: feedback แบบ checklist/antipattern ลดข้อผิดพลาดชัดเจน (Bispo et al. 2020: 62→14); ไม่พบงานวิจัยที่ประเมินการแกะ use case จากเว็บจริงโดยตรง — ความเสี่ยงคือ นศ. จะลิสต์หน้าจอ/ปุ่ม ต้องมีขั้น "ทำไม?" แปลง UI → goal; LLM ตรวจควรใช้แค่ formative feedback
- ยังไม่ได้ยืนยัน: ถ้อยคำ UML 2.5.1 (omg.org 403 — อ้างจาก UML 2.x), ชื่อ test ของ Larman ฉบับ 3
