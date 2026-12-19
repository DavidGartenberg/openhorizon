import type { GaProfile } from './cockpit-profile'
import type { XpCockpitModel } from './xplane-cockpit'
import { XP_PLACEMENT } from './xplane-manifest'

/**
 * The light-aircraft cockpits of the user's X-Plane 12 install (Laminar Research's Cessna 172 SP, Cirrus SR22,
 * Beechcraft Baron 58, Piper PA-18 Super Cub, Schleicher ASK 21 and King Air C90B), loaded at run time through the
 * same read-only `/xp/` route as the 737's flight deck. Nothing is copied into this repository: these are only the
 * file names and placements, read from each airplane's `.acf` (its interior objects — the ones drawn in the cockpit
 * view — minus the pilot figures, pre-fill and wreck objects, and the King Air's C90B_lights.obj, which holds light
 * points only and no geometry) on 2026-11-08.
 *
 * Every light airplane of the fleet flies one of these six, its own when X-Plane has it and otherwise the closest
 * (gaCockpitFor). Their instruments are 3D gauges animated on X-Plane datarefs (xplane-ga-datarefs.ts); the avionics
 * screens (G1000, GNS 530/430) show this simulator's own PFD and moving map.
 */

interface GaEntry {
  folder: string
  /** The airplane's click map (its `<name>_cockpit.obj`, relative to the folder): every manipulator, plus panel geometry. */
  panelObj: string
  /** X-Plane's 2D panel art, shown where the cockpit samples the panel texture; null when the cockpit never does. */
  panelBackground: string | null
  /** Where the interior objects are attached, feet from the datum (the SR22 alone moves them). */
  offsetFt?: [number, number, number]
  /** The pilot's eye, feet from the datum (the .acf's `_pe_xyz`). */
  eyeFt: [number, number, number]
  /** Interior objects, opaque first and glass last (draw order). */
  objs: Array<{ path: string; glass?: true }>
}

const FT = 0.3048

const ENTRIES: Record<string, GaEntry> = {
  C172: {
    folder: 'Cessna 172 SP',
    panelObj: 'Cessna_172SP_cockpit.obj',
    panelBackground: 'cockpit_3d/-PANELS-/Panel.png',
    eyeFt: [-0.8, 1.51, 3.5],
    objs: [
      { path: 'objects/cockpit_1.obj' },
      { path: 'objects/cockpit_2.obj' },
      { path: 'objects/cockpit_seats_front.obj' },
      { path: 'objects/cockpit_seats_rear.obj' },
      { path: 'objects/cockpit_panel.obj' },
      { path: 'objects/instruments/compass/compass_mag_glrshld.obj' },
      { path: 'objects/instruments/audiopanel/audiopanel.obj' },
      { path: 'objects/instruments/garmin530/garmin530_n1.obj' },
      { path: 'objects/instruments/garmin430/garmin430_n2.obj' },
      { path: 'objects/instruments/garmin_xpndr/transponder.obj' },
      { path: 'objects/instruments/clock/clock_davtron.obj' },
      { path: 'objects/instruments/fuel_egt_ff_oil_vac_amp/fuel_egt_ff_oil_vac_amp.obj' },
      { path: 'objects/instruments/airspeed/airspeed_ga_tas.obj' },
      { path: 'objects/instruments/horizon/horizon_ga_vac.obj' },
      { path: 'objects/instruments/altimeter/altimeter_ag.obj' },
      { path: 'objects/instruments/turn_slip/turn_slip_ga.obj' },
      { path: 'objects/instruments/directional_gyro/dir_gyro_ga.obj' },
      { path: 'objects/instruments/variometer/variometer_ag.obj' },
      { path: 'objects/instruments/vor_glideslope_adf/vor1_gs_ag.obj' },
      { path: 'objects/instruments/vor_glideslope_adf/vor2_ag.obj' },
      { path: 'objects/instruments/vor_glideslope_adf/adf1_ag.obj' },
      { path: 'objects/instruments/adf_receiver_bking/adf_receiver_bking.obj' },
      { path: 'objects/instruments/engine_RPM/engine_RPM_ag.obj' },
      { path: 'objects/instruments/hobbs_meter/hobbs_meter.obj' },
      { path: 'objects/bobblehead/austin_bobblehead.obj' },
      { path: 'objects/instruments/garmin430/garmin430_screen.obj' },
      { path: 'objects/instruments/garmin530/garmin530_screen.obj' },
      { path: 'objects/glass_inn.obj', glass: true },
    ],
  },
  SR22: {
    folder: 'Cirrus SR22',
    panelObj: 'SR22_cockpit.obj',
    panelBackground: 'cockpit_3d/-PANELS-/PANEL.png',
    offsetFt: [0, -3.93701, 1.14829],
    eyeFt: [-0.82, 2.05, 0.82],
    objs: [
      { path: 'objects/SR22_int1.obj' },
      { path: 'objects/SR22_int2.obj' },
      { path: 'objects/Indicator_Lights.obj' },
      { path: 'objects/garmins.obj' },
      { path: 'objects/SR22_glass_int.obj', glass: true },
      { path: 'objects/SR22_sunvisors.obj', glass: true },
    ],
  },
  BE58: {
    folder: 'Beechcraft Baron 58',
    panelObj: 'Baron_58_cockpit.obj',
    panelBackground: 'cockpit_3d/-PANELS-/Panel_General.png',
    eyeFt: [-0.8202, 1.12, 10.4987],
    objs: [
      { path: 'objects/B58_seats.obj' },
      { path: 'objects/B58_panelback.obj' },
      { path: 'objects/Instruments/Garmin/garmin530.obj' },
      { path: 'objects/Instruments/KA_51B/KA_51B.obj' },
      { path: 'objects/Instruments/compass/compass.obj' },
      { path: 'objects/Instruments/devices_screen/devices_screen.obj' },
      { path: 'objects/Instruments/audiopanel/audiopanel.obj' },
      { path: 'objects/Instruments/com_nav_bking/com_nav_bking.obj' },
      { path: 'objects/Instruments/transponder_bking/transponder_bking.obj' },
      { path: 'objects/Instruments/adf_receiver_bking/adf_receiver_bking.obj' },
      { path: 'objects/Instruments/dme_bking/dme_bking.obj' },
      { path: 'objects/Instruments/KA_285_annunciators/KA_285.obj' },
      { path: 'objects/Instruments/KI_256_horizon/KI_256_horizon.obj' },
      { path: 'objects/Instruments/KI_525A_HSI/KI_525A_HSI.obj' },
      { path: 'objects/Instruments/VOR_ADF/VOR_ADF.obj' },
      { path: 'objects/Instruments/horizon/horizon_ga_vac.obj' },
      { path: 'objects/Instruments/ASI_turn_VVI/ASI_turn_VVI.obj' },
      { path: 'objects/Instruments/altimeter/altimeter.obj' },
      { path: 'objects/Instruments/RDR2000_bking/RDR2000_bking.obj' },
      { path: 'objects/Instruments/engines/engines.obj' },
      { path: 'objects/B58_cabin.obj' },
      { path: 'objects/B58_Glass_inn.obj', glass: true },
      { path: 'objects/B58_Cockpit_Glass.obj', glass: true },
    ],
  },
  PA18: {
    folder: 'Piper PA-18 Super Cub',
    panelObj: 'PA-18-150_cockpit.obj',
    panelBackground: null,
    eyeFt: [0, 1.8045, 1.2139],
    objs: [
      { path: 'objects/cabin.obj' },
      { path: 'objects/seat.obj' },
      { path: 'objects/panel.obj' },
      { path: 'objects/instruments/compass/compass_mag.obj' },
      { path: 'objects/instruments/airspeed/airspeed.obj' },
      { path: 'objects/instruments/altimeter/altimeter_ag.obj' },
      { path: 'objects/instruments/horizon/horizon_ga_vac.obj' },
      { path: 'objects/instruments/directional_gyro/dir_gyro_ga.obj' },
      { path: 'objects/instruments/turn_slip/turn_slip_ga.obj' },
      { path: 'objects/instruments/variometer/variometer_ag.obj' },
      { path: 'objects/instruments/vor_glideslope_adf/vor1_gs_ag.obj' },
      { path: 'objects/instruments/engine_RPM/engine_RPM_ag.obj' },
      { path: 'objects/instruments/oil_suction_cht/oil_suction_cht.obj' },
      { path: 'objects/instruments/com_nav_bking/com_nav_bking.obj' },
      { path: 'objects/instruments/transponder_bking/transponder_bking.obj' },
      { path: 'objects/glass_inn.obj', glass: true },
    ],
  },
  AS21: {
    folder: 'Schleicher ASK 21',
    panelObj: 'ASK21_cockpit.obj',
    panelBackground: null,
    eyeFt: [0, 1.21, 5.25],
    objs: [
      { path: 'objects/internal1.obj' },
      { path: 'objects/internal2.obj' },
      { path: 'objects/instruments/compass/compass_mag.obj' },
      { path: 'objects/instruments/airspeed/airspeed.obj' },
      { path: 'objects/instruments/altimeter/altimeter_ag.obj' },
      { path: 'objects/instruments/variometer/variometer.obj' },
      { path: 'objects/instruments/totalenergy/totalenergy.obj' },
      { path: 'objects/instruments/g_meter/g_meter.obj' },
      { path: 'objects/instruments/sideslip/sideslip.obj' },
      { path: 'objects/instruments/radio/radio.obj' },
      { path: 'objects/glass_inn.obj', glass: true },
    ],
  },
  BE9L: {
    folder: 'Beechcraft King Air C90B',
    panelObj: 'C90B_cockpit.obj',
    panelBackground: 'cockpit_3D/-PANELS-/panel.png',
    eyeFt: [-1.15, 2.97, 10.01],
    objs: [
      { path: 'objects/C90B_interior/C90B_cabin.obj' },
      { path: 'objects/C90B_interior/C90B_seats.obj' },
      { path: 'objects/C90B_cockpit/C90B_panel2.obj' },
      { path: 'objects/C90B_cockpit/C90B_panel.obj' },
      { path: 'objects/C90B_cockpit/C90B_cockpit2.obj' },
      { path: 'objects/C90B_instruments/C90B_EFIS84_1.obj' },
      { path: 'objects/C90B_instruments/C90B_EFIS84_2.obj' },
      { path: 'objects/C90B_instruments/C90B_CCU65.obj' },
      { path: 'objects/C90B_instruments/C90B_CTL22.obj' },
      { path: 'objects/C90B_instruments/C90B_CTL32.obj' },
      { path: 'objects/C90B_instruments/C90B_CTL62.obj' },
      { path: 'objects/C90B_instruments/C90B_CTL92.obj' },
      { path: 'objects/C90B_instruments/C90B_IND42.obj' },
      { path: 'objects/C90B_instruments/C90B_PRE80.obj' },
      { path: 'objects/C90B_instruments/C90B_TnS.obj' },
      { path: 'objects/C90B_cockpit/C90B_pedestal.obj' },
      { path: 'objects/C90B_interior/C90B_int_decals.obj' },
      { path: 'objects/C90B_cockpit/C90B_gauge_glass.obj', glass: true },
      { path: 'objects/C90B_cockpit/C90B_gauge_glass2.obj', glass: true },
      { path: 'objects/C90B_interior/C90B_int_glass.obj', glass: true },
    ],
  },
  // Imported 2026-11-26 (scripts/xplane/import-aircraft.ts): interior = drawn in the cockpit view, minus pilot figures, pre-fill and light-only objects; glass last.
  SF50: {
    folder: "Cirrus Vision SF50",
    panelObj: "CirrusSF50_cockpit.obj",
    panelBackground: null,
    eyeFt: [-1.213910818, 1.706036687, 7.906824112],
    objs: [
      { path: "objects/cabin.obj" },
      { path: "objects/cabin1.obj" },
      { path: "objects/cabin2.obj" },
      { path: "objects/cabin3.obj" },
      { path: "objects/instruments/garmin1000/G1000.obj" },
      { path: "objects/instruments/garmin1000/G1000_screens.obj" },
      { path: "objects/instruments/compass/compass_mag.obj" },
      { path: "objects/instruments/xPad/xPad_arm.obj" },
      { path: "objects/glass_inn.obj", glass: true },
    ],
  },
  EVOT: {
    folder: "Lancair Evolution",
    panelObj: "n844x_cockpit.obj",
    panelBackground: "cockpit_3d/-PANELS-/Panel.png",
    offsetFt: [0, -4.400000095, 14.600000381],
    eyeFt: [-0.800000012, 1.850000024, 10.850000381],
    objs: [
      { path: "objects/n844x_int1.obj" },
      { path: "objects/n844x_int2.obj" },
      { path: "objects/G1000.obj" },
      { path: "objects/Glass_screens.obj" },
      { path: "objects/n844x_glass_int.obj", glass: true },
      { path: "objects/n844x_sunvisors.obj", glass: true },
    ],
  },
  RV10: {
    folder: "Van's Aircraft RV-10",
    panelObj: "Vans RV-10_cockpit.obj",
    panelBackground: "cockpit_3d/-PANELS-/Panel.png",
    offsetFt: [0, -4.300000191, 1.639999986],
    eyeFt: [-0.980000019, 1.799999952, 0.50999999],
    objs: [
      { path: "objects/Vans RV-10_interior1.obj" },
      { path: "objects/Vans RV-10_interior2.obj" },
      { path: "objects/G1000.obj" },
      { path: "objects/Vans RV-10_piottrans.obj" },
      { path: "objects/Vans RV-10_sunvisors.obj", glass: true },
      { path: "objects/Vans RV-10_glass_int.obj", glass: true },
    ],
  },
  L5: {
    folder: "Stinson L-5 Sentinel",
    panelObj: "L5_Sentinel_cockpit.obj",
    panelBackground: null,
    eyeFt: [0, 1.600000024, 7.300000191],
    objs: [
      { path: "objects/inn_1.obj" },
      { path: "objects/inn_2.obj" },
      { path: "objects/seat.obj" },
      { path: "objects/panel.obj" },
      { path: "objects/instruments/airspeed/airspeed.obj" },
      { path: "objects/instruments/altimeter/altimeter_ag.obj" },
      { path: "objects/instruments/compass/compass_mag.obj" },
      { path: "objects/instruments/engine_RPM/engine_RPM_ag.obj" },
      { path: "objects/instruments/turn_slip/turn_slip_ga.obj" },
      { path: "objects/instruments/variometer/variometer_ag.obj" },
      { path: "objects/instruments/cht_oilt_oilp_amps/cht_oilt_oilp_amps.obj" },
      { path: "objects/instruments/com_bking/com_bking.obj" },
      { path: "objects/instruments/transponder_bking/transponder_bking.obj" },
      { path: "objects/instruments/xPad/xPad_arm.obj" },
      { path: "objects/glass_inn.obj", glass: true },
    ],
  },
  ARLT: {
    folder: "Aero-Works Aerolite 103",
    panelObj: "Aerolite_103_cockpit.obj",
    panelBackground: "cockpit_3d/-PANELS-/Panel.png",
    offsetFt: [0, -1.607611537, -1.509186387],
    eyeFt: [0, 0.790000021, -0.850000024],
    objs: [
      { path: "objects/controls.obj" },
      { path: "objects/keys.obj" },
      { path: "objects/windshield_glass_interior.obj", glass: true },
    ],
  },
  ALIA: {
    folder: "BETA Technologies Alia-250",
    panelObj: "objects/Cockpit_screens.obj",
    panelBackground: null,
    eyeFt: [-0.649999976, 0.899999976, -4.349999905],
    objs: [
      { path: "objects/Cockpit_3D.obj" },
      { path: "objects/Cockpit_3D_2.obj" },
      { path: "objects/G_Bezels.obj" },
      { path: "objects/VAR_cargo_interior.obj" },
      { path: "objects/VAR_interior_shell_cargo.obj" },
      { path: "objects/Interior_glass.obj", glass: true },
    ],
  },
  F4: {
    folder: "McDonnell Douglas F-4 Phantom II",
    panelObj: "F-4_cockpit.obj",
    panelBackground: null,
    eyeFt: [0, 3.099999905, 15.300000191],
    objs: [
      { path: "objects/F4_cockpit/F4D_Cockpit_Shell.obj" },
      { path: "objects/F4_cockpit/F4D_Ejection_Seats.obj" },
      { path: "objects/F4_instruments/F4D_HSI.obj" },
      { path: "objects/F4_instruments/F4D_ADI.obj" },
      { path: "objects/F4_cockpit/xPad_arm.obj" },
      { path: "objects/F4_cockpit/F4D_Flap_Control.obj" },
    ],
  },
  F14: {
    folder: "Grumman F-14 Tomcat",
    panelObj: "objects/F-14D_cockpit/cockpit_object/F-14D_cockpit.obj",
    panelBackground: "cockpit_3d/-PANELS-/Panel.png",
    eyeFt: [0, 4.860000134, 14.479999542],
    objs: [
      { path: "objects/F-14D_cockpit/F-14D_cockpit_shell.obj" },
      { path: "objects/F-14D_cockpit/F-14D_cockpit_frame.obj" },
      { path: "objects/F-14D_cockpit/F-14D_panels_general.obj" },
      { path: "objects/F-14D_cockpit/F-14D_panels_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_panels_cb.obj" },
      { path: "objects/F-14D_cockpit/F-14D_circuit_breakers_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_parts_int.obj" },
      { path: "objects/F-14D_cockpit/F-14D_canopy_jett_handles.obj" },
      { path: "objects/F-14D_cockpit/F-14D_parts_int_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_actuators_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_actuators2.obj" },
      { path: "objects/F-14D_cockpit/F-14D_indicators_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_flight_controls.obj" },
      { path: "objects/F-14D_cockpit/F-14D_tq.obj" },
      { path: "objects/F-14D_cockpit/F-14D_glareshield.obj" },
      { path: "objects/F-14D_cockpit/F-14D_canvas.obj" },
      { path: "objects/F-14D_cockpit/F-14D_cs_Boot.obj" },
      { path: "objects/F-14D_cockpit/F-14D_turtle_deck.obj" },
      { path: "objects/F-14D_cockpit/F-14D_seat_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_canopy_frame.obj" },
      { path: "objects/F-14D_cockpit/F-14D_fasteners_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_fasteners_turtle_deck.obj" },
      { path: "objects/F-14D_cockpit/F-14D_fasteners_canopy.obj" },
      { path: "objects/F-14D_cockpit/F-14D_fasteners_windscreen.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_asi_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_alt_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_vvi_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_sai_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_clock_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_bdhi_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_tfi_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_mdl_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_deu_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_ptid_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_dd_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_mfd3_rio.obj" },
      { path: "objects/F-14D_cockpit/instruments_RIO/F-14D_ssp_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_lens_annun_rio.obj" },
      { path: "objects/F-14D_cockpit/F-14D_glass_windscreen.obj", glass: true },
      { path: "objects/F-14D_cockpit/F-14D_glass_rio.obj", glass: true },
      { path: "objects/F-14D_cockpit/F-14D_glass_canopy_int.obj", glass: true },
    ],
  },
}

export const XP_GA_COCKPITS: Readonly<Record<string, XpCockpitModel>> = Object.fromEntries(Object.entries(ENTRIES).map(([key, e]) => [key, {
  folder: e.folder,
  objs: e.objs,
  panelObj: e.panelObj,
  // The same CG the exterior model is placed by.
  cgFt: XP_PLACEMENT[key]!.cgFt,
  eyeObj: e.eyeFt.map((v) => v * FT) as [number, number, number],
  ga: { panelBackground: e.panelBackground, offsetFt: e.offsetFt ?? [0, 0, 0] },
} satisfies XpCockpitModel]))

/** Fleet keys that are one of the six airplanes themselves. */
const OWN: Readonly<Record<string, string>> = { '172': 'C172', C172: 'C172', SR22: 'SR22', BE58: 'BE58', PA18: 'PA18', AS21: 'AS21', BE9L: 'BE9L', SF50: 'SF50', EVOT: 'EVOT', RV10: 'RV10', L5: 'L5', ARLT: 'ARLT', ALIA: 'ALIA', F4: 'F4', F14: 'F14' }

/**
 * Which X-Plane cockpit a light airplane flies: its own when X-Plane has it, else the closest by how it is flown —
 * gliders the ASK 21, side-yoke Cirruses the SR22, turboprops the King Air, piston twins the Baron, stick singles the
 * Super Cub and every other single the 172.
 */
export function gaCockpitFor(designator: string, ga: Pick<GaProfile, 'control' | 'hasEngine' | 'turboprop' | 'engines'>): string {
  const own = OWN[designator.toUpperCase()]
  if (own) return own
  if (!ga.hasEngine) return 'AS21'
  if (ga.control === 'sideyoke') return 'SR22'
  if (ga.turboprop) return 'BE9L'
  if (ga.engines >= 2) return 'BE58'
  if (ga.control === 'stick') return 'PA18'
  return 'C172'
}
