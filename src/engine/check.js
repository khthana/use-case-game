// ตัวตรวจ: เทียบกระดานกับเฉลย คืนรายการจุดผิด (ศัพท์ตาม CONTEXT.md)

import { pairSpot, pieceSpot } from "./spot.js"

/** @typedef {import("./run.js").Scenario} Scenario */
/** @typedef {import("./run.js").Piece} Piece */
/** @typedef {import("./run.js").Line} Line */
/** @typedef {import("./run.js").Mistake} Mistake */

/** ชนิดการ์ดที่ควรอยู่บน diagram */
export const DIAGRAM_KINDS = new Set(["actor", "uc", "include", "extend", "gen"])

/**
 * @param {Scenario} scenario
 * @param {Piece[]} pieces
 * @param {Line[]} lines
 * @returns {Mistake[]}
 */
export function findMistakes(scenario, pieces, lines) {
  const onBoard = new Set(pieces.map((p) => p.id))
  const optional = new Set(scenario.optional.pieces)
  const cardText = (/** @type {string} */ id) => scenario.items.find((c) => c.id === id)?.text ?? id
  const pairLabel = (/** @type {string} */ a, /** @type {string} */ b) => `${cardText(a)} – ${cardText(b)}`
  /** @type {Mistake[]} */
  const mistakes = []

  for (const card of scenario.items) {
    const belongs = DIAGRAM_KINDS.has(card.kind)
    if (belongs && !optional.has(card.id) && !onBoard.has(card.id))
      mistakes.push({ spot: pieceSpot(card.id), kind: "missing", label: card.text })
    if (!belongs && onBoard.has(card.id)) mistakes.push({ spot: pieceSpot(card.id), kind: "extra", label: card.text })
  }

  const drawn = new Set(lines.map((l) => pairSpot(l.from, l.to)))
  for (const [a, b] of scenario.key.assoc) {
    if (!onBoard.has(a) || !onBoard.has(b)) continue // ชิ้นที่ขาดถูกแจ้งแล้ว ไม่แจ้งเส้นซ้ำ
    const spot = pairSpot(a, b)
    if (!drawn.has(spot)) mistakes.push({ spot, kind: "missing", label: pairLabel(a, b) })
  }

  const expected = new Set(scenario.key.assoc.map(([a, b]) => pairSpot(a, b)))
  for (const l of lines) {
    const spot = pairSpot(l.from, l.to)
    if (!expected.has(spot)) mistakes.push({ spot, kind: "extra", label: pairLabel(l.from, l.to) })
  }
  return mistakes
}
