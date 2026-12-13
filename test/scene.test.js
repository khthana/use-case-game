import { describe, expect, it } from "vitest"
import { actorLook, sceneOf } from "../src/engine/scene.js"
import { clinic, shop } from "./fixtures.js"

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

  it("โจทย์ที่ยังไม่มีฉากก็เล่นได้ด้วยฉากกลาง", () => {
    const { scene, ...bare } = clinic
    const fallback = sceneOf(bare)
    expect(fallback.helper.name).toBeTruthy()
    expect(fallback.heading).toBe(clinic.title)
  })
})
