# Game-Anything ใช้สร้างเกมนี้ได้จริงไหม

Type: research
Status: resolved
Blocked by: —

## Question

HKUDS/Game-Anything ใช้สร้างเกมสอน use case diagram ได้จริงหรือไม่ ภายใน 3–4 สัปดาห์ บนเครื่อง Windows 11: ต้องติดตั้งอะไร (WSL, Node, Chromium), ต้องใช้ LLM/API ตัวไหน ค่าใช้จ่ายประมาณเท่าไร, template ที่มี (เช่น room-management) รองรับ mechanic แบบ drag-drop/จัดหมวด/ประกอบ diagram ไหม, output เป็น static web ที่ host ง่ายไหม, เก็บคะแนนผู้เล่นได้ไหม — เทียบกับทางเลือกให้ Claude Code เขียนเว็บเกม (HTML/JS) เองตรงๆ

## Answer

**ไม่เหมาะกับงานนี้** — รายละเอียดและแหล่งอ้างอิง: [research/02-game-anything-feasibility.md](../research/02-game-anything-feasibility.md)

- กฎของ GA เองปฏิเสธเกมแนวนี้: "A real game, never a learning game … No … quizzes or edu-app UI"; skill หลัก "Not for quizzes, lesson apps"
- ไม่มี template ใด (31 genre + 6 engine) รองรับลากวางโหนด/ลากเส้นเชื่อม — เป็น click-hotspot ทั้งหมด
- ไม่มีภาษาไทย (runtime ล็อก en/zh-CN), ไม่มีระบบเก็บคะแนนส่งอาจารย์
- Windows ยังไม่พร้อม (ต้อง WSL, PR แก้ EPERM ยังไม่ merge), โปรเจกต์อายุ 3 วัน; มีคำสั่ง malware ถูกโพสต์ใน issue #1
- ใช้ได้กับ Claude Code อย่างเดียว (API อื่นเป็น optional); output เป็น static site
- ความเห็นนักวิจัย: เขียนเว็บเกม HTML/JS เองด้วย Claude Code ~1–2 สัปดาห์ vs GA ~3–5+ สัปดาห์

ผลต่อแผนที่: ticket "สร้างเกมด้วย Game-Anything หรือเขียนเอง" ยังรออาจารย์ยืนยัน แต่หลักฐานชี้ไปทาง "เขียนเอง"
