# REVISIONS.md — Michel Lotito (lotito)

## v1 (commit 7e269bc + f773067 Coldframe default fix)
- Built: hangar/workbench world, Cessna 150 hero prop, stomach cross-section
  display, Michel (youngman) + doctor (magee), 7 shots / 6 cuts, 181 words,
  64.1 s / 1923 frames, no audio (voice/music later).
- Gates: PASS hard=0 waived=0 warnings=0. World check: PASS.
- Coldframe: Video720 720x1280, 20 chunks, 19.0 min. MP4 verified:
  `out/cloud/lotito-v1.mp4`, 1923 frames, 64.09 s, 19.5 MB.
  NOTE: first Coldframe run rendered the _template (150 frames) because the
  workflow cannot pass VIDEO env — fixed by making 'lotito' the default in
  remotion.config.ts (commit f773067). Lesson recorded in RENDER.md todo.
- ricks-clips-check v1: **11 of 22 checks inside range; 9 of 16 measured
  patterns hold.** Gauge: `out/gauge-lotito-v1/`. Contact sheet:
  `out/check_lotito_v1/contact.png` (frames f30 f180 f350 f550 f750 f820
  f1000 f1250 f1450 f1700).
- Biggest measured differences (v1 vs 10 reference Shorts):
  1. Shadows lifted — blacks 81 Y' vs theirs 2–39 (worst shots 6, 1, 7).
  2. Shot length 9.7 s vs 1.8–5.5 — REJECTED as artefact: the checker counts
     camera flights as cuts; Watery chose 1–6 real cuts (7 shots by design).
  3. Colourfulness 127 M vs 40–81; contrast 133 vs 165–201; brightness
     151 vs 60–129; sharpness 146 vs 527–2499; fine detail 5.4% vs 5.9–19.6%.
  4. Camera speed 5.8 %/s vs 12.0–41.4; push-in 2.17 %/s vs 5.15–15.93.
- Eye judge (v1 stills): Michel reads great in close-up. Cessna NOT readable
  as a plane in any wide/medium shot (wing = white bar, fuselage hidden
  behind workbench + chandelier frame, makan shot = white blob). Stomach
  display reads as a pink eyeball/target, not a stomach. White TV box in
  foreground blocks bottom third of makan shot; sky top half empty; orange
  path too wide/dominant. Shot 1 is worst on brightness/contrast/detail
  (160 / 94.7 / 0.032) — the flat bright wide shot and the unreadable hero
  are the SAME gap.
- Judge scores v1 (vs reference, /10): characters 7, world 6, light 5,
  camera 6, logic 8, overall 6.
- Gap chosen for v2: wide shots too bright/flat/empty + hero prop unreadable.
  Fix = reframe Cessna close (hook/makan/daftar), less sky, narrower/duller
  path, more ground/wall detail. NOT in v2: stomach reshape, foreground
  DOF clutter, camera speed (later rounds).

## v2 — wide shots + Cessna readability (the v1 gap)
- Cessna readable as a plane: whole group rotated ry -0.65 (front-right 3/4
  view), red cheatline stripes along the fuselage, bigger/darker windows
  (side + windshield), main wheels 0.32 -> 0.36. Workbench (0,4) -> (1.5,5.5)
  and chandelier frame (2.5,3) -> (-7.2,8.8) — both out of the hook/makan
  sightlines to the plane. Michel (hook only) (5.6,-1) -> (5.0,-0.6).
- Reframe (takes.ts): hook FS az 28 el 17 fov 50 push 1.05 (was WS ~23 m,
  el 4), dolly-out stays FS; makan key 1 MS az 0 el 14 fov 46 (was az 30,
  el 8 — TV/cart piles now off-axis, no foreground block); daftar FS az 25
  el 21 fov 54 push 1.05 (was az 10 el 18, ~30 m). All three keys arc: 0 —
  the default 5 deg drift + push creep pushed edge subjects out of frame
  over the long holds (gates CROP hook0 f100-126, daftar0 f1386 on the
  first v2 gates run, hard=15; fixed by push 1.08 -> 1.05, arc: 0).
- Less bright/flat/empty: TOD 'day' -> 'workshop' (look.ts) — same day
  light, calmer grade (saturation 1.4 -> 1.05, warm hues desaturated,
  stronger vignette). Sky #7fb2e8 -> #5a8ec2, 6 clouds at y 13-17 (was 3
  at y 19-24). Ground 40x36 -> 44x44 (z -18..26, kills the v1 pale
  ground-edge band), path ribbon 1.7 -> 1.15 wide + ground tint dulled to
  #7d6242 / 0.55 wide. Wall: stone base strips flanking the door +
  brick paint variation. Ground: 4 oil stains + 5 cracks (hand-placed).
  Pebbles/lumps dulled (lumps first to dirt tones, then to dark
  #5e584e/#4a453c/#6b655c — a flattened sphere's sun-lit top blows out to
  near-white whatever its base colour, so only a dark base reads as dirt,
  not a pale patch). Grass 60 -> 90, smaller + duller green; scatter
  area extended z -6..20 -> -6..24 so the daftar foreground is covered.
  Cart basket panels darkened #b8bcc2 -> #8a9098 (were white cubes at
  daftar distance).
- solids.ts: Cessna solids rebuilt as rotated stepped boxes (fuselage 4
  segments, wing 3, tail fin + stabiliser); workbench + chandelier frame
  boxes moved; wall base L/R solids added. GATE_WAIVERS stays [].
- Gates: PASS hard=0 waived=0 warnings=0. World check: PASS.
- Stills v2 (Video720, VM swangle): out/stills_lotito_v2/ f30 f350 f1250.
  f30 hook: Cessna READS (nose + prop cross, red cheatline, blue windows,
  red wingtips/fin, wheels, diagonal 3/4), Michel big at right, sky-blue
  ~21% (v1 ~45%), path a modest brown strip. f350 makan: NO foreground
  block, plane reads behind the bench, sky ~8%, wall fills the background.
  f1250 daftar: all piles read (bikes, TVs, chandelier frame, grey carts,
  barrel, tree), plane reads at right, sky-blue ~25% (v1 ~54% by the same
  measure), bottom is yard all the way (no pale band), foreground has grass.
- Honest remainder: the daftar sky sits right at the 25% boundary (the wall
  is only 5 m tall, so el alone cannot push it much lower — closer camera
  or a taller wall would be needed); the lumps still read as pale discs at
  a glance in the daftar wide (now mid-grey dirt, not white, but their
  smooth flat shape still reads as patches). The wing top is a large flat
  white slab from the higher hook angle. Stomach display (pink eyeball)
  NOT touched — out of scope for v2.
- Judge scores v2 (vs reference, /10): characters 7, world 7, light 6,
  camera 7, logic 8, overall 7.
