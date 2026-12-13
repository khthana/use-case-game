import { describe, expect, it } from "vitest"
import quiz from "../quiz/pre-post-test.json"

// ข้อสอบ Pre/Post-test (#15) สำหรับนำเข้าระบบ Pre/Post-test ของ CE-CodeClass:
// ตรงกับกฎของตัวนำเข้า (มี title, ทุกข้อมีคำถาม ตัวเลือกมีตัวอักษร และมีข้อถูกข้อเดียว)
// และกฎของเราเอง: 10–12 ข้อ ครบทุกหัวข้อ ทุกข้อมีเหตุผล และไม่ใช้ระบบของโจทย์ใดในเกม
const TOPICS = ["ขนาดของ use case", "Actor", "«include»", "«extend»", "Generalization", "ทิศลูกศร"]

/** ทุกโจทย์ในเกม ไม่ต้องแก้ไฟล์นี้เมื่อเพิ่มโจทย์ */
const scenarios = Object.values(
  /** @type {Record<string, { title: string, system: string }>} */ (
    import.meta.glob("../scenarios/*.json", { eager: true, import: "default" })
  )
).filter((s) => s.system)

/** @param {(typeof quiz.questions)[number]} q */
const textOf = (q) => [q.prompt, q.code ?? "", ...q.choices.map((c) => c.text), q.feedback].join("\n")

describe("ข้อสอบ Pre/Post-test", () => {
  it("มีชื่อ คำอธิบาย และ 10–12 ข้อเรียงตามเลขข้อ", () => {
    expect(quiz.title).toBeTruthy()
    expect(quiz.description).toBeTruthy()
    expect(quiz.questions.length).toBeGreaterThanOrEqual(10)
    expect(quiz.questions.length).toBeLessThanOrEqual(12)
    expect(quiz.questions.map((q) => q.no)).toEqual(quiz.questions.map((_, i) => i + 1))
  })

  it.each(quiz.questions.map((q) => [q.no, q]))("ข้อ %i: มีคำถาม ตัวเลือก A–D ที่ถูกข้อเดียว และเหตุผล", (_, q) => {
    expect(q.prompt.trim()).toBeTruthy()
    expect(q.choices.map((c) => c.letter)).toEqual(["A", "B", "C", "D"])
    for (const c of q.choices) expect(c.text.trim()).toBeTruthy()
    expect(new Set(q.choices.map((c) => c.text)).size).toBe(4)
    const correct = q.choices.filter((c) => c.correct === true)
    expect(correct).toHaveLength(1)
    // เหตุผลบอกข้อที่ถูก จึงอ่านเข้าใจได้เองในรายงาน
    expect(q.feedback).toContain(`คำตอบที่ถูกคือ ${correct[0].letter}`)
  })

  it("ครบทุกหัวข้อ", () => {
    expect(new Set(quiz.questions.map((q) => q.topic))).toEqual(new Set(TOPICS))
  })

  it("ข้อที่ถูกกระจายไปทุกตัวอักษร", () => {
    const letters = quiz.questions.map((q) => q.choices.find((c) => c.correct)?.letter)
    for (const letter of ["A", "B", "C", "D"]) expect(letters.filter((l) => l === letter).length).toBeGreaterThanOrEqual(2)
  })

  it("ไม่ใช้ระบบของโจทย์ใดในเกม", () => {
    expect(scenarios.length).toBeGreaterThanOrEqual(4)
    // คำของโลกในโจทย์ที่ชื่อโจทย์ไม่ได้บอกตรง ๆ
    const words = ["คลินิก", "ขนม", "รับเลี้ยงสัตว์", "โรงพยาบาล", "ผู้ป่วย", "แพทย์", "พยาบาล", "สัตว์"]
    for (const q of quiz.questions) {
      for (const banned of [...scenarios.flatMap((s) => [s.title, s.system]), ...words]) {
        expect(textOf(q), `ข้อ ${q.no}`).not.toContain(banned)
      }
    }
  })
})
