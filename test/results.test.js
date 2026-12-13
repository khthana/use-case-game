import { describe, expect, it } from "vitest"
import { memoryStorage, PRACTICE } from "../src/engine/progress.js"
import { lmsSender, queuedSender, SendError, sendCheck } from "../src/engine/results.js"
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

  it("LMS ตอบไม่สำเร็จ = SendError พร้อมสถานะ", async () => {
    /** @type {typeof fetch} */
    const rejecting = async () => new Response("{}", { status: 401 })
    const record = /** @type {CheckRecord} */ ({ scenario: "clinic", level: 1, runNo: 1, checkNo: 1, checkedAt: AT.toISOString(), passed: true, mistakes: [], revealsUsed: 0 })
    await expect(lmsSender("T.S", rejecting).send(record)).rejects.toMatchObject({ status: 401 })
  })
})

/** รายการรอบตรวจที่ checkNo ต่างกัน @param {number} checkNo @returns {CheckRecord} */
const rec = (checkNo) => ({ scenario: "clinic", level: 1, runNo: 1, checkNo, checkedAt: AT.toISOString(), passed: false, mistakes: [], revealsUsed: 0 })

/** ตัวส่งปลอมที่เปิด/ปิด "เน็ต" ได้ และตอบสถานะที่กำหนดได้ */
function flakySender() {
  /** @type {CheckRecord[]} */
  const sent = []
  const net = { up: true, status: 401 }
  return {
    sent,
    net,
    send: async (/** @type {CheckRecord} */ record) => {
      if (!net.up) throw new SendError(net.status)
      sent.push(record)
    },
  }
}

describe("คิวรายการที่ส่งไม่สำเร็จ", () => {
  it("ส่งสำเร็จ: ไม่มีอะไรค้างในคิว", async () => {
    const lms = flakySender()
    const q = queuedSender(memoryStorage(), "anna@kmitl.ac.th", lms)
    await q.send(rec(1))
    expect(lms.sent).toEqual([rec(1)])
    expect(q.pending()).toBe(0)
  })

  it("ส่งไม่สำเร็จ: เข้าคิว ไม่ reject (เล่นต่อได้) และนับค้าง", async () => {
    const lms = flakySender()
    lms.net.up = false
    const q = queuedSender(memoryStorage(), "anna@kmitl.ac.th", lms)
    await expect(q.send(rec(1))).resolves.toBeUndefined()
    await q.send(rec(2))
    expect(q.pending()).toBe(2)
  })

  it("คิวอยู่ในที่เก็บความคืบหน้า: เปิดใหม่ด้วย token ใหม่ email ตรงกัน ส่งคิวหมดตามลำดับแล้วไม่ค้าง", async () => {
    const storage = memoryStorage()
    const old = flakySender()
    old.net.up = false
    const first = queuedSender(storage, "anna@kmitl.ac.th", old)
    await first.send(rec(1))
    await first.send(rec(2))

    const fresh = flakySender() // เปิดเกมใหม่จาก CE-CodeClass
    const again = queuedSender(storage, "Anna@KMITL.ac.th", fresh)
    expect(again.pending()).toBe(2)
    await again.flush()
    expect(fresh.sent).toEqual([rec(1), rec(2)])
    expect(again.pending()).toBe(0)
  })

  it("email ไม่ตรง: ไม่ส่งคิวของคนอื่น", async () => {
    const storage = memoryStorage()
    const down = flakySender()
    down.net.up = false
    await queuedSender(storage, "anna@kmitl.ac.th", down).send(rec(1))

    const ben = flakySender()
    const q = queuedSender(storage, "ben@kmitl.ac.th", ben)
    await q.flush()
    expect(ben.sent).toEqual([])
    expect(q.pending()).toBe(0)
    expect(queuedSender(storage, "anna@kmitl.ac.th", ben).pending()).toBe(1)
  })

  it("รายการใหม่ต่อท้ายคิว: ส่งของเก่าก่อน", async () => {
    const storage = memoryStorage()
    const lms = flakySender()
    lms.net.up = false
    const q = queuedSender(storage, "anna@kmitl.ac.th", lms)
    await q.send(rec(1))
    lms.net.up = true
    await q.send(rec(2))
    expect(lms.sent).toEqual([rec(1), rec(2)])
    expect(q.pending()).toBe(0)
  })

  it("ส่งค้างกลางคิว: หยุดที่รายการนั้น รายการที่ส่งแล้วไม่ส่งซ้ำ", async () => {
    const storage = memoryStorage()
    const lms = flakySender()
    lms.net.up = false
    const q = queuedSender(storage, "anna@kmitl.ac.th", lms)
    await q.send(rec(1))
    await q.send(rec(2))
    let calls = 0
    const once = { send: async (/** @type {CheckRecord} */ r) => { if (++calls > 1) throw new SendError(503); lms.sent.push(r) } }
    await queuedSender(storage, "anna@kmitl.ac.th", once).flush()
    expect(lms.sent).toEqual([rec(1)])
    expect(queuedSender(storage, "anna@kmitl.ac.th", lms).pending()).toBe(1)
  })

  it("LMS ปฏิเสธรูปแบบรายการ (400): ทิ้งรายการนั้น ไม่ค้างแถบเตือนตลอดไป", async () => {
    const lms = flakySender()
    lms.net.up = false
    lms.net.status = 400
    const q = queuedSender(memoryStorage(), "anna@kmitl.ac.th", lms)
    await q.send(rec(1))
    expect(q.pending()).toBe(0)
  })

  it("สองแท็บของ email เดียวกัน: แท็บหนึ่งส่งไปก่อน อีกแท็บไม่ลบรายการที่ยังไม่ได้ส่ง", async () => {
    const storage = memoryStorage()
    const down = flakySender()
    down.net.up = false
    await queuedSender(storage, "anna@kmitl.ac.th", down).send(rec(1))
    await queuedSender(storage, "anna@kmitl.ac.th", down).send(rec(2))

    // แท็บ B ส่ง rec 1 ได้แล้วเน็ตหลุด — rec 2 ยังค้าง
    let bCalls = 0
    const tabB = queuedSender(storage, "anna@kmitl.ac.th", {
      send: async () => { if (++bCalls > 1) throw new SendError(503) },
    })
    // แท็บ A กำลังส่ง rec 1 อยู่พอดีตอนที่แท็บ B ทำงาน
    let aCalls = 0
    const tabA = queuedSender(storage, "anna@kmitl.ac.th", {
      send: async () => {
        if (++aCalls === 1) await tabB.flush()
        else throw new SendError(503)
      },
    })
    await tabA.flush()
    expect(queuedSender(storage, "anna@kmitl.ac.th", down).pending()).toBe(1) // rec 2 ยังอยู่
  })

  it("เขียนที่เก็บไม่ได้ (เต็ม): ไม่ reject และยังพยายามส่งตรง", async () => {
    const lms = flakySender()
    const full = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError") } }
    await expect(queuedSender(full, "anna@kmitl.ac.th", lms).send(rec(1))).resolves.toBeUndefined()
    expect(lms.sent).toEqual([rec(1)])
  })

  it("ส่งพร้อมกันสองรายการ: คิวไม่เพี้ยน", async () => {
    const lms = flakySender()
    const q = queuedSender(memoryStorage(), "anna@kmitl.ac.th", lms)
    await Promise.all([q.send(rec(1)), q.send(rec(2))])
    expect(lms.sent).toEqual([rec(1), rec(2)])
    expect(q.pending()).toBe(0)
  })
})
