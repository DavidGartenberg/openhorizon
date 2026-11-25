import { describe, expect, it } from 'vitest'
import { atGainsFor, makeAutothrottle, stepAutothrottle } from '../src/sim/autothrottle'
import { makeAutopilotState, stepAutopilot, type AutopilotInputs } from '../src/sim/autopilot'
import { Aircraft } from '../src/sim/aircraft'
import { B738 } from '../src/sim/aircraft/b738'
import { C172S } from '../src/sim/aircraft/c172s'
import { rosterParams } from '../src/sim/aircraft/roster'
import type { AircraftParams } from '../src/sim/aircraft/params'
import { trim } from '../src/sim/trim'
import { KT, FT, isa } from '../src/sim/atmosphere'

const DT = 1 / 60

/** Climb (or descend) on the autopilot with ALTS armed over `mode`, the A/T holding speed, and record the level-off. */
export function levelOff(P: AircraftParams, kind: string, o: { altFt: number; kt: number; deltaFt: number; mode: 'VS' | 'FLC'; vsFpm: number; seconds: number }) {
  const ac = new Aircraft(P)
  const altM = o.altFt * FT
  const tas = o.kt * KT * Math.sqrt(1.225 / isa(altM).densityKgM3)
  const t = trim({ tasMs: tas, altM, massKg: ac.massKg, flapsDeg: 0, gammaRad: 0, params: P })
  ac.applyTrimState(tas, t.alphaRad, altM, 0, 0, t.elevatorRad, t.throttle, t.rpm)
  ac.controls.throttle = t.throttle
  const ap = makeAutopilotState(), at = makeAutothrottle(atGainsFor(kind))
  const bug = o.altFt + o.deltaFt
  const api: AutopilotInputs = {
    iasKt: o.kt, altitudeFt: o.altFt, verticalSpeedFpm: 0, headingDeg: 0, pitchDeg: 0, rollDeg: 0, masterEnabled: true,
    lateralMode: 'HDG', verticalMode: 'ALTS', underlyingVerticalMode: o.mode, headingBugDeg: 0, altitudeBugFt: bug,
    vsTargetFpm: o.vsFpm, iasTargetKt: o.kt, bankCommandDeg: 0, pitchCommandDeg: 0, navDeviation: 0, glideslopeDeviation: 0,
  }
  ac.step(DT)
  const pitch: number[] = [], alt: number[] = [], vs: number[] = []
  let capturedAt = -1
  for (let i = 0; i < Math.round(o.seconds / DT); i++) {
    const d = ac.data
    Object.assign(api, { iasKt: d.kias, tasKt: d.ktas, altitudeFt: d.altitudeFt, verticalSpeedFpm: d.verticalSpeedFpm, headingDeg: d.headingDeg, pitchDeg: d.pitchDeg, rollDeg: d.rollDeg, trackDeg: d.trackDeg })
    stepAutopilot(ap, DT, api)
    if (capturedAt < 0 && ap.verticalMode === 'ALT') capturedAt = i
    ac.controls.pitch = ap.pitchCmd; ac.controls.roll = ap.rollCmd; ac.controls.yaw = ap.yawCmd; ac.controls.trim = ap.trimCommand
    const cmd = stepAutothrottle(at, DT, {
      armSwitch: true, engageAirborne: true, iasKt: d.kias, targetKt: o.kt, verticalMode: o.mode === 'FLC' && ap.verticalMode !== 'ALT' ? 'FLC' : ap.verticalMode === 'ALT' ? 'ALT' : 'VS',
      pitchModeActive: true, altitudeFt: d.altitudeFt, selectedAltFt: bug, onGround: false, lever: ac.controls.throttle,
    })
    if (cmd !== null) ac.controls.throttle = cmd
    ac.step(DT)
    pitch.push(ac.data.pitchDeg); alt.push(ac.data.altitudeFt); vs.push(ac.data.verticalSpeedFpm)
  }
  // From capture on: how many times the pitch rate changes sign by more than a little (rocking), the pitch swing, overshoot.
  const after = capturedAt < 0 ? [] : pitch.slice(capturedAt)
  let reversals = 0, lastSign = 0
  for (let i = 6; i < after.length; i += 6) {                  // 0.1 s samples
    const rate = (after[i]! - after[i - 6]!) / (6 * DT)
    const sign = Math.abs(rate) < 0.25 ? 0 : Math.sign(rate)
    if (sign !== 0 && lastSign !== 0 && sign !== lastSign) reversals++
    if (sign !== 0) lastSign = sign
  }
  const late = after.slice(Math.round(20 / DT))
  const overshoot = Math.max(...alt.map((a) => Math.sign(o.deltaFt) * (a - bug)))
  return {
    captured: capturedAt >= 0, captureS: capturedAt * DT, reversals,
    pitchSwingAfterCapture: after.length ? Math.max(...after) - Math.min(...after) : NaN,
    latePitchSwing: late.length ? Math.max(...late) - Math.min(...late) : NaN,
    overshootFt: overshoot, finalErrFt: alt[alt.length - 1]! - bug, finalVs: vs[vs.length - 1]!,
    minPitchAfter: after.length ? Math.min(...after) : NaN,
  }
}

describe('autopilot levels off at the selected altitude without rocking (closed loop, real airframes)', () => {
  // The user's report: "when I'm on autopilot and about to hit the altitude the plane rocks up and down". Before the fix the
  // 737 reversed its pitch ~14 times through the level-off and the A330 never settled (±10° pitch, ±2000 fpm, 50 ft off).
  const jets: [string, () => AircraftParams, Parameters<typeof levelOff>[2]][] = [
    ['737 climbing at 2000 fpm', () => B738, { altFt: 10000, kt: 250, deltaFt: 3000, mode: 'VS', vsFpm: 2000, seconds: 150 }],
    ['737 descending at 2000 fpm', () => B738, { altFt: 13000, kt: 250, deltaFt: -3000, mode: 'VS', vsFpm: -2000, seconds: 150 }],
    ['737 descending at 3000 fpm', () => B738, { altFt: 15000, kt: 280, deltaFt: -5000, mode: 'VS', vsFpm: -3000, seconds: 160 }],
    ['737 climbing in FLC', () => B738, { altFt: 10000, kt: 250, deltaFt: 3000, mode: 'FLC', vsFpm: 0, seconds: 180 }],
    ['A330 climbing at 1500 fpm', () => rosterParams('A333')!, { altFt: 20000, kt: 280, deltaFt: 3000, mode: 'VS', vsFpm: 1500, seconds: 180 }],
    ['A330 at cruise, 1000 fpm to FL350', () => rosterParams('A333')!, { altFt: 33000, kt: 270, deltaFt: 2000, mode: 'VS', vsFpm: 1000, seconds: 200 }],
    ['A320 descending at 1800 fpm', () => rosterParams('A320')!, { altFt: 12000, kt: 250, deltaFt: -4000, mode: 'VS', vsFpm: -1800, seconds: 200 }],
  ]
  for (const [name, P, o] of jets) {
    it(`${name}: captures, no pitch rocking, settles on the altitude`, () => {
      const r = levelOff(P(), 'jet', o)
      expect(r.captured).toBe(true)
      expect(r.reversals).toBeLessThanOrEqual(1)
      expect(r.latePitchSwing).toBeLessThan(1.5)
      expect(r.overshootFt).toBeLessThan(40)
      expect(Math.abs(r.finalErrFt)).toBeLessThan(20)
      expect(Math.abs(r.finalVs)).toBeLessThan(150)
    })
  }
  it('Cessna 172 climbing at 500 fpm: captures and settles without a large swing', () => {
    const r = levelOff(C172S, 'piston', { altFt: 4000, kt: 100, deltaFt: 1000, mode: 'VS', vsFpm: 500, seconds: 180 })
    expect(r.captured).toBe(true)
    expect(r.overshootFt).toBeLessThan(40)
    expect(Math.abs(r.finalErrFt)).toBeLessThan(20)
    expect(r.latePitchSwing).toBeLessThan(2)
  })
})
