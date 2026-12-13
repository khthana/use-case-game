import { describe, expect, it } from "vitest"
import { actorLook, sceneOf } from "../src/engine/scene.js"
import { clinic } from "./fixtures.js"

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

  it("โจทย์ที่ยังไม่มีฉากก็เล่นได้ด้วยฉากกลาง", () => {
    const { scene, ...bare } = clinic
    const fallback = sceneOf(bare)
    expect(fallback.helper.name).toBeTruthy()
    expect(fallback.heading).toBe(clinic.title)
  })
})
