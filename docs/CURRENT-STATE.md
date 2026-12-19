# Current state and session handoff

## Latest follow-up (2026-12-19)

Local source commit `6946238` extends the native A330 PFD integration with the
installed X-Plane FMA column frames. They are drawn at their measured native
positions when all frame assets load; the existing separator fallback remains
available. Focused Airbus display tests passed (10); the full default `npm test`
passed (195 files, 2,644 passed, 4 skipped), `npm run validate` passed (589
passed, 4 skipped), and `npm run build` passed (208 modules; existing 850 kB
chunk warning, 1,018.76 kB output chunk). Browser QA again loaded A333, fitted
A320 and fitted A388 with 18 objects, 775 controls and zero warnings; A388
night rendered. This adds native FMA framing, not pixel identity for all PFD
elements or the ND/EWD. No running X-Plane screenshot comparison was made.


Local source commit `27935ec` makes the Airbus ND load the installed A330 rose,
range arc and heading marker from `/xp/` and overlays live simulator route,
weather, traffic and guidance data. `XpAirbusPanel.nd` is the shared path used
by the live simulator and its diagnostic page. The ACF-derived placements and
local image dimensions are covered by a regression test. This is a native-art
integration, not pixel identity with a running X-Plane ND.

Verification on this worktree: full `npm test` passed (195 files, 2,644 passed,
4 skipped); `npm run validate` passed (589 passed, 4 skipped); `npm run build`
passed (208 modules, existing 850 kB chunk warning, 1,018.42 kB output chunk).
Isolated browser QA loaded A333, fitted A320 and fitted A388 with 18 objects,
775 controls and zero warnings; A388 night rendered and the browser logged no
warnings/errors. No X-Plane screenshot comparison was made. Source commit
`27935ec` and its handoff are pushed to PR #9. The source head passed all CI
stages in run
[50464030397](https://github.com/DavidGartenberg/openhorizon/actions/runs/50464030397).
The workflow now uses Node 24-compatible checkout/setup actions. PR head
`945741d4e03a3b6154c9a3f4d0218a48c0448ea0` passed all CI stages in run
[50479619249](https://github.com/DavidGartenberg/openhorizon/actions/runs/50479619249),
with no Node 20 deprecation annotation. PR #9 is OPEN/MERGEABLE. The refreshed
audit found PRs #6, #8, #9 and #10 OPEN/MERGEABLE; no PR was merged. The user's
5173 flight was not opened or reloaded.

## Latest follow-up (2026-12-18)

The code follow-up is committed locally as `f9df5ff0b7c99d197a7bee82b85f22c4138fa35e`
on the detached PR #9 worktree, whose parent/pushed head was `e0beaff`. It
corrects the native A330 ECAM fuel-flow digits for X-Plane's ROUND_TENS atlas:
simulated kg/h values are divided by ten before drawing. A regression check
asserts both engine digit sequences. `npm test` passed (195 files, 2,642
passed, 4 skipped), `npm run validate` passed (589 passed, 4 skipped), and
`npm run build` passed (208 modules; existing 850 kB chunk warning; output
1,016.82 kB). Focused Airbus ECAM and Boeing artwork tests passed (14 tests).
The code and handoff commits were pushed to `msfs-hud-graphics-autopilot`.
The exact code commit `f681c852d292e820e9e37f6c060a4c679c99676e` passed all
hosted `verify` stages in run
[50444147363](https://github.com/DavidGartenberg/openhorizon/actions/runs/50444147363).
The subsequent documentation-only PR head
`8f8564a8c381cd02b25a4674d43d934dc0706c8a` also passed all hosted stages in
run [50444310629](https://github.com/DavidGartenberg/openhorizon/actions/runs/50444310629).
The open-PR audit found #6, #8, #9 and #10 all MERGEABLE with no blocking
review decision; #6, #8 and #10 have no configured checks. PRs #6 and #8 have
no new source changes in this follow-up. GitHub reports ten Dependabot alerts
on default `main` (4 critical, 2 high, 4 moderate); PR #6 remains open.

Local commit `3cfa466ded025d1ccbeda697e2c65c6304f71570` adds the installed A330
`PFD_background`, normal-law pitch ladder and dynamic horizon at measured ACF
positions. The live simulator and standalone QA page now share the same PFD
entry point. Browser QA covered A333, fitted A320 and fitted A388: each loaded
18 objects and 775 controls with zero warnings; A388 day and night rendered.
The PFD still uses OpenHorizon's live-data drawing for the tapes and modes;
the Airbus PFD/ND/EWD are not pixel-identical to X-Plane. The code and handoff
are published in PR #9; its exact-head `verify` passed all stages in run
[50445886347](https://github.com/DavidGartenberg/openhorizon/actions/runs/50445886347).

Audited **2026-12-18** in a detached follow-up checkout based on PR #9 remote
head `09b3a6de4428588132a2f73c2ca6decf6234f715`. Local commits include the
worker-cap change (`2ef898e`), reviewed AP altitude-capture fix
(`716a082`, `c2fb26f`), and X-Plane fleet import (`ca1a7d4`). The published
baseline `a3d3879d16be7cad2a463071a0c034f698a532a7` includes the aircraft,
material and onboarding documentation work and all 20 earlier Claude commits
after `7ac72cf`. Its complete GitHub CI gate passed. The follow-up head also
passed the full GitHub CI gate. This snapshot records the FCU glyph and Boeing
spoiler/material corrections; use `git log -1` and `git status --short` to
identify any later edits. The current worktree includes the imported installed
X-Plane fixed-wing types documented below and in [xplane-integration](xplane-integration.md).
Read [START-HERE](START-HERE.md), [ARCHITECTURE](ARCHITECTURE.md), and
[DEVELOPMENT](DEVELOPMENT.md) before changing code. Inspect `git status --short`
first. Preserve the two untracked DG800 tests; they contain separate user WIP.

## Active goal: X-Plane aircraft visuals and GitHub

The most recent verified upstream revision for this audit is `d670557`, including Claude's Vite 6.4.6 lockfile. Its [GitHub verification](https://github.com/DavidGartenberg/openhorizon/actions/runs/50441216896/job/155637764549) passed. The local suite on that revision passed 2,627 tests with 4 skips.

The subsequent paint and display changes use one continuous donor chart across the Boeing spoiler bank and raked wingtip. Missing required charts leave the previous complete paint scheme intact. The two-engine Airbus upper display draws installed ECAM images with live N1, EGT, fuel flow and total fuel. EPR and N3 show the installed unavailable symbol. The four-engine display retains four live engine columns. An isolated A333 cockpit loaded 18 objects and 775 controls with zero warnings. Matching captures from running X-Plane and fleet-wide paint inspection remain outstanding.

### Airbus cockpit

- `src/render/xplane-airbus.ts` selects the installed A330-300 flight deck for
  every Airbus roster type. The native A333 uses its ACF pilot eye. Other
  Airbus variants keep their own exterior and receive a cockpit fit based on
  cabin width and eye-to-nose placement.
- The A330 OBJ geometry, materials, manipulators and measured six display UV
  rectangles come from the local X-Plane install. `XpAirbusPanel` provides the
  simulator's live values on those faces. Captain PFD/ND, EWD, systems page,
  standby display and FCU are wired; FO displays mirror the captain.
- `src/cockpit/airbus-displays.ts` formats OpenHorizon state. The main flight
  displays are recreated on canvases and remain short of pixel-identical X-Plane
  instruments. `src/cockpit/airbus-fcu.ts` now uses the installed A330 digit,
  sign, dash and label images at authored ACF positions. It includes per-digit
  atlas rows (the VS atlas has fixed zero rows), and readable missing-art
  fallbacks. AP2 and managed speed/vertical schedules remain unsupported.
- Main flight browser inspection loaded the native A333 deck and live HUD in
  cockpit view. Evidence: `/tmp/openhorizon-a333-flight.jpg`. That screenshot
  is a visual check, not proof of every screen, aircraft fit, night mode or
  manipulator.
- The light Airbus QA scene loaded native A333 and fitted A320/A388, each with
  18 objects, 775 controls and zero parser/asset warnings. A333 day/night and
  A320 High/Ultra/Performance with Factory/In-service/Weathered rendered with
  no captured browser warnings or errors. Screenshots are temporarily at
  `/tmp/openhorizon-airbus-fcu-native.jpg`, `openhorizon-airbus-fcu-night.jpg`
  and `openhorizon-a320-ultra-fcu.jpg`. This is a deterministic instrument
  scenario, not a full flight or performance gate.

### Boeing exterior and old paint removal

- Exact 737-800/B738 still loads X-Plane's own exterior, geometry and texture
  maps through `src/render/local-aircraft.ts`.
- Every other selectable Boeing keeps its existing aircraft geometry, pivots,
  engine count and surface animation. `boeing-artwork-worker.ts` reads the
  installed 737-800 OBJ/DDS and `boeing-artwork-projector.ts` projects source
  detail onto ten existing surface classes: fuselage, wing, flap, spoiler,
  fin, stabilizer, winglet, engine, reverser sleeve and tire.
- The November 24 correction removes the previous procedural color,
  roughness and bump maps from projected surfaces. The X-Plane chart is now the
  only mapped paint source there; shared fine-detail shaders remain layered on
  top. This avoids the visible old/new paint mix. Full color replacement means
  donor markings are used where they exist; non-mapped chart gaps show the
  underlying solid material color.
- The following correction also removes the old procedural skin shader's fake
  seams/rivets from projected surfaces, retaining the shared fine-detail pack.
  Original owned livery materials release their references immediately. Newly
  added airliner spoiler panels now carry artwork tags; B744/B77W each apply
  donor paint to all 14 panels. The tire keeps the rubber detail pack.
- The installed source test measured atlas coverage from 65% on reverser
  sleeves through 100% on flaps and tires. A browser aircraft-studio view of
  the B744 retains its four-engine silhouette and shows projected paint. See
  `/tmp/openhorizon-b744-artwork-clean.jpg`. The source B738 comparison is
  `/tmp/openhorizon-b738-source.jpg`.
- Live production-size chart coverage was 71–100%, with a 53.7 MiB estimated
  shared GPU footprint including mips for 5,275,648 chart pixels, color and
  finish maps. The B744 and B77W studio showed zero artwork warnings and no
  captured shader/console warnings or errors. B744 deployed spoilers were
  inspected in Ultra, and Performance/Factory/low-sun was exercised. Evidence
  is at `/tmp/openhorizon-b744-spoiler-textured.jpg` and
  `/tmp/openhorizon-b77w-clean-paint.jpg`.
- Remaining verification: rendered day/night close-ups for every Boeing
  surface, every tail/winglet fit and moving control, shader compilation on
  supported GPUs, donor chart holes on unusual variants and performance after
  warm-up. The source atlas is the installed default B738 paint, not each
  variant's own airline livery.

### Materials

- Seven shared, generated 256² linear-data packs live in
  `src/render/material-packs.ts`: paint, metal, rubber, fabric, cockpit,
  asphalt and concrete. `material-finish.ts` adds filtered triplanar detail,
  height-derived normal relief, roughness variation and an Ultra second scale.
- Graphics settings expose Performance/High/Ultra and Factory/In service/
  Weathered. Packs are shared, mipmapped and bounded. The OBJ8 loader composes
  supported X-Plane normal decals over authored maps, then the shared finish.
- Tests prove deterministic pack generation and parser/material composition.
  The browser checks above exercise the current renderer and quality modes.
  Full-scene sustained frame-time acceptance, cross-GPU coverage and complete
  image comparisons remain open. Do not extrapolate the light QA scene's
  observed 29–45 fps into acceptance of the 60 fps whole-world budget.

## Verification observed on this checkout

Commands used the repo Node toolchain (`~/.local/node/bin` on PATH).

| Check | Result | Scope and limits |
|---|---|---|
| PR #6 `npm test` on final dependency commit | PASS | Vitest 4.1.12; 77 files, 1,181 passed and 4 skipped |
| PR #6 `npm run build` | PASS | TypeScript and Vite production build; existing large-chunk warning |
| PR #6 `npm run validate` | PASS | 6 files, 547 passed and 4 skipped |
| PR #6 `npm audit` | PASS | Zero advisories after compatible updates; commit `ab9489fc414b48cd7199f1ad6c0f22368217ea57` |
| Four-worker `npm test` reproduction on this machine | FAIL | 190 files passed; 2,540 passed, 4 skipped; two CPU-heavy fleet geometry tests exceeded their 60-second limits after 334.65 seconds |
| Focused timeout reproduction with one worker | PASS | The two timed-out cases passed serially; 25 unrelated cases skipped; 46.36 seconds |
| Two-worker `npm test` with 30-second default after AP integration | FAIL | 192 files passed; 2,550 passed, 4 skipped; one synchronous fleet-geometry case exceeded 30 seconds |
| Focused AP/panel/autothrottle/closed-loop tests | PASS | 4 files, 88 passed after correcting the FLC autothrottle mode mismatch |
| Final `npm test` with two workers and 120-second default | PASS | 193 files, 2,551 passed, 4 skipped in 39.73 seconds |
| `npm run build` | PASS | TypeScript and Vite; 206 modules, 995.46 kB app chunk exceeds the existing 850 kB warning threshold |
| `npm run validate` | PASS | 6 files, 547 passed and 4 skipped |
| `npm audit --audit-level=low` | PASS | Zero vulnerabilities |
| Combined tree after X-Plane fleet import: `npm test` | PASS | 194 files, 2,627 passed, 4 skipped; 123.96 seconds |
| Combined tree after X-Plane fleet import: `npm run validate` | PASS | 6 files, 589 passed, 4 skipped |
| Combined tree after X-Plane fleet import: `npm run build` | PASS | TypeScript and Vite; 207 modules, 1,014.65 kB app chunk exceeds the existing 850 kB warning threshold |
| Combined tree `npm audit --audit-level=low` | NOT VERIFIED | Registry endpoint unavailable (`ENOTFOUND registry.npmjs.org`); package manifests and lockfile were unchanged |
| ECAM follow-up `npm test` | PASS | 195 files, 2,642 passed and 4 skipped; exact source commit `f9df5ff` |
| ECAM follow-up `npm run validate` | PASS | 589 passed and 4 skipped |
| ECAM follow-up `npm run build` | PASS | TypeScript and Vite; 208 modules, 1,016.82 kB app chunk exceeds the existing 850 kB warning threshold |
| ECAM + Boeing artwork focused tests | PASS | 2 files, 14 passed |
| Airbus PFD follow-up `npm test` | PASS | 195 files, 2,643 passed and 4 skipped |
| Airbus PFD follow-up `npm run validate` | PASS | 589 passed and 4 skipped |
| Airbus PFD follow-up `npm run build` | PASS | TypeScript and Vite; 208 modules, 1,017.86 kB app chunk exceeds the existing 850 kB warning threshold |
| Airbus PFD browser QA | PASS | A333/A320/A388: 18 objects, 775 controls, zero warnings; A388 day and night rendered |
| Airbus ND follow-up `npm test` | PASS | 195 files, 2,644 passed and 4 skipped |
| Airbus ND follow-up `npm run validate` | PASS | 589 passed and 4 skipped |
| Airbus ND follow-up `npm run build` | PASS | TypeScript and Vite; 208 modules, 1,018.42 kB app chunk exceeds the existing 850 kB warning threshold |
| Airbus ND browser QA | PASS | A333/A320/A388: 18 objects, 775 controls, zero warnings; A388 night rendered; no browser warnings/errors |

Keep the untracked DG800 files in the original user checkout preserved and out
of commits. They still have five known failing assertions and cause local
typecheck errors. They are not present in this clean branch; the committed
suite and production build pass. The tested Vitest default is two workers with a
120-second per-test timeout; four workers caused contention, while two workers
with a 30-second timeout still missed one synchronous geometry test. Do not fold
the separate DG800 WIP into this branch.

## Live GitHub state

Queried with `gh pr list` on 2026-12-19 after the Airbus ND push:

| PR | Remote head | State/checks | Required next step |
|---|---|---|---|
| #9, simulator work | `945741d4e03a3b6154c9a3f4d0218a48c0448ea0` | MERGEABLE; exact-head `verify` passed; no blocking review | Airbus screen fidelity, full-fleet visual and material acceptance remain incomplete |
| #8, shell UI | `dd97d411e12a29ad867b65f5a9da3a39f4288d66` | CLEAN and MERGEABLE; no checks configured | Its head is an ancestor of #9; no merge requested |
| #6, Vitest 4 update | `ab9489fc414b48cd7199f1ad6c0f22368217ea57` | CLEAN and MERGEABLE; no checks configured on its base | Isolated full gates and zero-vulnerability audit passed; no merge requested |
| #10, shader/physics work | `e83178c927faa649fb35f96dba9e721ca45b109c` | MERGEABLE; no blocking review decision | No checks configured; no merge requested |

The exact-head CI run for the Airbus ND follow-up is
[here](https://github.com/DavidGartenberg/openhorizon/actions/runs/50464030397).
The final Node 24-compatible workflow run is
[here](https://github.com/DavidGartenberg/openhorizon/actions/runs/50479619249).
The exact-head CI run for the Airbus PFD follow-up is
[here](https://github.com/DavidGartenberg/openhorizon/actions/runs/50445886347).
The exact-head CI run for the ECAM code change is
[here](https://github.com/DavidGartenberg/openhorizon/actions/runs/50444147363);
the final docs-only head also passed
[here](https://github.com/DavidGartenberg/openhorizon/actions/runs/50444310629).
The exact-head CI run for the fleet import is
[here](https://github.com/DavidGartenberg/openhorizon/actions/runs/50440857966/job/155636518516).
The previous follow-up CI run is
[here](https://github.com/DavidGartenberg/openhorizon/actions/runs/45654148456/job/139346195177).
The earlier baseline run is [here](https://github.com/DavidGartenberg/openhorizon/actions/runs/45518536711/job/138884185757).
All three open PRs had no blocking review decision and were MERGEABLE in this audit.
PR #6 has no hosted checks on its `main` base. GitHub reports ten open
Dependabot alerts on default `main`; the updated PR #6 lockfile audits clean,
but the default-branch alerts remain until that PR is reviewed and merged. Do
not merge PRs by default. Never commit
installed X-Plane asset bytes or derived artwork; they stream locally through
`/xp/`.

## Worktree and known limits

- The original Airbus, Boeing artwork, materials, OBJ8 decals, AP LOC conversion
  and onboarding documentation were published in `a3d3879`. Follow-ups add
  native FCU glyphs, correct Boeing spoiler/old-shader paint, stabilize vertical
  mode capture, bound Vitest workers/timeouts and import the installed fixed-wing
  types. These changes were pushed through `ca1a7d4`. The ECAM fuel-flow
  correction was pushed at `f681c85`; the PFD artwork commit `3cfa466` and
  handoff were pushed through `6152705`, whose exact-head CI passed. Do not stage
  `tests/dg800-*.test.ts`.
- The goal's fleet-wide texture requirement is incomplete. Non-A333 Airbus
  exteriors still retain procedural paint; some other types still use procedural
  fallbacks or scaled exterior donors. The A330 exterior has several separately
  mapped fuselage sections, so extending its artwork needs a multi-source
  projector, not an unrelated atlas assigned to target UVs. Preserve each
  Boeing's own geometry while expanding coverage.
- `PROGRESS.md` holds the dated project history. Older Phase 4 / Fable documents
  are historical; later entries supersede them. Do not remove their evidence.
- The X-Plane install is read-only. `XPLANE_DIR` points to
  `/Users/davidgartenberg/X-Plane 12/Aircraft/Laminar Research` by default;
  `/xp/` streams original assets at runtime.
- The installed X-Plane fixed-wing import adds eight distinct aircraft types
  and an MD-82 type; see [xplane-integration](xplane-integration.md). Full
  browser inspection of each cockpit has not been completed. The Alia battery
  and lift rotors, fighter afterburner and F-14 wing sweep, and helicopters are
  outside the current flight model.
- Before claiming completion, reconcile every local change, finish browser
  inspection and remaining visual acceptance, publish the reviewed branch,
  verify the new CI SHA, and audit all open PRs. Airbus main screens remain
  canvas recreations rather than pixel-identical X-Plane displays; whole-world
  material/performance acceptance is also open. The current evidence does not
  prove the full objective complete.
- The isolated QA server was restarted on `127.0.0.1:5188` with HMR disabled.
  Verify its live process and HTTP response before relying on it in a new
  session. The user's `localhost:5173` flight must not be reloaded during work.
