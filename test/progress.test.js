import { describe, expect, it } from "vitest"
import catalog from "../scenarios/index.json"
import { hasPassed, loadRun, memoryStorage, playerFrom, PRACTICE, recommendedLevel, saveRun } from "../src/engine/progress.js"
import { apply, startRun } from "../src/engine/run.js"
import { basicClinic, clinic, clinicDiagramOnly, connect, fullDiagram, place } from "./fixtures.js"

/** @typedef {import("../src/engine/run.js").Command} Command */
/** @typedef {import("../src/engine/run.js").RunState} RunState */

/** @param {Command[]} commands @param {RunState} [from] */
const play = (commands, from = startRun(basicClinic)) => commands.reduce(apply, from)
/** @type {Command} */
const CHECK = { type: "check" }
const ANNA = { email: "anna@kmitl.ac.th", token: "anna.sig" }

describe("ความคืบหน้า", () => {
  it("บันทึกแล้วเปิดใหม่ได้สถานะเดิมทุกอย่าง (กระดาน ตัวนับต่อตำแหน่ง รอบตรวจ ผลรอบล่าสุด)", () => {
    const storage = memoryStorage()
    const run = play([place("pt"), place("book"), connect("book", "pt"), CHECK, place("btn"), CHECK])
    saveRun(storage, ANNA, run)

    expect(loadRun(storage, ANNA, basicClinic)).toEqual(run)
  })

  it("บันทึกระหว่างด่านคัดการ์ดแล้วเปิดใหม่ได้การ์ดที่คัดไว้เดิม", () => {
    const storage = memoryStorage()
    const sorting = play([{ type: "sort", id: "btn", bin: "uc" }, { type: "sort", id: "pt", bin: "actor" }], startRun(clinic))
    saveRun(storage, ANNA, sorting)

    const loaded = loadRun(storage, ANNA, clinic)
    expect(loaded.stage).toBe("sort")
    expect(loaded.sorted).toEqual({ btn: "uc", pt: "actor" })
  })

  it("ข้อมูลที่บันทึกเสียไม่ขวางการเล่น — ได้การเล่นใหม่แทน", () => {
    const storage = memoryStorage()
    storage.setItem("usecase-game:email:anna@kmitl.ac.th:clinic", "{เสีย")
    expect(loadRun(storage, ANNA, basicClinic)).toEqual(startRun(basicClinic))
    expect(hasPassed(storage, ANNA, "clinic")).toBe(false)
  })

  it("ยังไม่เคยเล่นได้การเล่นใหม่ครั้งที่ 1", () => {
    const loaded = loadRun(memoryStorage(), ANNA, basicClinic)
    expect(loaded).toEqual(startRun(basicClinic))
    expect(loaded.runNo).toBe(1)
  })

  it("ความคืบหน้าแยกตาม email — เพื่อนที่ใช้เครื่องเดียวกันไม่ทับกัน", () => {
    const storage = memoryStorage()
    const annaRun = play([place("pt"), CHECK])
    saveRun(storage, ANNA, annaRun)
    saveRun(storage, { email: "ben@kmitl.ac.th", token: "ben.sig" }, play([place("dr")]))

    expect(loadRun(storage, ANNA, basicClinic)).toEqual(annaRun)
    expect(loadRun(storage, { email: "ben@kmitl.ac.th", token: "ben.sig" }, basicClinic).pieces.map((p) => p.id)).toEqual(["dr"])
  })

  it("โหมดฝึกเก็บแยก และไม่ย้ายไปนับรวมกับ email ใดภายหลัง", () => {
    const storage = memoryStorage()
    const practiced = play([place("pt"), CHECK])
    saveRun(storage, PRACTICE, practiced)

    expect(loadRun(storage, PRACTICE, basicClinic)).toEqual(practiced)
    expect(loadRun(storage, ANNA, basicClinic)).toEqual(startRun(basicClinic))
    expect(loadRun(storage, { email: "practice", token: "x.sig" }, basicClinic)).toEqual(startRun(basicClinic))
  })

  it("แต่ละโจทย์เก็บแยกกัน", () => {
    const storage = memoryStorage()
    saveRun(storage, ANNA, play([place("pt")]))
    const other = { ...basicClinic, id: "shop" }
    expect(loadRun(storage, ANNA, other)).toEqual(startRun(other))
  })
})

/** @type {Command} */
const REPLAY = { type: "replay" }
const passedRun = () => play([...fullDiagram, CHECK], startRun(clinicDiagramOnly))

describe("เล่นใหม่", () => {
  it("หลังผ่าน เริ่มการเล่นใหม่: runNo + 1 กระดานว่าง ตัวนับและรอบตรวจเริ่มใหม่", () => {
    const passed = passedRun()
    expect(passed.passed).toBe(true)

    const again = apply(passed, REPLAY)
    expect(again).toEqual(startRun(clinicDiagramOnly, 2))
    expect(apply(again, REPLAY)).toBe(again) // ยังไม่ผ่าน เล่นใหม่ไม่ได้
  })

  it("สถานะผ่านของโจทย์ยังอยู่หลังเล่นใหม่ และบันทึกการเล่นใหม่ไว้แทนของเดิม", () => {
    const storage = memoryStorage()
    expect(hasPassed(storage, ANNA, "clinic")).toBe(false)
    const passed = passedRun()
    saveRun(storage, ANNA, passed)
    const again = apply(passed, REPLAY)
    saveRun(storage, ANNA, again)

    expect(hasPassed(storage, ANNA, "clinic")).toBe(true)
    expect(hasPassed(storage, PRACTICE, "clinic")).toBe(false)
    expect(loadRun(storage, ANNA, clinicDiagramOnly)).toEqual(again)
  })
})

describe("หน้าเลือกโจทย์", () => {
  const scenarios = [1, 2, 3, 4].map((level) => ({ id: `s${level}`, level }))

  it("แนะนำโจทย์แรกที่ยังไม่ผ่าน ตามลำดับง่ายไปยาก ไม่ว่าจะข้ามไปเล่นโจทย์ไหนมาก่อน", () => {
    expect(recommendedLevel(scenarios, new Set())).toBe(1)
    expect(recommendedLevel(scenarios, new Set(["s1"]))).toBe(2)
    expect(recommendedLevel(scenarios, new Set(["s1", "s3"]))).toBe(2)
    expect(recommendedLevel(scenarios, new Set(["s1", "s2", "s3", "s4"]))).toBe(null)
  })

  it("รายการโจทย์ตรงกับไฟล์โจทย์ (id และระดับ)", () => {
    const entry = catalog.find((c) => c.file === "clinic.json")
    expect(entry).toMatchObject({ id: clinic.id, level: clinic.level, title: clinic.title })
  })
})

describe("ผู้เล่น", () => {
  /** token แบบที่ CE-CodeClass ออก: payload (base64url ของ JSON) จุด ลายเซ็น — เกมอ่านแค่ email ส่วนการตรวจลายเซ็นเป็นหน้าที่ของ LMS */
  const token = (/** @type {object} */ payload) => {
    const bytes = new TextEncoder().encode(JSON.stringify(payload))
    const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
    return `${b64}.c2ln`
  }

  it("ไม่มี token คือโหมดฝึก", () => {
    expect(playerFrom("")).toBe(PRACTICE)
    expect(playerFrom("?x=1")).toBe(PRACTICE)
  })

  it("มี token ใช้ email ใน token", () => {
    const t = token({ email: "anna@kmitl.ac.th", courseKey: "oop", purpose: "usecase-game", exp: 1 })
    expect(playerFrom(`?t=${t}`)).toEqual({ email: "anna@kmitl.ac.th", token: t })
  })

  it("token อ่านไม่ได้ถือเป็นโหมดฝึก", () => {
    expect(playerFrom("?t=garbage")).toBe(PRACTICE)
    expect(playerFrom(`?t=${token({ courseKey: "oop" })}`)).toBe(PRACTICE)
  })
})
