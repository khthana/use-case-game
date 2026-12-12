# สร้างเกมด้วย Game-Anything หรือเขียนเอง

Type: grilling
Status: resolved
Blocked by: 02, 03

## Question

เมื่อรู้ความเป็นไปได้ของ Game-Anything (02) และ core mechanic (03) แล้ว — จะสร้างเกมด้วย Game-Anything, ให้ Claude Code เขียนเว็บเกมเอง, หรือผสม (เช่น ใช้ GA เป็น reference/แรงบันดาลใจ)

## Answer

**เขียนเกมเองด้วย Claude Code (static HTML/JS) — ไม่ติดตั้ง Game-Anything แต่ยืมแนวคิดของมัน**

- เหตุผล: GA ปฏิเสธเกมการศึกษา/quiz, ไม่มี drag-connect ที่ด่านประกอบ diagram ต้องใช้, ไม่มีไทย/เก็บคะแนน, Windows ไม่พร้อม ([research](../research/02-game-anything-feasibility.md)); prototype ไฟล์เดียวทำงานได้ทั้งสองด่านแล้ว
- แนวคิดจาก GA ที่จะยืม (ไม่ใช้โค้ด/ไม่ติดตั้ง): ด่านตรวจ playability ก่อนใช้จริง และ playtest กับ "คนที่ไม่เคยเห็นเกม" (newcomer comprehension) ก่อนแจก นศ. — ดูรายการ 6 ชุดตรวจใน research
- ผู้สร้าง: **Claude สร้างต่อจากแผนนี้** หลังแผนที่เสร็จ; อาจารย์ตรวจผลแต่ละช่วง → spec เขียนเป็นภาษาเทคนิคได้ แต่ต้องมีจุดตรวจรับ (checkpoint) ให้อาจารย์ในแต่ละช่วง

## Amendment (2026-12-09, จากตั๋ว "เปิดเกมจากที่ไหน")

เกมจะอยู่ใน CE-CodeClass (Next.js/React) → "static HTML/JS" อาจเปลี่ยนเป็นหน้า/คอมโพเนนต์ใน Next.js ตามรูปแบบที่ตัดสินในตั๋ว "รูปแบบการฝังเกมใน CE-CodeClass"; ส่วน "เขียนเองด้วย Claude Code, ไม่ใช้ Game-Anything" ยังคงเดิม
