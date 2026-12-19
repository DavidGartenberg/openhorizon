import { describe, expect, it } from 'vitest'
import { localModelFor, exactLocalModel } from '../src/render/local-aircraft'
import { XP_MODELS, XP_PLACEMENT, XP_CONTROL_LIMITS, XP_SURFACE_CALIBRATION } from '../src/render/xplane-manifest'
import { XP_GA_COCKPITS, gaCockpitFor } from '../src/render/xplane-ga-cockpits'
import { cockpitProfile } from '../src/render/cockpit-profile'
import { ROSTER, rosterParams } from '../src/sim/aircraft/roster'
import { engineArmM } from '../src/sim/aircraft/derive'
import { Aircraft } from '../src/sim/aircraft'

/** Every airplane in the user's X-Plane 12 install (Aircraft/Laminar Research), and the type here that is that airplane.
 *  The two helicopters (Robinson R22, Sikorsky S-76) have no counterpart: there is no rotorcraft flight model. */
const INSTALL: Record<string, string> = {
  'Boeing 737-800': 'B738', 'Airbus A330-300': 'A333', 'McDonnell Douglas MD-82': 'MD82', 'Cessna Citation X': 'C750',
  'Beechcraft King Air C90B': 'BE9L', 'Beechcraft Baron 58': 'BE58', 'Cirrus SR22': 'SR22', 'Cessna 172 SP': 'C172',
  'Piper PA-18 Super Cub': 'PA18', 'Schleicher ASK 21': 'AS21', 'Cirrus Vision SF50': 'SF50', 'Lancair Evolution': 'EVOT',
  "Van's Aircraft RV-10": 'RV10', 'Stinson L-5 Sentinel': 'L5', 'Aero-Works Aerolite 103': 'ARLT', 'BETA Technologies Alia-250': 'ALIA',
  'McDonnell Douglas F-4 Phantom II': 'F4', 'Grumman F-14 Tomcat': 'F14',
}
/** The roster key a player picks for each (the 172 and 737 have their historic keys). */
const PLAYER_KEY: Record<string, string> = { C172: '172', B738: '737' }

describe('every airplane of the X-Plane install is its designated type here', () => {
  for (const [folder, model] of Object.entries(INSTALL)) {
    const key = PLAYER_KEY[model] ?? model
    it(`${folder} → ${key}: its own exterior, exact, with placement and control travel`, () => {
      expect(XP_MODELS[model]?.folder).toBe(folder)
      expect(XP_MODELS[model]!.objs.length).toBeGreaterThan(0)
      expect(XP_MODELS[model]!.objs.every((o) => o.startsWith(`${folder}/objects/`) && !/pilot/i.test(o))).toBe(true)
      expect(XP_PLACEMENT[model]).toBeDefined()
      expect(XP_CONTROL_LIMITS[model]).toBeDefined()
      expect(exactLocalModel(key)?.folder).toBe(folder)
      expect(localModelFor(key)).toMatchObject({ model, exact: true, scale: 1 })
      if (!['B738', 'C172'].includes(model)) expect(ROSTER.some((r) => r.spec.designator === model)).toBe(true)
    })
  }

  it('the light airplanes, the Vision Jet and the fighters fly their own X-Plane cockpits', () => {
    for (const key of ['SF50', 'EVOT', 'RV10', 'L5', 'ARLT', 'ALIA', 'F4', 'F14']) {
      const deck = XP_GA_COCKPITS[key]
      expect(deck?.folder).toBe(Object.keys(INSTALL).find((f) => INSTALL[f] === key))
      expect(deck!.panelObj).toBeTruthy()
      expect(deck!.objs.length).toBeGreaterThan(0)
      expect(deck!.objs.some((o) => (typeof o === 'string' ? o : o.path) === deck!.panelObj)).toBe(false)          // the click map is drawn once
      const P = rosterParams(key)!
      const spec = ROSTER.find((r) => r.spec.designator === key)!.spec
      const profile = cockpitProfile(key, P, { label: spec.label, powerplant: spec.powerplant as never })
      expect(profile.layout).toBe('g1000')
      expect(gaCockpitFor(key, profile.ga!)).toBe(key)
    }
    expect(XP_SURFACE_CALIBRATION.SF50?.leftAilerons).toEqual([0])
  })

  it('airliners keep their decks: the A330 and the MD-82 are not light-airplane cockpits', () => {
    for (const key of ['A333', 'MD82']) {
      const spec = ROSTER.find((r) => r.spec.designator === key)!.spec
      expect(cockpitProfile(key, rosterParams(key)!, { label: spec.label, powerplant: spec.powerplant as never }).layout).toBe('boeingNG')
    }
  })
})

describe('flying the new types', () => {
  it('the Alia-250 is battery-electric: its motor runs and burns nothing', () => {
    const a = new Aircraft(rosterParams('ALIA')!)
    a.spawnOnGround(0, 0, 0)
    a.engineRunning = true
    a.controls.throttle = 1
    const fuel0 = a.fuelKg
    for (let i = 0; i < 600; i++) a.step(1 / 120)
    expect(a.fuelKg).toBe(fuel0)
    expect(a.data.thrustN).toBeGreaterThan(1000)
  })

  it('a single-engine jet has no differential-thrust arm; the twins do', () => {
    expect(engineArmM('SF50', 11.79, 1)).toBe(0)
    expect(rosterParams('SF50')!.jet?.armM).toBe(0)
    expect(rosterParams('F4')!.jet?.armM).toBeGreaterThan(1)
  })

  // Takeoff for every one of them is in tests/validate/fleet-takeoff.test.ts (every menu aircraft takes off).
})
