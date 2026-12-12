import { describe, expect, it } from "vitest"
import { apply, palette, sortResult, startRun } from "../src/engine/run.js"
import { clinic, clinicDiagramOnly, place } from "./fixtures.js"

/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").RunState} RunState */
/** @typedef {import("../src/engine/run.js").SortBin} SortBin */

/** @param {Command[]} commands @param {RunState} [from] */
const play = (commands, from = startRun(clinic)) => commands.reduce(apply, from)
/** @param {string} id @param {SortBin} bin @returns {Command} */
const sort = (id, bin) => ({ type: "sort", id, bin })
/** คัดทุกใบลงกล่องที่ถูก @type {Command[]} */
const sortAllRight = clinic.items.map((c) => sort(c.id, /** @type {SortBin} */ (c.kind)))
/** @type {Command} */
const FINISH = { type: "finish-sort" }

describe("ด่านคัดการ์ด", () => {
  it("โจทย์ระดับ 1–2 เริ่มที่ด่านคัดการ์ด ส่วนโจทย์ที่ไม่มีด่านคัดเริ่มที่ด่านประกอบ diagram", () => {
    expect(startRun(clinic).stage).toBe("sort")
    expect(startRun(clinicDiagramOnly).stage).toBe("diagram")
  })

  it("วางผิดกล่องได้ผลทันทีพร้อมเหตุผลและกล่องที่ถูก แล้วย้ายใหม่ได้", () => {
    const wrong = play([sort("btn", "uc")])
    expect(sortResult(wrong, "btn")).toEqual({
      correct: false,
      bin: "uc",
      rightBin: "not",
      why: "การกดปุ่มเป็นรายละเอียดของหน้าจอ ไม่ใช่เป้าหมายของผู้ใช้ — หัวหน้าดีใจที่มีการจอง ไม่ใช่ที่มีการกดปุ่ม",
    })
    const moved = play([sort("btn", "not")], wrong)
    expect(sortResult(moved, "btn")).toMatchObject({ correct: true, bin: "not" })
  })

  it("ยังไม่ได้วางการ์ดก็ยังไม่มีผล", () => {
    expect(sortResult(startRun(clinic), "btn")).toBeNull()
  })

  it("วางไม่ครบยังไปด่าน diagram ไม่ได้ วางครบแล้วไปได้ทันทีแม้จะมีใบที่ผิด", () => {
    const allButOne = sortAllRight.slice(1)
    expect(play([...allButOne, FINISH]).stage).toBe("sort")
    const withWrongCard = play([...allButOne, sort(clinic.items[0].id, "offline"), FINISH])
    expect(withWrongCard.stage).toBe("diagram")
  })

  it("ระหว่างด่านคัดการ์ด วางชิ้นบนกระดานหรือตรวจไม่ได้ และการคัดไม่นับเป็นรอบตรวจ", () => {
    const run = play([...sortAllRight, place("pt"), { type: "check" }])
    expect(run).toMatchObject({ stage: "sort", pieces: [], checkNo: 0, lastCheck: null })
  })

  it("ด่านประกอบ diagram หลังคัดการ์ด มีชุดชิ้นส่วนเฉพาะชิ้นที่ถูก และวางการ์ดที่ไม่อยู่ในชุดไม่ได้", () => {
    const run = play([...sortAllRight, FINISH])
    expect(palette(run)).toEqual(["pt", "dr", "pg", "book", "cancel", "diag", "pay", "auth", "interp", "card", "qr"])
    const placed = play([place("btn"), place("pt")], run)
    expect(placed.pieces.map((p) => p.id)).toEqual(["pt"])
    expect(palette(placed)).not.toContain("pt")
  })

  it("โจทย์ที่ไม่มีด่านคัดการ์ดมีการ์ดหลอกปนในชุดชิ้นส่วน", () => {
    expect(palette(startRun(clinicDiagramOnly))).toContain("btn")
  })
})
