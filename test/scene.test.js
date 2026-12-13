import { describe, expect, it } from "vitest"
import { actorLook, sceneOf } from "../src/engine/scene.js"
import { clinic, hospital, shelter, shop } from "./fixtures.js"

describe("ฉากของโจทย์", () => {
  it("actor เป็นตัวการ์ตูนในระดับ 1–2 และเป็น stick figure ในระดับ 3–4", () => {
    expect([1, 2, 3, 4].map((level) => actorLook({ ...clinic, level }))).toEqual(["cartoon", "cartoon", "stick", "stick"])
  })

  it("ฉากคลินิกมีพี่พยาบาลเป็นผู้ใบ้ และ actor ทุกตัวมีชุดของตัวเอง", () => {
    const scene = sceneOf(clinic)
    expect(scene.helper.name).toBe("พี่พยาบาล")
    expect(scene.helper.art).toMatch(/\.svg$/)
    const actors = clinic.items.filter((c) => c.kind === "actor").map((c) => c.id)
    expect(actors.filter((id) => !scene.outfits[id])).toEqual([])
  })

  it("ฉากร้านขนมมีพี่แอดมินเป็นผู้ใบ้ คนในร้านใส่ผ้ากันเปื้อน และระบบธนาคารเป็นเครื่องจักร", () => {
    const scene = sceneOf(shop)
    expect(scene.helper.name).toBe("พี่แอดมิน")
    expect(scene.helper.art).toMatch(/\.svg$/)
    expect(scene.props).toMatch(/\.svg$/)
    const actors = shop.items.filter((c) => c.kind === "actor").map((c) => c.id)
    expect(Object.fromEntries(actors.map((id) => [id, scene.outfits[id]]))).toEqual({ cus: "person", own: "apron", staff: "apron", bank: "machine" })
  })

  it("ฉากศูนย์รับเลี้ยงสัตว์มีพี่อาสาเป็นผู้ใบ้ และ actor เป็น stick figure", () => {
    const scene = sceneOf(shelter)
    expect(scene.helper.name).toBe("พี่อาสา")
    expect(scene.helper.art).toMatch(/\.svg$/)
    expect(scene.props).toMatch(/\.svg$/)
    expect(actorLook(shelter)).toBe("stick")
    expect(scene.intro.sort).toBeTruthy() // ไม่ได้เขียนคำพูดด่านคัดการ์ด ก็ยังได้คำพูดกลาง
  })

  it("ฉากโรงพยาบาลมีผู้ใบ้ประจำโรงพยาบาล และ actor เป็น stick figure", () => {
    const scene = sceneOf(hospital)
    expect(scene.helper.name).toBe("พี่หัวหน้าเวร")
    expect(scene.helper.art).toMatch(/\.svg$/)
    expect(scene.props).toMatch(/\.svg$/)
    expect(actorLook(hospital)).toBe("stick")
  })

  it("โจทย์ที่ยังไม่มีฉากก็เล่นได้ด้วยฉากกลาง", () => {
    const { scene, ...bare } = clinic
    const fallback = sceneOf(bare)
    expect(fallback.helper.name).toBeTruthy()
    expect(fallback.heading).toBe(clinic.title)
  })
})
