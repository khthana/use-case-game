// สร้างตารางเฉลยอ่านง่ายของทุกโจทย์ที่มีไฟล์ ลงใน .scratch/use-case-game/review/<id>.md
// ใช้: npm run review
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { reviewTable } from "../src/review/table.js"

const root = new URL("../", import.meta.url)
const outDir = new URL(".scratch/use-case-game/review/", root)
const readJson = (/** @type {string} */ path) => JSON.parse(readFileSync(new URL(path, root), "utf8"))

mkdirSync(outDir, { recursive: true })
for (const entry of readJson("scenarios/index.json")) {
  if (!entry.file) continue
  const scenario = readJson(`scenarios/${entry.file}`)
  const out = new URL(`${scenario.id}.md`, outDir)
  writeFileSync(out, reviewTable(scenario))
  console.log(`เขียน ${out.pathname}`)
}
