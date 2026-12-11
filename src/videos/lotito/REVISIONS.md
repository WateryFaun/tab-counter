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
- v2 Coldframe: Video720, 20 chunks, 13.4 min. MP4 verified:
  `out/cloud/lotito-v2.mp4`, 1923 frames, 64.09 s, 18.4 MB.
- ricks-clips-check v2: **11 of 22 checks inside range (same count, better
  mix); 9 of 16 measured patterns hold.** Gauge: `out/gauge-lotito-v2/`.
  Moved by the v2 fix: colourfulness 127→63 (NOW IN RANGE, median 62),
  brightness 151→139, contrast 133→158, blacks 81→70, saturation now in
  range (0.32). Still out: shot length 9.7 s (REJECTED artefact — 7 shots
  by design), blacks 70 vs 2–39, light-change-in-shot 2.5 vs 6.1–13.5,
  push-in 1.83 %/s vs 5.15–15.93, camera speed 6.1 vs 12.0–41.4,
  sharpness 169 vs 527–2499, fine detail 5.5% vs 5.9–19.6%.
  New pictures/s 22.0→17.8 (just below range 18.7–25.5).
- Eye judge v2: Cessna reads in hook/makan/daftar. Stomach display STILL
  reads as a pink eyeball (concentric circles, red disc, white squares);
  reveal foreground bottom half is empty blurred ground. Daftar wide is a
  high diorama angle; white lumps still read as snow patches; green tufts
  still read as cones.
- Gap chosen for v3: stomach reveal unreadable. Fix = reshape stomach
  (J-shape, thick wall visible, acid pool, bigger dissolving metal bits)
  + closer/lower reveal camera. NOT in v3: camera speed, grade/blacks,
  lumps/cones (later rounds).

## v3 — stomach reveal readable (the v2 gap)
- J-shape stomach (set.tsx, new `Stomach` component): esophagus tube in
  from the top-left, fundus bulge upper-left, body curving down, pylorus
  exit bottom-right; dull rose #c98f84 outside, NOT bright pink. Cut face
  is a TILTED opening (long axis upper-left -> lower-right, following the
  J curve) so it can never read as concentric circles: thick pale rim
  #eec9b8, dark cavity disc #571812, darker-red inner lining ring,
  yellow-green acid pool level at the cavity's world-bottom, and 4
  fist-sized metal bits #5c6066 that SINK + SHRINK across the reveal
  (dissolve 31 -> 40 s, same window as before). Comparison slice on the
  widened tabletop (1.6 -> 2.0 m): a small tube section with a THIN wall
  ring, so "dua kali lebih tebal" is visible next to the thick rim.
- Doctor points at the wall (stage.ts): magee now stands in SIDE profile
  facing the stomach (view 'side', dir -1) and holds 'point' from "tebal"
  (lf 60) to the end of the shot — in front view his right-arm point
  would have aimed at the camera. Michel keeps 'present' -> 'point'.
  Doctor's chart rotated to face +z (was edge-on, a white pole from the
  reveal camera); it now reads as a board with coloured bars.
- Framing (takes.ts): reveal MS el 6 fov 44 -> MCU el 0 fov 40/38,
  sy -0.15, arc 0; framing points are the J-shape's extremities just
  outside its solid. Foreground dressing (set.tsx): the reveal camera
  sits at z ~14, so the strip x 9..15 / z 8..14 is its foreground — but
  the main scatter stopped at x=12, leaving it bare concrete. Seeded
  grass (12) + pebbles (8) in that strip, +2 oil stains +1 crack, all
  in WORLD_PLACEMENTS.
- solids.ts: stomach stand 2.0 wide, stomach solid widened/raised to the
  J-shape (x 10.75..13.25, y 0.95..3.4), chart solid 0.95 x 1.95.
  GATE_WAIVERS stays [].
- Gates: PASS hard=0 waived=0 warnings=0. World check: PASS.
- Stills v3 (Video720, VM swangle): out/stills_lotito_v3/ f1000 f1150.
  Three still rounds were needed. r1: J-shape + rim read, BUT the cut
  face sat at z 0.42, INSIDE the body sphere (front surface z 0.48) —
  the "cavity" on screen was the sphere's own pale-pink skin and the rim
  read as a donut; bits blew out white; acid invisible; foreground still
  ~30% bare. r2: cut face moved proud of the body (z 0.52, bits 0.55,
  acid 0.50, bits darkened) + el 0 / sy -0.15 — cavity + bits + acid now
  visible, but foreground still ~30%. r3: narrowing the group (men
  10.5 / 13.5) + sy -0.22 / -0.25 FAILED gates hard=245 (OCCL youngman
  face behind stomach display x245 — his face turns toward the stomach,
  +0.16 m look offset, clipping the solid's edge; CAPT faces into the
  caption band x491 warnings). The 9:16 width binds the fit, so sy alone
  just trades ground for sky. REVERTED to the r2 framing and filled the
  foreground with dressing instead.
- Honest eye judge (final stills): the stomach reads as a stomach — an
  asymmetric J-sac with a tilted thick-walled opening, NOT an eye. Rim
  thickness reads; the tabletop slice's thin wall makes the contrast
  explicit; the doctor clearly points at the stomach; the chart reads;
  the bits visibly shrink + sink from f1000 to f1150; foreground below
  the feet now has grass tufts, pebbles and oil stains instead of a bare
  blur. Remainder, stated plainly: (1) the cavity renders salmon-red,
  not the dark maroon set (#571812 — the toon light lifts dark reds;
  v4 could try #2a0a08); the "dark hole" contrast is weaker than
  intended, and the near-white rim still dominates at first glance.
  (2) The acid pool is a small yellow smudge, not a clearly readable
  pool. (3) Foreground geometry is still a ~30% band below the feet —
  only the bottom ~10% is truly bare now, the rest is dressed, but the
  strict "<20% empty ground" was NOT met by framing: the gates cap how
  far the rect can shift (CAPT) and how close the men can stand (OCCL).
  (4) The esophagus reads as a small pink chimney; the J-top is stubby.
- Judge scores v3 (vs reference, /10): characters 7, world 7, light 6,
  camera 7, logic 8, overall 7.
- Gap chosen for v4 (suggestion, not started): darken the cavity
  (#2a0a08), enlarge the acid pool, camera speed / grade / blacks.
