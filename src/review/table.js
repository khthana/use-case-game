// ตารางเฉลยอ่านง่าย (Markdown) ให้อาจารย์ตรวจเฉลยของโจทย์โดยไม่ต้องอ่าน JSON

import { keyProblems } from "../engine/answer-key.js"
import { shapeOf } from "../engine/check.js"
import { MISTAKE_NAMES, SORT_BIN_NAMES } from "../engine/names.js"
import { spotPieces } from "../engine/spot.js"

/** @typedef {import("../engine/run.js").Scenario} Scenario */
/** @typedef {import("../engine/run.js").Card} Card */
/** @typedef {import("../engine/run.js").MistakeKind} MistakeKind */

const NONE = "—"

/** @param {Scenario} scenario @returns {string} */
export function reviewTable(scenario) {
  const text = (/** @type {string} */ id) => scenario.items.find((c) => c.id === id)?.text ?? id
  const names = (/** @type {string[]} */ ids) => ids.map(text).join(", ")
  const { assoc, include, extend, gen } = scenario.key
  const optionalPieces = new Set(scenario.optional.pieces)

  /** ชนิดของการ์ดพร้อมความสัมพันธ์ในเฉลย @param {Card} card */
  const role = (card) => {
    if (card.kind === "decoy") return "การ์ดหลอก"
    const name = SORT_BIN_NAMES[card.kind][0]
    /** @param {[string, string][]} pairs @param {0|1} self */
    const others = (pairs, self) => pairs.filter((p) => p[self] === card.id).map((p) => p[1 - self])
    const related = {
      actor: others(assoc, 0).length ? `ต่อกับ ${names(others(assoc, 0))}` : "",
      uc: others(assoc, 1).length ? `actor: ${names(others(assoc, 1))}` : "",
      include: others(include, 1).length ? `ของ ${names(others(include, 1))}` : "",
      extend: others(extend, 0).length ? `ของ ${names(others(extend, 0))}` : "",
      gen: others(gen, 0).length ? `ของ ${names(others(gen, 0))}` : "",
      not: "",
      offline: "",
    }[card.kind]
    // R13: use case ที่เฉลยกำหนดให้เกิดแยกครั้งกัน จึงห้ามโยงกันด้วย «include»/«extend»
    const apart = scenario.key.separateSessions.flatMap(([a, b]) => (a === card.id ? [b] : b === card.id ? [a] : []))
    const separate = apart.length ? ` · เกิดแยกครั้งกับ ${names(apart)}` : ""
    if (!related) return name + separate
    return (card.kind === "actor" || card.kind === "uc" ? `${name} · ${related}` : `${name} ${related}`) + separate
  }

  /** ทางเลือกที่เฉลยยอมรับของการ์ด: ไม่ใส่ชิ้นนี้ หรือไม่ลากเส้นทางเลือกที่ออกจากชิ้นนี้ @param {Card} card */
  const accepted = (card) => {
    const options = optionalPieces.has(card.id) ? ["ไม่ใส่ก็ผ่าน"] : []
    for (const [line, from, to] of scenario.optional.lines)
      if (from === card.id || to === card.id) options.push(`ไม่ลากเส้น ${line} ระหว่าง ${text(from)} กับ ${text(to)} ก็ผ่าน`)
    return options.join(" · ") || NONE
  }

  /** ชื่อการ์ดในตำแหน่ง โดยให้ actor ขึ้นก่อนเหมือนในข้อความจุดผิด @param {string} spot */
  const spotLabel = (spot) => {
    const ids = spotPieces(spot)
    if (ids.length === 2 && shapeOf(scenario, ids[1]) === "actor" && shapeOf(scenario, ids[0]) !== "actor") ids.reverse()
    return ids.map(text).join(" – ")
  }

  const problems = keyProblems(scenario)
  const level = `ระดับ ${scenario.level}`
  return [
    `# ตารางเฉลย: ${scenario.title} (${level})`,
    "",
    ...(problems.length ? ["> **ต้องแก้ก่อน:** เฉลยนี้มีจุดที่อ้างถึงกันไม่ครบ", ...problems.map((p) => `> - ${p}`), ""] : []),
    "## การ์ด",
    "",
    "ตรวจด้วยตาเพิ่ม (เครื่องตรวจไม่ได้): ไม่มีการ์ดสองใบที่ถูกเท่ากัน เช่น แบบรวมกับแบบแยกของงานเดียวกัน และการ์ดที่ไม่ควรอยู่บน diagram ต้องผิดชัดเจน",
    "",
    "| การ์ด | เป็นอะไร | เหตุผล | ทางเลือกที่ยอมรับ | อาจถกเถียงได้? |",
    "| --- | --- | --- | --- | --- |",
    ...scenario.items.map((c) => tableRow([c.text, role(c), c.why, accepted(c), c.debatable || NONE])),
    "",
    "## คำใบ้เฉพาะโจทย์",
    "",
    "| ตำแหน่ง | เมื่อ | คำใบ้เฉพาะโจทย์ |",
    "| --- | --- | --- |",
    ...Object.entries(scenario.hints ?? {}).flatMap(([spot, byKind]) =>
      Object.entries(byKind).map(([kind, hint]) =>
        tableRow([spotLabel(spot), MISTAKE_NAMES[/** @type {MistakeKind} */ (kind)] ?? kind, hint ?? ""]),
      ),
    ),
    "",
  ].join("\n")
}

/** แถวของตาราง Markdown: ขีดตั้งและขึ้นบรรทัดใหม่ในข้อความไม่ทำให้ตารางเพี้ยน @param {string[]} cells */
function tableRow(cells) {
  return `| ${cells.map((c) => c.replaceAll("|", "\\|").replace(/\s*\n\s*/g, " ")).join(" | ")} |`
}
