import { describe, expect, it } from "vitest"
import { PRACTICE } from "../src/engine/progress.js"
import { lmsSender, sendCheck } from "../src/engine/results.js"
import { apply, startRun } from "../src/engine/run.js"
import { basicClinic, clinic, connect, place } from "./fixtures.js"

/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").RunState} RunState */
/** @typedef {import("../src/engine/results.js").CheckRecord} CheckRecord */

/** @param {Command[]} commands @param {RunState} [from] */
const play = (commands, from = startRun(basicClinic)) => commands.reduce(apply, from)
/** @type {Command} */
const CHECK = { type: "check" }
const ANNA = { email: "anna@kmitl.ac.th", token: "TOKEN.SIG" }
const AT = new Date("2026-12-14T09:30:00.000Z")

/** ตัวส่งปลอม: จำทุกรายการที่ได้รับ */
function fakeSender() {
  /** @type {CheckRecord[]} */
  const sent = []
  return { sent, send: async (/** @type {CheckRecord} */ record) => void sent.push(record) }
}

describe("การส่งผลรอบตรวจ", () => {
  it("รอบตรวจที่ยังไม่ผ่านสร้างรายการตามสัญญา พร้อมจุดผิดทุกจุด", async () => {
    const sender = fakeSender()
    const run = play([place("pt"), place("book"), place("btn"), CHECK])
    await sendCheck(sender, ANNA, run, AT)

    expect(sender.sent).toHaveLength(1)
    const [record] = sender.sent
    expect(record).toEqual({
      scenario: "clinic",
      level: 1,
      runNo: 1,
      checkNo: 1,
      checkedAt: "2026-12-14T09:30:00.000Z",
      passed: false,
      mistakes: [
        { spot: "piece:dr", kind: "missing", label: "แพทย์" },
        { spot: "piece:pg", kind: "missing", label: "Payment Gateway" },
        { spot: "piece:cancel", kind: "missing", label: "ยกเลิกนัดหมาย" },
        { spot: "piece:diag", kind: "missing", label: "บันทึกผลวินิจฉัย" },
        { spot: "piece:pay", kind: "missing", label: "ชำระค่ารักษา" },
        { spot: "piece:btn", kind: "extra", label: "กดปุ่มยืนยันการจอง" },
        { spot: "pair:book|pt", kind: "missing", label: "ผู้ป่วย – จองนัดหมาย" },
      ],
      revealsUsed: 0,
    })
  })

  it("ทุกรอบตรวจถูกส่ง รอบที่ผ่านมี passed: true และนับเฉลยจุดที่ใช้", async () => {
    const sender = fakeSender()
    // ถูกครบทุกอย่าง ยกเว้นการ์ดหลอกที่วางเกินมา 1 ใบ
    let run = play([...["pt", "dr", "pg", "book", "cancel", "diag", "pay", "btn"].map(place),
      connect("pt", "book"), connect("pt", "cancel"), connect("dr", "diag"), connect("pt", "pay"), connect("pg", "pay"), CHECK])
    await sendCheck(sender, ANNA, run, AT)
    run = play([CHECK], run)
    await sendCheck(sender, ANNA, run, AT)
    run = play([CHECK], run) // ผิดที่เดิมครั้งที่ 3 → เฉลยจุด
    await sendCheck(sender, ANNA, run, AT)
    run = play([{ type: "remove", id: "btn" }, CHECK], run)
    await sendCheck(sender, ANNA, run, AT)

    expect(sender.sent.map((r) => r.checkNo)).toEqual([1, 2, 3, 4])
    expect(sender.sent.map((r) => r.passed)).toEqual([false, false, false, true])
    expect(sender.sent.map((r) => r.revealsUsed)).toEqual([0, 0, 1, 1])
    expect(sender.sent[3].mistakes).toEqual([])
  })

  it("โหมดฝึกไม่ส่ง", async () => {
    const sender = fakeSender()
    await sendCheck(sender, PRACTICE, play([place("btn"), CHECK]), AT)
    expect(sender.sent).toEqual([])
  })

  it("ด่านคัดการ์ดไม่ส่ง", async () => {
    const sender = fakeSender()
    await sendCheck(sender, ANNA, play([{ type: "sort", id: "btn", bin: "uc" }], startRun(clinic)), AT)
    expect(sender.sent).toEqual([])
  })

  it("ยังไม่ได้ตรวจเลย ไม่มีอะไรให้ส่ง", async () => {
    const sender = fakeSender()
    await sendCheck(sender, ANNA, play([place("btn")]), AT)
    expect(sender.sent).toEqual([])
  })
})

describe("ตัวส่งจริง", () => {
  it("ส่ง POST ไปที่ endpoint เดียวพร้อม token ใน header ไม่ใส่ใน URL", async () => {
    /** @type {{ url: string, init: RequestInit }[]} */
    const calls = []
    /** @type {typeof fetch} */
    const fakeFetch = async (url, init) => {
      calls.push({ url: String(url), init: init ?? {} })
      return new Response("{}", { status: 200 })
    }
    const record = /** @type {CheckRecord} */ ({ scenario: "clinic", level: 1, runNo: 1, checkNo: 1, checkedAt: AT.toISOString(), passed: true, mistakes: [], revealsUsed: 0 })
    await lmsSender("TOKEN.SIG", fakeFetch).send(record)

    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe("/api/usecase-game/results")
    expect(calls[0].init.method).toBe("POST")
    expect(new Headers(calls[0].init.headers).get("authorization")).toBe("Bearer TOKEN.SIG")
    expect(JSON.parse(String(calls[0].init.body))).toEqual(record)
  })

  it("LMS ตอบไม่สำเร็จ = ส่งไม่สำเร็จ (ให้คนเรียกรู้)", async () => {
    /** @type {typeof fetch} */
    const rejecting = async () => new Response("{}", { status: 401 })
    const record = /** @type {CheckRecord} */ ({ scenario: "clinic", level: 1, runNo: 1, checkNo: 1, checkedAt: AT.toISOString(), passed: true, mistakes: [], revealsUsed: 0 })
    await expect(lmsSender("T.S", rejecting).send(record)).rejects.toThrow()
  })
})
