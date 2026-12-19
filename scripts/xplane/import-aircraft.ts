/**
 * Reads installed X-Plane aircraft and prints what this simulator needs to draw each one as its own type: the exterior
 * objects, liveries, placement (CG), control travel and aileron sides, real size, and the cockpit (interior objects,
 * click map, pilot's eye). Nothing is copied: the output is file names and numbers for src/render/xplane-manifest.ts and
 * src/render/xplane-ga-cockpits.ts.
 *
 *   npx vite-node scripts/xplane/import-aircraft.ts "Cirrus Vision SF50" "Van's Aircraft RV-10" …
 *
 * Rules (the same the existing entries follow): an object is EXTERIOR when it is not drawn in the cockpit view (flag bit 0
 * clear) and is drawn outside (bits 1, 3 or 4); light-only and empty objects are dropped. An object is INTERIOR when it is
 * drawn in the cockpit view (bit 0), minus pilot figures, pre-fill, wrecks, easter eggs and light-only objects; glass
 * (bit 13) is drawn last. The click map is the attachment named `../<name>_cockpit.obj`.
 */
import fs from 'node:fs'
import path from 'node:path'
import { parseObj8 } from '../../src/render/xplane-obj8'

const dir = process.env.XPLANE_DIR ?? '/Users/davidgartenberg/X-Plane 12/Aircraft/Laminar Research'

interface Att { file: string; flags: number; x: number; y: number; z: number }

function readAcf(folder: string): { P: Map<string, string>; atts: Att[]; acfName: string } {
  const acfName = fs.readdirSync(path.join(dir, folder)).find((n) => n.endsWith('.acf'))!
  const P = new Map<string, string>()
  for (const line of fs.readFileSync(path.join(dir, folder, acfName), 'latin1').split('\n')) {
    if (!line.startsWith('P ')) continue
    const sp = line.indexOf(' ', 2)
    P.set(line.slice(2, sp), line.slice(sp + 1).trim())
  }
  const atts: Att[] = []
  for (let i = 0; P.has(`_obja/${i}/_v10_att_file_stl`) || P.has(`_obja/${i}/_obj_flags`); i++) {
    const file = P.get(`_obja/${i}/_v10_att_file_stl`)
    if (!file) continue
    atts.push({ file, flags: Number(P.get(`_obja/${i}/_obj_flags`) ?? 0), x: Number(P.get(`_obja/${i}/_v10_att_x_acf_prt_ref`) ?? 0), y: Number(P.get(`_obja/${i}/_v10_att_y_acf_prt_ref`) ?? 0), z: Number(P.get(`_obja/${i}/_v10_att_z_acf_prt_ref`) ?? 0) })
  }
  return { P, atts, acfName }
}

const num = (P: Map<string, string>, k: string): number => Number(P.get(k) ?? 0)
const maxOf = (P: Map<string, string>, prefix: string): number => {
  let m = 0
  for (const [k, v] of P) if (k.startsWith(prefix)) m = Math.max(m, Number(v) || 0)
  return m
}

function parse(folder: string, rel: string) {
  const file = path.join(dir, folder, 'objects', rel)
  if (!fs.existsSync(file)) return null
  try { return parseObj8(fs.readFileSync(file, 'utf8')) } catch { return null }
}

const SKIP_INTERIOR = /pilot|prefill|wreck|crew|austin|ufo|particle|_lights?\.obj$|lights_|passenger|people|figure|helmet/i

export function importAircraft(folder: string) {
  const { P, atts } = readAcf(folder)
  const exterior: string[] = []
  const interior: Array<{ path: string; glass?: true }> = []
  let panelObj: string | null = null
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  const ailerons = new Map<number, number>() // index -> summed x of its geometry (sign = side)
  for (const a of atts) {
    if (/^\.\.\/.*_cockpit\.obj$/i.test(a.file)) { panelObj = a.file.slice(3); continue }
    const obj = parse(folder, a.file)
    const tris = obj ? obj.indices.length / 3 : 0
    if (!obj || tris === 0) continue
    const inside = (a.flags & 1) !== 0
    const outside = (a.flags & (2 | 8 | 16)) !== 0
    if (!inside && outside && !/pilot|helmet|crew/i.test(a.file)) {
      exterior.push(`${folder}/objects/${a.file}`)
      for (let i = 0; i < obj.vertices.length; i += 3) {
        minX = Math.min(minX, obj.vertices[i]!); maxX = Math.max(maxX, obj.vertices[i]!)
        minZ = Math.min(minZ, obj.vertices[i + 2]!); maxZ = Math.max(maxZ, obj.vertices[i + 2]!)
      }
      // Which aileron index each side's geometry is animated by: the mean x of the triangles under an aileron rotation.
      for (const d of obj.draws) {
        for (const id of d.animPath) {
          const node = obj.anims[id]
          for (const s of node?.specs ?? []) {
            const m = /aileron[12]_deg\[(\d+)\]/.exec(s.dataref)
            if (!m || s.kind !== 'rotate') continue
            let sx = 0
            for (let t = d.start; t < d.start + d.count; t++) sx += obj.vertices[obj.indices[t]! * 3]!
            ailerons.set(Number(m[1]), (ailerons.get(Number(m[1])) ?? 0) + sx)
          }
        }
      }
    } else if (inside && !SKIP_INTERIOR.test(a.file)) {
      interior.push((a.flags & 0x2000) !== 0 ? { path: `objects/${a.file}`, glass: true } : { path: `objects/${a.file}` })
    }
  }
  interior.sort((p, q) => Number(!!p.glass) - Number(!!q.glass))
  const liveriesDir = path.join(dir, folder, 'liveries')
  const liveries = fs.existsSync(liveriesDir) ? fs.readdirSync(liveriesDir).filter((n) => !n.startsWith('.')) : []
  const offset = atts.find((a) => (a.flags & 1) !== 0 && (a.x || a.y || a.z))
  return {
    folder,
    objs: exterior,
    liveries,
    cgFt: [0, num(P, 'acf/_cgY'), num(P, 'acf/_cgZ')] as [number, number, number],
    sizeM: { spanM: +(maxX - minX).toFixed(2), lengthM: +(maxZ - minZ).toFixed(2) },
    controlLimits: {
      flap1: maxOf(P, 'acf/_flap1_dn/'), flap2: maxOf(P, 'acf/_flap2_dn/'),
      aileron1: Math.max(num(P, 'acf/_ailn1_up'), num(P, 'acf/_ailn1_dn')), aileron2: Math.max(num(P, 'acf/_ailn2_up'), num(P, 'acf/_ailn2_dn')),
      speedbrake1: num(P, 'acf/_sbrk1_up_grnd') || num(P, 'acf/_sbrk1_up_air'), speedbrake2: num(P, 'acf/_sbrk2_up_grnd') || num(P, 'acf/_sbrk2_up_air'),
      spoiler1: num(P, 'acf/_spoi1_with_grnd_sbrk'), spoiler2: num(P, 'acf/_spoi2_with_grnd_sbrk'),
    },
    calibration: {
      aileron: [num(P, 'acf/_ailn1_up'), num(P, 'acf/_ailn1_dn')] as [number, number],
      elevator: [num(P, 'acf/_elev1_up'), num(P, 'acf/_elev1_dn')] as [number, number],
      rudder: [num(P, 'acf/_rudd1_lf'), num(P, 'acf/_rudd1_rt')] as [number, number],
      // X-Plane numbers wing parts in left/right pairs, even = left (the summed-geometry test above swapped sides on the
      // 737, the Alia and the F-4, so the pairing rule is what is used; tests/render/native-surfaces.test.ts checks it).
      leftAilerons: [...ailerons.keys()].filter((i) => i % 2 === 0).sort((a, b) => a - b),
      rightAilerons: [...ailerons.keys()].filter((i) => i % 2 === 1).sort((a, b) => a - b),
    },
    cockpit: {
      panelObj,
      panelBackground: fs.existsSync(path.join(dir, folder, 'cockpit_3d/-PANELS-/Panel.png')) ? 'cockpit_3d/-PANELS-/Panel.png' : null,
      eyeFt: [num(P, 'acf/_pe_xyz/0'), num(P, 'acf/_pe_xyz/1'), num(P, 'acf/_pe_xyz/2')] as [number, number, number],
      ...(offset ? { offsetFt: [offset.x, offset.y, offset.z] as [number, number, number] } : {}),
      objs: interior,
    },
    acf: { emptyLb: num(P, 'acf/_m_empty'), maxLb: num(P, 'acf/_m_max'), fuelLb: num(P, 'acf/_m_fuel_max_tot'), vneKt: num(P, 'acf/_Vne_kts'), vsoKt: num(P, 'acf/_Vso_kts'), vsKt: num(P, 'acf/_Vs_kts') },
  }
}

if (process.argv.length > 2) {
  for (const folder of process.argv.slice(2)) console.log(JSON.stringify(importAircraft(folder)))
}
