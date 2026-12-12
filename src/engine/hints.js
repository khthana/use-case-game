// คำใบ้และเฉลยจุด — ข้อความทั้งหมดอยู่ในไฟล์นี้ที่เดียวเพื่อให้อาจารย์อ่านตรวจได้
// คำใบ้เป็นคำถามภาษาคน ไม่บอกคำตอบตรง ๆ และไม่มีรหัสกฎ
// {a} {b} = ชื่อชิ้นตามบทบาท: ชิ้นเดียว → {a}; เส้นธรรมดา → {a}=actor {b}=use case;
// «include» → {a}=use case หลัก {b}=ส่วนที่ถูกเรียก; «extend» → {a}=ส่วนที่ extend {b}=use case หลัก;
// Generalization → {a}=ชนิดย่อย {b}=แบบทั่วไป
// ถ้าไม่มีคำใบ้ของเรื่องนั้น ใช้ "<ชนิดจุดผิด>:line" สำหรับเส้น และ "<ชนิดจุดผิด>:uc" สำหรับชิ้น

/** @typedef {import("./run.js").Scenario} Scenario */
/** @typedef {import("./run.js").Mistake} Mistake */
/** @typedef {import("./run.js").Feedback} Feedback */

/** ผิดที่ตำแหน่งเดิมครบกี่ครั้งจึงเฉลยจุด */
export const REVEAL_AT = 3

/** คำใบ้กลาง: "<ชนิดจุดผิด>:<เรื่อง>" → คำถาม */
export const SHARED_HINTS = {
  // ขาด
  "missing:actor": 'อ่านเรื่องอีกครั้ง: ใครหรือระบบภายนอกอะไรที่มาใช้ระบบหรือระบบต้องติดต่อด้วย นอกจากที่วางไว้แล้ว?',
  "missing:uc": 'มีเป้าหมายอะไรในเรื่องที่ผู้ใช้มาทำให้จบได้ในครั้งเดียว แต่ยังไม่อยู่บนกระดาน?',
  "missing:part": 'ในเรื่อง มีขั้นตอนที่ต้องทำร่วมกันหลายที่ ส่วนที่เกิดเพิ่มเฉพาะบางกรณี หรือแบบย่อยของบางอย่าง ที่ยังไม่อยู่บนกระดานไหม?',
  "wrong-place:part": '"{a}" เป็นสิ่งที่ระบบของเราทำให้ หรือเกิดขึ้นนอกระบบ?',
  "missing:assoc": 'ในเรื่องนี้ ใครเป็นคนเริ่ม "{b}" หรือได้ประโยชน์จากมันโดยตรง?',
  "missing:include": 'ทุกครั้งที่ "{a}" เกิดขึ้น ต้องทำ "{b}" ด้วยเสมอหรือเปล่า?',
  "missing:extend": 'บางครั้งระหว่าง "{b}" อาจมี "{a}" เกิดเพิ่มขึ้นมาไหม?',
  "missing:gen": '"{a}" เป็นแบบหนึ่งของ "{b}" หรือเปล่า?',
  // เกิน
  "extra:decoy": 'ถ้าวันนี้มี "{a}" 20 ครั้ง หัวหน้าจะดีใจไหม? หรือมันเป็นแค่ขั้นตอนบนหน้าจอหรือสิ่งที่เกิดนอกระบบ?',
  "extra:assoc": 'ในเรื่อง "{a}" ทำ "{b}" ผ่านระบบเองจริงหรือ? ใครเป็นคนทำ?',
  "extra:line": 'ในเรื่อง "{a}" กับ "{b}" เกี่ยวข้องกันโดยตรงหรือเปล่า?',
  // ผิดชนิด (เรื่อง = ชนิดเส้นในเฉลย)
  "wrong-type:assoc": '"{a}" กับ "{b}" เป็นคนใช้กับสิ่งที่ทำ หรือเป็นความสัมพันธ์ระหว่าง use case?',
  "wrong-type:include": '"{b}" เกิดทุกครั้งที่ "{a}" เกิด หรือเกิดแค่บางครั้ง?',
  "wrong-type:extend": '"{a}" เกิดทุกครั้งที่ "{b}" เกิด หรือเกิดเฉพาะบางเงื่อนไข?',
  "wrong-type:gen": '"{a}" เป็นขั้นตอนหนึ่งของ "{b}" หรือเป็นแบบหนึ่งของมัน?',
  // ผิดทิศ
  "wrong-direction:include": 'ลูกศร «include» ชี้จาก use case ที่เรียกใช้ไปหาส่วนที่ถูกเรียก ระหว่าง "{a}" กับ "{b}" ใครเรียกใช้ใคร?',
  "wrong-direction:extend": 'ลูกศร «extend» ชี้จากส่วนที่เกิดเพิ่มเป็นบางครั้งไปหา use case หลัก ระหว่าง "{a}" กับ "{b}" อันไหนเกิดแค่บางครั้ง?',
  "wrong-direction:gen": 'หัวสามเหลี่ยมชี้ไปที่แบบทั่วไป ระหว่าง "{a}" กับ "{b}" อันไหนเป็นแบบหนึ่งของอีกอัน?',
  // ผิดที่
  "wrong-place:actor": '"{a}" เป็นส่วนหนึ่งของระบบที่เราสร้าง หรือเป็นคน/ระบบภายนอกที่มาใช้ระบบ?',
  "wrong-place:uc": '"{a}" เป็นสิ่งที่ระบบของเราทำให้ หรือเกิดขึ้นนอกระบบ?',
  "wrong-place:line": 'เส้นชนิดนี้ต่อชิ้นแบบไหนกับแบบไหนได้บ้าง? "{a}" กับ "{b}" เป็นชิ้นแบบเดียวกันหรือเปล่า?',
}

/** @param {Scenario} scenario @param {Mistake} m @returns {Feedback} */
export function hintFor(scenario, m) {
  const own = scenario.hints?.[m.spot]?.[m.kind]
  if (own) return { type: "hint", text: own }
  const hints = /** @type {Record<string, string>} */ (SHARED_HINTS)
  const template = hints[`${m.kind}:${m.topic}`] ?? hints[`${m.kind}:${m.ends.length > 1 ? "line" : "uc"}`]
  return { type: "hint", text: fill(scenario, template ?? "", m.ends) }
}

/** เฉลยจุด: คำตอบที่ถูกของตำแหน่งนั้น ตามด้วยเหตุผล (why) ในเฉลย */
const REVEALS = {
  "piece:missing": 'เฉลย: "{a}" เป็น {shape} ต้องอยู่บน diagram',
  "piece:extra": 'เฉลย: "{a}" ไม่ต้องอยู่บน diagram',
  "piece:wrong-place:actor": 'เฉลย: "{a}" เป็น Actor ต้องอยู่นอกกรอบระบบ',
  "piece:wrong-place:uc": 'เฉลย: "{a}" เป็น Use Case ต้องอยู่ในกรอบระบบ',
  "line:assoc": 'เฉลย: ลากเส้นธรรมดาระหว่าง "{a}" กับ "{b}"',
  "line:include": 'เฉลย: "{a}" «include» "{b}" (ลูกศรชี้ไปที่ "{b}")',
  "line:extend": 'เฉลย: "{a}" «extend» "{b}" (ลูกศรชี้ไปที่ "{b}")',
  "line:gen": 'เฉลย: "{a}" เป็นชนิดย่อยของ "{b}" (หัวสามเหลี่ยมชี้ไปที่ "{b}")',
  "line:none": 'เฉลย: ไม่ต้องมีเส้นระหว่าง "{a}" กับ "{b}"',
}

/** เหตุผลของเฉลยจุดที่เป็นเส้น (เฉลยเก็บ why ไว้ที่ชิ้น ไม่ใช่ที่เส้น) */
const LINE_REASONS = {
  // เส้นในเฉลย
  assoc: 'ในเรื่อง "{a}" เป็นคนทำหรือมีส่วนร่วมใน "{b}" ผ่านระบบ',
  // เส้นที่เฉลยไม่มี: เกิน
  extra: 'เรื่องไม่ได้บอกว่า "{a}" กับ "{b}" เกี่ยวข้องกันโดยตรง',
  // เส้นที่เฉลยไม่มี: ผิดที่ (ตามชนิดเส้นที่ลาก)
  "wrong-place:assoc": "เส้นธรรมดาใช้ต่อ actor กับ use case เท่านั้น",
  "wrong-place:include": "«include» ใช้ระหว่าง use case กับ use case เท่านั้น",
  "wrong-place:extend": "«extend» ใช้ระหว่าง use case กับ use case เท่านั้น",
  "wrong-place:gen": "Generalization ต่อชิ้นแบบเดียวกัน: actor กับ actor หรือ use case กับ use case",
}

/** @param {Scenario} scenario @param {Mistake} m @returns {Feedback} */
export function revealFor(scenario, m) {
  const why = (/** @type {string|undefined} */ id) => cardOf(scenario, id)?.why ?? ""
  const [a, b] = m.ends
  /** @type {[string, string]} */
  let answer
  if (m.ends.length === 1) {
    const key = m.kind === "wrong-place" ? `piece:wrong-place:${m.topic}` : `piece:${m.kind}`
    answer = [REVEALS[/** @type {keyof typeof REVEALS} */ (key)] ?? REVEALS["piece:extra"], why(a)]
  } else if (m.kind === "extra" || m.kind === "wrong-place") {
    const reasons = /** @type {Record<string, string>} */ (LINE_REASONS)
    answer = [REVEALS["line:none"], fill(scenario, reasons[m.kind === "extra" ? "extra" : `wrong-place:${m.topic}`] ?? "", m.ends)]
  } else if (m.topic === "assoc") {
    answer = [REVEALS["line:assoc"], fill(scenario, LINE_REASONS.assoc, m.ends)]
  } else {
    // เหตุผลมาจากการ์ดที่ทำให้เส้นนี้มีความหมาย: ส่วนที่ถูก include หรือชิ้นต้นทางของ extend/ชนิดย่อย
    const reasonOf = m.topic === "include" ? b : a
    answer = [REVEALS[/** @type {keyof typeof REVEALS} */ (`line:${m.topic}`)], why(reasonOf)]
  }
  const shape = m.topic === "actor" ? "Actor" : "Use Case"
  const text = fill(scenario, answer[0], m.ends).replace("{shape}", shape)
  return { type: "reveal", text: answer[1] ? `${text} — ${answer[1]}` : text }
}

/** @param {Scenario} scenario @param {string} template @param {string[]} ends */
function fill(scenario, template, ends) {
  const text = (/** @type {string|undefined} */ id) => cardOf(scenario, id)?.text ?? ""
  return template.replaceAll("{a}", text(ends[0])).replaceAll("{b}", text(ends[1]))
}

/** @param {Scenario} scenario @param {string|undefined} id */
function cardOf(scenario, id) {
  return scenario.items.find((c) => c.id === id)
}
