import { describe, expect, it } from "vitest"
import clinicJson from "../scenarios/clinic.json"
import { apply, startRun } from "../src/engine/run.js"

const clinic = /** @type {import("../src/engine/run.js").Scenario} */ (/** @type {unknown} */ (clinicJson))

/** @param {import("../src/engine/run.js").Command[]} commands */
function play(commands) {
  return commands.reduce(apply, startRun(clinic))
}

const OUTSIDE = { x: 100, y: 200 } // นอกกรอบระบบ
const INSIDE = { x: 450, y: 200 } // ในกรอบระบบ
const ACTORS = ["pt", "dr", "pg"]
const USE_CASES = ["book", "cancel", "diag", "pay"]

/** @param {string} id */
const place = (id) => /** @type {const} */ ({ type: "place", id, ...(ACTORS.includes(id) ? OUTSIDE : INSIDE) })
const placeAll = [...ACTORS, ...USE_CASES].map(place)
/** @type {import("../src/engine/run.js").Command[]} */
const connectAll = [
  { type: "connect", from: "pt", to: "book", line: "assoc" },
  { type: "connect", from: "pt", to: "cancel", line: "assoc" },
  { type: "connect", from: "pt", to: "pay", line: "assoc" },
  { type: "connect", from: "dr", to: "diag", line: "assoc" },
  { type: "connect", from: "pg", to: "pay", line: "assoc" },
]

describe("ด่านประกอบ diagram ระดับ 1", () => {
  it("ผ่านเมื่อวางทุกชิ้นและลากเส้นครบตามเฉลย", () => {
    const run = play([...placeAll, ...connectAll, { type: "check" }])
    expect(run.lastCheck).toMatchObject({ checkNo: 1, passed: true, mistakes: [] })
  })

  it("ไม่ผ่านเมื่อขาดชิ้นที่เฉลยบังคับ และชี้ตำแหน่งของชิ้นนั้น", () => {
    const run = play([
      ...placeAll.filter((c) => c.id !== "cancel"),
      ...connectAll.filter((c) => c.to !== "cancel"),
      { type: "check" },
    ])
    expect(run.lastCheck).toMatchObject({
      passed: false,
      mistakes: [{ spot: "piece:cancel", kind: "missing", label: "ยกเลิกนัดหมาย" }],
    })
  })

  it("ไม่ผ่านเมื่อขาดเส้นที่เฉลยบังคับ โดยตำแหน่งเป็นคู่ชิ้นที่ไม่สนทิศ", () => {
    const run = play([...placeAll, ...connectAll.filter((c) => c.from !== "dr"), { type: "check" }])
    expect(run.lastCheck).toMatchObject({
      passed: false,
      mistakes: [{ spot: "pair:diag|dr", kind: "missing", label: "แพทย์ – บันทึกผลวินิจฉัย" }],
    })
  })

  it("ลากเส้นธรรมดาจาก use case ไปหา actor ก็นับว่าตรงเฉลย", () => {
    const reversed = connectAll.map((c) => (c.type === "connect" ? { ...c, from: c.to, to: c.from } : c))
    const run = play([...placeAll, ...reversed, { type: "check" }])
    expect(run.lastCheck?.passed).toBe(true)
  })

  it("ไม่ผ่านเมื่อมีเส้นที่เฉลยไม่มี", () => {
    const run = play([
      ...placeAll,
      ...connectAll,
      { type: "connect", from: "dr", to: "book", line: "assoc" },
      { type: "check" },
    ])
    expect(run.lastCheck).toMatchObject({
      passed: false,
      mistakes: [{ spot: "pair:book|dr", kind: "extra", label: "แพทย์ – จองนัดหมาย" }],
    })
  })

  it("ไม่ผ่านเมื่อวางชิ้นที่ไม่ควรอยู่บน diagram", () => {
    const run = play([...placeAll, ...connectAll, place("btn"), { type: "check" }])
    expect(run.lastCheck).toMatchObject({
      passed: false,
      mistakes: [{ spot: "piece:btn", kind: "extra", label: "กดปุ่มยืนยันการจอง" }],
    })
  })

  it("ลบชิ้นออกจากกระดานแล้วเส้นที่ต่อกับชิ้นนั้นหายไปด้วย", () => {
    const run = play([...placeAll, ...connectAll, { type: "remove", id: "dr" }, { type: "check" }])
    expect(run.lines.some((l) => l.from === "dr" || l.to === "dr")).toBe(false)
    expect(run.lastCheck?.mistakes.map((m) => m.spot)).toEqual(["piece:dr"])
  })

  it("ลบเส้นที่เกินออกแล้วผ่าน", () => {
    const run = play([
      ...placeAll,
      ...connectAll,
      { type: "connect", from: "dr", to: "book", line: "assoc" },
      { type: "check" },
      { type: "disconnect", from: "book", to: "dr" },
      { type: "check" },
    ])
    expect(run.lastCheck).toMatchObject({ checkNo: 2, passed: true })
  })

  it("ย้ายชิ้นแล้วพิกัดบนกระดานเปลี่ยน", () => {
    const run = play([{ type: "place", id: "pt", x: 10, y: 20 }, { type: "move", id: "pt", x: 300, y: 40 }])
    expect(run.pieces).toEqual([{ id: "pt", x: 300, y: 40 }])
  })

  it("วางชิ้นเดิมซ้ำหรือลากเส้นเดิมซ้ำไม่เกิดชิ้นหรือเส้นซ้อน", () => {
    const run = play([
      { type: "place", id: "pt", x: 0, y: 0 },
      { type: "place", id: "pt", x: 5, y: 5 },
      { type: "place", id: "book", x: 0, y: 0 },
      { type: "connect", from: "pt", to: "book", line: "assoc" },
      { type: "connect", from: "book", to: "pt", line: "assoc" },
    ])
    expect(run.pieces).toHaveLength(2)
    expect(run.lines).toHaveLength(1)
  })

  it("ผ่านแล้วการเล่นนี้จบ: แก้กระดานหรือตรวจซ้ำไม่เปลี่ยนผล", () => {
    const run = play([
      ...placeAll,
      ...connectAll,
      { type: "check" },
      { type: "remove", id: "dr" },
      { type: "check" },
    ])
    expect(run.lastCheck).toMatchObject({ checkNo: 1, passed: true })
    expect(run.pieces.some((p) => p.id === "dr")).toBe(true)
  })

  it("ไม่รับชิ้นที่ไม่มีอยู่ในโจทย์", () => {
    const run = play([{ type: "place", id: "nope", x: 0, y: 0 }])
    expect(run.pieces).toEqual([])
  })

  it("ไม่แจ้งเส้นที่ขาดซ้ำเมื่อชิ้นปลายเส้นยังไม่อยู่บนกระดาน", () => {
    const run = play([...placeAll.filter((c) => c.id !== "dr"), ...connectAll.filter((c) => c.from !== "dr"), { type: "check" }])
    expect(run.lastCheck?.mistakes.map((m) => m.spot)).toEqual(["piece:dr"])
  })
})
