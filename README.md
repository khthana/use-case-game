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

## ข้อสอบ Pre/Post-test

`quiz/pre-post-test.json` เป็นข้อสอบปรนัย 12 ข้อเรื่อง use case diagram (ขนาดของ use case, actor, «include», «extend», Generalization และทิศลูกศร) พร้อมคำตอบที่ถูกและเหตุผลในทุกข้อ คำถามไม่ใช้ระบบเดียวกับโจทย์ในเกม นำเข้าได้ที่หน้า Pre/Post-test ของ CE-CodeClass ทั้ง Pre-test และ Post-test ใช้ข้อสอบชุดเดียวกัน `test/quiz.test.js` ตรวจว่าไฟล์ยังตรงกับรูปแบบที่ระบบนำเข้าได้

## Playtest

ก่อนแจก นศ. ให้ TA เล่นครบ 4 ระดับในโหมดฝึกตาม [playtest/README.md](playtest/README.md) แล้วกรอก [แบบสังเกต](playtest/observation-form.md)
