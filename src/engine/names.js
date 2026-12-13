// ชื่อภาษาไทยที่แสดงต่อผู้เล่นและอาจารย์ (ตาม CONTEXT.md) — ใช้ร่วมกันระหว่างหน้าเกมและตารางเฉลย

/** @type {Record<import("./run.js").SortBin, [string, string]>} ชื่อกล่องและคำอธิบายสั้นในด่านคัดการ์ด (ใช้เรียกชนิดการ์ดในตารางเฉลยด้วย) */
export const SORT_BIN_NAMES = {
  actor: ["Actor", "คนหรือระบบภายนอกที่มาใช้ระบบ"],
  uc: ["Use Case", "เป้าหมายของ actor ที่ทำจบได้ในครั้งเดียว"],
  include: ["ส่วนบังคับที่ใช้ร่วม «include»", "เกิดทุกครั้ง และใช้ร่วมกันหลาย use case"],
  extend: ["ส่วนเสริมตามเงื่อนไข «extend»", "เกิดเฉพาะบางครั้ง"],
  gen: ["ชนิดย่อย Generalization", "เป็นแบบหนึ่งของ use case อื่น"],
  not: ["ไม่ใช่ use case", "ไม่ต้องวาดเป็นชิ้น: ขั้นตอนย่อย · งานในระบบ · UI · ตัวระบบเอง"],
  offline: ["งานนอกระบบ", "ทำในโลกจริง ไม่ผ่านระบบ"],
}

/** @type {Record<import("./run.js").MistakeKind, string>} ชื่อชนิดจุดผิด */
export const MISTAKE_NAMES = { missing: "ขาด", extra: "เกิน", "wrong-type": "ผิดชนิด", "wrong-direction": "ผิดทิศ", "wrong-place": "ผิดที่" }
