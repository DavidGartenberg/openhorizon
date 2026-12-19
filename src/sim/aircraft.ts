import { flapIndex, airbrakeFlapFloor, mixFlaperons } from './flaperons'
import { makeSpoilerPanels, resetSpoilerPanels, spoilerLayoutFor, stepSpoilers, type SpoilerPanels } from './spoilers'
/**
 * The aircraft (§5): 6-DOF rigid body integrating aero + propulsion + gear +
 * gravity at the fixed timestep. Body axes x fwd / y right / z down; world is
 * local flat NED for Phase 1 (geodetic truth state arrives with Phase 2).
 * Zero heap allocation in step() — all scratch preallocated.
 */
import { C172S } from './aircraft/c172s'
import type { AircraftParams } from './aircraft/params'
import { computeAero, makeAeroOutput, type AeroInput } from './aero'
import { stepPropulsion, makePropulsionState, type PropulsionState } from './propulsion'
import { makeTurbofanState, stepTurbofan, windmillDragN, type JetParams, type TurbofanState } from './turbofan'
import { computeGear, makeGearOutput, type GearInput } from './gear'
import { isa, casFromTas, kiasFromKcas, G, KT, FT, R_AIR, type AirState } from './atmosphere'
import {
  v3, q4, v3set, v3copy, v3cross, qrotate, qrotateInv, qintegrate, qfromEuler,
  qtoEuler, clamp, type Euler,
} from '../math/vec'

export interface Controls {
  /** Stick/yoke: +1 = full aft (nose up), -1 = full forward. */
  pitch: number
  /** +1 = full right roll. */
  roll: number
  /** +1 = right pedal. */
  yaw: number
  throttle: number // [0, 1]
  mixture: number // [0, 1]
  flapsIndex: number // 0..3 → 0/10/20/30°
  brakeLeft: number
  brakeRight: number
  /** Elevator trim, [-1, 1] → ±trimMaxRad. */
  trim: number
}

export interface FlightData {
  kias: number
  kcas: number
  ktas: number
  groundSpeedKt: number
  /** Ground-track direction, deg true; equals heading below ~3 kt GS. */
  trackDeg: number
  altitudeFt: number
  aglFt: number
  verticalSpeedFpm: number
  headingDeg: number
  pitchDeg: number
  rollDeg: number
  alphaDeg: number
  betaDeg: number
  rpm: number
  fuelFlowGph: number
  loadFactorG: number
  stallFraction: number
  onGround: boolean
  flapsDeg: number
  shaftPowerW: number
  thrustN: number
  /** Jet N1 % (0 for piston aircraft). */
  n1Pct: number
  /** Each side's N1 (engine 1 side, engine 2 side), %: they differ with differential thrust or an engine out. */
  n1SidesPct: [number, number]
  /** Landing gear position, 1 = down/locked (fixed gear is always 1). */
  gearPos: number
}

export class Aircraft {
  /** Which airplane this body is (Phase 10a fleet): all physics modules read
   *  through these params. Defaults to the C172S — every existing caller and
   *  test constructs `new Aircraft()` and gets bit-identical behavior. */
  readonly P: AircraftParams

  // ---- state ----
  readonly posNed = v3() // m, z down (altitude = -z)
  readonly velBody = v3() // u, v, w m/s
  readonly quat = q4() // body→NED
  readonly rates = v3() // p, q, r rad/s
  readonly prop: PropulsionState = makePropulsionState()
  fuelKg: number
  payloadKg: number // pilot + passengers + bags
  flapsDeg = 0

  /** Turbofan state when P.jet is present, else null (piston). */
  readonly jetState: TurbofanState | null

  /** Gear lever state (systems-layer field like engineRunning, NOT a
   *  Controls axis — the AP/override paths must never retract the gear
   *  by accident). Fixed-gear aircraft ignore it. */
  gearDownCommanded = true
  /** Actual gear position 0..1 (1 = down/locked). Fixed gear pins at 1. */
  gearPos = 1
  /** Speedbrake lever [0,1] (spoilers param present); actuator below. */
  spoilerCmd = 0
  spoilerPos = 0
  /** Speedbrake ARM: on touchdown the ground spoilers auto-deploy. */
  spoilerArmed = false
  /** An airliner's wing panels, each at its own angle (spoilers.ts); null for types with a single airbrake actuator. */
  readonly spoilerPanels: SpoilerPanels | null
  /** Reverse thrust: commanded by the pilot, deploy INTERLOCKED to
   *  weight-on-wheels (real airplane behavior). */
  reverseCmd = false
  /** Reverser sleeves, the furthest-out side (what a single-sleeve consumer shows). */
  reversePos = 0
  /** Each side's reverser sleeves, engine 1 side and engine 2 side, 0 stowed … 1 deployed. */
  readonly reversePosSides: [number, number] = [0, 0]

  /**
   * Differential thrust: each side's thrust lever (engine 1 side = left, engine 2 side = right) from hardware levers that move
   * separately, and whether that side is in reverse. It is used only while its mean is still `controls.throttle`: anything else
   * that sets the throttle (autothrottle, autoland, the keyboard) drives both sides together, so a stale split never overrides it.
   */
  throttleSplit: { left: number; right: number; reverseLeft: boolean; reverseRight: boolean } | null = null
  /** Each engine side's running power share (engine 1 side, engine 2 side), set by the systems layer from the engine masters;
   *  null = both sides follow jetPowerFactor (symmetric). An engine out then yaws the airplane toward it. */
  jetSidePower: [number, number] | null = null
  /** Each side's turbofan (half the engines each). */
  readonly jetSides: [TurbofanState, TurbofanState] | null
  private readonly jetHalf: JetParams | null
  /** Each side's thrust last step, N (engine 1 side, engine 2 side). */
  readonly thrustSidesN: [number, number] = [0, 0]

  constructor(params: AircraftParams = C172S) {
    this.P = params
    this.spoilerPanels = params.spoilers?.family ? makeSpoilerPanels(spoilerLayoutFor(params.spoilers.family)) : null
    this.resetFlaps()
    this.fuelKg = params.fuelCapacityKg
    // Preserve the established 250 kg default where it fits, while small
    // aircraft and gliders cannot boot heavier than their published MTOW.
    this.payloadKg = Math.min(250, Math.max(params.mtowKg - params.emptyMassKg - this.fuelKg, 0))
    this.jetState = params.jet ? makeTurbofanState(params.jet) : null
    this.jetHalf = params.jet ? { ...params.jet, engines: params.jet.engines / 2 } : null
    this.jetSides = this.jetHalf ? [makeTurbofanState(this.jetHalf), makeTurbofanState(this.jetHalf)] : null
  }

  readonly controls: Controls = {
    pitch: 0, roll: 0, yaw: 0, throttle: 0, mixture: 1,
    flapsIndex: 0, brakeLeft: 0, brakeRight: 0, trim: 0,
  }

  /** Last inputs/surface angles actually passed to physics. Animation reads
   * this snapshot after AP/SAS and trim mixing, never a restored command. */
  readonly appliedControlSurfaces = { pitch: 0, roll: 0, yaw: 0, trim: 0, elevatorCommandRad: 0, trimRad: 0, elevatorSurfaceRad: 0, stabilizerRad: 0, elevatorRad: 0, aileronRad: 0, rudderRad: 0, flapsDeg: 0, flaperonLeftRad: 0, flaperonRightRad: 0 }

  /** Extra wind in NED (from WindModel), applied as air-mass motion. */
  readonly windNed = v3()

  /** Terrain elevation (m MSL) at frame-local NED (north, east); Phase 2+. */
  groundElevAt: ((n: number, e: number) => number) | null = null

  /** Live-weather ISA temperature offset, °C (Phase 5 §11): shifts air
   *  density (hot day → thinner air → longer takeoff, weaker climb) while
   *  leaving pressure untouched — the dominant density-altitude term. 0 =
   *  ISA, which keeps the POH validation suite exactly as tuned. */
  isaTempOffsetC = 0

  /** Systems layer (Phase 3): whether the engine is actually running. Phase
   *  1/2 always ran the engine, so this defaults to true — callers that
   *  never touch systems (existing tests, current main.ts) see identical
   *  behavior. `src/sim/systems/engine-start.ts` drives this once wired in
   *  by the caller, making "stopped" (cold-and-dark, fuel-starved, shut
   *  down) a real reachable state: false here means no fuel is available
   *  to the engine this step, same mechanism as running the tank dry. */
  engineRunning = true

  /** Fraction of jet engine groups running, applied to both sides alike when jetSidePower is not set. */
  jetPowerFactor = 1

  /** Intake power multiplier from the carb-ice model (Phase 11b), set by
   *  the systems layer each frame. 1 (default) = clear venturi — injected
   *  engines and all existing callers see identical behavior. */
  intakePowerFactor = 1

  /** groundElevAt with a finite guard: a flaky terrain sample (NaN tile
   *  decode) must never reach aero (AGL/ground effect) or gear math —
   *  fall back to sea level, which is what a missing tile really means. */
  private safeGroundElev(n: number, e: number): number {
    const h = this.groundElevAt?.(n, e) ?? 0
    return Number.isFinite(h) ? h : 0
  }

  readonly data: FlightData = {
    kias: 0, kcas: 0, ktas: 0, groundSpeedKt: 0, trackDeg: 0, altitudeFt: 0, aglFt: 0,
    verticalSpeedFpm: 0, headingDeg: 0, pitchDeg: 0, rollDeg: 0,
    alphaDeg: 0, betaDeg: 0, rpm: 0, fuelFlowGph: 0, loadFactorG: 1,
    stallFraction: 0, onGround: false, flapsDeg: 0, shaftPowerW: 0, thrustN: 0,
    n1Pct: 0, n1SidesPct: [0, 0], gearPos: 1,
  }

  // ---- scratch (no allocation in step) ----
  private readonly air: AirState = isa(0)
  private readonly velNed = v3()
  private readonly windBody = v3()
  private readonly vAirBody = v3()
  private readonly force = v3()
  private readonly moment = v3()
  private readonly gravBody = v3()
  private readonly coriolis = v3()
  private readonly euler: Euler = { yaw: 0, pitch: 0, roll: 0 }
  private readonly aeroOut = makeAeroOutput()
  private readonly gearOut = makeGearOutput()
  private readonly gearIn: GearInput = {
    posNed: this.posNed, velNed: this.velNed, quat: this.quat, rates: this.rates,
    rudder: 0, brakeLeft: 0, brakeRight: 0, groundZ: 0,
    groundZAt: (n, e) => -this.safeGroundElev(n, e),
  }
  private readonly aeroIn: AeroInput = {
    rho: 1.225, vAir: 0, alpha: 0, beta: 0, alphaDot: 0, p: 0, q: 0, r: 0,
    elevatorRad: 0, aileronRad: 0, rudderRad: 0, flapsDeg: 0,
    thrustN: 0, propTorqueNm: 0, heightAglM: 0,
  }
  private alphaPrev = 0
  private alphaDotFilt = 0

  get massKg(): number {
    return this.P.emptyMassKg + this.fuelKg + this.payloadKg
  }

  heldFlapFloorDeg = 0
  private selectedFlapIndex = 0
  selectFlaps(index: number, deliberate = true): void {
    const next = flapIndex(this.P,index)
    if (deliberate || next !== this.selectedFlapIndex) this.heldFlapFloorDeg = airbrakeFlapFloor(this.P,this.spoilerPos)
    this.controls.flapsIndex = this.selectedFlapIndex = next
  }
  resetFlaps(index = this.P.flapDefaultIndex ?? 0): void {
    this.controls.flapsIndex = this.selectedFlapIndex = flapIndex(this.P,index)
    this.heldFlapFloorDeg = airbrakeFlapFloor(this.P,0)
    this.flapsDeg = this.P.flapDetentsDeg[this.controls.flapsIndex]!
    this.data.flapsDeg = this.flapsDeg
    this.appliedControlSurfaces.flapsDeg = this.flapsDeg
    if(this.P.flaperons) mixFlaperons(this.P,this.flapsDeg,0,this.appliedControlSurfaces)
  }

  /** Place the aircraft on the ground at rest, heading ψ (rad). A tricycle
   *  sits at the tuned C172 attitude (bit-exact legacy path); a taildragger
   *  rests three-point at the pitch where mains and tailwheel touch
   *  together: tanθ = (z_main − z_tail)/(x_main − x_tail) in body frame. */
  spawnOnGround(north: number, east: number, headingRad: number, groundElevM = 0): void {
    const tail = this.P.gear.tail
    let pitch = 0.03
    let cgHeightM = this.P.gear.mainL.z - 0.07
    if (tail) {
      const main = this.P.gear.mainL
      pitch = Math.atan2(main.z - tail.z, main.x - tail.x)
      cgHeightM = main.z * Math.cos(pitch) - main.x * Math.sin(pitch) - 0.05
    }
    qfromEuler(this.quat, headingRad, pitch, 0)
    v3set(this.posNed, north, east, -(groundElevM + cgHeightM))
    v3set(this.velBody, 0, 0, 0)
    v3set(this.rates, 0, 0, 0)
    this.prop.omegaRadS = (700 * Math.PI) / 30
    // Respawn hygiene (9B): a respawned jet used to come back at the
    // last flight's N1 against the brakes, with speedbrakes armed and
    // reversers still commanded; interlocks also read one step of stale
    // flight data.
    this.resetFlaps()
    this.spoilerCmd = 0
    this.spoilerPos = 0
    this.spoilerArmed = false
    if (this.spoilerPanels) resetSpoilerPanels(this.spoilerPanels)
    this.reverseCmd = false
    this.reversePos = 0
    this.reversePosSides[0] = this.reversePosSides[1] = 0
    this.inHardContact = false
    this.lastImpact = null
    this.throttleSplit = null
    for(const key of Object.keys(this.appliedControlSurfaces) as Array<keyof typeof this.appliedControlSurfaces>)this.appliedControlSurfaces[key]=0
    this.alphaDotFilt = 0
    if (this.jetState && this.P.jet) Object.assign(this.jetState, makeTurbofanState(this.P.jet))
    if (this.jetSides && this.jetHalf) for (const side of this.jetSides) Object.assign(side, makeTurbofanState(this.jetHalf))
    this.data.onGround = true
    this.data.kias = 0
    this.data.verticalSpeedFpm = 0
  }

  /** Set only on a numeric blowup or an absurd ground speed; freezes physics until reset. Hitting the ground hard never does:
   *  the pilot asked for the sim to keep going (see lastImpact). */
  crashed = false
  /** Hard ground contacts so far (a strut driven past its travel, or the belly on the ground with the gear up), and the latest
   *  one with its sink rate: reported to the pilot, never a stop. */
  impactCount = 0
  lastImpact: { kind: 'hard' | 'belly'; fpm: number } | null = null
  private inHardContact = false

  step(dt: number): void {
    if (this.crashed) return
    const c = this.controls
    const m = this.massKg
    const altM = -this.posNed.z
    isa(altM, this.air)
    if (this.isaTempOffsetC !== 0) {
      this.air.temperatureK += this.isaTempOffsetC
      this.air.densityKgM3 = this.air.pressurePa / (R_AIR * this.air.temperatureK)
    }
    const rho = this.air.densityKgM3

    // Air-relative velocity in body frame.
    qrotateInv(this.windBody, this.quat, this.windNed)
    v3set(
      this.vAirBody,
      this.velBody.x - this.windBody.x,
      this.velBody.y - this.windBody.y,
      this.velBody.z - this.windBody.z,
    )
    const vAir = Math.max(Math.hypot(this.vAirBody.x, this.vAirBody.y, this.vAirBody.z), 0.001)
    const alpha = Math.atan2(this.vAirBody.z, Math.max(this.vAirBody.x, 0.5))
    const beta = Math.asin(clamp(this.vAirBody.y / vAir, -1, 1))

    // Filtered alpha-dot (downwash lag terms).
    const alphaDotRaw = (alpha - this.alphaPrev) / dt
    this.alphaDotFilt += clamp(alphaDotRaw - this.alphaDotFilt, -50 * dt, 50 * dt)
    this.alphaPrev = alpha

    // ---- gear transit (Phase 11e; fixed gear pins at 1) ----
    if (this.P.spoilers) {
      // ARM → auto-deploy on touchdown (ground spoilers).
      if (this.P.spoilers.groundAutoDeploy && this.spoilerArmed && this.data.onGround) { this.spoilerCmd = 1; this.spoilerArmed = false }
      if (this.spoilerPanels) {
        const lastGate = this.P.flapDetentsDeg[this.P.flapDetentsDeg.length - 1] ?? 0
        this.spoilerPos = stepSpoilers(this.spoilerPanels, {
          lever: this.spoilerCmd, onGround: this.data.onGround, groundSpeedKt: this.data.groundSpeedKt,
          throttle: c.throttle, reverse: this.reverseCmd, flapsFrac: lastGate > 0 ? this.flapsDeg / lastGate : 0,
          roll: c.roll, kcas: this.data.kcas,
        }, dt).aeroFrac
      } else {
        const sRate = this.P.spoilers.ratePerS * dt
        this.spoilerPos = clamp(this.spoilerPos + clamp(this.spoilerCmd - this.spoilerPos, -sRate, sRate), 0, 1)
      }
    }
    this.selectFlaps(c.flapsIndex, false)
    let flapTarget = this.P.flapDetentsDeg[c.flapsIndex]!
    if (this.P.flaperons) {
      this.heldFlapFloorDeg = Math.max(this.heldFlapFloorDeg,airbrakeFlapFloor(this.P,this.spoilerPos))
      flapTarget = Math.max(flapTarget,this.heldFlapFloorDeg)
    }
    this.flapsDeg += clamp(flapTarget-this.flapsDeg,-this.P.flapRateDegS*dt,this.P.flapRateDegS*dt)
    // Each side's lever and reverse: the hardware split while it is current, otherwise both sides together.
    const split = this.throttleSplit && Math.abs((this.throttleSplit.left + this.throttleSplit.right) / 2 - c.throttle) < 0.02 ? this.throttleSplit : null
    const sideThrottle: [number, number] = split ? [split.left, split.right] : [c.throttle, c.throttle]
    const sideReverse: [boolean, boolean] = this.reverseCmd ? (split && (split.reverseLeft || split.reverseRight) ? [split.reverseLeft, split.reverseRight] : [true, true]) : [false, false]
    if (this.P.reversers) {
      const rRate = dt / this.P.reversers.transitS
      for (const k of [0, 1] as const) {
        const tgt = sideReverse[k] && this.data.onGround ? 1 : 0
        this.reversePosSides[k] = clamp(this.reversePosSides[k] + clamp(tgt - this.reversePosSides[k], -rRate, rRate), 0, 1)
      }
      this.reversePos = Math.max(this.reversePosSides[0], this.reversePosSides[1])
    }
    if (this.P.gearRetractable) {
      const rate = dt / this.P.gearRetractable.transitS
      this.gearPos = clamp(this.gearPos + (this.gearDownCommanded ? rate : -rate), 0, 1)
    }

    // ---- propulsion ----
    // Params passed EXPLICITLY here and below: the modules' defaulted
    // C172S args exist for external callers/tests — if the 6-DOF relied on
    // the default, every fleet member would silently fly a C172 (§1).
    let mach = 0
    let thrustYawNm = 0
    if (this.P.jet && this.jetState && this.jetSides && this.jetHalf) {
      // Jet path: turbofan drives the shared `prop` output struct so the
      // force assembly / fuel / data plumbing below is powerplant-agnostic.
      // Two sides (engine 1 side, engine 2 side), half the engines each, each with its own lever, spool, reverser and running
      // state: their total is what the old single model gave when they match, and their difference yaws the airplane.
      mach = vAir / this.air.speedOfSoundMs
      const symmetric = Number.isFinite(this.jetPowerFactor) ? clamp(this.jetPowerFactor, 0, 1) : 0
      let thrust = 0, fuel = 0, shaft = 0
      for (const k of [0, 1] as const) {
        const st = this.jetSides[k]
        const sideFactor = this.jetSidePower ? this.jetSidePower[k] : symmetric
        const powerFactor = Number.isFinite(sideFactor) ? clamp(sideFactor, 0, 1) : 0
        const running = this.fuelKg > 0.5 && this.engineRunning && powerFactor > 0
        stepTurbofan(st, dt, sideThrottle[k], rho, mach, running, this.jetHalf)
        let t = running ? st.thrustN * powerFactor : 0
        // Reversers: cascade redirect — effective thrust swings negative as
        // the sleeves translate (weight-on-wheels interlocked upstream).
        // RUNNING engines only: a dead engine's thrust is already negative
        // windmill drag, and the negative reverse multiplier turned it into
        // FORWARD thrust from a flamed-out engine.
        if (this.P.reversers && this.reversePosSides[k] > 0 && running) t *= 1 - this.reversePosSides[k] * (1 + this.P.reversers.effectiveness)
        // Dead engines drag in either reverser position; never reverse drag into thrust.
        t -= windmillDragN(rho, vAir, this.jetHalf) * (running ? 1 - powerFactor : 1)
        this.thrustSidesN[k] = t
        thrust += t
        fuel += st.fuelFlowKgS * powerFactor
        shaft += Math.max(st.thrustN * powerFactor * vAir, 0)
      }
      // Left side's thrust minus the right side's, on its arm: more thrust on the left swings the nose right (+z body moment).
      thrustYawNm = (this.P.jet.armM ?? 0) * (this.thrustSidesN[0] - this.thrustSidesN[1])
      this.jetState.n1Pct = (this.jetSides[0].n1Pct + this.jetSides[1].n1Pct) / 2
      this.jetState.thrustN = this.jetSides[0].thrustN + this.jetSides[1].thrustN
      this.jetState.fuelFlowKgS = this.jetSides[0].fuelFlowKgS + this.jetSides[1].fuelFlowKgS
      this.prop.thrustN = thrust
      this.prop.torqueNm = 0
      this.prop.fuelFlowKgS = fuel
      this.prop.shaftPowerW = shaft
      this.prop.rpm = 0
      this.prop.omegaRadS = 0
    } else {
      stepPropulsion(
        this.prop, dt, c.throttle, c.mixture, rho,
        Math.max(this.vAirBody.x, 0), this.fuelKg > 0.5 && this.engineRunning,
        this.P, this.intakePowerFactor,
      )
    }
    if (this.P.electric) this.prop.fuelFlowKgS = 0 // battery-electric: nothing burns
    this.fuelKg = Math.max(this.fuelKg - this.prop.fuelFlowKgS * dt, 0)

    // ---- aero ----
    const ai = this.aeroIn
    ai.rho = rho
    ai.vAir = vAir
    ai.alpha = alpha
    ai.beta = beta
    ai.alphaDot = this.alphaDotFilt
    ai.p = this.rates.x
    ai.q = this.rates.y
    ai.r = this.rates.z
    // Trim-tab aircraft: tab + elevator share the surface — total clamps to
    // elevator travel (C172, bit-exact). Trimmable-stabilizer aircraft: the
    // stab is its own surface; its authority adds beyond elevator stops.
    ai.elevatorRad = this.P.trimIsStabilizer
      ? clamp(-c.pitch * this.P.elevatorMaxRad, -this.P.elevatorMaxRad, this.P.elevatorMaxRad) - c.trim * this.P.trimMaxRad
      : clamp(-c.pitch * this.P.elevatorMaxRad - c.trim * this.P.trimMaxRad, -this.P.elevatorMaxRad, this.P.elevatorMaxRad)
    ai.aileronRad = c.roll * this.P.aileronMaxRad
    // Convention bridge: +input = right pedal = nose right. The aero
    // derivatives use Roskam's +δr = trailing-edge-left (nose left), so the
    // aerodynamic rudder angle is the negative of the pilot input.
    ai.rudderRad = -c.yaw * this.P.rudderMaxRad
    Object.assign(this.appliedControlSurfaces, {pitch:c.pitch,roll:c.roll,yaw:c.yaw,trim:c.trim,
      elevatorCommandRad:-c.pitch*this.P.elevatorMaxRad,trimRad:-c.trim*this.P.trimMaxRad,
      elevatorSurfaceRad:this.P.trimIsStabilizer ? -c.pitch*this.P.elevatorMaxRad : ai.elevatorRad,
      stabilizerRad:this.P.trimIsStabilizer ? -c.trim*this.P.trimMaxRad : 0,
      elevatorRad:ai.elevatorRad,aileronRad:ai.aileronRad,rudderRad:ai.rudderRad})
    this.appliedControlSurfaces.flapsDeg = this.flapsDeg
    if(this.P.flaperons) {
      mixFlaperons(this.P,this.flapsDeg,c.roll,this.appliedControlSurfaces)
      ai.aileronRad = this.appliedControlSurfaces.aileronRad
    }
    ai.flapsDeg = this.appliedControlSurfaces.flapsDeg
    ai.thrustN = this.prop.thrustN
    ai.propTorqueNm = this.prop.torqueNm
    ai.mach = mach
    ai.extraCd = (this.P.gearRetractable ? this.P.gearRetractable.dCdExtended * this.gearPos : 0) +
      (this.P.spoilers ? this.P.spoilers.dCd * this.spoilerPos : 0)
    ai.extraClDump = this.P.spoilers ? this.P.spoilers.dCl * this.spoilerPos : 0
    const groundElev = this.safeGroundElev(this.posNed.x, this.posNed.y)
    ai.heightAglM = altM - groundElev
    this.data.aglFt = ai.heightAglM / FT
    computeAero(ai, this.aeroOut, this.P)

    v3copy(this.force, this.aeroOut.force)
    this.force.x += this.prop.thrustN
    v3copy(this.moment, this.aeroOut.moment)
    this.moment.z += thrustYawNm

    // ---- gear ----
    qrotate(this.velNed, this.quat, this.velBody)
    if (this.gearPos > 0.95) {
      this.gearIn.rudder = c.yaw
      this.gearIn.brakeLeft = c.brakeLeft
      this.gearIn.brakeRight = c.brakeRight
      computeGear(this.gearIn, this.gearOut, this.P)
      this.force.x += this.gearOut.force.x
      this.force.y += this.gearOut.force.y
      this.force.z += this.gearOut.force.z
      this.moment.x += this.gearOut.moment.x
      this.moment.y += this.gearOut.moment.y
      this.moment.z += this.gearOut.moment.z
    } else {
      // Gear not down: no wheel forces. Surface contact gear-up is a belly landing: held at the surface and sliding on
      // friction (a simple model: no damage, no fire).
      this.gearOut.onGround = false
      this.gearOut.maxCompressionM = 0
      // Belly height, not CG height: a heavy's CG sits metres above its
      // skin, so the old 0.3 m CG test let it sink visibly through the
      // runway before "crashing". Belly ≈ 45% of the main-gear leg below
      // the origin (737: 1.28 m vs 2.9 m legs).
      // On the belly the airplane is held at the surface and slides (below, after the integration); it is not a stop.
    }

    // ---- gravity ----
    qrotateInv(this.gravBody, this.quat, v3set(this.windBody, 0, 0, m * G))
    // (windBody reused as scratch — safe, no longer needed this step)

    // ---- integrate (semi-implicit) ----
    // Load factor before adding gravity: nz from non-gravitational forces.
    this.data.loadFactorG = -(this.force.z / m) / G

    v3cross(this.coriolis, this.rates, this.velBody)
    this.velBody.x += ((this.force.x + this.gravBody.x) / m - this.coriolis.x) * dt
    this.velBody.y += ((this.force.y + this.gravBody.y) / m - this.coriolis.y) * dt
    this.velBody.z += ((this.force.z + this.gravBody.z) / m - this.coriolis.z) * dt

    const massRatio = m / this.P.mtowKg
    const ixx = this.P.inertiaMtow.ixx * massRatio
    const iyy = this.P.inertiaMtow.iyy * massRatio
    const izz = this.P.inertiaMtow.izz * massRatio
    const { x: p, y: q, z: r } = this.rates
    this.rates.x += ((this.moment.x - (izz - iyy) * q * r) / ixx) * dt
    this.rates.y += ((this.moment.y - (ixx - izz) * p * r) / iyy) * dt
    this.rates.z += ((this.moment.z - (iyy - ixx) * p * q) / izz) * dt

    qintegrate(this.quat, this.rates, dt)
    qrotate(this.velNed, this.quat, this.velBody)
    this.posNed.x += this.velNed.x * dt
    this.posNed.y += this.velNed.y * dt
    this.posNed.z += this.velNed.z * dt

    // ---- hard ground contact: the sim keeps going ----
    // A strut pushed past its travel (a very hard landing) or the belly on the ground (gear up): the airplane is held at the
    // surface and the part of the descent the gear could not absorb is taken out (an inelastic stop), and on its belly it
    // slides on friction. It is counted and reported (lastImpact), never frozen.
    {
      const STRUT_TRAVEL_M = 0.45
      let floorM = 0
      let kind: 'hard' | 'belly' | null = null
      if (this.gearPos > 0.95) {
        const pen = this.gearOut.maxCompressionM + Math.max(this.velNed.z, 0) * dt
        if (this.gearOut.maxCompressionM > 0 && pen > STRUT_TRAVEL_M) { floorM = pen - STRUT_TRAVEL_M; kind = 'hard' }
      } else {
        const bellyM = Math.max(this.P.gear.mainL.z * 0.45, 0.3)
        const h = -this.posNed.z - this.safeGroundElev(this.posNed.x, this.posNed.y)
        if (h < bellyM) { floorM = bellyM - h; kind = 'belly' }
      }
      if (kind) {
        if (!this.inHardContact) { this.impactCount++; this.lastImpact = { kind, fpm: Math.max(this.velNed.z, 0) * 196.850394 } }
        this.inHardContact = true
        this.posNed.z -= floorM
        if (this.velNed.z > 0) this.velNed.z = 0
        if (kind === 'belly') {
          const h = Math.hypot(this.velNed.x, this.velNed.y), dv = 0.5 * G * dt
          const keep = h > dv ? (h - dv) / h : 0
          this.velNed.x *= keep; this.velNed.y *= keep
          this.rates.x *= 0.9; this.rates.y *= 0.9; this.rates.z *= 0.95
          this.gearOut.onGround = true
        }
        qrotateInv(this.velBody, this.quat, this.velNed)
      } else this.inHardContact = false
    }

    // Crash guard: an absurd ground speed on the wheels or a numeric blowup freezes the sim honestly instead of exploding. A
    // hard touchdown no longer does (held at the surface above).
    const finite =
      isFinite(this.posNed.x + this.posNed.y + this.posNed.z) &&
      isFinite(this.velBody.x + this.velBody.y + this.velBody.z) &&
      isFinite(this.rates.x + this.rates.y + this.rates.z) &&
      isFinite(this.quat.w + this.quat.x + this.quat.y + this.quat.z)
    // 105 m/s ≈ 204 kt GS on wheels: past every fleet tire limit (B737
    // Vtire 195 kt) yet clear of every legitimate rotation/touchdown.
    // The old C172-era 75 m/s froze 737 takeoffs mid-roll at ~140 KIAS.
    const impact = this.gearOut.onGround && this.gearPos > 0.95 && Math.hypot(this.velNed.x, this.velNed.y, this.velNed.z) > 105
    if (!finite || impact) {
      this.crashed = true
      v3set(this.velBody, 0, 0, 0)
      v3set(this.rates, 0, 0, 0)
      if (!finite) {
        qfromEuler(this.quat, 0, 0, 0)
        v3set(this.posNed, 0, 0, this.posNed.z || 0)
      }
      return
    }

    this.updateFlightData(vAir, alpha, beta, rho)
  }

  private updateFlightData(vAir: number, alpha: number, beta: number, rho: number): void {
    const d = this.data
    const kcas = casFromTas(vAir, rho) / KT
    d.ktas = vAir / KT
    d.kcas = kcas
    // Per-aircraft position error; no published table honestly means IAS=CAS
    // (never borrow another type's pitot — §1).
    d.kias = Math.max(this.P.pitotCal ? kiasFromKcas(kcas, this.flapsDeg, this.P.pitotCal) : kcas, 0)
    d.groundSpeedKt = Math.hypot(this.velNed.x, this.velNed.y) / KT
    d.trackDeg =
      d.groundSpeedKt > 3
        ? ((Math.atan2(this.velNed.y, this.velNed.x) * 180) / Math.PI + 360) % 360
        : d.headingDeg
    d.altitudeFt = -this.posNed.z / FT
    d.verticalSpeedFpm = (-this.velNed.z / FT) * 60
    qtoEuler(this.euler, this.quat)
    d.headingDeg = ((this.euler.yaw * 180) / Math.PI + 360) % 360
    d.pitchDeg = (this.euler.pitch * 180) / Math.PI
    d.rollDeg = (this.euler.roll * 180) / Math.PI
    d.alphaDeg = (alpha * 180) / Math.PI
    d.betaDeg = (beta * 180) / Math.PI
    d.rpm = this.prop.rpm
    // kg/s → USG/hr at the RIGHT density: Jet-A is 3.03 kg/gal, avgas
    // 2.72 — jets read ~12% high on the old avgas constant.
    d.fuelFlowGph = (this.prop.fuelFlowKgS / (this.P.jet ? 3.03 : 2.72155)) * 3600
    d.n1Pct = this.jetState ? this.jetState.n1Pct : 0
    d.n1SidesPct = this.jetSides ? [this.jetSides[0].n1Pct, this.jetSides[1].n1Pct] : [d.n1Pct, d.n1Pct]
    d.gearPos = this.gearPos
    d.stallFraction = this.aeroOut.stallFraction
    d.onGround = this.gearOut.onGround
    d.flapsDeg = this.flapsDeg
    d.shaftPowerW = this.prop.shaftPowerW
    d.thrustN = this.prop.thrustN
  }

  /** Set full state for a trimmed flight condition (used by trim/tests). */
  applyTrimState(
    tasMs: number, alphaRad: number, altM: number, headingRad: number,
    gammaRad: number, elevatorTrimRad: number, throttle: number, rpm: number,
  ): void {
    qfromEuler(this.quat, headingRad, alphaRad + gammaRad, 0)
    v3set(this.velBody, tasMs * Math.cos(alphaRad), 0, tasMs * Math.sin(alphaRad))
    v3set(this.posNed, 0, 0, -altM)
    v3set(this.rates, 0, 0, 0)
    this.controls.throttle = throttle
    this.controls.trim = clamp(-elevatorTrimRad / this.P.trimMaxRad, -1, 1)
    this.controls.pitch = clamp(
      -(elevatorTrimRad + this.controls.trim * this.P.trimMaxRad) / this.P.elevatorMaxRad, -1, 1,
    )
    // For jets the trim solver's `rpm` slot carries N1 % — seed the spool.
    if (this.jetState) this.jetState.n1Pct = rpm
    if (this.jetSides) for (const side of this.jetSides) side.n1Pct = rpm
    this.prop.omegaRadS = (rpm * Math.PI) / 30
    this.alphaPrev = alphaRad
    // Trim is an AIRMASS condition: the requested TAS is air-relative, so
    // ground velocity = air velocity + wind. Without this, spawning into a
    // 10 kt tailwind put the aircraft 10 kt slow through the air and it
    // mushed on AP engage (found by the Phase-7 KPAO acceptance run).
    if (this.windNed.x !== 0 || this.windNed.y !== 0 || this.windNed.z !== 0) {
      qrotateInv(this.windBody, this.quat, this.windNed)
      this.velBody.x += this.windBody.x
      this.velBody.y += this.windBody.y
      this.velBody.z += this.windBody.z
    }
    // Stamp heading/track into derived data immediately — consumers (AP
    // track steering) otherwise see one stale tick of trackDeg=0 after a
    // teleport-spawn, commanding a full-deflection transient.
    this.data.headingDeg = ((headingRad * 180) / Math.PI + 360) % 360
    this.data.trackDeg = this.data.headingDeg
    this.alphaDotFilt = 0
  }
}
