// ส่วนแสดงผลของด่านประกอบ diagram — ทุกการเปลี่ยนแปลงผ่าน apply() ของเครื่องเล่น

import { DIAGRAM_KINDS } from "../engine/check.js"
import { apply, startRun } from "../engine/run.js"
import { isPairSpot, pairSpot, spotPieces } from "../engine/spot.js"

/** @typedef {import("../engine/run.js").RunState} RunState */
/** @typedef {import("../engine/run.js").Scenario} Scenario */
/** @typedef {import("../engine/run.js").Command} Command */
/** @typedef {import("../engine/run.js").Mistake} Mistake */

const W = 900
const H = 560
const BOX = { x: 220, y: 30, w: 460, h: 500 }
const UC_RX = 80
const UC_RY = 24
const SVG_NS = "http://www.w3.org/2000/svg"

const app = /** @type {HTMLElement} */ (document.getElementById("app"))

/** @type {RunState} */
let run
/** @type {"move"|"link"} */
let mode = "move"
/** @type {string|null} ชิ้นแรกที่เลือกตอนลากเส้น */
let picked = null
let showPass = false
/** กระดานถูกแก้หลังตรวจครั้งล่าสุด — เลิกทำเครื่องหมายจุดผิดเก่า */
let marksStale = false

main()

async function main() {
  const res = await fetch("scenarios/clinic.json")
  run = startRun(/** @type {Scenario} */ (await res.json()))
  render()
}

/** @param {Command} cmd */
function dispatch(cmd) {
  const before = run.checkNo
  const prev = run
  run = apply(run, cmd)
  if (cmd.type === "check" && run.checkNo > before) marksStale = false
  else if (run !== prev) marksStale = true
  if (cmd.type === "check" && run.checkNo > before && run.passed) showPass = true
  render()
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
  // use case เรียงเป็นคอลัมน์เดียวกลางกรอบ เส้นจาก actor ซ้าย/ขวาจึงไม่ลากผ่านวงรีอื่น
  // เกิน 7 ชิ้นจึงขึ้นคอลัมน์ใหม่ (โจทย์ใหญ่ นศ. ลากจัดเองได้)
  const n = run.pieces.filter((p) => !isActor(p.id)).length
  const perColumn = 7
  const col = Math.floor(n / perColumn)
  return { x: BOX.x + BOX.w / 2 + (col % 2 ? 1 : -1) * Math.ceil(col / 2) * 2 * (UC_RX + 20), y: BOX.y + 80 + (n % perColumn) * 62 }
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

function render() {
  const onBoard = new Set(run.pieces.map((p) => p.id))
  const palette = run.scenario.items.filter((i) => DIAGRAM_KINDS.has(i.kind) && !onBoard.has(i.id))

  app.innerHTML = `
    <section class="side">
      <article class="story">
        <h1>โจทย์: ${esc(run.scenario.title)}</h1>
        <p>${esc(run.scenario.story)}</p>
      </article>
      <section class="palette">
        <h2>ชุดชิ้นส่วน</h2>
        ${palette.length ? "" : '<p class="tip">วางครบทุกชิ้นแล้ว</p>'}
        <ul>${palette
          .map(
            (i) =>
              `<li><button class="chip ${i.kind === "actor" ? "actor" : ""}" data-place="${i.id}">${i.kind === "actor" ? "Actor: " : ""}${esc(i.text)}</button></li>`,
          )
          .join("")}</ul>
      </section>
    </section>
    <section class="board-wrap">
      <div class="toolbar">
        <button class="btn" data-mode="move" aria-pressed="${mode === "move"}">ย้ายชิ้น</button>
        <button class="btn" data-mode="link" aria-pressed="${mode === "link"}">ลากเส้น</button>
        <button class="btn primary" data-check ${run.passed ? "disabled" : ""}>${run.passed ? "ผ่านแล้ว" : "ตรวจ"}</button>
        <span class="tip">${
          mode === "link"
            ? picked
              ? `เลือกอีกชิ้นเพื่อต่อเส้นจาก "${esc(item(picked)?.text ?? "")}"`
              : "คลิกชิ้นแรก แล้วคลิกชิ้นที่สองเพื่อต่อเส้น · คลิกที่เส้นเพื่อลบ"
            : "ลากชิ้นเพื่อย้าย · กด × เพื่อเอาชิ้นออก · คลิกที่เส้นเพื่อลบ"
        }</span>
      </div>
      <div id="board"></div>
      ${feedbackHtml()}
    </section>
    ${showPass ? passHtml() : ""}
  `
  renderBoard()
}

function renderBoard() {
  const mistakes = marksStale ? [] : (run.lastCheck?.mistakes ?? [])
  const holder = /** @type {HTMLElement} */ (app.querySelector("#board"))
  holder.replaceChildren(boardSvg(new Set(mistakes.flatMap((m) => spotPieces(m.spot))), new Set(mistakes.map((m) => m.spot))))
}

function feedbackHtml() {
  const check = run.lastCheck
  if (!check) return ""
  if (check.passed) return `<section class="feedback"><h2>ตรวจรอบที่ ${check.checkNo}: ไม่พบจุดผิด</h2></section>`
  return `<section class="feedback">
    <h2>ตรวจรอบที่ ${check.checkNo}: พบ ${check.mistakes.length} จุดที่ยังไม่ถูก</h2>
    <ul>${check.mistakes.map((m) => `<li>${esc(message(m))}</li>`).join("")}</ul>
  </section>`
}

/** @param {Mistake} m */
function message(m) {
  const pair = isPairSpot(m.spot)
  if (m.kind === "missing") return pair ? `ยังไม่มีเส้นระหว่าง ${m.label}` : `ยังไม่มี "${m.label}" บนกระดาน`
  return pair ? `เส้น ${m.label} ไม่ควรมีใน diagram นี้` : `"${m.label}" ไม่ควรอยู่บน diagram`
}

function passHtml() {
  return `<div class="pass" role="dialog" aria-modal="true" aria-labelledby="pass-title">
    <div class="pass-card">
      <h2 id="pass-title">ผ่าน</h2>
      <p>ตรวจทั้งหมด ${run.checkNo} รอบ</p>
      <button class="btn" data-close-pass>ดู diagram ต่อ</button>
    </div>
  </div>`
}

/** @param {Set<string>} wrong @param {Set<string>} wrongPairs */
function boardSvg(wrong, wrongPairs) {
  const svg = el("svg", { class: "board", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "กระดาน use case diagram" })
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
    g.append(el("line", { class: `line ${wrongPairs.has(spot) ? "wrong" : ""}`, ...coords }))
    const hit = el("line", { class: "line-hit", ...coords })
    hit.append(el("title", {}, "คลิกเพื่อลบเส้น"))
    hit.addEventListener("click", () => dispatch({ type: "disconnect", from: l.from, to: l.to }))
    g.append(hit)
    svg.append(g)
  }
  for (const p of run.pieces) svg.append(pieceSvg(p, wrong.has(p.id)))
  return svg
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
    g.append(
      el("rect", { class: "hit-area", x: -40, y: -52, width: 80, height: 104 }),
      el("circle", { class: "actor-body", cx: 0, cy: -38, r: 11 }),
      el("path", { class: "actor-limb", d: "M0 -27 V2 M-18 -16 H18 M0 2 L-14 24 M0 2 L14 24" }),
      text(card?.text ?? p.id, { x: 0, y: 44, "text-anchor": "middle" }),
    )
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
  dispatch({ type: "connect", from, to: id, line: "assoc" })
}

app.addEventListener("click", (e) => {
  const t = /** @type {HTMLElement} */ (e.target)
  const place = t.closest("[data-place]")
  if (place instanceof HTMLElement && place.dataset.place) {
    const id = place.dataset.place
    return dispatch({ type: "place", id, ...defaultPosition(id) })
  }
  const modeBtn = t.closest("[data-mode]")
  if (modeBtn instanceof HTMLElement) {
    mode = modeBtn.dataset.mode === "link" ? "link" : "move"
    picked = null
    return render()
  }
  if (t.closest("[data-check]")) return dispatch({ type: "check" })
  if (t.closest("[data-close-pass]")) {
    showPass = false
    return render()
  }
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
