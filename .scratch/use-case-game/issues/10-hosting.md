# เปิดเกมจากที่ไหน

Type: grilling
Status: resolved
Blocked by: 09

## Question

เกม static HTML/JS จะวางไว้ที่ไหนให้ นศ. 120 คนเข้าเล่น: GitHub Pages, server ของคณะ/LMS, แจกไฟล์ HTML, หรือ claude.ai artifact — ขึ้นกับว่าต้องเก็บผล (จาก "อาจารย์ต้องเห็นผลการเล่นของนักศึกษาไหม") และข้อจำกัดของคณะ (ต้อง login มหาวิทยาลัยไหม)

## Answer

**เปิดเกมใน CE-CodeClass (LMS ที่อาจารย์สร้างเอง, `C:\Users\Terry\Desktop\Code\grader`) และเกมส่งผลเข้า LMS อัตโนมัติ**

- CE-CodeClass: Next.js 16 + React 19 + Tailwind v4 + PostgreSQL (raw `pg`), มี login/บทบาท/รายวิชา/Gradebook/Quizzes อยู่แล้ว, deploy ด้วย Docker Compose
- เหตุผล: LMS รู้ตัว นศ. อยู่แล้ว (ไม่ต้องกรอกรหัส) และรับผลได้โดยตรง → แทนการส่งใบผ่านด่านเองผ่าน Google Form
- ข้อสังเกตสำคัญจากกฎของ CE-CodeClass (CLAUDE.md): "Answer keys … reach staff only" ผ่านโมดูล student-view และ **repo เป็น public** (เฉลยจริงเก็บใน `local/`) → เฉลยเกมไม่ควรฝังใน client หรือ commit ลง repo → รูปแบบการฝังต้องตัดสินต่อในตั๋ว "รูปแบบการฝังเกมใน CE-CodeClass"
- ผลต่อการตัดสินเดิม: แก้ "อาจารย์ต้องเห็นผลการเล่นของนักศึกษาไหม" (ส่งผลอัตโนมัติแทนใบผ่านด่าน) และ "สร้างเกมด้วย Game-Anything หรือเขียนเอง" (static HTML/JS อาจกลายเป็นหน้าใน Next.js) — บันทึกเป็น amendment ในตั๋วนั้น
