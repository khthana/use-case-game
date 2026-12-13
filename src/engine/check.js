// ตัวตรวจ: เทียบกระดานกับเฉลย คืนรายการจุดผิดและข้อแนะนำ (ศัพท์ตาม CONTEXT.md)

import { insideBoundary } from "./board.js"
import { pairSpot, pieceSpot } from "./spot.js"

/** @typedef {import("./run.js").Scenario} Scenario */
/** @typedef {import("./run.js").Piece} Piece */
/** @typedef {import("./run.js").Line} Line */
/** @typedef {import("./run.js").Mistake} Mistake */
/** @typedef {import("./run.js").LineType} LineType */
/** @typedef {import("./run.js").MistakeKind} MistakeKind */
/** @typedef {import("./run.js").Card} Card */
/** @typedef {import("./run.js").Suggestion} Suggestion */

/** ชนิดเส้นทั้งหมดในเฉลย @type {LineType[]} */
export const LINE_TYPES = ["assoc", "include", "extend", "gen"]

/** ชนิดการ์ดที่ควรอยู่บน diagram */
export const DIAGRAM_KINDS = new Set(["actor", "uc", "include", "extend", "gen"])

/**
 * รูปทรงของชิ้นบนกระดาน: actor (อยู่นอกกรอบ) หรือ use case (อยู่ในกรอบ)
 * ชนิดย่อย (Generalization) มีรูปทรงตามแม่ของมัน
 * @param {Scenario} scenario @param {string} id @returns {"actor"|"uc"}
 */
export function shapeOf(scenario, id) {
  // จำกัดความลึกไว้กันเฉลยที่ Generalization วนเป็นวง
  for (let cur = id, depth = 0; depth < scenario.items.length; depth++) {
    const card = scenario.items.find((c) => c.id === cur)
    if (card?.kind === "actor") return "actor"
    const parent = scenario.key.gen.find(([child]) => child === cur)?.[1]
    if (card?.kind !== "gen" || !parent) return "uc"
    cur = parent
  }
  return "uc"
}

/**
 * @param {Scenario} scenario
 * @param {Piece[]} pieces
 * @param {Line[]} lines
 * @returns {{ mistakes: Mistake[], suggestions: Suggestion[] }}
 */
export function checkBoard(scenario, pieces, lines) {
  const cards = new Map(scenario.items.map((c) => [c.id, c]))
  const onBoard = new Set(pieces.map((p) => p.id))
  const optional = new Set(scenario.optional.pieces)
  const cardText = (/** @type {string} */ id) => cards.get(id)?.text ?? id
  const pairLabel = (/** @type {string} */ a, /** @type {string} */ b) => `${cardText(a)} – ${cardText(b)}`
  /** @type {Mistake[]} */
  const mistakes = []
  /** @type {Suggestion[]} */
  const suggestions = []

  /** จุดผิดที่ชิ้นหนึ่ง @param {MistakeKind} kind @param {Card} card @returns {Mistake} */
  const atPiece = (kind, card) => ({
    spot: pieceSpot(card.id),
    kind,
    label: card.text,
    topic: !DIAGRAM_KINDS.has(card.kind) ? "decoy" : shapeOf(scenario, card.id) === "actor" ? "actor" : card.kind === "uc" ? "uc" : "part",
    ends: [card.id],
  })
  /** จุดผิดที่คู่ชิ้น — ends เรียงตามบทบาท (actor ก่อน, หรือต้นทาง→ปลายทางของลูกศร) @param {MistakeKind} kind @param {Line} l @returns {Mistake} */
  const atPair = (kind, l) => {
    const ends = l.line === "assoc" && shapeOf(scenario, l.to) === "actor" ? [l.to, l.from] : [l.from, l.to]
    return { spot: pairSpot(l.from, l.to), kind, label: pairLabel(l.from, l.to), topic: l.line, ends }
  }

  for (const card of scenario.items) {
    const belongs = DIAGRAM_KINDS.has(card.kind)
    if (belongs && !onBoard.has(card.id)) {
      if (optional.has(card.id)) suggestions.push({ spot: pieceSpot(card.id), label: card.text, kind: "optional" })
      else mistakes.push(atPiece("missing", card))
    }
    if (!belongs && onBoard.has(card.id)) mistakes.push(atPiece("extra", card))
  }

  for (const p of pieces) {
    const card = cards.get(p.id)
    if (!card || !DIAGRAM_KINDS.has(card.kind)) continue
    if (insideBoundary(p) !== (shapeOf(scenario, p.id) === "uc")) mistakes.push(atPiece("wrong-place", card))
  }

  /** เส้นในเฉลย ระบุด้วยตำแหน่งของคู่ @type {Map<string, {line: LineType, from: string, to: string, optional: boolean}>} */
  const keyLines = new Map()
  for (const line of LINE_TYPES)
    for (const [from, to] of scenario.key[line]) keyLines.set(pairSpot(from, to), { line, from, to, optional: false })
  for (const [line, from, to] of scenario.optional.lines) {
    const spot = pairSpot(from, to)
    if (!keyLines.has(spot)) keyLines.set(spot, { line, from, to, optional: true }) // เส้นบังคับไม่ถูกลดเป็นทางเลือก
  }

  const drawn = new Set(lines.map((l) => pairSpot(l.from, l.to)))
  for (const [spot, k] of keyLines) {
    if (!onBoard.has(k.from) || !onBoard.has(k.to)) continue // ชิ้นที่ขาดถูกแจ้งแล้ว ไม่แจ้งเส้นซ้ำ
    if (drawn.has(spot)) continue
    if (k.optional) suggestions.push({ spot, kind: "optional", label: pairLabel(k.from, k.to) })
    else mistakes.push(atPair("missing", k))
  }

  for (const l of lines) {
    const spot = pairSpot(l.from, l.to)
    const k = keyLines.get(spot)
    if (!k && actorToExtension(l)) suggestions.push({ spot, kind: "actor-to-extension", label: pairLabel(l.from, l.to) })
    else if (!k) mistakes.push(atPair(misplaced(l) ? "wrong-place" : "extra", l))
    else if (k.line !== l.line) mistakes.push(atPair("wrong-type", k))
    else if (l.line !== "assoc" && l.from !== k.from) mistakes.push(atPair("wrong-direction", k))
  }
  return { mistakes, suggestions }

  /** actor ควรต่อกับ use case หลัก ไม่ใช่ส่วนที่ extend โดยตรง (R15, HEURISTIC) @param {Line} l */
  function actorToExtension(l) {
    const ends = [l.from, l.to]
    return (
      l.line === "assoc" &&
      ends.some((id) => shapeOf(scenario, id) === "actor") &&
      ends.some((id) => cards.get(id)?.kind === "extend")
    )
  }

  /** เส้นที่ใช้ไม่ได้ระหว่างชิ้นรูปทรงนี้ ไม่ว่าเฉลยจะเป็นอย่างไร @param {Line} l */
  function misplaced(l) {
    const a = shapeOf(scenario, l.from)
    const b = shapeOf(scenario, l.to)
    if (l.line === "assoc") return a === b // เส้นธรรมดาต้องต่อ actor กับ use case
    if (l.line === "gen") return a !== b // ชนิดย่อยต้องเป็นรูปทรงเดียวกับแม่
    return a === "actor" || b === "actor" // «include»/«extend» ใช้ระหว่าง use case เท่านั้น
  }
}
