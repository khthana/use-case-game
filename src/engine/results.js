// การส่งผลรอบตรวจเข้า CE-CodeClass: ส่งทุกรอบตรวจของด่านประกอบ diagram ไปที่ endpoint เดียว
// ด่านคัดการ์ดและโหมดฝึกไม่ส่ง ตัวส่งเป็น interface — ตัวจริงเรียก LMS ตัวทดสอบเป็นตัวปลอม

import { PRACTICE, unsentQueue } from "./progress.js"
import { revealedSpots } from "./run.js"

/** @typedef {import("./run.js").RunState} RunState */
/** @typedef {import("./run.js").MistakeKind} MistakeKind */
/** @typedef {import("./progress.js").Player} Player */
/** @typedef {import("./progress.js").ProgressStorage} ProgressStorage */
/**
 * รายการของหนึ่งรอบตรวจตามสัญญากับ CE-CodeClass (label = ข้อความไทยของตำแหน่ง ใช้แสดงในรายงาน)
 * @typedef {{
 *   scenario: string, level: number, runNo: number, checkNo: number, checkedAt: string, passed: boolean,
 *   mistakes: { spot: string, kind: MistakeKind, label: string }[], revealsUsed: number,
 * }} CheckRecord
 */
/** ส่งรายการหนึ่งรายการ ส่งไม่สำเร็จ = reject @typedef {{ send(record: CheckRecord): Promise<void> }} ResultSender */

export const RESULTS_ENDPOINT = "/api/usecase-game/results"

/** LMS ตอบไม่สำเร็จ: status = HTTP status (เน็ตหลุดจะเป็น error อื่นที่ไม่มี status) */
export class SendError extends Error {
  /** @param {number} status */
  constructor(status) {
    super(`CE-CodeClass ไม่รับผล (${status})`)
    this.status = status
  }
}

/** LMS ไม่มีวันรับรายการนี้ (รูปแบบผิด, ใหญ่เกิน) — ส่งซ้ำก็ไม่ช่วย @param {unknown} err */
const isRefusedForGood = (err) => err instanceof SendError && (err.status === 400 || err.status === 413)

/**
 * ส่งผลของรอบตรวจล่าสุด ถ้าการเล่นนี้ต้องส่ง: นศ. ที่เปิดจาก CE-CodeClass อยู่ในด่านประกอบ diagram และตรวจแล้ว
 * @param {ResultSender} sender @param {Player} player @param {RunState} run @param {Date} [now]
 * @returns {Promise<CheckRecord | null>} รายการที่ส่ง หรือ null ถ้าไม่ต้องส่ง
 */
export async function sendCheck(sender, player, run, now = new Date()) {
  if (player === PRACTICE || run.stage !== "diagram" || !run.lastCheck) return null
  /** @type {CheckRecord} */
  const record = {
    scenario: run.scenario.id,
    level: run.scenario.level,
    runNo: run.runNo,
    checkNo: run.lastCheck.checkNo,
    checkedAt: now.toISOString(),
    passed: run.lastCheck.passed,
    mistakes: run.lastCheck.mistakes.map(({ spot, kind, label }) => ({ spot, kind, label })),
    revealsUsed: revealedSpots(run).length,
  }
  await sender.send(record)
  return record
}

/**
 * ตัวส่งจริง: token อยู่ใน header (ไม่อยู่ใน URL ของคำขอ จึงไม่ลง log ของ server)
 * @param {string} token @param {typeof fetch} [fetchFn] @returns {ResultSender}
 */
export function lmsSender(token, fetchFn = (...args) => fetch(...args)) {
  return {
    async send(record) {
      const res = await fetchFn(RESULTS_ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify(record),
      })
      if (!res.ok) throw new SendError(res.status)
    },
  }
}

/**
 * ตัวส่งที่ไม่ทำผลหายเงียบ ๆ: ทุกรายการเข้าคิว (ในที่เก็บความคืบหน้า แยกตาม email) แล้วส่งจากหัวคิวตามลำดับ
 * ส่งไม่สำเร็จ (token หมดอายุ, เน็ตหลุด) รายการค้างอยู่ในคิว ไม่ reject — เกมแสดงแถบเตือนจาก pending()
 * เปิดเกมใหม่ด้วย token ของ email เดียวกันแล้ว flush() ส่งคิวออก ส่วนคิวของ email อื่นไม่ถูกแตะ
 * รายการที่ LMS ไม่มีวันรับ (400/413) ถูกทิ้ง ไม่ให้แถบเตือนค้างตลอดไป
 * ส่งซ้ำได้ไม่เสียหาย: LMS กันบันทึกซ้ำด้วย (scenario, runNo, checkNo)
 * @param {ProgressStorage} storage @param {string} email @param {ResultSender} sender
 * @returns {ResultSender & { flush(): Promise<void>, pending(): number }}
 */
export function queuedSender(storage, email, sender) {
  /** @type {ReturnType<typeof unsentQueue<CheckRecord>>} */
  const queue = unsentQueue(storage, email)
  /** ส่งคิวทีละครั้ง — เรียกพร้อมกันสองครั้งจะไม่หยิบหัวคิวเดียวกันซ้ำในแท็บนี้ */
  let draining = Promise.resolve()

  async function drain() {
    for (let record = queue.head(); record; record = queue.head()) {
      try {
        await sender.send(record)
      } catch (err) {
        if (!isRefusedForGood(err)) return
        console.warn("CE-CodeClass ไม่รับรายการนี้ ทิ้งจากคิว", record, err)
      }
      queue.remove(record)
    }
  }

  // เขียนที่เก็บไม่ได้ (เช่น เต็ม) ไม่ให้การส่งค้างตลอดไป
  const flush = () => (draining = draining.then(drain).catch((err) => console.warn("ส่งผลค้างไม่สำเร็จ", err)))
  return {
    async send(record) {
      try {
        queue.push(record)
      } catch (err) {
        // เก็บลงที่เก็บไม่ได้: ยังพยายามส่งตรง ๆ หนึ่งครั้ง ดีกว่าทิ้งเงียบ ๆ
        console.warn("เก็บผลลงคิวไม่ได้ ส่งตรงแทน", err)
        return sender.send(record).catch((e) => console.warn("ส่งผลรอบตรวจไม่สำเร็จ", e))
      }
      return flush()
    },
    flush,
    pending: () => queue.size(),
  }
}
