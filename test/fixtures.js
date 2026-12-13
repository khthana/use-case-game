// ข้อมูลทดสอบที่ใช้ร่วมกัน
import clinicJson from "../scenarios/clinic.json"
import hospitalJson from "../scenarios/hospital.json"
import shelterJson from "../scenarios/shelter.json"
import shopJson from "../scenarios/shop.json"

/** @typedef {import("../src/engine/run.js").Scenario} Scenario */
/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").LineType} LineType */

/** โจทย์คลินิกตามไฟล์จริง (เริ่มที่ด่านคัดการ์ด) */
export const clinic = /** @type {Scenario} */ (/** @type {unknown} */ (clinicJson))

/** โจทย์ระดับ 2 ร้านขนมออนไลน์ตามไฟล์จริง */
export const shop = /** @type {Scenario} */ (/** @type {unknown} */ (shopJson))

/** โจทย์ระดับ 3 ศูนย์รับเลี้ยงสัตว์ตามไฟล์จริง: ไม่มีด่านคัดการ์ด ชุดชิ้นส่วนมีการ์ดหลอกปน */
export const shelter = /** @type {Scenario} */ (/** @type {unknown} */ (shelterJson))

/** โจทย์ระดับ 4 โรงพยาบาลตามไฟล์จริง: แปลงจาก slide ของอาจารย์ ไม่มีด่านคัดการ์ด */
export const hospital = /** @type {Scenario} */ (/** @type {unknown} */ (hospitalJson))

/** คลินิกที่ข้ามด่านคัดการ์ด ใช้ทดสอบด่านประกอบ diagram — ชุดชิ้นส่วนมีการ์ดทุกใบ รวมการ์ดหลอก @type {Scenario} */
export const clinicDiagramOnly = { ...clinic, stages: "diagram" }

const BASIC = new Set(["pt", "dr", "pg", "book", "cancel", "diag", "pay", "btn"])
/**
 * คลินิกย่อที่มีแต่ actor, use case หลัก, เส้นธรรมดา และการ์ดหลอก "กดปุ่มยืนยันการจอง"
 * ใช้ทดสอบกฎทั่วไปของเครื่องเล่นโดยไม่ต้องวาดความสัมพันธ์ครบ
 * @type {Scenario}
 */
export const basicClinic = {
  ...clinicDiagramOnly,
  items: clinic.items.filter((c) => BASIC.has(c.id)),
  key: { ...clinic.key, include: [], extend: [], gen: [] },
  optional: { pieces: [], lines: [] },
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

