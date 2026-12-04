#!/usr/bin/env node
/**
 * Audits the demo photos against the curated override table.
 *
 *   node scripts/check_demo_photos.mjs
 *
 * 1. md5s every public/stretches/<id>/{0,1}.webp and lists
 *    - moves whose two frames are byte-identical
 *    - frames that are byte-identical to another move's frame
 *    Every flagged move must have an entry in src/data/demoOverrides.ts
 *    (a photo mode, or photos: 'ok' with a note).
 * 2. Lists photo moves with fewer than 2 steps once overrides are applied.
 *
 * Exits non-zero if anything is unaccounted for. Needs Node ≥ 22.18 (loads the .ts override table).
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { DEMO_OVERRIDES } = await import(join(root, 'src/data/demoOverrides.ts'))
const moves = JSON.parse(readFileSync(join(root, 'src/data/stretches.json'), 'utf8'))

const md5 = (f) => createHash('md5').update(readFileSync(f)).digest('hex')
const dir = join(root, 'public/stretches')
const byHash = new Map()
const identical = []
for (const id of readdirSync(dir).sort()) {
  const files = [0, 1].map((k) => join(dir, id, `${k}.webp`)).filter(existsSync)
  const hashes = files.map(md5)
  hashes.forEach((h, k) => byHash.set(h, [...(byHash.get(h) ?? []), `${id}/${k}`]))
  if (hashes.length === 2 && hashes[0] === hashes[1]) identical.push(id)
}

const shared = [...byHash.values()].map((list) => [...new Set(list.map((x) => x.split('/')[0]))]).filter((ids) => ids.length > 1)

const flagged = new Map()
for (const id of identical) flagged.set(id, 'start and end frames are byte-identical')
for (const ids of shared) for (const id of ids) if (!flagged.has(id)) flagged.set(id, `shares a frame with ${ids.filter((x) => x !== id).join(', ')}`)

let bad = 0
console.log('── Flagged photos ──────────────────────────────────────────')
for (const [id, why] of [...flagged].sort()) {
  const o = DEMO_OVERRIDES[id]
  const status = o?.photos ? `${o.photos}` : 'MISSING OVERRIDE'
  if (!o?.photos || !o.note) bad++
  console.log(`${o?.photos ? '  ok ' : ' !!  '} ${id.padEnd(44)} ${status.padEnd(16)} ${why}`)
}

console.log('\n── Photo moves with fewer than 2 steps (after overrides) ────')
let short = 0
for (const s of moves) {
  const o = DEMO_OVERRIDES[s.id]
  if (s.media === 'none' || o?.photos === 'none') continue
  const steps = o?.steps ?? s.steps
  if (steps.length < 2) {
    short++
    console.log(` !!   ${s.id} (${steps.length} step${steps.length === 1 ? '' : 's'})`)
  }
}
console.log(`${short} photo moves with fewer than 2 steps`)

console.log('\n── stepPhotos length check ─────────────────────────────────')
let mism = 0
for (const [id, o] of Object.entries(DEMO_OVERRIDES)) {
  if (!o.stepPhotos) continue
  const s = moves.find((m) => m.id === id)
  const n = (o.steps ?? s?.steps ?? []).length
  if (o.stepPhotos.length !== n) {
    mism++
    console.log(` !!   ${id}: ${o.stepPhotos.length} stepPhotos for ${n} steps`)
  }
}
console.log(`${mism} mismatches`)

console.log(`\n${flagged.size} flagged, ${bad} unaccounted for`)
process.exit(bad || short || mism ? 1 : 0)
