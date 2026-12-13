// เครื่องเล่น: การเล่นโจทย์หนึ่งข้อ ไม่ผูกกับ DOM — รับคำสั่งแบบผู้เล่น คืนสถานะใหม่
// สถานะเป็นข้อมูลล้วน (serialize ได้) เพื่อเก็บความคืบหน้าในภายหลัง

import { DIAGRAM_KINDS, checkBoard } from "./check.js"
import { REVEAL_AT, hintFor, revealFor } from "./hints.js"
import { pairSpot } from "./spot.js"

/**
 * @typedef {"actor"|"uc"|"include"|"extend"|"gen"|"not"|"offline"|"decoy"} CardKind
 * @typedef {"sort"|"diagram"} Stage  ด่านคัดการ์ด หรือด่านประกอบ diagram
 * @typedef {"actor"|"uc"|"include"|"extend"|"gen"|"not"|"offline"} SortBin  กล่องในด่านคัดการ์ด
 * @typedef {{ correct: boolean, bin: SortBin, rightBin: SortBin, why: string }} SortResult
 * @typedef {{ id: string, text: string, kind: CardKind, why: string, debatable?: string }} Card
 *   debatable: ข้อสังเกตของผู้ร่างว่าการ์ดนี้อาจถกเถียงได้อย่างไร ให้อาจารย์ตัดสินในตารางเฉลย (ไม่แสดงต่อ นศ.)
 * @typedef {"assoc"|"include"|"extend"|"gen"} LineType
 * @typedef {[string, string]} Pair
 * @typedef {{
 *   id: string, level: number, stages: "sort+diagram"|"diagram",
 *   title: string, system: string, story: string,
 *   items: Card[],
 *   key: { assoc: Pair[], include: Pair[], extend: Pair[], gen: Pair[], separateSessions: Pair[] },
 *   optional: { pieces: string[], lines: [LineType, string, string][] },
 *   hints?: Record<string, Partial<Record<MistakeKind, string>>>,
 *   scene?: Partial<import("./scene.js").Scene>
 * }} Scenario
 *   hints: คำใบ้เฉพาะโจทย์ ต่อตำแหน่ง → ชนิดจุดผิด (ทับคำใบ้กลาง)
 * @typedef {{ id: string, x: number, y: number }} Piece
 * @typedef {{ from: string, to: string, line: LineType }} Line
 * @typedef {"missing"|"extra"|"wrong-type"|"wrong-direction"|"wrong-place"} MistakeKind
 * @typedef {"actor"|"uc"|"part"|"decoy"|LineType} MistakeTopic  เรื่องของจุดผิด ใช้เลือกคำใบ้กลาง
 *   part = การ์ดส่วนที่ include/extend หรือชนิดย่อย; ชนิดเส้น = เส้นในเฉลย หรือเส้นที่ลาก (เกิน/ผิดที่)
 * @typedef {{ spot: string, kind: MistakeKind, label: string, topic: MistakeTopic, ends: string[] }} Mistake
 *   ends: id ของชิ้นที่เกี่ยวข้อง เรียงตามบทบาท (actor ก่อน หรือต้นทาง → ปลายทางของลูกศรในเฉลย)
 * @typedef {{ type: "hint"|"reveal", text: string }} Feedback
 * @typedef {Mistake & { feedback: Feedback }} CheckedMistake
 * @typedef {"optional"|"actor-to-extension"} SuggestionKind
 * @typedef {{ spot: string, kind: SuggestionKind, label: string }} Suggestion
 * @typedef {{ checkNo: number, passed: boolean, mistakes: CheckedMistake[], suggestions: Suggestion[] }} CheckResult
 * @typedef {{
 *   scenario: Scenario,
 *   runNo: number,
 *   pieces: Piece[],
 *   lines: Line[],
 *   checkNo: number,
 *   stage: Stage,
 *   sorted: Record<string, SortBin>,
 *   lastCheck: CheckResult | null,
 *   spotCounts: Record<string, number>,
 *   passed: boolean
 * }} RunState
 *   runNo: การเล่นครั้งที่เท่าไรของโจทย์นี้ (เริ่ม 1 และเพิ่มเมื่อเล่นใหม่)
 * @typedef {
 *   | { type: "place", id: string, x: number, y: number }
 *   | { type: "move", id: string, x: number, y: number }
 *   | { type: "remove", id: string }
 *   | { type: "connect", from: string, to: string, line: LineType }
 *   | { type: "set-line", from: string, to: string, line: LineType }
 *   | { type: "disconnect", from: string, to: string }
 *   | { type: "check" }
 *   | { type: "sort", id: string, bin: SortBin }
 *   | { type: "finish-sort" }
 *   | { type: "replay" }
 * } Command
 */

/** @type {SortBin[]} */
export const SORT_BINS = ["actor", "uc", "include", "extend", "gen", "not", "offline"]

/** โจทย์ระดับ 1–2 เริ่มด้วยด่านคัดการ์ด @param {Scenario} scenario */
export function hasSortStage(scenario) {
  return scenario.stages === "sort+diagram"
}

/** @param {Scenario} scenario @param {number} [runNo] @returns {RunState} */
export function startRun(scenario, runNo = 1) {
  const stage = hasSortStage(scenario) ? "sort" : "diagram"
  return { scenario, runNo, pieces: [], lines: [], stage, sorted: {}, checkNo: 0, lastCheck: null, spotCounts: {}, passed: false }
}

/** @param {RunState} state @param {Command} cmd @returns {RunState} */
export function apply(state, cmd) {
  // เล่นใหม่ได้หลังผ่านเท่านั้น: เริ่มการเล่นครั้งถัดไป ล้างกระดานและตัวนับทั้งหมด
  if (cmd.type === "replay") return state.passed ? startRun(state.scenario, state.runNo + 1) : state
  if (state.passed) return state // ผ่านแล้วการเล่นนี้จบ — เล่นซ้ำต้องเริ่มการเล่นใหม่
  if (state.stage === "sort") return applySort(state, cmd)
  switch (cmd.type) {
    case "place":
      if (!palette(state).includes(cmd.id)) return state
      return { ...state, pieces: [...state.pieces, { id: cmd.id, x: cmd.x, y: cmd.y }] }
    case "move":
      return { ...state, pieces: state.pieces.map((p) => (p.id === cmd.id ? { ...p, x: cmd.x, y: cmd.y } : p)) }
    case "remove":
      return {
        ...state,
        pieces: state.pieces.filter((p) => p.id !== cmd.id),
        lines: state.lines.filter((l) => l.from !== cmd.id && l.to !== cmd.id),
      }
    case "connect":
      if (cmd.from === cmd.to || state.lines.some((l) => samePair(l, cmd))) return state
      return { ...state, lines: [...state.lines, { from: cmd.from, to: cmd.to, line: cmd.line }] }
    case "set-line": // เลือกชนิดและทิศของเส้นที่ลากไว้แล้ว
      return { ...state, lines: state.lines.map((l) => (samePair(l, cmd) ? { from: cmd.from, to: cmd.to, line: cmd.line } : l)) }
    case "disconnect":
      return { ...state, lines: state.lines.filter((l) => !samePair(l, cmd)) }
    case "check": {
      const checkNo = state.checkNo + 1
      const { mistakes, suggestions } = checkBoard(state.scenario, state.pieces, state.lines)
      // นับสะสมต่อตำแหน่งทุกรอบตรวจ ไม่สนชนิดความผิด: ครั้งที่ 1–2 ได้คำใบ้ ครั้งที่ 3 ขึ้นไปได้เฉลยจุด
      const spotCounts = { ...state.spotCounts }
      const checked = mistakes.map((m) => {
        const times = (spotCounts[m.spot] = (spotCounts[m.spot] ?? 0) + 1)
        if (times < REVEAL_AT) return { ...m, feedback: hintFor(state.scenario, m) }
        return { ...m, feedback: revealFor(state.scenario, m) }
      })
      const result = { checkNo, passed: mistakes.length === 0, mistakes: checked, suggestions }
      return { ...state, checkNo, lastCheck: result, spotCounts, passed: result.passed }
    }
    default:
      return state
  }
}

/** ด่านคัดการ์ด: รับเฉพาะการคัดและการไปด่านถัดไป ไม่มีรอบตรวจ @param {RunState} state @param {Command} cmd @returns {RunState} */
function applySort(state, cmd) {
  if (cmd.type === "sort") {
    if (!state.scenario.items.some((c) => c.id === cmd.id) || !SORT_BINS.includes(cmd.bin)) return state
    return { ...state, sorted: { ...state.sorted, [cmd.id]: cmd.bin } }
  }
  // วางครบทุกใบก็ไปต่อได้ ไม่มีเกณฑ์คะแนน
  if (cmd.type === "finish-sort" && state.scenario.items.every((c) => c.id in state.sorted)) return { ...state, stage: "diagram" }
  return state
}

/** ผลของการ์ดหนึ่งใบในด่านคัดการ์ด (null ถ้ายังไม่ได้วาง) @param {RunState} state @param {string} id @returns {SortResult|null} */
export function sortResult(state, id) {
  const bin = state.sorted[id]
  const card = state.scenario.items.find((c) => c.id === id)
  if (!bin || !card) return null
  // โจทย์ที่มีด่านคัดการ์ดไม่มีการ์ดชนิด "decoy" ทุกใบจึงมีกล่องที่ถูก
  return { correct: bin === card.kind, bin, rightBin: /** @type {SortBin} */ (card.kind), why: card.why }
}

/**
 * ชุดชิ้นส่วนที่ยังไม่ได้วางบนกระดาน: หลังด่านคัดการ์ดมีเฉพาะชิ้นที่ถูก
 * ส่วนโจทย์ที่ไม่มีด่านคัดการ์ดมีการ์ดทุกใบ รวมการ์ดหลอก
 * @param {RunState} state @returns {string[]}
 */
export function palette(state) {
  const onBoard = new Set(state.pieces.map((p) => p.id))
  const sortedFirst = hasSortStage(state.scenario)
  return state.scenario.items
    .filter((c) => (!sortedFirst || DIAGRAM_KINDS.has(c.kind)) && !onBoard.has(c.id))
    .map((c) => c.id)
}

/** ตำแหน่งที่ได้เฉลยจุดไปแล้วในการเล่นนี้ (นับเป็น "จำนวนเฉลยจุดที่ใช้") @param {RunState} state */
export function revealedSpots(state) {
  return Object.keys(state.spotCounts).filter((spot) => state.spotCounts[spot] >= REVEAL_AT)
}

/** คู่ชิ้นเดียวกันโดยไม่สนทิศ @param {{from: string, to: string}} a @param {{from: string, to: string}} b */
function samePair(a, b) {
  return pairSpot(a.from, a.to) === pairSpot(b.from, b.to)
}
