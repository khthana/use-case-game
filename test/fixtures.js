// ข้อมูลทดสอบที่ใช้ร่วมกัน: คลินิกระดับ 1 ที่เพิ่มการ์ดและเส้นความสัมพันธ์ครบทุกชนิด
import clinicJson from "../scenarios/clinic.json"

/** @typedef {import("../src/engine/run.js").Scenario} Scenario */
/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").LineType} LineType */

export const clinicLevel1 = /** @type {Scenario} */ (/** @type {unknown} */ (clinicJson))

/** คลินิกระดับ 1 ที่เพิ่มการ์ดและเส้นความสัมพันธ์ ใช้ทดสอบตัวตรวจโดยไม่แก้โจทย์จริง @type {Scenario} */
export const clinicWithRelationships = {
  ...clinicLevel1,
  items: [
    ...clinicLevel1.items,
    { id: "auth", text: "ยืนยันตัวตน", kind: "include", why: "" },
    { id: "interp", text: "ขอล่าม", kind: "extend", why: "เกิดเฉพาะเมื่อผู้ป่วยต้องการ และการจองยังสมบูรณ์ได้โดยไม่มีมัน" },
    { id: "card", text: "ชำระด้วยบัตรเครดิต", kind: "gen", why: "" },
    { id: "qr", text: "ชำระด้วย QR", kind: "gen", why: "" },
  ],
  key: {
    ...clinicLevel1.key,
    include: [
      ["book", "auth"],
      ["pay", "auth"],
    ],
    extend: [["interp", "book"]],
    gen: [
      ["card", "pay"],
      ["qr", "pay"],
    ],
  },
  optional: { pieces: ["auth", "card", "qr"], lines: [] },
}

export const OUTSIDE = { x: 100, y: 200 }
export const INSIDE = { x: 450, y: 200 }
const ACTORS = new Set(["pt", "dr", "pg"])

/** @param {string} id @returns {Command} */
export const place = (id) => ({ type: "place", id, ...(ACTORS.has(id) ? OUTSIDE : INSIDE) })
/** @param {string} from @param {string} to @param {LineType} [line] @returns {Command} */
export const connect = (from, to, line = "assoc") => ({ type: "connect", from, to, line })

/** diagram ที่ถูกครบตามเฉลยของคลินิก รวมชิ้นทางเลือกทั้งหมด */
export const fullDiagram = [
  ...["pt", "dr", "pg", "book", "cancel", "diag", "pay", "interp", "auth", "card", "qr"].map(place),
  connect("pt", "book"),
  connect("pt", "cancel"),
  connect("pt", "pay"),
  connect("dr", "diag"),
  connect("pg", "pay"),
  connect("book", "auth", "include"),
  connect("pay", "auth", "include"),
  connect("interp", "book", "extend"),
  connect("card", "pay", "gen"),
  connect("qr", "pay", "gen"),
]

