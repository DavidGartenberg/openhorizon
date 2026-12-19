import type { BoeingEicasInput } from './boeing-displays'

/** A330.acf, ECAM DU1 upper / E/W Page. Images stream from the installed aircraft. */
export const ECAM_IMAGES = {
  face: 'ECAM/background-1', fuelLabel: 'ECAM/FOB-1', fuel: 'ECAM/airbus_display_LED_20_green-4',
  n1: 'LED/airbus_display_LED_18_16dec_green-4', egt: 'LED/airbus_display_LED_18_no_Lzero_green-4',
  flow: 'LED/airbus_display_LED_18_rnd_tens_green-4', egtNeedle: 'ECAM/EGT_needle-1',
  n1Needle: 'ECAM/EPR_needle-1', window: 'ECAM/EGT_window-1', missing: 'ECAM/amber_XX_size18-1',
  reverse: 'ECAM/EPR_reverse_window-1',
} as const
export type EcamArt = Partial<Record<keyof typeof ECAM_IMAGES, HTMLImageElement>>

export function drawNativeEcam(c: CanvasRenderingContext2D, d: BoeingEicasInput, art: EcamArt): boolean {
  if (d.n1Pct.length !== 2 || Object.keys(ECAM_IMAGES).some(key => !art[key as keyof EcamArt])) return false
  // The caller translates to the 502px upper display; ACF positions are measured in panel pixels.
  c.save()
  c.translate(-1029, -5)
  c.fillStyle = '#000'
  c.fillRect(1029, 5, 502, 502)
  const sprite = (id: keyof EcamArt, x: number, y: number, frames = 1, frame = 0) => {
    const image = art[id]!, width = image.naturalWidth / frames, height = image.naturalHeight
    c.drawImage(image, frame * width, 0, width, height, x - width / 2, 768 - y - height / 2, width, height)
  }
  const digits = (id: 'fuel' | 'n1' | 'egt' | 'flow', x: number, y: number, value: number, count: number, decimal = false, divisor = 1) => {
    if (!Number.isFinite(value)) { sprite('missing', x, y); return }
    const image = art[id]!, w = image.naturalWidth / 16, h = image.naturalHeight / count
    const n = Math.min(10 ** count - 1, Math.max(0, Math.round(value / divisor * (decimal ? 10 : 1))))
    const figures = String(n).padStart(decimal ? 2 : 1, '0').padStart(count)
    let left = x - (count * w + (decimal ? 9 : 0)) / 2
    for (let i = 0; i < count; i++) {
      const top = 768 - y - h / 2
      if (decimal && i === count - 1) {
        c.drawImage(image, 10 * w, i * h, w, h, left, top, w, h)
        left += 9
      }
      if (figures[i] !== ' ') c.drawImage(image, Number(figures[i]) * w, i * h, w, h, left, top, w, h)
      left += w
    }
  }
  const needle = (key: 'egtNeedle' | 'n1Needle', x: number, y: number, degrees: number) => {
    if (!Number.isFinite(degrees)) return
    c.save()
    c.translate(x, 768 - y)
    c.rotate(degrees * Math.PI / 180)
    const image = art[key]!
    c.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)
    c.restore()
  }
  sprite('face', 1277, 611)
  sprite('fuelLabel', 1121, 452)
  digits('fuel', 1130, 452, d.fuelKg[0] + d.fuelKg[1], 6)
  for (const i of [0, 1]) {
    const x = 1182 + 196 * i, outer = i === 0 ? 1075 : 1484
    const egt = d.egtC[i]!, n1 = d.n1Pct[i]!
    needle('egtNeedle', x, 601, Math.min(1200, Math.max(0, egt)) * 180 / 1200)
    needle('n1Needle', x, 533, -25 + (Math.max(20, n1) - 20) * 182 / 80)
    sprite('window', x, 602)
    digits('egt', x - 1, 602.5, egt, 4)
    digits('n1', x + 20, 517.5, n1, 4, true)
    digits('flow', outer, 586.5, d.ffKgH[i]!, 5, false, 10)
    sprite('missing', x + 16.5, 674.5) // EPR and N3 have no simulation inputs.
    sprite('missing', i === 0 ? 1075 : 1485, 531)
    if (d.reverse) sprite('reverse', x + 4, 699, 2, 1)
  }
  c.restore()
  return true
}
