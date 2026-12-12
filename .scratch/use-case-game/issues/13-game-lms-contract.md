# สัญญาระหว่างเกมกับ CE-CodeClass

Type: grilling
Status: resolved
Blocked by: —

## Question

ยืนยันสัญญาขั้นต่ำระหว่างเกม (static) กับ CE-CodeClass:
1. **เปิดเกม:** LMS สร้างลิงก์ `game-url?t=<token>` — token ลงลายเซ็น HMAC ด้วย secret ของ LMS, มี `{ email/student id, course key, exp }` อายุสั้น — หรือวิธีอื่น?
2. **ส่งผล:** เกม `POST <lms>/api/.../usecase-game/results` พร้อม token + `{ scenario, level, passed, attempts, hintsUsed, revealsUsed, mistakes[] }` ต่อโจทย์ — LMS ตรวจลายเซ็นแล้วเก็บ (CORS ถ้าเกมอยู่คนละ origin)
3. **ที่วางเกม:** ใน `public/` ของ CE-CodeClass (origin เดียว ไม่ต้อง CORS แต่เฉลยเข้า repo LMS) หรือ host แยก (GitHub Pages/โฟลเดอร์ static บน server เดียวกัน)
4. **ผลในระบบ:** รายงานแยกสำหรับ staff หรือเข้า Gradebook เป็นคะแนนเข้าร่วม; Course Feature สวิตช์เปิด/ปิด?

## Answer

อาจารย์รับร่างทั้ง 4 ข้อ:

1. **เปิดเกม:** หน้ารายวิชาใน CE-CodeClass มีปุ่ม "เล่นเกม Use Case" → ลิงก์ `…/usecase-game/?t=<token>`; token = payload `{ email, courseKey, exp (8 ชม.) }` ลงลายเซ็น HMAC-SHA256 (ต่อยอดกลไกใน `src/lib/auth.ts`; ใช้ secret แยกหรือ derive จาก `SESSION_SECRET` — ตัดสินตอนสร้าง) — เกมไม่รู้ secret แค่ส่ง token กลับ
2. **ส่งผล:** จบแต่ละโจทย์ เกม `POST /api/usecase-game/results` ส่ง token + `{ scenario, level, passed, attempts, hintsUsed, revealsUsed, mistakes[] }`; LMS ตรวจลายเซ็น/อายุ แล้วบันทึก (ส่งซ้ำได้ — เก็บทุกครั้ง แสดงผลดีที่สุด/ล่าสุด); ไม่มี token = โหมดฝึก ไม่ส่งผล
3. **ที่วางเกม:** โฟลเดอร์ static บน server เดียวกับ LMS (same origin, ไม่ต้อง CORS); **source เกมอยู่คนละ repo** และ deploy แยก — เฉลยไม่เข้า repo LMS
4. **ผลในระบบ:** ตารางผล 1 ตาราง (+ migration ตามกฎ repo) + **หน้ารายงาน staff 1 หน้า**: รายคน (ผ่านกี่โจทย์, รอบ, คำใบ้) + จุดผิดรวมของห้อง (รีเฟรชดูระหว่างคาบ) + export Excel; **ไม่ผูก Gradebook/Scorebook** — อาจารย์นำคะแนนเข้าร่วมไปใส่เอง; ฝั่ง LMS ทำตามกฎของ CE-CodeClass (courseRoute + staff, writeLog, schema.sql + migrate-0NN)
