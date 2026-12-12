# Spec: เกมฝึกสร้าง Use Case Diagram ("คลินิกสุขใจ และผองเพื่อน")

สถานะ: พร้อมส่งต่อเข้าช่วงสร้าง · สรุปจากแผนที่ [map.md](map.md) (2026-12-09) — รายละเอียดและเหตุผลของแต่ละข้ออยู่ในตั๋วที่ลิงก์ไว้

## 1. เป้าหมาย

เกมบนเว็บที่ฝึก นศ. ปี 1 วิศวกรรมคอมพิวเตอร์ (วิชา OOP, Python; 2 กลุ่ม × 60 คน) ให้สร้าง use case diagram จากโจทย์ได้ครบและแม่น — Actor, Use Case, «include», «extend», Generalization ([ขอบเขต: ครบทั้ง diagram](map.md))

ความสำเร็จ: ส่วนต่าง Pre→Post-test ดีขึ้น และจุดผิดในเกมลดลงจากระดับ 1 → 4 ([วัดผล](issues/14-measure-learning.md))

## 2. หลักการตรวจ (rubric)

ใช้กฎ R1–R15 จาก [research](research/01-use-case-identification-criteria.md) ([ตั๋ว](issues/01-use-case-identification-criteria.md))

- **HARD** (ตาม UML, ผิดคือผิด): actor อยู่นอก system boundary / ไม่ใช่ตัวระบบ (R7), actor เป็นบทบาทไม่ใช่ชื่อคน (R8), ห้ามเส้นธรรมดาระหว่าง use case–use case หรือ actor–actor (R9a), «include» ชี้ base → included และไม่วน (R11), «extend» ชี้ extending → base (R12), include/extend ≠ ลำดับเวลา (R13, ตามเฉลยต่อโจทย์), generalization ชี้ลูก → แม่ หัวสามเหลี่ยมโปร่ง (R14)
- **HEURISTIC** (ยอมรับทางเลือก): ระดับ use case (one-sitting, boss test, ไม่ใช่ขั้นตอนย่อย/งานภายใน/UI/งานนอกระบบ — R1–R6), CRUD รวม/แยก (R10), "ยืนยันตัวตน" ไม่ใส่หรือใส่เป็น include ก็ได้, ไม่ใช้ generalization ก็ได้ (R14), actor ไม่ต่อตรงกับ extension (R15)

## 3. โครงเกม

### 3.1 โจทย์ 4 ระดับ ([คลังโจทย์](issues/05-scenario-bank.md), [การเชื่อมด่าน](issues/07-stage-b-to-c-handoff.md))

| ระดับ | โจทย์ | ด่าน | Actor บนกระดาน |
|---|---|---|---|
| 1 สอนเล่น | คลินิกสุขใจ (การ์ดน้อย) | คัดการ์ด → ประกอบ diagram (palette = ชิ้นที่ถูกเท่านั้น) | ตัวการ์ตูน |
| 2 | ร้านค้าออนไลน์ (ชื่อสมมติ) | คัดการ์ด → ประกอบ diagram (ชิ้นที่ถูก) | ตัวการ์ตูน |
| 3 | ระบบที่ นศ. ไม่คุ้น (ห้องสมุด/จองห้องประชุม — เลือกตอนร่าง) | ประกอบ diagram ทันที, palette มีการ์ดหลอกปน | stick figure (UML) |
| 4 บอส | โรงพยาบาลเต็มรูป (slide หน้า 17–31) | ประกอบ diagram ทันที, palette มีการ์ดหลอกปน | stick figure (UML) |

### 3.2 ด่านคัดการ์ด ([กลไกหลัก](issues/03-core-game-mechanic.md))

- การ์ด 15–20 ใบจากโจทย์ → วางลงกล่อง: Actor / Use Case / ส่วนบังคับที่ใช้ร่วม «include» / ส่วนเสริมตามเงื่อนไข «extend» / ชนิดย่อย Generalization / ไม่ใช่ (ขั้นตอนย่อย·งานในระบบ·UI) / งานนอกระบบ
- feedback ทันทีต่อใบ พร้อมเหตุผลภาษาคน; วางครบทุกใบ → ไปด่าน diagram (ไม่มีเกณฑ์คะแนน)
- อ้างอิงพฤติกรรม: prototype แบบ B ใน [core-mechanic-prototype.html](prototypes/core-mechanic-prototype.html#variant-b)

### 3.3 ด่านประกอบ diagram ([ตรวจคำตอบ](issues/04-answer-checking-model.md))

- วาง actor/use case ลงกระดาน (มี system boundary), ลากเส้นแล้วเลือกชนิด: เส้นธรรมดา / «include» / «extend» / Generalization; ย้าย/ลบได้
- กด "ตรวจ": บอก **ตำแหน่งที่ผิด + คำใบ้เป็นคำถามภาษาคน** (เช่น "ถ้าผู้ป่วยไม่ขอล่าม การจองยังสมบูรณ์ไหม?") — **ไม่แสดงรหัสกฎ**, ไม่เฉลยทันที; ตรวจซ้ำได้ไม่จำกัด; **ผิดจุดเดิม 3 ครั้ง → เฉลยจุดนั้นพร้อมเหตุผล**
- ระดับ 1–2 ตรวจการวาง+เส้น; ระดับ 3–4 ตรวจการคัด (การ์ดหลอกที่วางลงไป) + การวาด
- ตรวจด้วยกฎ+เฉลยตายตัวใน browser ทั้งหมด **ไม่ใช้ LLM**
- อ้างอิงพฤติกรรม: prototype แบบ C (`#variant-c`) — ตัวตรวจ `checkC()` เป็นจุดเริ่ม

### 3.4 ผลที่ นศ. เห็น

ผ่าน/ยังไม่ผ่าน + จำนวนรอบที่ตรวจ + จำนวนคำใบ้/เฉลยที่ใช้ — **ไม่มีคะแนนตัวเลข, ไม่มี leaderboard**

### 3.5 โหมด

- เปิดจาก CE-CodeClass (มี token) → ส่งผล
- เปิดตรง ๆ ไม่มี token → โหมดฝึก เล่นได้ครบ ไม่ส่งผล

## 4. ข้อมูลโจทย์และเฉลย

ต่อโจทย์ 1 ไฟล์ (JSON) — โครงตาม `ITEMS` / `KEY` / `OPTIONAL` ใน prototype:

- `items[]`: `{ id, text (ไทย), kind: actor|uc|include|extend|gen|not|offline, why (เหตุผลภาษาคน), hint? }`
- `key`: `assoc[[actor,uc]]`, `include[[base,included]]`, `extend[[extending,base]]`, `gen[[child,parent]]`, `separateSessions[[uc,uc]]` (สำหรับ R13)
- `optional[]`: ชิ้นที่ไม่ใส่ก็ผ่าน; `hints{}`: คำใบ้ต่อจุดผิด (ระดับคำถาม → เฉลย)
- `scene`: ฉาก SVG + ตัวละครผู้ใบ้ (คลินิก = พี่พยาบาล)
- ฉบับอ่านง่ายให้อาจารย์ตรวจ: ตาราง "การ์ด | เป็นอะไร | เหตุผล | ทางเลือกที่ยอมรับ"
- **ผู้ร่าง: Claude; ผู้ตรวจ: อาจารย์** — ด่านโรงพยาบาลแปลงจาก diagram ใน slide หน้า 37–47 โดยยึด R11–R13; จุดที่ slide ขัดกฎ (เช่น หน้า 12 ใช้ extend แบบลำดับเวลา) ทำเครื่องหมายให้อาจารย์ตัดสิน

## 5. หน้าตาและภาษา ([หน้าตา](issues/08-visual-direction.md), [ภาษา](issues/15-ui-language.md))

- แนว **"โลกของโจทย์"**: ฉากภาพประกอบต่อโจทย์, diagram อยู่บนกระดานในฉาก, ตัวละครในฉากให้คำใบ้ผ่านกล่องคำพูด — อ้างอิง [visual-direction-prototype.html#clinic](prototypes/visual-direction-prototype.html#clinic) (ฟอนต์ Mitr, พื้นครีม/ฟ้าอ่อน, เส้นเข้ม #23324a, ปุ่มเขียวหัวเป็ด)
- ห้ามหน้าตาแบบ AI slop (กล่องสีเต็มจอ, รหัสกฎ, ธีมสำเร็จรูป) — ช่วงสร้างอาจใช้ skill "impeccable" ช่วย critique (ขออาจารย์ก่อนติดตั้ง, ปิด telemetry)
- ภาษา: ไทยเป็นหลัก (ชื่อ use case แบบ กริยา+กรรม, โจทย์, คำใบ้, ปุ่ม, ชื่อ actor); ศัพท์ UML เป็นอังกฤษ (Actor, Use Case, «include», «extend», Generalization, System boundary)

## 6. เทคนิคและการเชื่อม CE-CodeClass ([เครื่องมือ](issues/06-build-tool-choice.md), [ที่วาง](issues/10-hosting.md), [รูปแบบฝัง](issues/12-lms-integration-shape.md), [สัญญา](issues/13-game-lms-contract.md), [ผลการเล่น](issues/09-teacher-results.md))

**เกม** — เขียนเองด้วย Claude Code (ไม่ใช้ Game-Anything), static HTML/JS, **repo แยกจาก LMS**, วางเป็นโฟลเดอร์ static บน server เดียวกับ CE-CodeClass (same origin) — production ใช้ reverse proxy Caddy อยู่แล้ว (`deploy-to-private-cloud.md`) จึงเสิร์ฟโฟลเดอร์เกมที่ path `/usecase-game/*` ด้วย `file_server` ของ Caddy ได้โดยไม่แตะ image ของ Next.js (ทางสำรอง: mount เข้า `public/usecase-game` แบบ gitignore/dockerignore)

**สัญญา**
1. เปิดเกม: ปุ่ม "เล่นเกม Use Case" ในหน้ารายวิชา → `…/usecase-game/?t=<token>`; token = `{ email, courseKey, exp: 8 ชม. }` ลงลายเซ็น HMAC-SHA256 (ต่อยอดกลไก HMAC ใน `src/lib/auth.ts`)
   - **ข้อบังคับความปลอดภัย:** token เกมต้อง **แยกจาก session cookie** — ใช้ secret แยก (หรือ key ที่ derive พร้อม field `purpose: "usecase-game"`) และ **LMS ต้องไม่ยอมรับ token นี้เป็น session เด็ดขาด**; ห้ามเรียก `createSessionToken` ซ้ำ — เพราะ token อยู่ใน URL (`?t=`) อาจรั่วผ่าน history/log/Referer; ใช้สิทธิ์ได้แค่ส่งผลเกมของ นศ. คนนั้นในรายวิชานั้น
2. ส่งผล: จบแต่ละโจทย์ `POST /api/usecase-game/results` + token + `{ scenario, level, passed, attempts, hintsUsed, revealsUsed, mistakes[] }`; LMS ตรวจลายเซ็น/อายุ แล้วเก็บทุกครั้ง

**ฝั่ง CE-CodeClass (เพิ่มน้อยที่สุด, ตามกฎใน CLAUDE.md ของ repo)**
- ตารางผล 1 ตาราง (`schema.sql` + `scripts/migrate-0NN-*.sql`)
- endpoint ตามข้อ 2 + ปุ่มเปิดเกมที่สร้าง token
- หน้ารายงาน staff 1 หน้า (`courseRoute` staff): รายคน (ผ่านกี่โจทย์, รอบ, คำใบ้) + **จุดผิดรวมของห้อง รีเฟรชดูระหว่างคาบได้** + export Excel
- **ไม่ผูก Gradebook/Scorebook** — อาจารย์นำคะแนนเข้าร่วม (เช่น 2–5%) ไปใส่เอง
- test ด้วย Vitest + pg-mem ตามแบบ repo; branch แยก, **อาจารย์ merge เอง**
- ความเสี่ยงที่ยอมรับ: เฉลยอยู่ใน client — คนตั้งใจอ่านโค้ดโกงได้ (คะแนนส่วนน้อย)

## 7. การใช้ในชั้นเรียน ([รูปแบบการเล่น](issues/11-play-format.md), [วัดผล](issues/14-measure-learning.md))

1. Pre-test (Pre/Post-test ของ CE-CodeClass, ~10 นาที) ในคาบ ก่อนสอน slide Use Case Diagram
2. สอน slide → **ระดับ 1 เล่นพร้อมกันในคาบ** (~20–30 นาที, เดี่ยว); อาจารย์ดูจุดผิดรวมในหน้ารายงานแล้วหยุดอธิบาย
3. **ระดับ 2–4 เป็นการบ้านเดี่ยว ~1 สัปดาห์**
4. Post-test หลังกำหนดส่งระดับ 4
- ข้อสอบ Pre/Post: ปรนัย 10–12 ข้อ, Claude ร่าง (โจทย์ไม่ซ้ำเกม), อาจารย์ตรวจ, import JSON

## 8. แผนสร้าง ([ช่วงการสร้าง](issues/16-build-phases.md))

| ช่วง | ภายใน | งาน | จุดตรวจรับ |
|---|---|---|---|
| 1 | ~16 ธ.ค. 2569 | แกนเกม (2 ด่าน + ตัวตรวจ + คำใบ้ + โหมดฝึก) + ระดับ 1 + ฉากคลินิก | อาจารย์เล่นระดับ 1 จนจบ |
| 2 | ~23 ธ.ค. | โจทย์/เฉลยระดับ 2–4 + ฉาก + การ์ดหลอก/stick figure | อาจารย์ตรวจตารางเฉลย (~2–3 ชม.) |
| 3 (คู่ขนาน) | ~23 ธ.ค. | ฝั่ง CE-CodeClass ตามข้อ 6 | อาจารย์ลองบน dev แล้ว merge |
| 4 | ~30 ธ.ค. | ข้อสอบ Pre/Post + playtest โดย **TA** (แบบสังเกต: ติดตรงไหน/อ่านคำใบ้เข้าใจไหม) → แก้ | ตรวจข้อสอบ + สรุป playtest |
| กันชน | ~6 ม.ค. 2570 | งานค้าง + deploy | พร้อมใช้ในคาบ |

- ด่านโบนัส "แกะ use case จากเว็บจริง": **ทำเฉพาะถ้ากันชนเหลือ** ไม่ผูกมัด

## 9. ตัดสินตอนสร้าง (เปิดไว้โดยตั้งใจ)

- **หัวข้อโจทย์ระดับ 3** (ห้องสมุด / จองห้องประชุม / อื่น) — Claude เสนอตอนร่างในช่วง 2, อาจารย์เลือก
- **รายงานแสดงผลแบบไหน** — ค่าเริ่มต้นที่เสนอ: สถานะ "ผ่าน" ถ้าเคยผ่านอย่างน้อยครั้งเดียว (ผลดีที่สุด) + จำนวนรอบ/คำใบ้ของครั้งที่ผ่าน; ประวัติทุกครั้งเก็บไว้ดูได้ — ยืนยันกับอาจารย์ในช่วง 3
- **วิธีวางไฟล์เกมบน server จริง** — Caddy `file_server` (แนะนำ) หรือ mount เข้า `public/` — ตกลงตอน deploy
- **ติดตั้ง skill "impeccable"** หรือไม่ — ขออาจารย์ก่อน

## 10. นอกขอบเขต

- แก้ slide เดิม — อาจารย์จะขอให้ Claude comment slide เป็นรอบแยก (รวมประเด็นหน้า 12: extend ≠ ลำดับเวลา)
- Leaderboard / คะแนนตัวเลข / การผูก Gradebook
- การตรวจด้วย LLM / การพิมพ์ชื่อ use case เอง
