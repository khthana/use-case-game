import { describe, expect, it } from "vitest"
import { REVEAL_AT, SHARED_HINTS } from "../src/engine/hints.js"
import { apply, revealedSpots, startRun } from "../src/engine/run.js"
import { INSIDE, clinicLevel1 as clinic, clinicWithRelationships, connect, fullDiagram, place } from "./fixtures.js"

/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").RunState} RunState */

/** @type {Command} */
const CHECK = { type: "check" }

const allPieces = ["pt", "dr", "pg", "book", "cancel", "diag", "pay"].map(place)
const allLines = [connect("pt", "book"), connect("pt", "cancel"), connect("pt", "pay"), connect("dr", "diag"), connect("pg", "pay")]
const withoutCancelLine = [...allPieces, ...allLines.filter((c) => c.type === "connect" && c.to !== "cancel")]

/** @param {Command[]} commands @param {RunState} [from] */
const play = (commands, from = startRun(clinic)) => commands.reduce(apply, from)

/** จุดผิดที่ตำแหน่งหนึ่งในรอบตรวจล่าสุด @param {RunState} run @param {string} spot */
function mistakeAt(run, spot) {
  const m = run.lastCheck?.mistakes.find((x) => x.spot === spot)
  if (!m) throw new Error(`ไม่มีจุดผิดที่ ${spot}`)
  return m
}

describe("คำใบ้", () => {
  it("ผิดครั้งแรกได้คำใบ้กลางเป็นคำถามที่เติมชื่อชิ้น โดยไม่ต้องขอ", () => {
    const run = play([...withoutCancelLine, CHECK])
    expect(mistakeAt(run, "pair:cancel|pt").feedback).toEqual({
      type: "hint",
      text: 'ในเรื่องนี้ ใครเป็นคนเริ่ม "ยกเลิกนัดหมาย" หรือได้ประโยชน์จากมันโดยตรง?',
    })
  })

  it("ผิดครั้งที่สองที่ตำแหน่งเดิมยังได้คำใบ้ แม้รอบตรวจไม่ติดกัน", () => {
    // วางการ์ดหลอกไว้ด้วย เพื่อให้รอบกลางที่เส้นครบยังไม่ผ่าน
    const run = play([...withoutCancelLine, place("btn"), CHECK, connect("pt", "cancel"), CHECK, { type: "disconnect", from: "pt", to: "cancel" }, CHECK])
    expect(run.spotCounts["pair:cancel|pt"]).toBe(2)
    expect(mistakeAt(run, "pair:cancel|pt").feedback.type).toBe("hint")
  })
})

describe("คำใบ้เฉพาะโจทย์", () => {
  it("ใช้คำใบ้เฉพาะโจทย์แทนคำใบ้กลางที่ตำแหน่งและชนิดจุดผิดนั้น", () => {
    const withoutDiagLine = [...allPieces, ...allLines.filter((c) => c.type === "connect" && c.to !== "diag")]
    const run = play([...withoutDiagLine, CHECK])
    expect(mistakeAt(run, "pair:diag|dr").feedback).toEqual({
      type: "hint",
      text: "หลังตรวจร่างกายผู้ป่วยเสร็จ ใครเป็นคนบันทึกผลวินิจฉัยลงระบบ?",
    })
  })

  it("ตำแหน่งที่มีคำใบ้เฉพาะโจทย์แต่ผิดคนละชนิด ยังใช้คำใบ้กลาง", () => {
    const run = play([...allPieces, ...allLines, { type: "move", id: "dr", ...INSIDE }, CHECK])
    expect(mistakeAt(run, "piece:dr").feedback.text).toBe(
      '"แพทย์" เป็นส่วนหนึ่งของระบบที่เราสร้าง หรือเป็นคน/ระบบภายนอกที่มาใช้ระบบ?',
    )
  })

  it("ไม่มีรหัสกฎในคำใบ้กลาง คำใบ้เฉพาะโจทย์ และเฉลยจุด", () => {
    const own = Object.values(clinic.hints ?? {}).flatMap((byKind) => Object.values(byKind))
    // ทำผิดหลายแบบจนได้เฉลยจุดทุกตำแหน่ง
    const wrongBoard = [...fullDiagram, place("btn"), connect("cancel", "diag"), connect("dr", "cancel"), { type: "move", id: "dr", ...INSIDE }]
    const checks = /** @type {Command[]} */ (Array(REVEAL_AT).fill({ type: "check" }))
    const run = play([...wrongBoard, ...checks], startRun(clinicWithRelationships))
    const reveals = run.lastCheck?.mistakes.map((m) => m.feedback.text) ?? []
    expect(reveals.length).toBeGreaterThan(3)
    for (const text of [...Object.values(SHARED_HINTS), ...own, ...reveals]) expect(text).not.toMatch(/R\d/)
  })
})

describe("เฉลยจุด", () => {
  it("ผิดครั้งที่ 3 ที่ตำแหน่งเดิมได้เฉลยจุดพร้อมเหตุผลจากเฉลย", () => {
    const run = play([...withoutCancelLine, CHECK, CHECK, CHECK])
    expect(mistakeAt(run, "pair:cancel|pt").feedback).toEqual({
      type: "reveal",
      text: 'เฉลย: ลากเส้นธรรมดาระหว่าง "ผู้ป่วย" กับ "ยกเลิกนัดหมาย" — ในเรื่อง "ผู้ป่วย" เป็นคนทำหรือมีส่วนร่วมใน "ยกเลิกนัดหมาย" ผ่านระบบ',
    })
    expect(revealedSpots(run)).toEqual(["pair:cancel|pt"])
  })

  it("เปลี่ยนชนิดความผิดที่ตำแหน่งเดิม (กลับทิศ → เปลี่ยนชนิด → ลบเส้น) นับต่อ และครั้งที่ 3 ได้เฉลยจุด", () => {
    /** @param {Command} line */
    const withExtendLine = (line) =>
      fullDiagram.map((c) => (c.type === "connect" && c.from === "interp" ? line : c))
    const start = startRun(clinicWithRelationships)
    const reversed = play([...withExtendLine(connect("book", "interp", "extend")), CHECK], start)
    expect(mistakeAt(reversed, "pair:book|interp")).toMatchObject({ kind: "wrong-direction", feedback: { type: "hint" } })
    const retyped = play([{ type: "set-line", from: "interp", to: "book", line: "include" }, CHECK], reversed)
    expect(mistakeAt(retyped, "pair:book|interp")).toMatchObject({ kind: "wrong-type", feedback: { type: "hint" } })
    const removed = play([{ type: "disconnect", from: "interp", to: "book" }, CHECK], retyped)
    expect(mistakeAt(removed, "pair:book|interp")).toMatchObject({
      kind: "missing",
      feedback: {
        type: "reveal",
        text: 'เฉลย: "ขอล่าม" «extend» "จองนัดหมาย" (ลูกศรชี้ไปที่ "จองนัดหมาย") — เกิดเฉพาะเมื่อผู้ป่วยต้องการ และการจองยังสมบูรณ์ได้โดยไม่มีมัน',
      },
    })
  })

  it("เฉลยจุดแล้วกระดานไม่แก้ให้ ต้องแก้เองจึงผ่าน และนับจำนวนเฉลยจุดที่ใช้", () => {
    const revealedRun = play([...withoutCancelLine, CHECK, CHECK, CHECK])
    expect(revealedRun.lines).toHaveLength(4)
    const stillWrong = play([CHECK], revealedRun)
    expect(stillWrong.passed).toBe(false)
    const fixed = play([connect("pt", "cancel"), CHECK], stillWrong)
    expect(fixed).toMatchObject({ passed: true, checkNo: 5 })
    expect(revealedSpots(fixed)).toEqual(["pair:cancel|pt"])
  })
})
