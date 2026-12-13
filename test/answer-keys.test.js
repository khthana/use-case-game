/// <reference types="vite/client" />
// ความสอดคล้องของเฉลยทุกโจทย์: เล่นทุกไฟล์โจทย์ผ่านเครื่องเล่นก่อนปล่อยให้ นศ. เล่น
import { describe, expect, it } from "vitest"
import { keyProblems } from "../src/engine/answer-key.js"
import catalog from "../scenarios/index.json"
import { DIAGRAM_KINDS, LINE_TYPES, shapeOf } from "../src/engine/check.js"
import { pieceSpot } from "../src/engine/spot.js"
import { apply, startRun } from "../src/engine/run.js"
import { INSIDE, OUTSIDE, clinic, connect } from "./fixtures.js"

/** @typedef {import("../src/engine/run.js").Scenario} Scenario */
/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").LineType} LineType */

const files = import.meta.glob("../scenarios/*.json", { eager: true, import: "default" })
/** ไฟล์โจทย์ทุกไฟล์ (ยกเว้นรายการโจทย์) @type {[string, Scenario][]} */
const scenarios = Object.entries(files)
  .filter(([path]) => !path.endsWith("/index.json"))
  .map(([path, json]) => [path.split("/").pop() ?? path, /** @type {Scenario} */ (json)])

/** ข้ามด่านคัดการ์ดเพื่อให้ชุดชิ้นส่วนมีการ์ดทุกใบ @param {Scenario} s @returns {Scenario} */
const diagramOnly = (s) => ({ ...s, stages: "diagram" })

/** วางชิ้นตามรูปทรงในเฉลย: actor นอกกรอบระบบ ที่เหลือในกรอบ @param {Scenario} s @param {string} id @returns {Command} */
const place = (s, id) => ({ type: "place", id, ...(shapeOf(s, id) === "actor" ? OUTSIDE : INSIDE) })

/** คำสั่งวาด diagram ตามเฉลย @param {Scenario} s @param {{ withOptional: boolean }} opts @returns {Command[]} */
function keyDiagram(s, { withOptional }) {
  const skip = new Set(withOptional ? [] : s.optional.pieces)
  const pieces = s.items.filter((c) => DIAGRAM_KINDS.has(c.kind) && !skip.has(c.id)).map((c) => place(s, c.id))
  /** @type {[LineType, string, string][]} */
  const lines = []
  for (const line of LINE_TYPES)
    for (const [from, to] of s.key[line]) lines.push([line, from, to])
  if (withOptional) lines.push(...s.optional.lines)
  const connects = lines
    .filter(([, from, to]) => !skip.has(from) && !skip.has(to))
    .map(([line, from, to]) => connect(from, to, line))
  return [...pieces, ...connects]
}

/** @param {Scenario} s @param {Command[]} commands */
const checkAfter = (s, commands) => [...commands, /** @type {Command} */ ({ type: "check" })].reduce(apply, startRun(s)).lastCheck

it("ทุกไฟล์โจทย์อยู่ในรายการโจทย์ (ตารางเฉลยสร้างจากรายการนี้)", () => {
  const listed = catalog.flatMap((entry) => ("file" in entry ? [entry.file] : []))
  expect(scenarios.map(([file]) => file).sort()).toEqual(listed.sort())
})

describe.each(scenarios)("เฉลยของ %s", (_file, scenario) => {
  const s = diagramOnly(scenario)

  it("วางตามเฉลยครบ รวมชิ้นและเส้นทางเลือก → ผ่าน จุดผิดศูนย์", () => {
    const result = checkAfter(s, keyDiagram(s, { withOptional: true }))
    expect(result?.mistakes).toEqual([])
    expect(result?.passed).toBe(true)
  })

  it("ตัดชิ้นและเส้นทางเลือกออก → ยังผ่าน", () => {
    const result = checkAfter(s, keyDiagram(s, { withOptional: false }))
    expect(result?.mistakes).toEqual([])
    expect(result?.passed).toBe(true)
  })

  it("วางการ์ดที่ไม่ควรอยู่บน diagram ทีละใบ → เป็นจุดผิดชนิดเกินที่การ์ดนั้น", () => {
    const full = keyDiagram(s, { withOptional: true })
    const outsiders = s.items.filter((c) => !DIAGRAM_KINDS.has(c.kind))
    expect(outsiders.length, "ทุกโจทย์ควรมีการ์ดที่ไม่ควรอยู่บน diagram").toBeGreaterThan(0)
    for (const card of outsiders) {
      const mistakes = checkAfter(s, [...full, place(s, card.id)])?.mistakes ?? []
      expect(mistakes.map((m) => [m.spot, m.kind]), card.id).toEqual([[pieceSpot(card.id), "extra"]])
    }
  })

  it("ทุก id ที่อ้างในเฉลยและคำใบ้มีอยู่จริง และไม่มีการ์ด id หรือข้อความซ้ำ", () => {
    expect(keyProblems(scenario)).toEqual([])
  })
})

describe("ตัวตรวจเฉลยจับเฉลยที่พังได้", () => {
  it("แจ้ง id ที่ไม่มีอยู่จริงในเส้นของเฉลย ชิ้นทางเลือก และคำใบ้เฉพาะโจทย์", () => {
    /** @type {Scenario} */
    const broken = {
      ...clinic,
      key: { ...clinic.key, assoc: [...clinic.key.assoc, ["pt", "ghost"]] },
      optional: { pieces: ["phantom"], lines: [["include", "book", "nowhere"]] },
      // ไฟล์ JSON ที่เขียนผิดอาจมีชนิดจุดผิดที่ไม่มีจริง
      hints: /** @type {Scenario["hints"]} */ (/** @type {unknown} */ ({ "pair:book|ufo": { missing: "?" }, "piece:pt": { "wrong-colour": "?" }, "spot-typo": { missing: "?" } })),
    }
    const problems = keyProblems(broken).join("\n")
    for (const word of ["ghost", "phantom", "nowhere", "ufo", "wrong-colour", "spot-typo"]) expect(problems).toContain(word)
  })

  it("แจ้งการ์ดที่ id ซ้ำ หรือข้อความซ้ำกัน (ไม่สนช่องว่างและตัวพิมพ์)", () => {
    const book = clinic.items.find((c) => c.id === "book")
    if (!book) throw new Error("clinic ต้องมี book")
    /** @type {Scenario} */
    const twice = { ...clinic, items: [...clinic.items, { ...book }, { ...book, id: "book2", text: ` ${book.text}  ` }] }
    const problems = keyProblems(twice).join("\n")
    expect(problems).toContain('id "book" ซ้ำ')
    expect(problems).toContain("book2")
  })

  it("แจ้งการ์ดหลอกในโจทย์ที่มีด่านคัดการ์ด เพราะไม่มีกล่องให้วาง", () => {
    /** @type {Scenario} */
    const withDecoy = { ...clinic, items: [...clinic.items, { id: "fake", text: "การ์ดหลอกทดสอบ", kind: "decoy", why: "-" }] }
    expect(keyProblems(withDecoy).join("\n")).toContain("fake")
    expect(keyProblems({ ...withDecoy, stages: "diagram" })).toEqual([])
  })

  it("แจ้งเส้นในเฉลยที่ต่อการ์ดซึ่งไม่ควรอยู่บน diagram", () => {
    /** @type {Scenario} */
    const bad = { ...clinic, key: { ...clinic.key, assoc: [...clinic.key.assoc, ["pt", "sys"]] } }
    expect(keyProblems(bad).join("\n")).toContain("sys")
  })
})
