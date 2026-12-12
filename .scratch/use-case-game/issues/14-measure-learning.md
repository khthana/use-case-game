# วัดผลว่าเกมช่วยจริงไหม

Type: grilling
Status: resolved
Blocked by: —

## Question

จะวัดว่าเกมช่วยให้ นศ. กำหนด use case แม่นขึ้นไหม — ใช้ฟีเจอร์ Pre/Post-test ที่มีอยู่แล้วใน CE-CodeClass (ปรนัย ไม่นับคะแนน, รายงานเทียบ Pre vs Post) ก่อน–หลังเล่น? หรือเทียบคุณภาพ use case diagram ในโปรเจกต์/ข้อสอบกับปีก่อน? หรือไม่วัด — และใครเขียนข้อสอบ Pre/Post (Claude ร่างจากกฎ R1–R15?)

## Answer

**ใช้ Pre/Post-test ที่มีอยู่แล้วใน CE-CodeClass**

- Pre-test: ในคาบ ก่อนสอน slide Use Case Diagram (~10 นาที)
- Post-test: หลังกำหนดส่งการบ้านระดับ 4
- ข้อสอบ: ปรนัย 10–12 ข้อ, Claude ร่างจากข้อผิดพลาดที่พบบ่อย (research ticket 01: ระดับ use case, งานภายใน/UI/นอกระบบ, actor, ทิศ include/extend, extend ≠ ลำดับเวลา, generalization) ด้วย **โจทย์ที่ไม่ซ้ำกับในเกม**; อาจารย์ตรวจก่อนใช้; import เป็น JSON ตามรูปแบบ Quizzes ของ LMS
- ข้อจำกัดที่รับทราบ: ส่วนต่าง Pre–Post รวมผลของการสอน slide ด้วย จึงไม่ใช่ผลของเกมล้วน ๆ (ใช้รายงานจุดผิดในเกมระดับ 1 vs 4 ประกอบได้)
- การร่างข้อสอบเป็นงานช่วงสร้าง
