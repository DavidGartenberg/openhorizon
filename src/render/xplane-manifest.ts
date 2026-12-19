/**
 * X-Plane 12 exterior-model manifest (auto-extracted from the user's local
 * install by the obj8 workflow, 2026-08-13). relPaths are requested verbatim
 * from /xp/aircraft/<relPath>; nothing is copied into the repo.
 */
export interface XpModelEntry { folder: string; objs: string[]; liveries: string[] }
export const XP_MODELS: Record<string, XpModelEntry> = {
  "C172": { folder: "Cessna 172 SP", objs: ["Cessna 172 SP/objects/fuselage.obj", "Cessna 172 SP/objects/fuselage_gear.obj", "Cessna 172 SP/objects/fuselage_prop.obj", "Cessna 172 SP/objects/wings.obj", "Cessna 172 SP/objects/glass_out.obj", "Cessna 172 SP/objects/cockpit_1.obj", "Cessna 172 SP/objects/cockpit_2.obj", "Cessna 172 SP/objects/cockpit_seats_front.obj", "Cessna 172 SP/objects/cockpit_seats_rear.obj"], liveries: ["full_white", "old_style", "scratches", "waves", "xplane10"] },
  "B738": { folder: "Boeing 737-800", objs: ["Boeing 737-800/objects/738fuselage.obj", "Boeing 737-800/objects/738wings.obj", "Boeing 737-800/objects/738tailwinglets.obj", "Boeing 737-800/objects/738cfm56L.obj", "Boeing 737-800/objects/738cfm56R.obj", "Boeing 737-800/objects/738maingear.obj", "Boeing 737-800/objects/738nosegear.obj", "Boeing 737-800/objects/738alpha.obj", "Boeing 737-800/objects/738_cockpit_glass.obj"], liveries: ["Aerolineas Argentinas", "Air China", "Alaska", "China Eastern", "Delta", "KLM", "Qantas", "Ryanair", "Southwest", "Thai Lion", "Xiamen"] },
  "A333": { folder: "Airbus A330-300", objs: ["Airbus A330-300/objects/A330_fuselage_A.obj", "Airbus A330-300/objects/A330_fuselage_B.obj", "Airbus A330-300/objects/A330_fuselage_C.obj", "Airbus A330-300/objects/A330_wings.obj", "Airbus A330-300/objects/A330_tail_gearbay.obj", "Airbus A330-300/objects/A330_trent_700.obj", "Airbus A330-300/objects/A330_main_gear.obj", "Airbus A330-300/objects/A330_nose_gear.obj", "Airbus A330-300/objects/A330_exterior_glass.obj", "Airbus A330-300/objects/A330_pax_windows.obj"], liveries: ["AirAsia", "AirCanada", "CathayPacific", "Laminar House", "Lufthansa D-AIKI", "SwissAir", "VirginAtlantic"] },
  "MD82": { folder: "McDonnell Douglas MD-82", objs: ["McDonnell Douglas MD-82/objects/Fuselage_1.obj", "McDonnell Douglas MD-82/objects/Fuselage_2.obj", "McDonnell Douglas MD-82/objects/wings.obj", "McDonnell Douglas MD-82/objects/Hor_stab.obj", "McDonnell Douglas MD-82/objects/Vert_stab.obj", "McDonnell Douglas MD-82/objects/Engines.obj", "McDonnell Douglas MD-82/objects/gear_main.obj", "McDonnell Douglas MD-82/objects/gear_nose.obj", "McDonnell Douglas MD-82/objects/Gear_doors.obj", "McDonnell Douglas MD-82/objects/Details.obj", "McDonnell Douglas MD-82/objects/blend.obj"], liveries: ["Aeromexico", "Alaska Airlines", "Alitalia", "Delta Airlines", "Iberia", "JAL", "Scandinavian Airlines", "White"] },
  "SR22": { folder: "Cirrus SR22", objs: ["Cirrus SR22/objects/SR22_exterior.obj", "Cirrus SR22/objects/SR22_glass.obj"], liveries: ["Carbon CorsoWhite", "Carbon FrostWhite", "Carbon ZanzibarWhite", "Platinum BajaWhite", "Rhodium Sterling"] },
  "BE58": { folder: "Beechcraft Baron 58", objs: ["Beechcraft Baron 58/objects/B58_fuselage.obj", "Beechcraft Baron 58/objects/B58_wings.obj", "Beechcraft Baron 58/objects/B58_J3YF_propellers.obj", "Beechcraft Baron 58/objects/B58_Glass_out.obj", "Beechcraft Baron 58/objects/B58_lights.obj"], liveries: ["Classic", "White"] },
  "PA18": { folder: "Piper PA-18 Super Cub", objs: ["Piper PA-18 Super Cub/objects/fuselage.obj", "Piper PA-18 Super Cub/objects/wing.obj", "Piper PA-18 Super Cub/objects/prop.obj", "Piper PA-18 Super Cub/objects/glass_out.obj"], liveries: ["Redbull", "blue", "red", "white"] },
  "AS21": { folder: "Schleicher ASK 21", objs: ["Schleicher ASK 21/objects/fuse.obj", "Schleicher ASK 21/objects/wing_L.obj", "Schleicher ASK 21/objects/wing_R.obj", "Schleicher ASK 21/objects/tail_oriz.obj", "Schleicher ASK 21/objects/glass.obj"], liveries: ["orange", "white"] },
  "C750": { folder: "Cessna Citation X", objs: ["Cessna Citation X/objects/fuselage_wing/fuselage.obj", "Cessna Citation X/objects/fuselage_wing/wing_L.obj", "Cessna Citation X/objects/fuselage_wing/wing_R.obj", "Cessna Citation X/objects/engine/engine.obj", "Cessna Citation X/objects/gear/gear.obj", "Cessna Citation X/objects/alpha/alpha.obj"], liveries: ["blue lines", "brown waves", "classic", "plain white"] },
  "BE9L": { folder: "Beechcraft King Air C90B", objs: ["Beechcraft King Air C90B/objects/C90B_exterior/C90B_fuselage.obj", "Beechcraft King Air C90B/objects/C90B_exterior/C90B_wings.obj", "Beechcraft King Air C90B/objects/C90B_exterior/C90B_gear1.obj", "Beechcraft King Air C90B/objects/C90B_exterior/C90B_gear2.obj", "Beechcraft King Air C90B/objects/C90B_exterior/C90B_ext_decals.obj", "Beechcraft King Air C90B/objects/C90B_exterior/C90B_ext_glass.obj"], liveries: ["Classic", "T44", "White"] },
  // The rest of the install, imported 2026-11-26 by scripts/xplane/import-aircraft.ts (exterior = not drawn in the cockpit view and drawn outside; pilot figures left out).
  "SF50": { folder: "Cirrus Vision SF50", objs: ["Cirrus Vision SF50/objects/fuse.obj", "Cirrus Vision SF50/objects/wing.obj", "Cirrus Vision SF50/objects/gear.obj", "Cirrus Vision SF50/objects/glass.obj"], liveries: ["Blue_tail", "Laminar", "Old_red", "VeriJet", "White"] },
  "EVOT": { folder: "Lancair Evolution", objs: ["Lancair Evolution/objects/n844x_exterior.obj", "Lancair Evolution/objects/n844x_glass.obj"], liveries: [] },
  "RV10": { folder: "Van's Aircraft RV-10", objs: ["Van's Aircraft RV-10/objects/Vans RV-10_exterior.obj", "Van's Aircraft RV-10/objects/Vans RV-10_glass.obj"], liveries: ["N329PW", "XP-YRV"] },
  "L5": { folder: "Stinson L-5 Sentinel", objs: ["Stinson L-5 Sentinel/objects/prop.obj", "Stinson L-5 Sentinel/objects/fuse.obj", "Stinson L-5 Sentinel/objects/wings.obj", "Stinson L-5 Sentinel/objects/glass_out.obj"], liveries: ["full_white", "tow_red"] },
  "ARLT": { folder: "Aero-Works Aerolite 103", objs: ["Aero-Works Aerolite 103/objects/cockpit_panel_rear.obj", "Aero-Works Aerolite 103/objects/fuselage.obj", "Aero-Works Aerolite 103/objects/yoke.obj", "Aero-Works Aerolite 103/objects/pedals.obj", "Aero-Works Aerolite 103/objects/fairings.obj", "Aero-Works Aerolite 103/objects/wing_structure.obj", "Aero-Works Aerolite 103/objects/tail_cloth.obj", "Aero-Works Aerolite 103/objects/objects_clips.obj", "Aero-Works Aerolite 103/objects/wing_cloth.obj", "Aero-Works Aerolite 103/objects/undercarriage.obj", "Aero-Works Aerolite 103/objects/seat.obj", "Aero-Works Aerolite 103/objects/fuselage_b.obj", "Aero-Works Aerolite 103/objects/fuel_system.obj", "Aero-Works Aerolite 103/objects/engine_F33.obj", "Aero-Works Aerolite 103/objects/windshield.obj", "Aero-Works Aerolite 103/objects/fuel_system_trans.obj", "Aero-Works Aerolite 103/objects/windshield_glass.obj"], liveries: [] },
  "ALIA": { folder: "BETA Technologies Alia-250", objs: ["BETA Technologies Alia-250/objects/Fuselage_1.obj", "BETA Technologies Alia-250/objects/Fuselage_2.obj", "BETA Technologies Alia-250/objects/Booms_wings.obj", "BETA Technologies Alia-250/objects/Livery_decals.obj", "BETA Technologies Alia-250/objects/Horizontal_stab.obj", "BETA Technologies Alia-250/objects/Props_pusher.obj", "BETA Technologies Alia-250/objects/props_scimtar.obj", "BETA Technologies Alia-250/objects/VAR_SN1_wheeled_skids.obj", "BETA Technologies Alia-250/objects/Outside_Rainglass.obj", "BETA Technologies Alia-250/objects/Outside_Decals.obj"], liveries: ["Beta", "Bristow"] },
  "F4": { folder: "McDonnell Douglas F-4 Phantom II", objs: ["McDonnell Douglas F-4 Phantom II/objects/F4_exterior/F4D_Fuselage.obj", "McDonnell Douglas F-4 Phantom II/objects/F4_exterior/F4D_Nose_Gear.obj", "McDonnell Douglas F-4 Phantom II/objects/F4_exterior/F4D_Main_Gear.obj", "McDonnell Douglas F-4 Phantom II/objects/F4_exterior/F4D_Wings.obj", "McDonnell Douglas F-4 Phantom II/objects/F4_exterior/F4D_Ext_Decals.obj", "McDonnell Douglas F-4 Phantom II/objects/F4_exterior/F4D_Canopies.obj"], liveries: [] },
  "F14": { folder: "Grumman F-14 Tomcat", objs: ["Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_engine_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_engine_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_fuselage_nacelles.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_fuselage_main.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_chaff_flare.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_fuselage_wing_root.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_wings_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_wings_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_empennage.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_nozzles.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_parts_ext.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_gear_main_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_gear_main_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_gear_nose.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_canopy_frame_ext.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_mxu-776_a_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_mxu-776_a_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_mp_pylon_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_mp_pylon_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_LAU_7_adapter_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_LAU_7_adapter_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_LAU_7_launcher_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_LAU_7_launcher_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_LAU_92_launcher_L.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_LAU_92_launcher_R.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_AIM_54_fairing_3.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_AIM_54_fairing_4.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_AIM_54_fairing_5.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/weapons/F-14D_AIM_54_fairing_6.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_glass_ext.obj", "Grumman F-14 Tomcat/objects/F-14D_exterior/F-14D_glass_canopy_ext.obj"], liveries: ["VF101 AD163 BuNo 163414", "VF11 NK100 BuNo 163904", "VF213 AJ200 BuNo 164347", "VF31 AJ105 BuNo 159619", "VF31 NK100 BuNo 164348", "VX9 XF1 BuNo 164604"] },
}

/** ACF datum → nominal CG, feet; extracted from each installed .acf on
 * 2026-09-13. All listed exterior attachments are zero-rotation. The SR22
 * alone uses a nonzero attachment translation (also feet). Geometry remains
 * at native metre scale; it is never stretched to another variant. */
export const XP_PLACEMENT: Record<string, { cgFt: [number, number, number]; attachmentFt?: [number, number, number] }> = {
  C172: { cgFt: [0, .300000012, 2.900000095] },
  B738: { cgFt: [0, -2, 59.5] },
  A333: { cgFt: [0, -3.279999971, 97] },
  MD82: { cgFt: [0, -2.75, 75] },
  SR22: { cgFt: [0, 0, .050000001], attachmentFt: [0, -3.937007904, 1.148293972] },
  BE58: { cgFt: [0, -.200000003, 9.649999619] },
  PA18: { cgFt: [0, 0, .649999976] },
  AS21: { cgFt: [0, .5, 10.75] },
  C750: { cgFt: [0, 1, 35.75] },
  BE9L: { cgFt: [0, .25, 11.449999809] },
  SF50: { cgFt: [0, 0, 11.949999809] },
  EVOT: { cgFt: [0, -0.100000001, 10] },
  RV10: { cgFt: [0, -0.150000006, -0.800000012] },
  L5: { cgFt: [0, -0.557742774, 7] },
  ARLT: { cgFt: [0, 0, 0] },
  ALIA: { cgFt: [0, 0.699999988, 0] },
  F4: { cgFt: [0, 0.5, 30.5] },
  F14: { cgFt: [0, 1.200000048, 37] },
}

/** Authored ACF control travel in degrees; OBJ key ranges are calibration,
 * not physical limits (many use 0→0°, 1→1°). */
export const XP_CONTROL_LIMITS: Record<string, Record<string, number>> = {
  "C172": {
    "flap1": 30.0,
    "flap2": 0.0,
    "aileron1": 20.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "B738": {
    "flap1": 40.0,
    "flap2": 40.0,
    "aileron1": 20.0,
    "aileron2": 0.0,
    "speedbrake1": 52.0,
    "speedbrake2": 60.0,
    "spoiler1": 38.0,
    "spoiler2": 33.0
  },
  "A333": {
    "flap1": 32.0,
    "flap2": 32.0,
    "aileron1": 25.0,
    "aileron2": 25.0,
    "speedbrake1": 35.0,
    "speedbrake2": 35.0,
    "spoiler1": 35.0,
    "spoiler2": 35.0
  },
  "MD82": {
    "flap1": 40.0,
    "flap2": 40.0,
    "aileron1": 25.0,
    "aileron2": 0.0,
    "speedbrake1": 60.0,
    "speedbrake2": 0.0,
    "spoiler1": 35.0,
    "spoiler2": 35.0
  },
  "SR22": {
    "flap1": 30.0,
    "flap2": 0.0,
    "aileron1": 30.0,
    "aileron2": 0.0,
    "speedbrake1": 90.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "BE58": {
    "flap1": 30.0,
    "flap2": 30.0,
    "aileron1": 18.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "PA18": {
    "flap1": 50.0,
    "flap2": 0.0,
    "aileron1": 18.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "AS21": {
    "flap1": 90.0,
    "flap2": 0.0,
    "aileron1": 29.0,
    "aileron2": 0.0,
    "speedbrake1": 95.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "C750": {
    "flap1": 35.0,
    "flap2": 0.0,
    "aileron1": 25.0,
    "aileron2": 0.0,
    "speedbrake1": 40.0,
    "speedbrake2": 0.0,
    "spoiler1": 35.0,
    "spoiler2": 35.0
  },
  "SF50": {
    "flap1": 35.0,
    "flap2": 12.0,
    "aileron1": 14.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "EVOT": {
    "flap1": 45.0,
    "flap2": 45.0,
    "aileron1": 20.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "RV10": {
    "flap1": 30.0,
    "flap2": 12.0,
    "aileron1": 20.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "L5": {
    "flap1": 60.0,
    "flap2": 12.0,
    "aileron1": 26.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "ARLT": {
    "flap1": 24.0,
    "flap2": 24.0,
    "aileron1": 20.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "ALIA": {
    "flap1": 45.0,
    "flap2": 45.0,
    "aileron1": 20.0,
    "aileron2": 20.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  },
  "F4": {
    "flap1": 60.0,
    "flap2": 60.0,
    "aileron1": 30.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 45.0,
    "spoiler2": 0.0
  },
  "F14": {
    "flap1": 35.0,
    "flap2": 35.0,
    "aileron1": 0.0,
    "aileron2": 0.0,
    "speedbrake1": 55.0,
    "speedbrake2": 55.0,
    "spoiler1": 55.0,
    "spoiler2": 55.0
  },
  "BE9L": {
    "flap1": 43.0,
    "flap2": 0.0,
    "aileron1": 21.0,
    "aileron2": 0.0,
    "speedbrake1": 0.0,
    "speedbrake2": 0.0,
    "spoiler1": 0.0,
    "spoiler2": 0.0
  }
}

/** ACF travel (up/down, left/right degrees), with physical sides verified
 * against each authored OBJ's indexed exterior geometry. Never infer parity:
 * an array index identifies a wing station, not a physical side contract. */
/**
 * Where each spoiler panel of an installed model sits: the wing side and the position along the wing, 0 (root) … 1 (tip),
 * by the dataref that moves it (the value is degrees of rotation, one to one). X-Plane numbers the wing parts in
 * left / right pairs (even left, odd right), root part first; a dataref that moves two neighbouring panels (the A330's
 * `spoiler1_deg[4]`) is given the middle of the two. Read from the installed wing objects' animations (2026-11-11); which
 * panel of a part is inboard of the other is the part's own order and was not separately surveyed.
 */
export const XP_SPOILER_PANELS: Record<string, Record<string, { side: 'L' | 'R'; rank: number }>> = {
  // A330-300: six panels a wing, in three wing parts.
  A333: {
    'sim/flightmodel2/wing/speedbrake1_deg[0]': { side: 'L', rank: 0 }, 'sim/flightmodel2/wing/speedbrake1_deg[1]': { side: 'R', rank: 0 },
    'sim/flightmodel2/wing/spoiler1_deg[2]': { side: 'L', rank: 0.2 }, 'sim/flightmodel2/wing/spoiler1_deg[3]': { side: 'R', rank: 0.2 },
    'sim/flightmodel2/wing/spoiler2_deg[2]': { side: 'L', rank: 0.4 }, 'sim/flightmodel2/wing/spoiler2_deg[3]': { side: 'R', rank: 0.4 },
    'sim/flightmodel2/wing/spoiler1_deg[4]': { side: 'L', rank: 0.7 }, 'sim/flightmodel2/wing/spoiler1_deg[5]': { side: 'R', rank: 0.7 },
    'sim/flightmodel2/wing/spoiler2_deg[4]': { side: 'L', rank: 1 }, 'sim/flightmodel2/wing/spoiler2_deg[5]': { side: 'R', rank: 1 },
  },
  // 737-800: six panels a wing (one inboard, one, two and two).
  B738: {
    'sim/flightmodel2/wing/speedbrake1_deg[0]': { side: 'L', rank: 0 }, 'sim/flightmodel2/wing/speedbrake1_deg[1]': { side: 'R', rank: 0 },
    'sim/flightmodel2/wing/speedbrake2_deg[2]': { side: 'L', rank: 0.2 }, 'sim/flightmodel2/wing/speedbrake2_deg[3]': { side: 'R', rank: 0.2 },
    'sim/flightmodel2/wing/spoiler1_deg[2]': { side: 'L', rank: 0.5 }, 'sim/flightmodel2/wing/spoiler1_deg[3]': { side: 'R', rank: 0.5 },
    'sim/flightmodel2/wing/spoiler2_deg[2]': { side: 'L', rank: 0.85 }, 'sim/flightmodel2/wing/spoiler2_deg[3]': { side: 'R', rank: 0.85 },
  },
}

export const XP_SURFACE_CALIBRATION: Record<string, {
  aileron: [number, number]; elevator: [number, number]; rudder: [number, number]
  leftAilerons: number[]; rightAilerons: number[]
  stabilizer?: [number, number]; stabilizerSign?: number; rudder2?: number
  /** −1 for a rudder (by its dataref index) whose animation is authored with the opposite hinge sense: one of the F-14's
   *  canted twin rudders and one of the Alia's boom-tail rudders. */
  rudderSigns?: Record<number, number>
}> = {
  C172: {aileron:[20,15], elevator:[20,15], rudder:[20,20], leftAilerons:[2], rightAilerons:[3]},
  B738: {aileron:[20,16], elevator:[20,22], rudder:[29,29], leftAilerons:[4], rightAilerons:[5], stabilizer:[8.5,8.5]},
  A333: {aileron:[25,25], elevator:[30,15], rudder:[35,35], leftAilerons:[], rightAilerons:[], stabilizer:[8,8]},
  SR22: {aileron:[30,10], elevator:[25,20], rudder:[15,15], leftAilerons:[4], rightAilerons:[5]},
  BE58: {aileron:[18,12], elevator:[25,20], rudder:[27,27], leftAilerons:[2], rightAilerons:[3]},
  PA18: {aileron:[18,18], elevator:[34,29], rudder:[30,30], leftAilerons:[0], rightAilerons:[1], stabilizer:[4,2.5]},
  AS21: {aileron:[29,17], elevator:[30,15], rudder:[35,35], leftAilerons:[0], rightAilerons:[1]},
  C750: {aileron:[25,25], elevator:[27,22], rudder:[30,30], rudder2:18, leftAilerons:[2], rightAilerons:[3], stabilizer:[12,2]},
  SF50: {aileron:[14,7], elevator:[30,14], rudder:[0,0], leftAilerons:[0], rightAilerons:[1]},
  EVOT: {aileron:[20,20], elevator:[24,14], rudder:[22,22], leftAilerons:[4], rightAilerons:[5]},
  RV10: {aileron:[20,10], elevator:[20,10], rudder:[30,30], leftAilerons:[0], rightAilerons:[1]},
  L5: {aileron:[26,13], elevator:[30,20], rudder:[30,30], leftAilerons:[0], rightAilerons:[1]},
  ARLT: {aileron:[20,20], elevator:[24,24], rudder:[30,30], leftAilerons:[0], rightAilerons:[1]},
  ALIA: {aileron:[20,10], elevator:[20,20], rudder:[30,30], rudder2:30, rudderSigns:{10:-1}, leftAilerons:[2, 4], rightAilerons:[3, 5]},
  F4: {aileron:[1,30], elevator:[20,8], rudder:[30,30], leftAilerons:[0], rightAilerons:[1]},
  F14: {aileron:[0,0], elevator:[25,12], rudder:[30,30], rudderSigns:{10:-1}, leftAilerons:[], rightAilerons:[]},
}
