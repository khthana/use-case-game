# กลไกหลักของเกม (core loop)

Type: prototype
Status: resolved
Blocked by: 01

## Question

ในแต่ละรอบ นศ. ทำอะไร และได้ feedback อะไร? ตัวเลือกตั้งต้น:
- (อาจารย์) แกะ use case จากหน้าเว็บจริง/screenshot
- คัดแยก "การ์ดผู้สมัคร" จากโจทย์ (use case / ขั้นตอนย่อย / งานภายในระบบ / actor / ไม่เกี่ยว)
- ลากวางประกอบ diagram (actor, use case, เส้น, include/extend/generalization) แล้วตรวจ
- ผสมเป็นด่านไล่ระดับ

ทำ prototype หยาบให้อาจารย์ลองเล่น/ดู แล้วเลือก

## Context from resolved tickets

- เกณฑ์ R1–R15 จาก ticket 01 คือสิ่งที่ mechanic ต้องฝึก; จุดอ่อนหลักคือ "ระดับ use case" และ «extend»
- ถ้าใช้ไอเดียแกะเว็บจริง: นศ. มักลิสต์หน้าจอ/ปุ่ม → mechanic ต้องมีขั้น "ทำไม?" แปลง UI action เป็น goal
- feedback แบบ checklist/antipattern มีหลักฐานว่าได้ผล

## Prototype (asset)

- ไฟล์: [prototypes/core-mechanic-prototype.html](../prototypes/core-mechanic-prototype.html) — เปิดในเบราว์เซอร์ได้ทันที
- Artifact: https://claude.ai/artifact/TUSoivmZaozthcfAU2ywUK (สลับแบบด้วย #variant-a / #variant-b / #variant-c หรือปุ่ม ← →)
- 3 แบบ ใช้โจทย์ "คลินิกสุขใจ" เดียวกัน: A แกะ use case จากเว็บ (ถาม "เพื่ออะไร?" + เลือกความสัมพันธ์), B คัดการ์ด 16 ใบลง 7 กล่อง, C ประกอบ diagram แล้วตรวจกฎ HARD + เทียบเฉลย
- รอ feedback จากอาจารย์ (HITL) — ยังไม่ resolve

## Comments

- 2026-12-09 อาจารย์: UI ของ prototype "ตรงกับที่เรียกว่า AI slop"; ยังตัดสินใจเลือก mechanic ไม่ได้ → ตกลงไม่แก้ UI ใน prototype นี้ (เป็นของทิ้ง) แต่บันทึกเป็นข้อกำหนดว่าเกมจริงต้องมี visual direction ของตัวเอง (ดู Not yet specified ใน map)

## Answer

**เกมเป็น 2 ด่านต่อกัน: B (คัดการ์ด) → C (ประกอบ diagram แล้วตรวจ)** ใช้โจทย์เดียวกันในแต่ละรอบ

- เหตุผล: อาจารย์เห็นว่า นศ. ผิดพอ ๆ กันทั้ง "เลือกของผิดมาเป็น use case" และ "วาดความสัมพันธ์/ลูกศรผิด" → B ฝึกการคัดแยก (R1–R6, R10), C ฝึกการประกอบ diagram ครบ (R7–R15) ตามขอบเขตที่เลือกไว้ตอนตั้งปลายทาง (ครบทั้ง diagram)
- B เล่นเร็ว เหมาะฉาย projector ทั้งห้อง; C เป็นด่านหลัก
- A (แกะจากเว็บจริง) **เลื่อนออกไป** — แพงที่สุด (ต้องทำเว็บจำลองต่อโจทย์) และไม่มีงานวิจัยรองรับ; เก็บเป็นด่านโบนัสที่อาจกลับมาถ้าเวลาเหลือ (อยู่ใน Not yet specified)
- Prototype: [prototypes/core-mechanic-prototype.html](../prototypes/core-mechanic-prototype.html) — เป็นของทิ้ง; UI ถูกวิจารณ์ว่าเป็น AI slop → เกมจริงต้องออกแบบหน้าตาใหม่
