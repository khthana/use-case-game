// เครื่องเล่น: การเล่นโจทย์หนึ่งข้อ ไม่ผูกกับ DOM — รับคำสั่งแบบผู้เล่น คืนสถานะใหม่
// สถานะเป็นข้อมูลล้วน (serialize ได้) เพื่อเก็บความคืบหน้าในภายหลัง

import { checkBoard } from "./check.js"
import { pairSpot } from "./spot.js"

/**
 * @typedef {"actor"|"uc"|"include"|"extend"|"gen"|"not"|"offline"|"decoy"} CardKind
 * @typedef {{ id: string, text: string, kind: CardKind, why: string }} Card
 * @typedef {"assoc"|"include"|"extend"|"gen"} LineType
 * @typedef {[string, string]} Pair
 * @typedef {{
 *   id: string, level: number, stages: "sort+diagram"|"diagram",
 *   title: string, system: string, story: string,
 *   items: Card[],
 *   key: { assoc: Pair[], include: Pair[], extend: Pair[], gen: Pair[], separateSessions: Pair[] },
 *   optional: { pieces: string[], lines: [LineType, string, string][] }
 * }} Scenario
 * @typedef {{ id: string, x: number, y: number }} Piece
 * @typedef {{ from: string, to: string, line: LineType }} Line
 * @typedef {"missing"|"extra"|"wrong-type"|"wrong-direction"|"wrong-place"} MistakeKind
 * @typedef {{ spot: string, kind: MistakeKind, label: string }} Mistake
 * @typedef {"optional"|"actor-to-extension"} SuggestionKind
 * @typedef {{ spot: string, kind: SuggestionKind, label: string }} Suggestion
 * @typedef {{ checkNo: number, passed: boolean, mistakes: Mistake[], suggestions: Suggestion[] }} CheckResult
 * @typedef {{
 *   scenario: Scenario,
 *   pieces: Piece[],
 *   lines: Line[],
 *   checkNo: number,
 *   lastCheck: CheckResult | null,
 *   passed: boolean
 * }} RunState
 * @typedef {
 *   | { type: "place", id: string, x: number, y: number }
 *   | { type: "move", id: string, x: number, y: number }
 *   | { type: "remove", id: string }
 *   | { type: "connect", from: string, to: string, line: LineType }
 *   | { type: "set-line", from: string, to: string, line: LineType }
 *   | { type: "disconnect", from: string, to: string }
 *   | { type: "check" }
 * } Command
 */

/** @param {Scenario} scenario @returns {RunState} */
export function startRun(scenario) {
  return { scenario, pieces: [], lines: [], checkNo: 0, lastCheck: null, passed: false }
}

/** @param {RunState} state @param {Command} cmd @returns {RunState} */
export function apply(state, cmd) {
  if (state.passed) return state // ผ่านแล้วการเล่นนี้จบ — เล่นซ้ำต้องเริ่มการเล่นใหม่
  switch (cmd.type) {
    case "place":
      if (!state.scenario.items.some((c) => c.id === cmd.id)) return state
      if (state.pieces.some((p) => p.id === cmd.id)) return state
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
      const result = { checkNo, passed: mistakes.length === 0, mistakes, suggestions }
      return { ...state, checkNo, lastCheck: result, passed: result.passed }
    }
    default:
      return state
  }
}

/** คู่ชิ้นเดียวกันโดยไม่สนทิศ @param {{from: string, to: string}} a @param {{from: string, to: string}} b */
function samePair(a, b) {
  return pairSpot(a.from, a.to) === pairSpot(b.from, b.to)
}
