import { describe, expect, it } from "vitest"
import clinicJson from "../scenarios/clinic.json"
import { apply, startRun } from "../src/engine/run.js"

/** @typedef {import("../src/engine/run.js").Scenario} Scenario */
/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").LineType} LineType */

const base = /** @type {Scenario} */ (/** @type {unknown} */ (clinicJson))

/** คลินิกระดับ 1 ที่เพิ่มการ์ดและเส้นความสัมพันธ์ ใช้ทดสอบตัวตรวจโดยไม่แก้โจทย์จริง @type {Scenario} */
const clinic = {
  ...base,
  items: [
    ...base.items,
    { id: "auth", text: "ยืนยันตัวตน", kind: "include", why: "" },
    { id: "interp", text: "ขอล่าม", kind: "extend", why: "" },
    { id: "card", text: "ชำระด้วยบัตรเครดิต", kind: "gen", why: "" },
    { id: "qr", text: "ชำระด้วย QR", kind: "gen", why: "" },
  ],
  key: {
    ...base.key,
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

const OUTSIDE = { x: 100, y: 200 }
const INSIDE = { x: 450, y: 200 }
const ACTORS = new Set(["pt", "dr", "pg"])

/** @param {string} id @returns {Command} */
const place = (id) => ({ type: "place", id, ...(ACTORS.has(id) ? OUTSIDE : INSIDE) })
/** @param {string} from @param {string} to @param {LineType} [line] @returns {Command} */
const connect = (from, to, line = "assoc") => ({ type: "connect", from, to, line })

/** diagram ที่ถูกครบตามเฉลยของคลินิก รวมชิ้นทางเลือกทั้งหมด */
const fullDiagram = [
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

/** @param {Command[]} commands @param {Scenario} [scenario] */
function check(commands, scenario = clinic) {
  const run = [...commands, /** @type {Command} */ ({ type: "check" })].reduce(apply, startRun(scenario))
  if (!run.lastCheck) throw new Error("ยังไม่ได้ตรวจ")
  return run.lastCheck
}

/** แทนเส้นของคู่หนึ่งด้วยเส้นใหม่ @param {string} a @param {string} b @param {Command} replacement */
const swapLine = (a, b, replacement) =>
  fullDiagram.map((c) => (c.type === "connect" && c.from === a && c.to === b ? replacement : c))

describe("เส้นความสัมพันธ์ «include» «extend» Generalization", () => {
  it("diagram ที่ถูกครบทุกชนิดเส้นผ่าน", () => {
    expect(check(fullDiagram)).toMatchObject({ passed: true, mistakes: [] })
  })

  it("เส้นถูกคู่แต่ผิดชนิดเป็นจุดผิดชนิดผิดชนิด ที่ตำแหน่งของคู่นั้น", () => {
    const result = check(swapLine("interp", "book", connect("interp", "book", "include")))
    expect(result.mistakes).toEqual([{ spot: "pair:book|interp", kind: "wrong-type", label: "ขอล่าม – จองนัดหมาย" }])
  })

  it.each([
    ["«include» ต้องชี้จาก use case หลักไปหาส่วนที่ถูกเรียก", "book", "auth", "include", "pair:auth|book", "จองนัดหมาย – ยืนยันตัวตน"],
    ["«extend» ต้องชี้จากส่วนที่ extend ไปหา use case หลัก", "interp", "book", "extend", "pair:book|interp", "ขอล่าม – จองนัดหมาย"],
    ["Generalization ต้องชี้จากลูกไปหาแม่", "card", "pay", "gen", "pair:card|pay", "ชำระด้วยบัตรเครดิต – ชำระค่ารักษา"],
  ])("%s", (_, from, to, line, spot, label) => {
    const reversed = connect(to, from, /** @type {LineType} */ (line))
    expect(check(swapLine(from, to, reversed)).mistakes).toEqual([{ spot, kind: "wrong-direction", label }])
  })
})

describe("เลือกชนิดเส้นหลังลาก", () => {
  it("ลากเป็นเส้นธรรมดาก่อน แล้วเปลี่ยนชนิดและทิศของเส้นเดิมจนตรงเฉลย", () => {
    const drawnPlain = swapLine("interp", "book", connect("book", "interp"))
    const fixed = [...drawnPlain, /** @type {Command} */ ({ type: "set-line", from: "interp", to: "book", line: "extend" })]
    expect(check(fixed)).toMatchObject({ passed: true, mistakes: [] })
  })

  it("เปลี่ยนชนิดเส้นของคู่ที่ยังไม่มีเส้นไม่เกิดอะไรขึ้น", () => {
    const withoutLine = fullDiagram.filter((c) => !(c.type === "connect" && c.from === "interp"))
    const result = check([...withoutLine, { type: "set-line", from: "interp", to: "book", line: "extend" }])
    expect(result.mistakes).toEqual([{ spot: "pair:book|interp", kind: "missing", label: "ขอล่าม – จองนัดหมาย" }])
  })
})

describe("ผิดที่", () => {
  /** @param {string} id @param {{x: number, y: number}} at */
  const moveTo = (id, at) => /** @type {Command} */ ({ type: "move", id, ...at })

  it("actor อยู่ในกรอบระบบ", () => {
    expect(check([...fullDiagram, moveTo("dr", INSIDE)]).mistakes).toEqual([
      { spot: "piece:dr", kind: "wrong-place", label: "แพทย์" },
    ])
  })

  it("use case อยู่นอกกรอบระบบ รวมถึงส่วนที่ include และชนิดย่อย", () => {
    const result = check([...fullDiagram, moveTo("cancel", OUTSIDE), moveTo("card", OUTSIDE)])
    expect(result.mistakes).toEqual([
      { spot: "piece:cancel", kind: "wrong-place", label: "ยกเลิกนัดหมาย" },
      { spot: "piece:card", kind: "wrong-place", label: "ชำระด้วยบัตรเครดิต" },
    ])
  })

  it("เส้นธรรมดาระหว่าง use case กับ use case", () => {
    expect(check([...fullDiagram, connect("cancel", "diag")]).mistakes).toEqual([
      { spot: "pair:cancel|diag", kind: "wrong-place", label: "ยกเลิกนัดหมาย – บันทึกผลวินิจฉัย" },
    ])
  })

  it("เส้นธรรมดาระหว่าง actor กับ actor", () => {
    expect(check([...fullDiagram, connect("pt", "dr")]).mistakes).toEqual([
      { spot: "pair:dr|pt", kind: "wrong-place", label: "ผู้ป่วย – แพทย์" },
    ])
  })

  it("«include» หรือ «extend» ที่ต่อกับ actor", () => {
    expect(check([...fullDiagram, connect("dr", "cancel", "include")]).mistakes).toEqual([
      { spot: "pair:cancel|dr", kind: "wrong-place", label: "แพทย์ – ยกเลิกนัดหมาย" },
    ])
  })

  it("เส้นธรรมดาจาก actor ไป use case ที่เฉลยไม่มีเป็นจุดผิดชนิดเกิน", () => {
    expect(check([...fullDiagram, connect("dr", "cancel")]).mistakes).toEqual([
      { spot: "pair:cancel|dr", kind: "extra", label: "แพทย์ – ยกเลิกนัดหมาย" },
    ])
  })
})

describe("ข้อแนะนำ", () => {
  const withoutOptional = fullDiagram.filter(
    (c) => !(c.type === "place" && ["auth", "card", "qr"].includes(c.id)),
  )

  it("ไม่ใส่ชิ้นทางเลือกก็ผ่าน และแสดงเป็นข้อแนะนำ", () => {
    const result = check(withoutOptional)
    expect(result.passed).toBe(true)
    expect(result.suggestions).toEqual([
      { spot: "piece:auth", kind: "optional", label: "ยืนยันตัวตน" },
      { spot: "piece:card", kind: "optional", label: "ชำระด้วยบัตรเครดิต" },
      { spot: "piece:qr", kind: "optional", label: "ชำระด้วย QR" },
    ])
  })

  it("ไม่ลากเส้นทางเลือกก็ผ่าน และลากแล้วก็ไม่เป็นจุดผิด", () => {
    /** @type {Scenario} */
    const scenario = { ...clinic, optional: { ...clinic.optional, lines: [["assoc", "dr", "book"]] } }
    const without = check(fullDiagram, scenario)
    expect(without.passed).toBe(true)
    expect(without.suggestions).toEqual([{ spot: "pair:book|dr", kind: "optional", label: "แพทย์ – จองนัดหมาย" }])
    const withLine = check([...fullDiagram, connect("book", "dr")], scenario)
    expect(withLine).toMatchObject({ passed: true, mistakes: [], suggestions: [] })
  })

  it("actor ต่อตรงกับส่วนที่ extend ไม่ขวางการผ่าน แต่แสดงเป็นข้อแนะนำ", () => {
    const result = check([...fullDiagram, connect("pt", "interp")])
    expect(result).toMatchObject({ passed: true, mistakes: [] })
    expect(result.suggestions).toEqual([{ spot: "pair:interp|pt", kind: "actor-to-extension", label: "ผู้ป่วย – ขอล่าม" }])
  })
})
