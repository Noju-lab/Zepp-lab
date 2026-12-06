import { readFileSync, writeFileSync } from '@zos/fs'

const slots = ['noju-lkp-a.txt', 'noju-lkp-b.txt']
const options = { encoding: 'utf8' }

export function validCoordinates(lat, lon) {
  return Number.isFinite(lat) && Math.abs(lat) <= 90 &&
    Number.isFinite(lon) && Math.abs(lon) <= 180
}

function readSlot(path) {
  try {
    const record = JSON.parse(readFileSync({ path, options }))
    if (record && record.v === 1 && Number.isFinite(record.t) && record.t > 0 &&
        validCoordinates(record.lat, record.lon)) return record
  } catch (_) {
    // An empty or damaged slot is equivalent to a missing fix.
  }
  return null
}

function readSlots() {
  const [a, b] = slots.map(readSlot)
  return b && (!a || b.t > a.t)
    ? { latest: b, next: slots[0] }
    : { latest: a, next: slots[1] }
}

export function lastPosition() {
  return readSlots().latest
}

export function savePosition(lat, lon) {
  if (!validCoordinates(lat, lon)) return false
  const { latest, next: path } = readSlots()
  const t = latest ? Math.max(Date.now(), latest.t + 1) : Date.now()
  const data = JSON.stringify({ v: 1, t, lat, lon })
  try {
    writeFileSync({ path, data, options })
    return readFileSync({ path, options }) === data
  } catch (_) {
    return false
  }
}
