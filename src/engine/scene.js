// ฉากของโจทย์: ผู้ใบ้ ภาพประกอบ ชุดของ actor และคำพูดเปิดฉาก — ข้อมูลและไฟล์ภาพมาจากโจทย์ (ไม่มีก็ใช้ฉากกลาง)
// ภาพ (art, props) เป็น path ของไฟล์ SVG ใต้ scenarios/ เพิ่มโจทย์ใหม่จึงไม่ต้องแก้โค้ด

/** @typedef {import("./run.js").Scenario} Scenario */
/** ผู้ใบ้: ตัวละครในฉากที่พูดคำใบ้และเฉลยจุด (art = ภาพตัวละคร) @typedef {{ name: string, role: string, art?: string }} Helper */
/** ชุดของ actor แบบการ์ตูน: คนทั่วไป หมอ คนในร้าน (ผ้ากันเปื้อน) หรือระบบภายนอก @typedef {"person"|"doctor"|"apron"|"machine"} Outfit */
/**
 * @typedef {{
 *   heading: string,
 *   helper: Helper,
 *   props?: string,
 *   outfits: Record<string, Outfit>,
 *   intro: { sort: string, diagram: string }
 * }} Scene
 */

/** ระดับ 1–2 ใช้ actor ตัวการ์ตูน ระดับ 3–4 ใช้ stick figure แบบ UML ที่ นศ. ต้องวาดเอง
 * @param {Scenario} scenario @returns {"cartoon"|"stick"} */
export function actorLook(scenario) {
  return scenario.level <= 2 ? "cartoon" : "stick"
}

/** ฉากตามที่เขียนในไฟล์โจทย์: ทุกส่วนเว้นได้ (รวมคำพูดของแต่ละด่าน) @typedef {Partial<Omit<Scene, "intro">> & { intro?: Partial<Scene["intro"]> }} ScenarioScene */

/** @param {Scenario} scenario @returns {Scene} */
export function sceneOf(scenario) {
  const scene = scenario.scene ?? {}
  return {
    heading: scene.heading ?? scenario.title,
    helper: scene.helper ?? { name: "พี่ผู้ช่วย", role: "ผู้ใบ้" },
    props: scene.props,
    outfits: scene.outfits ?? {},
    // โจทย์ที่ไม่มีด่านคัดการ์ดเขียนเฉพาะคำพูดของด่านประกอบ diagram ได้
    intro: {
      sort: "อ่านเรื่องแล้วลองคัดการ์ดแต่ละใบดูนะ วางผิดก็ย้ายได้",
      diagram: "วางชิ้นบนกระดาน ลากเส้น แล้วเรียกให้พี่ตรวจได้เลย",
      ...scene.intro,
    },
  }
}
