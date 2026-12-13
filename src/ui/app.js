// ส่วนแสดงผล: หน้าเลือกโจทย์ ด่านคัดการ์ด และด่านประกอบ diagram — ทุกการเปลี่ยนแปลงของการเล่นผ่าน apply() ของเครื่องเล่น

import { BOARD, BOUNDARY as BOX } from "../engine/board.js"
import { browserStorage, hasPassed, loadRun, playerFrom, PRACTICE, recommendedLevel, saveRun } from "../engine/progress.js"
import { SORT_BIN_NAMES } from "../engine/names.js"
import { lmsSender, queuedSender, sendCheck } from "../engine/results.js"
import { SORT_BINS, apply, palette, revealedSpots, sortResult } from "../engine/run.js"
import { actorLook, sceneOf } from "../engine/scene.js"
import { isPairSpot, pairSpot, spotPieces } from "../engine/spot.js"

/** @typedef {import("../engine/run.js").RunState} RunState */
/** @typedef {import("../engine/run.js").Scenario} Scenario */
/** @typedef {import("../engine/run.js").Command} Command */
/** @typedef {import("../engine/run.js").Mistake} Mistake */
/** @typedef {import("../engine/run.js").Suggestion} Suggestion */
/** @typedef {import("../engine/run.js").LineType} LineType */

const W = BOARD.width
const H = BOARD.height
const UC_RX = 80
const UC_RY = 24
const SVG_NS = "http://www.w3.org/2000/svg"

const app = /** @type {HTMLElement} */ (document.getElementById("app"))
const player = playerFrom(location.search)
// ต้องประกาศก่อน main() — main ใช้ทันทีก่อน await แรก
const storage = browserStorage()
// โหมดฝึกไม่มีที่ส่งผล; นศ. ส่งผ่านคิวของ email ตัวเอง ส่งไม่สำเร็จก็ไม่หาย
const results = player === PRACTICE ? null : queuedSender(storage, player.email, lmsSender(player.token))

/** @typedef {{ id: string, level: number, title: string, file?: string }} CatalogEntry  file ไม่มี = โจทย์ยังไม่ได้สร้าง */
/** @type {CatalogEntry[]} */
let catalog = []
/** @type {"select"|"play"} */
let screen = "select"

/** @type {RunState} */
let run
/** ฉากของโจทย์ที่เปิดอยู่ @type {import("../engine/scene.js").Scene} */
let scene
/** @type {"move"|"link"} */
let mode = "move"
/** @type {string|null} ชิ้นแรกที่เลือกตอนลากเส้น */
let picked = null
/** @type {{from: string, to: string} | null} เส้นที่เลือกไว้เพื่อกำหนดชนิด/ทิศ หรือลบ */
let selectedLine = null

/** @type {[LineType, string][]} */
const LINE_TYPES = [
  ["assoc", "เส้นธรรมดา"],
  ["include", "«include»"],
  ["extend", "«extend»"],
  ["gen", "Generalization"],
]
/** @type {string[]} ลำดับการ์ดในกองที่สับไว้ครั้งเดียวตอนเปิดเกม */
let deckOrder = []
/** @type {string|null} การ์ดที่เลือกไว้ในด่านคัดการ์ด */
let pickedCard = null
/** @type {string|null} การ์ดที่วางล่าสุด เพื่อแสดงผลและเหตุผล */
let lastSorted = null
/** กระดานถูกแก้หลังตรวจครั้งล่าสุด — เลิกทำเครื่องหมายจุดผิดเก่า */
let marksStale = false

main()

async function main() {
  const banner = /** @type {HTMLElement} */ (document.getElementById("practice-banner"))
  banner.hidden = player !== PRACTICE
  // มี token แต่อ่านไม่ได้: บอกให้ชัด ไม่ปล่อยให้ทำการบ้านในโหมดฝึกโดยไม่รู้ตัว
  if (player === PRACTICE && new URLSearchParams(location.search).has("t"))
    banner.textContent = "อ่านลิงก์จาก CE-CodeClass ไม่ได้ ตอนนี้เป็นโหมดฝึก — ผลไม่ถูกส่งให้อาจารย์ · ลองกดเปิดเกมจาก CE-CodeClass ใหม่"
  // เปิดใหม่ด้วย token ของ email เดิม: ส่งผลที่ค้างไว้ก่อนหน้า
  showUnsent()
  results?.flush().then(showUnsent)
  /** @type {CatalogEntry[]} */
  const entries = await (await fetch("scenarios/index.json")).json()
  catalog = entries.sort((a, b) => a.level - b.level)
  addEventListener("hashchange", route)
  await route()
}

/** #play/<id> = เล่นโจทย์นั้น อย่างอื่น = หน้าเลือกโจทย์ */
async function route() {
  const entry = catalog.find((c) => location.hash === `#play/${c.id}` && c.file)
  if (!entry) {
    screen = "select"
    return render()
  }
  const scenario = /** @type {Scenario} */ (await (await fetch(`scenarios/${entry.file}`)).json())
  run = loadRun(storage, player, scenario)
  scene = sceneOf(scenario)
  screen = "play"
  resetView()
  render()
}

/** สถานะหน้าจอที่ไม่ใช่ของการเล่น — ล้างเมื่อเปิดโจทย์หรือเริ่มการเล่นใหม่ */
function resetView() {
  deckOrder = shuffle(run.scenario.items.map((c) => c.id), `${run.scenario.id}:${run.runNo}`)
  pickedCard = lastSorted = picked = selectedLine = null
  mode = "move"
  marksStale = false
}


/** บอกผลให้โปรแกรมอ่านหน้าจอ (กล่องคำพูดถูกวาดใหม่ทุกครั้ง จึงประกาศแยก) @param {string} message */
function announce(message) {
  const live = /** @type {HTMLElement} */ (document.getElementById("announcer"))
  live.textContent = ""
  requestAnimationFrame(() => (live.textContent = message))
}

/** แถบเตือนเมื่อยังมีผลค้างส่ง — ยังเล่นต่อได้ตามปกติ */
function showUnsent() {
  const banner = /** @type {HTMLElement} */ (document.getElementById("unsent-banner"))
  banner.hidden = !results || results.pending() === 0
}

/** @param {Command} cmd */
function dispatch(cmd) {
  const before = run.checkNo
  const prev = run
  run = apply(run, cmd)
  if (cmd.type === "check" && run.checkNo > before) marksStale = false
  else if (run !== prev) marksStale = true
  if (run.passed && !prev.passed) {
    // ผ่านแล้วกระดานแก้ไม่ได้อีก: ปิดเครื่องมือเส้นและการลากเส้น
    selectedLine = picked = null
    mode = "move"
  }
  if (cmd.type === "replay" && run !== prev) resetView()
  if (run !== prev) saveRun(storage, player, run)
  render()
  if (cmd.type === "check" && run.lastCheck && run.checkNo > before) {
    announce(run.passed ? "ผ่านแล้ว" : `ตรวจรอบที่ ${run.checkNo}: ยังมี ${run.lastCheck.mistakes.length} จุดที่ไม่ถูก`)
    // ส่งไม่สำเร็จเข้าคิว ยังเล่นต่อได้ แถบเตือนบอกว่ามีผลค้าง
    if (results) sendCheck(results, player, run).then(showUnsent)
  }
  if (cmd.type === "sort") announce(app.querySelector(".bubble .verdict")?.textContent ?? "")
}

/** @param {string} id */
const item = (id) => run.scenario.items.find((i) => i.id === id)
/** @param {string} id */
const isActor = (id) => item(id)?.kind === "actor"

/** พิกัดเริ่มต้นเมื่อวางชิ้นจากชุดชิ้นส่วน @param {string} id */
function defaultPosition(id) {
  if (isActor(id)) {
    const n = run.pieces.filter((p) => isActor(p.id)).length
    return { x: n % 2 ? W - 100 : 100, y: 110 + Math.floor(n / 2) * 150 }
  }
  // use case หลักเรียงคอลัมน์ซ้ายในกรอบ ส่วน include/extend/ชนิดย่อยเรียงคอลัมน์ขวา
  // เส้นจาก actor จึงไม่ลากผ่านวงรีอื่น (ลากจัดเองได้เสมอ)
  const isSupporting = (/** @type {string} */ pid) => ["include", "extend", "gen"].includes(item(pid)?.kind ?? "")
  const supporting = isSupporting(id)
  const n = run.pieces.filter((p) => !isActor(p.id) && isSupporting(p.id) === supporting).length
  return { x: BOX.x + (supporting ? BOX.w - 105 : 115), y: BOX.y + 80 + (n % 7) * 62 + Math.floor(n / 7) * 31 }
}

/** รูปทรงของชิ้นแบบวงรี ใช้หาจุดที่เส้นชนขอบชิ้น @param {import("../engine/run.js").Piece} p */
function outline(p) {
  return isActor(p.id) ? { cx: p.x, cy: p.y - 8, rx: 26, ry: 46 } : { cx: p.x, cy: p.y, rx: UC_RX, ry: UC_RY }
}

/** จุดบนขอบของชิ้นในทิศไปหาอีกชิ้น @param {ReturnType<typeof outline>} o @param {number} tx @param {number} ty */
function edgePoint(o, tx, ty) {
  const dx = tx - o.cx
  const dy = ty - o.cy
  const k = 1 / Math.hypot(dx / o.rx, dy / o.ry)
  return Number.isFinite(k) && k < 1 ? { x: o.cx + dx * k, y: o.cy + dy * k } : { x: o.cx, y: o.cy }
}

/** สลับลำดับแบบคงที่ต่อ seed — reload แล้วกองการ์ดเรียงเหมือนเดิม เล่นใหม่ได้ลำดับใหม่
 * @template T @param {T[]} list @param {string} seed */
function shuffle(list, seed) {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const random = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 2 ** 32
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** หน้าเลือกโจทย์: 4 ระดับเป็นเส้นทาง ไม่ล็อก แสดงผ่าน/ยังไม่ผ่าน และป้าย "แนะนำ" ที่ระดับถัดไป */
function renderSelect() {
  const passed = new Set(catalog.filter((c) => hasPassed(storage, player, c.id)).map((c) => c.id))
  const next = recommendedLevel(catalog.filter((c) => c.file), passed)
  app.innerHTML = `
    <section class="select">
      <h1>เกมฝึกสร้าง Use Case Diagram</h1>
      <p>ช่วยคนในแต่ละที่ออกแบบระบบ จากเรื่องเล่าไปเป็น use case diagram</p>
      <p class="tip">เล่นตามลำดับจากง่ายไปยาก หรือเลือกโจทย์ไหนก็ได้</p>
      <ol class="levels">${catalog.map((c) => {
        const status = passed.has(c.id) ? '<span class="status done">ผ่านแล้ว</span>' : '<span class="status">ยังไม่ผ่าน</span>'
        const badge = c.level === next ? '<span class="badge">แนะนำ</span>' : ""
        const body = `<span class="level-no">ระดับ ${c.level}</span><span class="level-title">${esc(c.title)}</span>${badge}${c.file ? status : '<span class="status">ยังไม่เปิดให้เล่น</span>'}`
        return `<li>${c.file ? `<a class="level" href="#play/${c.id}">${body}</a>` : `<div class="level soon">${body}</div>`}</li>`
      }).join("")}</ol>
    </section>`
}

/**
 * ฉากของโจทย์: หัวฉาก, ห้องที่มีเรื่องของโจทย์ (กระดาษบนผนัง) + พื้นที่เล่นกลางห้อง + ผู้ใบ้พร้อมกล่องคำพูด, และถาดด้านล่าง
 * @param {{ stage: string, bubble: string, tray: string }} parts
 */
function sceneHtml({ stage, bubble, tray }) {
  const checks = run.stage === "sort" ? "ด่านคัดการ์ด" : `ตรวจไป ${run.checkNo} รอบ`
  return `
    <section class="scene">
      <header class="scene-head">
        <a class="back" href="#">← เลือกโจทย์</a>
        <h1>${esc(scene.heading)}</h1>
        <span class="pill">ระดับ ${run.scenario.level}/4 · ${checks}</span>
      </header>
      <div class="room ${run.stage}">
        <div class="poster-wall">
          <article class="poster">
            <h2>โจทย์: ${esc(run.scenario.title)}</h2>
            <p>${esc(run.scenario.story)}</p>
          </article>
          ${scene.props ? `<img class="props" src="scenarios/${esc(scene.props)}" alt="" />` : ""}
        </div>
        <div class="stage">${stage}</div>
        <aside class="helper" aria-label="${esc(scene.helper.name)}">
          <div class="bubble">${bubble}</div>
          <span class="bubble-tail" aria-hidden="true"></span>
          <div class="helper-figure">
            ${scene.helper.art ? `<img src="scenarios/${esc(scene.helper.art)}" alt="" />` : ""}
            <p><b>${esc(scene.helper.name)}</b><span>${esc(scene.helper.role)}</span></p>
          </div>
        </aside>
      </div>
      <div class="floor" aria-hidden="true"></div>
    </section>
    <section class="tray">${tray}</section>`
}

/** ด่านคัดการ์ด: คลิกการ์ด แล้วคลิกกล่อง (หรือลากวาง) ได้ผลทันทีต่อใบ */
function renderSort() {
  const deck = deckOrder.filter((id) => !(id in run.sorted))
  const chip = (/** @type {string} */ id, /** @type {string} */ cls) =>
    `<button class="card-chip ${cls} ${pickedCard === id ? "picked" : ""}" draggable="true" data-card="${id}">${esc(item(id)?.text ?? id)}</button>`
  const done = deck.length === 0
  const stage = `
      <div class="toolbar">
        <h2 class="stage-title">คัดการ์ด: แต่ละข้อความเป็นอะไรใน use case diagram?</h2>
        <span class="spacer"></span>
        <span class="tip">${done ? "" : `เหลืออีก ${deck.length} ใบ`}</span>
        <button class="btn primary" data-finish-sort ${done ? "" : "disabled"}>ไปด่านประกอบ diagram</button>
      </div>
      <div class="deck" aria-label="การ์ดที่ยังไม่ได้คัด">${deck.map((id) => chip(id, "")).join("") || '<span class="tip">คัดครบทุกใบแล้ว</span>'}</div>
      <div class="bins">${SORT_BINS.map((bin) => {
        const [name, desc] = SORT_BIN_NAMES[bin]
        const cards = deckOrder.filter((id) => run.sorted[id] === bin)
        return `<div class="bin" data-bin="${bin}">
          <h3>${esc(name)}</h3><p class="tip">${esc(desc)}</p>
          ${cards.map((id) => chip(id, sortResult(run, id)?.correct ? "right" : "wrong")).join("")}
        </div>`
      }).join("")}</div>`
  const tray = `
      <span class="tip">คลิกการ์ด แล้วคลิกกล่อง (หรือลากไปวาง) · คลิกการ์ดที่วางแล้วเพื่อฟังเหตุผลอีกครั้งหรือย้ายกล่อง</span>`
  app.innerHTML = sceneHtml({ stage, bubble: sortBubbleHtml(done), tray })
}

/** คำพูดของผู้ใบ้ในด่านคัดการ์ด: ผลของการ์ดใบที่วางล่าสุดพร้อมเหตุผล @param {boolean} done */
function sortBubbleHtml(done) {
  const result = lastSorted && sortResult(run, lastSorted)
  const nudge = done ? '<p class="nudge">ครบทุกใบแล้ว ไปประกอบ diagram กันเลย</p>' : ""
  if (!lastSorted || !result) return `<p>${esc(scene.intro.sort)}</p>${nudge}`
  const name = esc(item(lastSorted)?.text ?? lastSorted)
  const verdict = result.correct
    ? `<p class="verdict right">ถูกแล้ว "${name}" อยู่ในกล่อง ${esc(SORT_BIN_NAMES[result.bin][0])}</p>`
    : `<p class="verdict wrong">ยังไม่ใช่นะ "${name}" ควรอยู่ในกล่อง ${esc(SORT_BIN_NAMES[result.rightBin][0])}</p>`
  return `${verdict}<p>${esc(result.why)}</p>${nudge}`
}

/** กล่องของ element ที่มี data-bin @param {HTMLElement} el */
const binOf = (el) => /** @type {import("../engine/run.js").SortBin} */ (el.dataset.bin)

/** @param {string} id @param {import("../engine/run.js").SortBin} bin */
function sortCard(id, bin) {
  pickedCard = null
  lastSorted = id
  dispatch({ type: "sort", id, bin })
}

function render() {
  if (screen === "select") return renderSelect()
  if (run.stage === "sort") return renderSort()
  const pieces = palette(run).map((id) => /** @type {import("../engine/run.js").Card} */ (item(id)))
  const stage = `
      <div class="toolbar">
        <button class="btn" data-mode="move" aria-pressed="${mode === "move"}">ย้ายชิ้น</button>
        <button class="btn" data-mode="link" aria-pressed="${mode === "link"}">ลากเส้น</button>
        <span class="tip">${
          mode === "link"
            ? picked
              ? `เลือกอีกชิ้นเพื่อต่อเส้นจาก "${esc(item(picked)?.text ?? "")}"`
              : "คลิกชิ้นแรก แล้วคลิกชิ้นที่สองเพื่อต่อเส้น · คลิกที่เส้นเพื่อเลือกชนิด"
            : "ลากชิ้นเพื่อย้าย · กด × เพื่อเอาชิ้นออก · คลิกที่เส้นเพื่อเลือกชนิด"
        }</span>
        <span class="spacer"></span>
        ${run.passed ? "" : `<button class="btn primary" data-check>ให้${esc(scene.helper.name)}ตรวจ</button>`}
      </div>
      ${lineToolsHtml()}
      <div class="whiteboard"><div id="board"></div></div>`
  const tray = `
      <span class="tray-label">ชุดชิ้นส่วน (คลิกเพื่อวางบนกระดาน):</span>
      ${pieces.map((i) => `<button class="tile ${i.kind === "actor" ? "actor" : ""}" data-place="${i.id}">${i.kind === "actor" ? "Actor: " : ""}${esc(i.text)}</button>`).join("") || '<span class="tip">วางครบทุกชิ้นแล้ว</span>'}`
  app.innerHTML = sceneHtml({ stage, bubble: diagramBubbleHtml(), tray })
  renderBoard()
}

/** แถบเลือกชนิดและทิศของเส้นที่เลือก (เลือกชนิดหลังลาก) */
function lineToolsHtml() {
  const l = currentLine()
  if (!l) return ""
  const name = (/** @type {string} */ id) => esc(item(id)?.text ?? id)
  return `<div class="line-tools" role="group" aria-label="ชนิดของเส้นที่เลือก">
    <span>เส้น ${name(l.from)} → ${name(l.to)}:</span>
    ${LINE_TYPES.map(([t, label]) => `<button class="btn small" data-line-type="${t}" aria-pressed="${l.line === t}">${label}</button>`).join("")}
    <button class="btn small" data-flip-line ${l.line === "assoc" ? "disabled" : ""}>กลับทิศลูกศร</button>
    <button class="btn small" data-delete-line>ลบเส้น</button>
  </div>`
}

/** เส้นที่เลือกอยู่บนกระดานตอนนี้ */
function currentLine() {
  if (!selectedLine) return undefined
  const spot = pairSpot(selectedLine.from, selectedLine.to)
  return run.lines.find((l) => pairSpot(l.from, l.to) === spot)
}

function renderBoard() {
  const mistakes = marksStale ? [] : (run.lastCheck?.mistakes ?? [])
  const holder = /** @type {HTMLElement} */ (app.querySelector("#board"))
  holder.replaceChildren(boardSvg(new Set(mistakes.flatMap((m) => spotPieces(m.spot))), new Set(mistakes.map((m) => m.spot))))
}

/** คำพูดของผู้ใบ้ในด่านประกอบ diagram: คำทักทาย, ผลรอบตรวจล่าสุด (คำใบ้/เฉลยจุด) หรือการผ่าน */
function diagramBubbleHtml() {
  const check = run.lastCheck
  if (run.passed)
    return `<p class="passed">ผ่านแล้ว!</p>
      <p>diagram ของ${esc(run.scenario.title)} ถูกครบทุกจุด · ตรวจทั้งหมด ${run.checkNo} รอบ · ใช้เฉลยจุด ${revealedSpots(run).length} จุด</p>
      ${suggestionsHtml()}
      <div class="bubble-actions"><button class="btn primary" data-replay>เล่นใหม่</button><a class="btn" href="#">เลือกโจทย์อื่น</a></div>`
  if (!check) return `<p>${esc(scene.intro.diagram)}</p>`
  return `<p class="check-head">ตรวจรอบที่ ${check.checkNo}: ยังมี ${check.mistakes.length} จุดที่ไม่ถูก${marksStale ? " (แก้กระดานแล้ว กดตรวจอีกรอบได้)" : ""}</p>
    <ul class="mistakes">${check.mistakes
      .map(
        (m) => `<li><span class="where">${esc(message(m))}</span>
          <span class="${m.feedback.type}"><span class="tag">${m.feedback.type === "reveal" ? "เฉลยจุด" : "คำใบ้"}</span>${esc(m.feedback.text)}</span></li>`,
      )
      .join("")}</ul>
    ${suggestionsHtml()}`
}

function suggestionsHtml() {
  const list = run.lastCheck?.suggestions ?? []
  if (!list.length) return ""
  return `<p class="sub">ข้อแนะนำ (ไม่บังคับ)</p><ul class="suggestions">${list.map((s) => `<li>${esc(suggestionText(s))}</li>`).join("")}</ul>`
}

/** @param {Mistake} m */
function message(m) {
  const pair = isPairSpot(m.spot)
  switch (m.kind) {
    case "missing":
      return pair ? `ยังไม่มีเส้นระหว่าง ${m.label}` : `ยังไม่มี "${m.label}" บนกระดาน`
    case "extra":
      return pair ? `เส้น ${m.label} ไม่ควรมีใน diagram นี้` : `"${m.label}" ไม่ควรอยู่บน diagram`
    case "wrong-type":
      return `เส้น ${m.label} ต่อถูกคู่ แต่ใช้ชนิดเส้นไม่ถูก`
    case "wrong-direction":
      return `เส้น ${m.label} ชี้กลับทิศ`
    case "wrong-place":
      return pair ? `เส้น ${m.label} ต่อชิ้นที่ไม่ควรต่อกันด้วยเส้นชนิดนี้` : `"${m.label}" อยู่ผิดฝั่งของกรอบระบบ`
  }
}

/** @param {Suggestion} s */
function suggestionText(s) {
  if (s.kind === "actor-to-extension") return `actor ควรต่อกับ use case หลัก ไม่ใช่ส่วนที่ extend โดยตรง: ${s.label}`
  return isPairSpot(s.spot) ? `อาจเพิ่มเส้นระหว่าง ${s.label}` : `อาจเพิ่ม "${s.label}"`
}

/** @param {Set<string>} wrong @param {Set<string>} wrongPairs */
function boardSvg(wrong, wrongPairs) {
  const svg = el("svg", { class: "board", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "กระดาน use case diagram" })
  svg.append(arrowDefs())
  svg.append(
    el("rect", { class: "boundary", x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h, rx: 4 }),
    text(run.scenario.system, { class: "boundary-label", x: BOX.x + 12, y: BOX.y + 22 }),
  )
  const pos = new Map(run.pieces.map((p) => [p.id, p]))
  for (const l of run.lines) {
    const a = pos.get(l.from)
    const b = pos.get(l.to)
    if (!a || !b) continue
    const spot = pairSpot(l.from, l.to)
    const g = el("g", {})
    const oa = outline(a)
    const ob = outline(b)
    const pa = edgePoint(oa, ob.cx, ob.cy)
    const pb = edgePoint(ob, oa.cx, oa.cy)
    const coords = { x1: pa.x, y1: pa.y, x2: pb.x, y2: pb.y }
    const selected = selectedLine !== null && pairSpot(selectedLine.from, selectedLine.to) === spot
    g.append(
      el("line", {
        class: `line ${l.line} ${wrongPairs.has(spot) ? "wrong" : ""} ${selected ? "selected" : ""}`,
        ...coords,
        ...(l.line === "assoc" ? {} : { "marker-end": `url(#arrow-${l.line === "gen" ? "gen" : "open"})` }),
      }),
    )
    if (l.line === "include" || l.line === "extend") {
      const label = text(`«${l.line}»`, { class: "stereotype", x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 - 6, "text-anchor": "middle" })
      g.append(label)
    }
    const hit = el("line", { class: "line-hit", ...coords })
    hit.append(el("title", {}, "คลิกเพื่อเลือกชนิดของเส้น"))
    hit.addEventListener("click", () => {
      selectedLine = { from: l.from, to: l.to }
      render()
    })
    g.append(hit)
    svg.append(g)
  }
  for (const p of run.pieces) svg.append(pieceSvg(p, wrong.has(p.id)))
  return svg
}

/** หัวลูกศร: เปิด (include/extend) และสามเหลี่ยมโปร่ง (Generalization) */
function arrowDefs() {
  const defs = el("defs", {})
  const open = el("marker", { id: "arrow-open", viewBox: "0 0 12 12", refX: 11, refY: 6, markerWidth: 12, markerHeight: 12, orient: "auto-start-reverse", markerUnits: "userSpaceOnUse" })
  open.append(el("path", { class: "arrow-open", d: "M1 1 L11 6 L1 11" }))
  const gen = el("marker", { id: "arrow-gen", viewBox: "0 0 16 16", refX: 15, refY: 8, markerWidth: 16, markerHeight: 16, orient: "auto-start-reverse", markerUnits: "userSpaceOnUse" })
  gen.append(el("path", { class: "arrow-gen", d: "M1 1 L15 8 L1 15 Z" }))
  defs.append(open, gen)
  return defs
}

/** @param {import("../engine/run.js").Piece} p @param {boolean} wrong */
function pieceSvg(p, wrong) {
  const card = item(p.id)
  const g = el("g", {
    class: `piece ${wrong ? "wrong" : ""} ${picked === p.id ? "picked" : ""}`,
    transform: `translate(${p.x} ${p.y})`,
    tabindex: 0,
    role: "button",
    "aria-label": card?.text ?? p.id,
  })
  let rx = UC_RX
  if (isActor(p.id)) {
    g.append(el("rect", { class: "hit-area", x: -40, y: -52, width: 80, height: 104 }))
    if (actorLook(run.scenario) === "cartoon") g.append(...cartoonActor(scene.outfits[p.id] ?? "person"))
    else
      g.append(
        el("circle", { class: "actor-body", cx: 0, cy: -38, r: 11 }),
        el("path", { class: "actor-limb", d: "M0 -27 V2 M-18 -16 H18 M0 2 L-14 24 M0 2 L14 24" }),
      )
    g.append(text(card?.text ?? p.id, { x: 0, y: 48, "text-anchor": "middle" }))
    rx = 30
  } else {
    g.append(
      el("ellipse", { cx: 0, cy: 0, rx: UC_RX, ry: UC_RY }),
      text(card?.text ?? p.id, { x: 0, y: 5, "text-anchor": "middle" }),
    )
  }
  const rm = el("g", { class: "remove", transform: `translate(${rx - 4} ${isActor(p.id) ? -50 : -UC_RY})` })
  rm.append(el("circle", { r: 8 }), text("×", { x: 0, y: 4, "text-anchor": "middle" }))
  rm.append(el("title", {}, "เอาชิ้นนี้ออกจากกระดาน"))
  rm.addEventListener("pointerdown", (e) => e.stopPropagation())
  rm.addEventListener("click", () => {
    if (picked === p.id) picked = null
    dispatch({ type: "remove", id: p.id })
  })
  g.append(rm)
  g.addEventListener("pointerdown", (e) => onPiecePointerDown(e, p.id))
  g.addEventListener("keydown", (e) => {
    if (e.key === "Delete" || e.key === "Backspace") dispatch({ type: "remove", id: p.id })
    if ((e.key === "Enter" || e.key === " ") && mode === "link") linkClick(p.id)
  })
  return g
}

/** actor แบบตัวการ์ตูน (ระดับ 1–2) จุดยืนอยู่ที่ (0, 0) @param {import("../engine/scene.js").Outfit} outfit */
function cartoonActor(outfit) {
  const shadow = el("ellipse", { class: "shadow", cx: 0, cy: 32, rx: 26, ry: 6 })
  if (outfit === "machine")
    return [
      shadow,
      el("rect", { class: "actor-body machine", x: -26, y: -44, width: 52, height: 70, rx: 10 }),
      el("rect", { class: "machine-screen", x: -17, y: -35, width: 34, height: 24, rx: 4 }),
      el("path", { class: "face", d: "M-8 -27 v3 M8 -27 v3 M-6 -18 Q0 -14 6 -18" }),
      el("path", { class: "machine-slot", d: "M-12 4 H12 M-12 12 H4" }),
    ]
  const look = OUTFIT_LOOKS[outfit] ?? OUTFIT_LOOKS.person
  return [
    shadow,
    el("path", { class: `actor-body ${look.body}`, d: "M-22,30 Q-22,-4 0,-6 Q22,-4 22,30Z" }),
    ...look.extras.map((d) => el("path", d)),
    el("circle", { class: "actor-body skin", cx: 0, cy: -24, r: 16 }),
    el("path", { class: `hair ${look.hair}`, d: "M-16,-28 Q0,-48 16,-28 Q10,-38 0,-39 Q-10,-38 -16,-28Z" }),
    el("path", { class: "face", d: "M-6 -25 v2 M6 -25 v2 M-5 -17 Q0 -13 5 -17" }),
  ]
}

/** ชุดของคน: สีเสื้อ ชิ้นที่ใส่เพิ่ม และสีผม @type {Record<Exclude<import("../engine/scene.js").Outfit, "machine">, { body: string, extras: Record<string, string>[], hair: string }>} */
const OUTFIT_LOOKS = {
  person: { body: "shirt", extras: [], hair: "" },
  doctor: { body: "coat", extras: [{ class: "tie", d: "M-5,-4 L0,14 L5,-4" }], hair: "dark" },
  apron: { body: "shirt", extras: [{ class: "apron", d: "M-12,2 H12 V28 H-12Z M-12,2 L-18,-4 M12,2 L18,-4" }], hair: "" },
}

/** @param {PointerEvent} e @param {string} id */
function onPiecePointerDown(e, id) {
  if (mode === "link") return linkClick(id)
  const board = () => /** @type {SVGSVGElement} */ (app.querySelector("svg.board"))
  const start = run.pieces.find((p) => p.id === id)
  if (!start) return
  const origin = toBoard(board(), e)
  const offset = { x: start.x - origin.x, y: start.y - origin.y }
  /** @param {PointerEvent} ev */
  const onMove = (ev) => {
    const at = toBoard(board(), ev)
    run = apply(run, { type: "move", id, x: clamp(at.x + offset.x, 20, W - 20), y: clamp(at.y + offset.y, 30, H - 30) })
    renderBoard()
  }
  const onUp = () => {
    window.removeEventListener("pointermove", onMove)
    window.removeEventListener("pointerup", onUp)
    render()
  }
  window.addEventListener("pointermove", onMove)
  window.addEventListener("pointerup", onUp)
}

/** @param {string} id */
function linkClick(id) {
  if (!picked) {
    picked = id
    return render()
  }
  const from = picked
  picked = null
  selectedLine = { from, to: id } // เส้นใหม่เป็นเส้นธรรมดา แล้วเลือกชนิดต่อได้ทันที
  dispatch({ type: "connect", from, to: id, line: "assoc" })
}

app.addEventListener("click", (e) => {
  const t = /** @type {HTMLElement} */ (e.target)
  const card = t.closest("[data-card]")
  if (card instanceof HTMLElement && card.dataset.card) {
    pickedCard = pickedCard === card.dataset.card ? null : card.dataset.card
    // คลิกการ์ดที่วางแล้วเพื่ออ่านผลและเหตุผลอีกครั้ง (และย้ายกล่องได้)
    if (card.dataset.card in run.sorted) lastSorted = card.dataset.card
    return render()
  }
  const bin = t.closest("[data-bin]")
  if (bin instanceof HTMLElement && pickedCard) return sortCard(pickedCard, binOf(bin))
  if (t.closest("[data-finish-sort]")) return dispatch({ type: "finish-sort" })
  const place = t.closest("[data-place]")
  if (place instanceof HTMLElement && place.dataset.place) {
    const id = place.dataset.place
    return dispatch({ type: "place", id, ...defaultPosition(id) })
  }
  const modeBtn = t.closest("[data-mode]")
  if (modeBtn instanceof HTMLElement) {
    mode = modeBtn.dataset.mode === "link" ? "link" : "move"
    picked = null
    selectedLine = null
    return render()
  }
  const line = currentLine()
  const typeBtn = t.closest("[data-line-type]")
  if (line && typeBtn instanceof HTMLElement)
    return dispatch({ type: "set-line", from: line.from, to: line.to, line: /** @type {LineType} */ (typeBtn.dataset.lineType) })
  if (line && t.closest("[data-flip-line]")) {
    selectedLine = { from: line.to, to: line.from }
    return dispatch({ type: "set-line", from: line.to, to: line.from, line: line.line })
  }
  if (line && t.closest("[data-delete-line]")) {
    selectedLine = null
    return dispatch({ type: "disconnect", from: line.from, to: line.to })
  }
  if (t.closest("[data-check]")) return dispatch({ type: "check" })
  if (t.closest("[data-replay]")) return dispatch({ type: "replay" })
})

/** @param {SVGSVGElement} svg @param {PointerEvent} e */
function toBoard(svg, e) {
  // ใช้ CTM เพราะกระดานถูกจำกัดความสูง ภาพ viewBox อาจไม่เต็มกรอบของ element
  const m = svg.getScreenCTM()
  if (!m) return { x: 0, y: 0 }
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
  return { x: p.x, y: p.y }
}

/** @param {number} v @param {number} lo @param {number} hi */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

/** @param {string} tag @param {Record<string, string|number>} attrs @param {string} [content] */
function el(tag, attrs, content) {
  const node = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
  if (content) node.textContent = content
  return node
}

/** @param {string} s @param {Record<string, string|number>} attrs */
const text = (s, attrs) => el("text", attrs, s)

/** @param {string} s */
function esc(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c)
}

// ลากการ์ดไปวางในกล่อง (ด่านคัดการ์ด)
app.addEventListener("dragstart", (e) => {
  const card = /** @type {HTMLElement} */ (e.target).closest?.("[data-card]")
  if (card instanceof HTMLElement && card.dataset.card) e.dataTransfer?.setData("text/plain", card.dataset.card)
})
app.addEventListener("dragover", (e) => {
  if (/** @type {HTMLElement} */ (e.target).closest?.("[data-bin]")) e.preventDefault()
})
app.addEventListener("drop", (e) => {
  const bin = /** @type {HTMLElement} */ (e.target).closest?.("[data-bin]")
  const id = e.dataTransfer?.getData("text/plain")
  if (!(bin instanceof HTMLElement) || !id) return
  e.preventDefault()
  sortCard(id, binOf(bin))
})
