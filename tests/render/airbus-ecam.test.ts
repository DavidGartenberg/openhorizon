import { expect, it } from 'vitest'
import { ECAM_IMAGES, drawNativeEcam, type EcamArt } from '../../src/cockpit/airbus-ecam'
import { makeRecordingCtx } from './canvas-stub'

const art = Object.fromEntries(Object.keys(ECAM_IMAGES).map(key => [key, {
  naturalWidth: key === 'fuel' ? 192 : 176,
  naturalHeight: key === 'fuel' ? 108 : key === 'n1' ? 64 : key === 'egt' ? 72 : key === 'flow' ? 90 : 60,
}])) as EcamArt
const engines = { n1Pct: [63, 71], n1CommandPct: 70, n1RedlinePct: 104, egtC: [400, 421],
  ffKgH: [1330, 1760], fuelKg: [13000, 10920] as const, reverse: false, tatC: 12 }

it('draws the live total fuel with the installed six-row atlas at the ACF position', () => {
  const c = makeRecordingCtx()
  expect(drawNativeEcam(c, engines, art)).toBe(true)
  const glyphs = c.calls.filter(call => call.args[0] === art.fuel)
  expect(glyphs.map(({ args }) => [args[1], args[2], args[5], args[6]])).toEqual([
    [24, 18, 1106, 307], [36, 36, 1118, 307], [108, 54, 1130, 307],
    [24, 72, 1142, 307], [0, 90, 1154, 307],
  ])
  const flow = c.calls.filter(call => call.args[0] === art.flow)
  // ROUND_TENS art receives kg/h in tens; leading blanks have no glyph call.
  expect(flow.map(({ args }) => args[1])).toEqual([11, 33, 33, 11, 77, 66])
  expect(c.calls.filter(call => call.args[0] === art.egtNeedle)).toHaveLength(2)
  expect(c.calls.filter(call => call.args[0] === art.reverse)).toHaveLength(0)
})

it('preserves the available all-engine display when the donor cannot represent the aircraft', () => {
  const c = makeRecordingCtx()
  expect(drawNativeEcam(c, { ...engines, n1Pct: [60, 60, 60, 60] }, art)).toBe(false)
  expect(drawNativeEcam(c, engines, {})).toBe(false)
  expect(c.calls).toHaveLength(0)
})
