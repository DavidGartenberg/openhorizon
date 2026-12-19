/**
 * The aircraft of the user's X-Plane 12 install that had no flying counterpart here (2026-11-26, at the user's request:
 * "for the planes in X-Plane, import them into their designated planes"). Each is drawn with its own installed exterior
 * (src/render/xplane-manifest.ts) and flown from its own installed cockpit where it has one (xplane-ga-cockpits.ts).
 *
 * Masses, fuel, stall and Vne are X-Plane's own .acf figures (cross-checked against the published numbers); geometry,
 * power and performance are the published figures. All are B2 rows: approximations validated only to the coarse band
 * (cruise ±10 %, climb not asserted), recorded as such. Deliberate simplifications:
 *  - the Alia-250 flies as a conventional (CTOL) airplane on its pusher; its lift rotors are drawn but do not lift, and its
 *    battery is not modelled (the motor never runs dry);
 *  - the F-4 and F-14 have their military (dry) thrust; afterburner, supersonic flight and the F-14's wing sweep are not
 *    modelled (its wings are drawn forward).
 * The Robinson R22 and Sikorsky S-76 in the install are helicopters; this simulator has no rotorcraft flight model, so they
 * have no flying counterpart.
 */
import type { RosterEntry } from './roster-core'
import { variant } from './roster-core'
import { ROSTER_EXT } from './roster-ext'

const LB = 0.45359237

const md88 = ROSTER_EXT.find((e) => e.spec.designator === 'MD88')!

export const ROSTER_XPLANE: RosterEntry[] = [
  // The X-Plane MD-82 itself (the MD-88 already drew this model, stretched to nothing): the -82 is the same airframe with
  // JT8D-217 engines and the MD-80's 149,500 lb MTOW.
  variant(md88, { designator: 'MD82', label: 'McDonnell Douglas MD-82', emptyKg: 35_330, mtowKg: 67_812, powerplant: { kind: 'jet', staticThrustN: 89_000, count: 2 } }, { jetCruise: { mach: 0.76, altFt: 33_000 } }),
  {
    spec: {
      designator: 'SF50', label: 'Cirrus Vision SF50',
      wingAreaM2: 18.27, spanM: 11.79, lengthM: 9.42,
      emptyKg: 3572 * LB, mtowKg: 6000 * LB, fuelKg: 2000 * LB,
      // Williams FJ33-5A, 1,846 lbf.
      powerplant: { kind: 'jet', staticThrustN: 8_210, count: 1 },
      gear: { layout: 'tricycle', retractable: true },
      flapDetentsDeg: [0, 15, 35], flapMaxDClMax: 0.75,
      stallCleanKcas: 75,
      vSpeeds: { vyKcas: 140, approachKcas: 90, vneKcas: 250, glideKcas: 110 },
    },
    opts: { cd0Class: 'bizjet', sweptJet: false },
    targets: { jetCruise: { mach: 0.5, altFt: 28_000 }, climbFpm: 1600, climbIsMinimum: true },
    tier: 'B2',
  },
  {
    spec: {
      designator: 'EVOT', label: 'Lancair Evolution',
      wingAreaM2: 11.6, spanM: 11.58, lengthM: 9.35,
      emptyKg: 2400 * LB, mtowKg: 4300 * LB, fuelKg: 1156 * LB,
      // Pratt & Whitney PT6A-135A, 750 shp.
      powerplant: { kind: 'turboprop', ratedPowerW: 559_000, count: 1, propDiameterM: 2.13, redlineRpm: 2200, thermoMargin: 1.6 },
      gear: { layout: 'tricycle', retractable: true },
      flapDetentsDeg: [0, 20, 45], flapMaxDClMax: 0.6,
      stallCleanKcas: 76,
      vSpeeds: { vyKcas: 140, approachKcas: 90, vneKcas: 256, glideKcas: 120 },
    },
    opts: { cd0Class: 'turbopropSingle' },
    targets: { cruiseTasKt: 270, cruiseAltFt: 25_000, climbFpm: 4000 },
    tier: 'B2',
  },
  {
    spec: {
      designator: 'RV10', label: "Van's RV-10",
      wingAreaM2: 13.8, spanM: 9.65, lengthM: 7.47,
      emptyKg: 1700 * LB, mtowKg: 2700 * LB, fuelKg: 380 * LB,
      // Lycoming IO-540, 260 hp, constant-speed prop.
      powerplant: { kind: 'piston', ratedPowerW: 193_880, count: 1, propDiameterM: 2.03, redlineRpm: 2700, governed: true },
      gear: { layout: 'tricycle' },
      flapDetentsDeg: [0, 15, 30], flapMaxDClMax: 0.55,
      stallCleanKcas: 65,
      vSpeeds: { vyKcas: 102, approachKcas: 75, vneKcas: 200, glideKcas: 90 },
    },
    opts: { cd0Class: 'cleanPistonSingle' },
    targets: { cruiseTasKt: 175, cruiseAltFt: 8000, climbFpm: 1400 },
    tier: 'B2',
  },
  {
    spec: {
      designator: 'L5', label: 'Stinson L-5 Sentinel',
      wingAreaM2: 14.4, spanM: 10.36, lengthM: 7.34,
      emptyKg: 1600 * LB, mtowKg: 2250 * LB, fuelKg: 216.7 * LB,
      // Lycoming O-435-1, 185 hp.
      powerplant: { kind: 'piston', ratedPowerW: 138_000, count: 1, propDiameterM: 2.08, redlineRpm: 2550 },
      gear: { layout: 'taildragger' },
      flapDetentsDeg: [0, 30, 60], flapMaxDClMax: 0.55,
      stallCleanKcas: 55,
      vSpeeds: { vyKcas: 70, approachKcas: 60, vneKcas: 148, glideKcas: 65 },
      // Tuning: the bush class cd0 flew it 28 % fast; struts, fixed gear and the deep observation fuselage set from the
      // published 130 mph top speed.
      tuning: { cd0: 0.068 },
    },
    opts: { cd0Class: 'bushTaildragger' },
    targets: { cruiseTasKt: 105, cruiseAltFt: 5000, climbFpm: 800 }, // published climb 750-900 fpm at gross
    tier: 'B2',
  },
  {
    spec: {
      designator: 'ARLT', label: 'Aero-Works Aerolite 103',
      wingAreaM2: 12.1, spanM: 9.14, lengthM: 4.6,
      emptyKg: 275 * LB, mtowKg: 551 * LB, fuelKg: 28.6 * LB,
      // Hirth F-33, 28 hp, reduction drive.
      powerplant: { kind: 'piston', ratedPowerW: 20_900, count: 1, propDiameterM: 1.37, redlineRpm: 2600 },
      gear: { layout: 'tricycle' },
      flapDetentsDeg: [0], flapMaxDClMax: 0,
      stallCleanKcas: 28,
      vSpeeds: { vyKcas: 40, approachKcas: 38, vneKcas: 70, glideKcas: 38 },
      // Tuning: an open tube-and-fabric frame with the pilot in the airstream; set from the 55 kt (Part 103) top speed.
      // Its own short gear: the generic sizing gave a 250 kg ultralight a 1.1 m undercarriage with the wheels nearly under the
      // CG, and full power tipped it onto its nose (it could not rotate). Nosewheel 1.2 m ahead, mains 0.3 m aft, ~0.6 m legs.
      tuning: {
        cd0: 0.095,
        gear: {
          nose: { x: 1.2, y: 0, z: 0.58, k: 6000, c: 520, steerMaxRad: 0.4, maxNormalN: 8600 },
          mainL: { x: -0.3, y: -0.8, z: 0.6, k: 13500, c: 1150, steerMaxRad: 0, maxNormalN: 8600 },
          mainR: { x: -0.3, y: 0.8, z: 0.6, k: 13500, c: 1150, steerMaxRad: 0, maxNormalN: 8600 },
        },
      },
      // The scaled C172 prop tables under-read a slow-turning ultralight prop: thrust set so it climbs ~500 fpm (published).
      propThrustScale: 1.4,
    },
    opts: { cd0Class: 'bushTaildragger' },
    targets: { cruiseTasKt: 55, cruiseAltFt: 1000 },
    tier: 'B2',
  },
  {
    spec: {
      designator: 'ALIA', label: 'BETA Alia-250',
      wingAreaM2: 21, spanM: 15.24, lengthM: 11.27,
      // Battery-electric: the "fuel" is a token kilogram that is never burned (see the header).
      emptyKg: 5675 * LB, mtowKg: 6999 * LB, fuelKg: 1,
      powerplant: { kind: 'turboprop', ratedPowerW: 250_000, count: 1, propDiameterM: 2.4, redlineRpm: 2000, electric: true },
      gear: { layout: 'tricycle' },
      flapDetentsDeg: [0, 20, 45], flapMaxDClMax: 0.5,
      stallCleanKcas: 60,
      vSpeeds: { vyKcas: 100, approachKcas: 80, vneKcas: 200, glideKcas: 95 },
      // Tuning: the four stopped lift rotors, their booms and the skids; set from the ~135 kt cruise.
      tuning: { cd0: 0.05 },
    },
    opts: { cd0Class: 'turbopropSingle' },
    targets: { cruiseTasKt: 135, cruiseAltFt: 8000 },
    tier: 'B2',
  },
  {
    spec: {
      designator: 'F4', label: 'McDonnell Douglas F-4 Phantom II',
      wingAreaM2: 49.2, spanM: 11.77, lengthM: 19.2,
      emptyKg: 29_473 * LB, mtowKg: 70_000 * LB, fuelKg: 13_640 * LB,
      // Two General Electric J79s at military (dry) thrust, 11,900 lbf each; afterburner not modelled.
      powerplant: { kind: 'jet', staticThrustN: 52_900, count: 2 },
      gear: { layout: 'tricycle', retractable: true },
      flapDetentsDeg: [0, 30, 60], flapMaxDClMax: 0.5,
      stallCleanKcas: 145,
      vSpeeds: { vyKcas: 350, approachKcas: 150, vneKcas: 760, glideKcas: 250 },
      tuning: { machModel: { mdd: 0.92, dragRiseK: 12 }, jet: { tsfcKgPerNs: 2.4e-5, tsfcMachSlope: 0.4, n1IdlePct: 30, spoolTauS: 1.6 } },
    },
    opts: { cd0Class: 'bizjet', sweptJet: true },
    targets: { jetCruise: { mach: 0.85, altFt: 30_000 }, climbFpm: 4000, climbIsMinimum: true }, // dry thrust at MTOW
    tier: 'B2',
  },
  {
    spec: {
      designator: 'F14', label: 'Grumman F-14D Tomcat',
      wingAreaM2: 52.5, spanM: 19.55, lengthM: 19.1,
      emptyKg: 41_780 * LB, mtowKg: 74_393 * LB, fuelKg: 16_200 * LB,
      // Two General Electric F110-GE-400s at military (dry) thrust, 16,000 lbf each; afterburner and wing sweep not modelled.
      powerplant: { kind: 'jet', staticThrustN: 71_200, count: 2 },
      gear: { layout: 'tricycle', retractable: true },
      flapDetentsDeg: [0, 17, 35], flapMaxDClMax: 0.6,
      stallCleanKcas: 150,
      vSpeeds: { vyKcas: 350, approachKcas: 140, vneKcas: 800, glideKcas: 250 },
      tuning: { machModel: { mdd: 0.92, dragRiseK: 12 }, jet: { tsfcKgPerNs: 2.1e-5, tsfcMachSlope: 0.4, n1IdlePct: 30, spoolTauS: 1.6 } },
    },
    opts: { cd0Class: 'bizjet', sweptJet: true },
    targets: { jetCruise: { mach: 0.8, altFt: 30_000 }, climbFpm: 8000, climbIsMinimum: true },
    tier: 'B2',
  },
]
