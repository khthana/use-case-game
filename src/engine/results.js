// การส่งผลรอบตรวจเข้า CE-CodeClass: ส่งทุกรอบตรวจของด่านประกอบ diagram ไปที่ endpoint เดียว
// ด่านคัดการ์ดและโหมดฝึกไม่ส่ง ตัวส่งเป็น interface — ตัวจริงเรียก LMS ตัวทดสอบเป็นตัวปลอม

import { PRACTICE } from "./progress.js"
import { revealedSpots } from "./run.js"

/** @typedef {import("./run.js").RunState} RunState */
/** @typedef {import("./run.js").MistakeKind} MistakeKind */
/** @typedef {import("./progress.js").Player} Player */
/**
 * รายการของหนึ่งรอบตรวจตามสัญญากับ CE-CodeClass (label = ข้อความไทยของตำแหน่ง ใช้แสดงในรายงาน)
 * @typedef {{
 *   scenario: string, level: number, runNo: number, checkNo: number, checkedAt: string, passed: boolean,
 *   mistakes: { spot: string, kind: MistakeKind, label: string }[], revealsUsed: number,
 * }} CheckRecord
 */
/** ส่งรายการหนึ่งรายการ ส่งไม่สำเร็จ = reject @typedef {{ send(record: CheckRecord): Promise<void> }} ResultSender */

export const RESULTS_ENDPOINT = "/api/usecase-game/results"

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
      if (!res.ok) throw new Error(`CE-CodeClass ไม่รับผล (${res.status})`)
    },
  }
}
