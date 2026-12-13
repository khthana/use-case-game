// ตารางเฉลยอ่านง่ายให้อาจารย์ตรวจ โดยไม่ต้องอ่าน JSON
import { describe, expect, it } from "vitest"
import { reviewTable } from "../src/review/table.js"
import { clinic } from "./fixtures.js"

/** @typedef {import("../src/engine/run.js").Scenario} Scenario */

/** แถวของตารางที่ขึ้นต้นด้วยข้อความในคอลัมน์แรก @param {string} table @param {string} first */
function row(table, first) {
  const line = table.split("\n").find((l) => l.startsWith(`| ${first} |`))
  if (!line) throw new Error(`ไม่มีแถว "${first}"`)
  return line.split(" | ").map((cell) => cell.replace(/^\| |\s\|$/g, "").trim())
}

describe("ตารางเฉลยของโจทย์", () => {
  const table = reviewTable(clinic)

  it("มีหัวตารางตามที่อาจารย์ขอ และมีการ์ดครบทุกใบ", () => {
    expect(table).toContain("| การ์ด | เป็นอะไร | เหตุผล | ทางเลือกที่ยอมรับ | อาจถกเถียงได้? |")
    for (const card of clinic.items) expect(() => row(table, card.text)).not.toThrow()
  })

  it("บอกว่าการ์ดเป็นอะไรพร้อมความสัมพันธ์ในเฉลย เป็นชื่อการ์ด ไม่ใช่ id", () => {
    expect(row(table, "ผู้ป่วย")[1]).toBe("Actor · ต่อกับ จองนัดหมาย, ยกเลิกนัดหมาย, ชำระค่ารักษา")
    expect(row(table, "ชำระค่ารักษา")[1]).toBe("Use Case · actor: ผู้ป่วย, Payment Gateway")
    expect(row(table, "ยืนยันตัวตน")[1]).toBe("ส่วนบังคับที่ใช้ร่วม «include» ของ จองนัดหมาย, ชำระค่ารักษา")
    expect(row(table, "ขอล่าม")[1]).toBe("ส่วนเสริมตามเงื่อนไข «extend» ของ จองนัดหมาย")
    expect(row(table, "ชำระด้วย QR")[1]).toBe("ชนิดย่อย Generalization ของ ชำระค่ารักษา")
    expect(row(table, "ระบบนัดหมายคลินิกสุขใจ")[1]).toBe("ไม่ใช่ use case")
  })

  it("บอกเส้นทางเลือกในแถวของการ์ดทั้งสองปลาย และ use case ที่ต้องเกิดแยกครั้งกัน", () => {
    /** @type {Scenario} */
    const s = {
      ...clinic,
      optional: { ...clinic.optional, lines: [["assoc", "dr", "cancel"]] },
      key: { ...clinic.key, separateSessions: [["book", "pay"]] },
    }
    const t = reviewTable(s)
    expect(row(t, "แพทย์")[3]).toBe("ไม่ลากเส้น assoc ระหว่าง แพทย์ กับ ยกเลิกนัดหมาย ก็ผ่าน")
    expect(row(t, "ยกเลิกนัดหมาย")[3]).toBe("ไม่ลากเส้น assoc ระหว่าง แพทย์ กับ ยกเลิกนัดหมาย ก็ผ่าน")
    expect(row(t, "จองนัดหมาย")[1]).toBe("Use Case · actor: ผู้ป่วย · เกิดแยกครั้งกับ ชำระค่ารักษา")
  })

  it("มีเหตุผลของการ์ด และบอกชิ้นทางเลือกว่าไม่ใส่ก็ผ่าน", () => {
    const auth = row(table, "ยืนยันตัวตน")
    expect(auth[2]).toBe(clinic.items.find((c) => c.id === "auth")?.why)
    expect(auth[3]).toBe("ไม่ใส่ก็ผ่าน")
    expect(row(table, "จองนัดหมาย")[3]).toBe("—")
  })

  it("แสดงข้อสังเกตว่าอาจถกเถียงได้จากไฟล์โจทย์ ไม่มีก็เป็นขีด", () => {
    /** @type {Scenario} */
    const noted = { ...clinic, items: clinic.items.map((c) => (c.id === "book" ? { ...c, debatable: "บางตำราแยก | เลือกแพทย์" } : c)) }
    const book = reviewTable(noted).split("\n").find((l) => l.startsWith("| จองนัดหมาย |")) ?? ""
    expect(book).toContain("บางตำราแยก \\| เลือกแพทย์") // ขีดตั้งในข้อความไม่ทำให้ตารางเพี้ยน
    const plain = { ...clinic, items: clinic.items.map(({ debatable, ...c }) => c) }
    expect(row(reviewTable(plain), "จองนัดหมาย")[4]).toBe("—")
  })

  it("รวมคำใบ้เฉพาะโจทย์ทุกข้อ บอกตำแหน่งเป็นชื่อการ์ดและชนิดจุดผิดภาษาไทย", () => {
    expect(table).toContain("| ตำแหน่ง | เมื่อ | คำใบ้เฉพาะโจทย์ |")
    expect(table).toContain("| แพทย์ – บันทึกผลวินิจฉัย | ขาด | หลังตรวจร่างกายผู้ป่วยเสร็จ ใครเป็นคนบันทึกผลวินิจฉัยลงระบบ? |")
    expect(table).toContain("| Payment Gateway | ผิดที่ |")
    const hintCount = Object.values(clinic.hints ?? {}).flatMap((byKind) => Object.keys(byKind)).length
    expect(table.split("\n").filter((l) => / \| (ขาด|เกิน|ผิดชนิด|ผิดทิศ|ผิดที่) \| /.test(l))).toHaveLength(hintCount)
  })

  it("ขึ้นคำเตือนบนสุดเมื่อเฉลยมีปัญหา", () => {
    /** @type {Scenario} */
    const broken = { ...clinic, optional: { pieces: ["phantom"], lines: [] } }
    expect(reviewTable(broken)).toMatch(/ต้องแก้ก่อน[\s\S]*phantom[\s\S]*\| การ์ด \|/)
    expect(table).not.toContain("ต้องแก้ก่อน")
  })
})
