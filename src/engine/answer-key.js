// ตัวตรวจเฉลย: หาจุดที่ไฟล์โจทย์อ้างถึงกันไม่ครบหรือซ้ำ ก่อนปล่อยโจทย์ให้ นศ. เล่น
// (ความถูกต้องของการเล่นตามเฉลย ตรวจด้วยการเล่นผ่านเครื่องเล่นใน test)

import { DIAGRAM_KINDS, LINE_TYPES } from "./check.js"
import { MISTAKE_NAMES } from "./names.js"
import { hasSortStage } from "./run.js"
import { parseSpot } from "./spot.js"

/** @typedef {import("./run.js").Scenario} Scenario */

/** ข้อความที่ถือว่าซ้ำกัน: ไม่สนช่องว่างหัวท้าย ช่องว่างซ้อน และตัวพิมพ์ @param {string} text */
const normalized = (text) => text.trim().replace(/\s+/g, " ").toLowerCase()

/**
 * ปัญหาของเฉลยในโจทย์หนึ่ง เป็นข้อความภาษาไทยที่บอกว่าต้องแก้ตรงไหน (ว่าง = ใช้ได้)
 * @param {Scenario} scenario @returns {string[]}
 */
export function keyProblems(scenario) {
  /** @type {string[]} */
  const problems = []
  const cards = new Map(scenario.items.map((c) => [c.id, c]))

  /** @type {Map<string, string>} */
  const textOwner = new Map()
  const seenIds = new Set()
  const sortsFirst = hasSortStage(scenario)
  for (const card of scenario.items) {
    if (seenIds.has(card.id)) problems.push(`การ์ด id "${card.id}" ซ้ำ`)
    seenIds.add(card.id)
    const text = normalized(card.text)
    const owner = textOwner.get(text)
    if (owner && owner !== card.id) problems.push(`การ์ด "${owner}" กับ "${card.id}" มีข้อความเดียวกัน: "${card.text.trim()}"`)
    else textOwner.set(text, card.id)
    if (card.kind === "decoy" && sortsFirst)
      problems.push(`การ์ด "${card.id}" เป็นการ์ดหลอก แต่โจทย์นี้มีด่านคัดการ์ดซึ่งไม่มีกล่องให้วาง (ใช้ชนิด not หรือ offline แทน)`)
  }

  /** @param {string} where @param {string} id */
  const onDiagram = (where, id) => {
    const card = cards.get(id)
    if (!card) problems.push(`${where}: ไม่มีการ์ด id "${id}"`)
    else if (!DIAGRAM_KINDS.has(card.kind)) problems.push(`${where}: การ์ด "${id}" เป็น ${card.kind} ซึ่งไม่ควรอยู่บน diagram`)
  }

  for (const line of [...LINE_TYPES, /** @type {const} */ ("separateSessions")])
    for (const [from, to] of scenario.key[line] ?? []) for (const id of [from, to]) onDiagram(`เส้น ${line} ${from} → ${to} ในเฉลย`, id)
  for (const id of scenario.optional.pieces) onDiagram("ชิ้นทางเลือก", id)
  for (const [line, from, to] of scenario.optional.lines) for (const id of [from, to]) onDiagram(`เส้นทางเลือก ${line} ${from} → ${to}`, id)

  for (const [spot, byKind] of Object.entries(scenario.hints ?? {})) {
    const ids = parseSpot(spot)
    if (!ids) problems.push(`คำใบ้เฉพาะโจทย์ "${spot}": เขียนตำแหน่งผิดรูปแบบ (ดูตัวอย่างจากคำใบ้ข้ออื่นในไฟล์)`)
    else for (const id of ids) if (!cards.has(id)) problems.push(`คำใบ้เฉพาะโจทย์ "${spot}": ไม่มีการ์ด id "${id}"`)
    for (const kind of Object.keys(byKind))
      if (!(kind in MISTAKE_NAMES)) problems.push(`คำใบ้เฉพาะโจทย์ "${spot}": ไม่มีชนิดจุดผิด "${kind}"`)
  }

  for (const id of Object.keys(scenario.scene?.outfits ?? {}))
    if (cards.get(id)?.kind !== "actor") problems.push(`ชุดของ actor ในฉาก: "${id}" ไม่ใช่การ์ด actor`)

  return problems
}
