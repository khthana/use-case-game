// ที่เก็บความคืบหน้า: แยกตาม (email หรือโหมดฝึก) × โจทย์
// ตัวจริงคือ localStorage (browserStorage()) ตัวทดสอบและตัวสำรองเมื่อ browser ไม่ให้ใช้คือ memoryStorage()

import { startRun } from "./run.js"

/** @typedef {import("./run.js").RunState} RunState */
/** @typedef {import("./run.js").Scenario} Scenario */
/** @typedef {Pick<Storage, "getItem" | "setItem">} ProgressStorage */
/** สิ่งที่เก็บต่อโจทย์: การเล่นล่าสุด (ไม่รวมตัวโจทย์) และเคยผ่านหรือยัง
 * @typedef {{ run: Omit<RunState, "scenario">, everPassed: boolean }} Saved */
/** ผู้เล่น: นศ. ที่เปิดจาก CE-CodeClass (มี email) หรือโหมดฝึก @typedef {{ email: string, token: string } | typeof PRACTICE} Player */

/** โหมดฝึก: ความคืบหน้าแยกจาก email ทุกคน และไม่ย้ายไปนับรวมภายหลัง */
export const PRACTICE = "practice"

/** @returns {ProgressStorage} */
export function memoryStorage() {
  /** @type {Map<string, string>} */
  const data = new Map()
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) }
}

/** @param {Player} player @param {string} scenarioId */
const keyOf = (player, scenarioId) =>
  `${PREFIX}${player === PRACTICE ? PRACTICE : `email:${player.email.toLowerCase()}`}:${scenarioId}`

const PREFIX = "usecase-game:"

/** localStorage ถ้า browser ให้ใช้ ไม่งั้นเก็บในหน่วยความจำของหน้านี้ (ปิดหน้าแล้วหาย แต่เล่นต่อได้) @returns {ProgressStorage} */
export function browserStorage() {
  try {
    localStorage.getItem(PREFIX)
    return localStorage
  } catch {
    return memoryStorage()
  }
}

/**
 * ผลค้างส่งของ email หนึ่ง (รวมทุกโจทย์) ตามลำดับเข้า — คนละ email ไม่เห็นของกัน
 * รายการระบุตัวด้วย (scenario, runNo, checkNo) จึงลบตัวที่ส่งแล้วได้ถูกตัว แม้อีกแท็บของ email เดียวกันจะส่งไปก่อน
 * @template {{ scenario: string, runNo: number, checkNo: number }} T
 * @param {ProgressStorage} storage @param {string} email
 */
export function unsentQueue(storage, email) {
  const key = `${PREFIX}queue:email:${email.toLowerCase()}`
  /** @param {T} a @param {T} b */
  const same = (a, b) => a.scenario === b.scenario && a.runNo === b.runNo && a.checkNo === b.checkNo
  /** @returns {T[]} ข้อมูลเสียหรือรูปผิด = ไม่มี */
  function items() {
    try {
      const parsed = JSON.parse(storage.getItem(key) ?? "[]")
      return Array.isArray(parsed) ? parsed.filter((r) => r && typeof r.scenario === "string" && Number.isInteger(r.runNo) && Number.isInteger(r.checkNo)) : []
    } catch {
      return []
    }
  }
  /** @param {T[]} list */
  const write = (list) => storage.setItem(key, JSON.stringify(list))
  return {
    /** รายการแรกที่ยังค้าง @returns {T | undefined} */
    head: () => items()[0],
    size: () => items().length,
    /** @param {T} record */
    push: (record) => write([...items().filter((r) => !same(r, record)), record]),
    /** @param {T} record */
    remove: (record) => write(items().filter((r) => !same(r, record))),
  }
}

/** @param {ProgressStorage} storage @param {Player} player @param {RunState} run */
export function saveRun(storage, player, run) {
  const { scenario, ...rest } = run
  /** @type {Saved} */
  const saved = { run: rest, everPassed: run.passed || hasPassed(storage, player, scenario.id) }
  storage.setItem(keyOf(player, scenario.id), JSON.stringify(saved))
}

/** การเล่นที่บันทึกไว้ของโจทย์นี้ หรือการเล่นใหม่ครั้งที่ 1 ถ้ายังไม่เคยเล่นหรือข้อมูลเสีย
 * @param {ProgressStorage} storage @param {Player} player @param {Scenario} scenario @returns {RunState} */
export function loadRun(storage, player, scenario) {
  const saved = read(storage, player, scenario.id)
  return saved ? { ...saved.run, scenario } : startRun(scenario)
}

/** เคยผ่านโจทย์นี้หรือยัง (นับทุกการเล่น ไม่หายเมื่อเล่นใหม่)
 * @param {ProgressStorage} storage @param {Player} player @param {string} scenarioId */
export function hasPassed(storage, player, scenarioId) {
  return read(storage, player, scenarioId)?.everPassed ?? false
}

/** ระดับของโจทย์แรกที่ยังไม่ผ่านตามลำดับง่ายไปยาก (ป้าย "แนะนำ") หรือ null ถ้าผ่านครบ — ไม่ล็อกโจทย์ใด
 * @param {{ id: string, level: number }[]} scenarios @param {Set<string>} passedIds */
export function recommendedLevel(scenarios, passedIds) {
  const next = [...scenarios].sort((a, b) => a.level - b.level).find((s) => !passedIds.has(s.id))
  return next?.level ?? null
}

/** @param {ProgressStorage} storage @param {Player} player @param {string} scenarioId @returns {Saved | null} */
function read(storage, player, scenarioId) {
  const raw = storage.getItem(keyOf(player, scenarioId))
  if (!raw) return null
  try {
    const saved = JSON.parse(raw)
    return saved && typeof saved.run === "object" ? saved : null
  } catch {
    return null // ข้อมูลเสียไม่ขวางการเล่น — เริ่มการเล่นใหม่แทน
  }
}

/**
 * ผู้เล่นจาก query string ของหน้าเกม: ไม่มี token (`?t=`) หรืออ่าน token ไม่ได้ = โหมดฝึก
 * token คือ payload (JSON แบบ base64url) จุด ลายเซ็น — เกมอ่านแค่ email เพื่อแยกความคืบหน้า
 * และเก็บ token ไว้แนบตอนส่งผลรอบตรวจ
 * ไม่ได้เชื่อ token เป็นการยืนยันตัวตน (LMS ตรวจลายเซ็นตอนรับผล)
 * @param {string} search @returns {Player}
 */
export function playerFrom(search) {
  const token = new URLSearchParams(search).get("t")
  if (!token) return PRACTICE
  try {
    const b64 = token.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
    const { email } = JSON.parse(new TextDecoder().decode(bytes))
    return typeof email === "string" && email.includes("@") ? { email, token } : PRACTICE
  } catch {
    return PRACTICE
  }
}
