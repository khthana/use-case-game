// ตำแหน่ง (Spot): สิ่งที่ระบุว่าจุดผิดสองครั้งเป็น "จุดเดิม" — ชิ้นหนึ่งชิ้น หรือคู่ชิ้นที่ไม่สนทิศ
// เก็บเป็นสตริงเพื่อให้ serialize และส่งเข้า LMS ได้ตรง ๆ; รูปแบบสตริงรู้จักเฉพาะในไฟล์นี้

/** @param {string} id */
export function pieceSpot(id) {
  return `piece:${id}`
}

/** @param {string} a @param {string} b */
export function pairSpot(a, b) {
  return a < b ? `pair:${a}|${b}` : `pair:${b}|${a}`
}

/** @param {string} spot */
export function isPairSpot(spot) {
  return spot.startsWith("pair:")
}

/** id ในตำแหน่งที่เขียนมาจากภายนอก (เช่นคำใบ้เฉพาะโจทย์) หรือ null ถ้าไม่ตรงรูปแบบที่ตัวตรวจสร้าง @param {string} spot @returns {string[] | null} */
export function parseSpot(spot) {
  if (!/^(piece|pair):/.test(spot)) return null
  const ids = spotPieces(spot)
  if (ids.some((id) => !id || id.includes("|"))) return null
  const canonical = ids.length === 1 && !isPairSpot(spot) ? pieceSpot(ids[0]) : ids.length === 2 ? pairSpot(ids[0], ids[1]) : null
  return canonical === spot ? ids : null
}

/** id ของชิ้นที่อยู่ในตำแหน่งนั้น @param {string} spot @returns {string[]} */
export function spotPieces(spot) {
  const rest = spot.slice(spot.indexOf(":") + 1)
  return isPairSpot(spot) ? rest.split("|") : [rest]
}
