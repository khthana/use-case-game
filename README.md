# เกมฝึกสร้าง Use Case Diagram

เกมบนเว็บ (static HTML/JS) ให้ นศ. ฝึกสร้าง use case diagram จากโจทย์ แล้วตรวจกับเฉลยใน browser

- Spec: issue #1 · ศัพท์: [CONTEXT.md](CONTEXT.md)
- เครื่องเล่น (ไม่ผูกกับ DOM): `src/engine/` · หน้าเกม: `src/ui/` · โจทย์: `scenarios/`

## ใช้งาน

```sh
npm install
npm test           # Vitest
npm run typecheck  # tsc ตรวจ JSDoc
npm run serve      # เปิดที่ http://localhost:5173
```

เกมไม่มี server ฝั่งหลัง แต่ต้องเปิดผ่าน static server ใดก็ได้ — เปิด `index.html` ตรง ๆ จากไฟล์ไม่ได้ เพราะ browser ไม่โหลด ES module และ `fetch` จาก `file://`

## Deploy บน VPS

เกมต้องเปิดที่ `https://<โดเมน LMS>/usecase-game/` บนโดเมนเดียวกับ CE-CodeClass เพราะปุ่มเล่นเกมในรายวิชาส่ง นศ. มาที่ `/usecase-game/?t=<token>` และเกมส่งผลรอบตรวจไปที่ `/api/usecase-game/results` ของ LMS โดยตรง อาจารย์เลือกให้ Caddy ซึ่งเป็น reverse proxy ของ LMS อยู่แล้ว เสิร์ฟไฟล์เกมจากโฟลเดอร์บน VPS แทนการใส่ไฟล์เข้าโฟลเดอร์ public ของ Next.js วิธีนี้ไม่ต้องแก้ image หรือ docker compose ของ LMS และเกมไม่มีขั้นตอน build จึงไม่ต้อง `npm install` บน VPS

### ติดตั้งครั้งแรก

1. clone เกมไว้ข้าง ๆ โฟลเดอร์ของ CE-CodeClass (`/grader`) อย่าวางไว้ข้างใน ไม่อย่างนั้นไฟล์เกมจะติดเข้าไปใน image ของ LMS ตอน build

   ```sh
   sudo git clone https://github.com/khthana/use-case-game.git /use-case-game
   ```

2. แก้บล็อกโดเมนของ LMS ใน Caddyfile (ปกติอยู่ที่ `/etc/caddy/Caddyfile`) ให้เป็นแบบนี้ โดยคงบรรทัด `reverse_proxy` เดิมไว้ แค่ย้ายไปอยู่ใน `handle { }`

   ```caddyfile
   <โดเมน LMS> {
       redir /usecase-game /usecase-game/
       handle_path /usecase-game/* {
           root * /use-case-game
           @hidden not path / /index.html /src/* /scenarios/*
           respond @hidden 404
           header Cache-Control no-cache
           file_server
       }
       handle {
           reverse_proxy localhost:3000   # บรรทัดเดิมของ LMS
       }
   }
   ```

   | บรรทัด | ทำไมต้องมี |
   |---|---|
   | `redir` | ลิงก์ที่ไม่มี `/` ท้ายจะโหลด `src/…` ผิดที่ จึงต้องเติม `/` ให้ |
   | `@hidden` … `404` | เปิดให้เห็นเฉพาะไฟล์ที่เกมใช้ ไฟล์อื่นใน repo เช่น `.git/`, `test/`, `playtest/`, `quiz/`, `.scratch/` ได้ 404 |
   | `Cache-Control no-cache` | ให้ browser ถาม server ทุกครั้งว่าไฟล์เปลี่ยนไหม พอ `git pull` แล้ว นศ. จะได้ไฟล์ใหม่ทุกไฟล์พร้อมกัน ไม่ใช่ปนกับไฟล์เก่าที่ค้างใน cache (ถ้าไฟล์ไม่เปลี่ยน server ตอบแค่ 304 จึงไม่เปลือง) |
   | `handle { }` | ให้ LMS รับเฉพาะ request ที่ไม่ใช่ของเกม |

3. ตรวจไฟล์ตั้งค่าแล้ว reload

   ```sh
   caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
   sudo systemctl reload caddy
   ```

   ถ้า Caddy รันใน docker: เพิ่ม volume `/use-case-game:/use-case-game:ro` ให้ container ของ Caddy แล้วสร้าง container ใหม่ จากนั้นสั่งตรวจและ reload ผ่าน container แทน คือ `docker exec <ชื่อ container> caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile` แล้ว `docker exec <ชื่อ container> caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile` ส่วนเป้าหมายของ `reverse_proxy` ให้คงไว้ตามที่ใช้อยู่

4. ลองเปิด
   - `https://<โดเมน LMS>/usecase-game/` ต้องเห็นหน้าเลือกโจทย์และแถบ "โหมดฝึก" ลองเล่นโจทย์ระดับ 1 แล้วกดตรวจ ต้องได้ผลตรวจตามปกติ ลิงก์นี้คือลิงก์ที่ส่งให้ TA
   - `https://<โดเมน LMS>/usecase-game/package.json` ต้องได้ 404
   - หน้า LMS เดิมต้องยังเข้าได้ตามปกติ

### อัปเดตเกมรอบถัดไป

```sh
cd /use-case-game && sudo git pull
```

ไม่ต้อง reload Caddy และไม่ต้องแตะ LMS ความคืบหน้าของ นศ. เก็บอยู่ใน browser ของแต่ละคน จึงไม่หายตอนอัปเดต แต่ นศ. ที่เปิดเกมค้างไว้ต้องกด reload ก่อนจึงจะได้เกมรุ่นใหม่

### ทดสอบเส้นทางเต็มบน production

ทำหลัง deploy CE-CodeClass รุ่นที่มีเกม Use Case แล้ว ตาราง `usecase_game_checks` อยู่ใน `schema.sql` ของ LMS และ `docker compose up -d --build` สร้างให้เองบนฐานข้อมูลเดิม ไม่ต้องรัน migration เพิ่ม

1. เปิดความสามารถ "เกม Use Case" ของรายวิชา ซึ่งเปิดอยู่โดยปริยาย แล้วใส่ลิงก์ `[เล่นเกม Use Case](usecase-game:)` ในเอกสารการสอน เช่นใบงาน
2. เข้าด้วยบัญชี นศ. ทดสอบที่ลงทะเบียนในรายวิชา แล้วกดลิงก์ แถบที่อยู่ต้องเป็น `https://<โดเมน LMS>/usecase-game/?t=…` และต้องไม่มีแถบ "โหมดฝึก"
3. เล่นโจทย์ระดับ 1 แล้วกดตรวจ 1–2 รอบ
4. เข้าด้วยบัญชีอาจารย์ แล้วไปที่เมนู "เกม Use Case" ต้องเห็นรอบตรวจของ นศ. ทดสอบในหน้ารายงาน ส่วนรอบตรวจจากโหมดฝึกในขั้นติดตั้งต้องไม่ขึ้น

## ข้อสอบ Pre/Post-test

`quiz/pre-post-test.json` เป็นข้อสอบปรนัย 12 ข้อเรื่อง use case diagram (ขนาดของ use case, actor, «include», «extend», Generalization และทิศลูกศร) พร้อมคำตอบที่ถูกและเหตุผลในทุกข้อ คำถามไม่ใช้ระบบเดียวกับโจทย์ในเกม นำเข้าได้ที่หน้า Pre/Post-test ของ CE-CodeClass ทั้ง Pre-test และ Post-test ใช้ข้อสอบชุดเดียวกัน `test/quiz.test.js` ตรวจว่าไฟล์ยังตรงกับรูปแบบที่ระบบนำเข้าได้

## Playtest

ก่อนแจก นศ. ให้ TA เล่นครบ 4 ระดับในโหมดฝึกตาม [playtest/README.md](playtest/README.md) แล้วกรอก [แบบสังเกต](playtest/observation-form.md)
