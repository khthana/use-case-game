// เรขาคณิตของกระดานที่ตัวตรวจและส่วนแสดงผลใช้ร่วมกัน (หน่วยเดียวกับ viewBox ของ SVG)

export const BOARD = { width: 900, height: 560 }

/** กรอบระบบ (System boundary) */
export const BOUNDARY = { x: 220, y: 30, w: 460, h: 500 }

/** @param {{x: number, y: number}} p */
export function insideBoundary(p) {
  return p.x >= BOUNDARY.x && p.x <= BOUNDARY.x + BOUNDARY.w && p.y >= BOUNDARY.y && p.y <= BOUNDARY.y + BOUNDARY.h
}
