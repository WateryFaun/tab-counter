# engine/world/ — Mill world-building patterns, adapted to RCM

The patterns from style-short's Mill film (`films/mill/world.ts`,
`engine/paint.ts`), re-written for this kit's React + Remotion + toon
engine. See `references/world-building.md` for the full guide.

| File | What it is | Mill source |
|---|---|---|
| `rng.ts` | Seeded RNG (`rng`, `hash`, `range`, `pick`, `smoothstep`) | `engine/util.ts` rng, per-layer seeds |
| `ground.ts` | `makeTerrainHeight` (one height function), `makeGroundGeometry` (displaced + vertex-coloured), `scatter` (seeded, keepClear), `makePathX` | ground plane + `groundAt`, river channel, distant hills, yard clutter |
| `clutter.ts` | `GrassTufts`, `Pebbles`, `Twigs`, `Lumps`, `Footprints`, `SteppingStones`, `PathRibbon` | round 97 yard clutter, round 105 footprints, path mesh |
| `paint.ts` | `paintToon` (canvas-painted stone/wood/plaster/burlap/ground/snow/brick), `litWindowTexture` + `litWindowUV` | `engine/paint.ts`, round 86 lit windows |
| `props.tsx` | `Barrel`, `Crate`, `Shelf`, `Fence`, `Cart`, `Rock`, `Tree`, `Wall`, `LitWindow`, `Lantern`, `FarElement` + `*Solid` helpers | set dressing, wall-with-holes, rival mill |
| `state.ts` | `worldStateAt`, `eventK`, `swingAngle`, `flicker` | `lanternState`, door, planks, broken mill |
| `check.ts` / `check-world.ts` | FLOAT + EMPTY world checks (run next to the gates) | eye-checks from 100+ Mill rounds, as code |

Rules: one seed per video, never `Math.random()` in a set.tsx; the
helpers are patterns, not a world — every video still builds its world
fresh in its own `set.tsx`, and never imports a downtown/grocery/suburb
kit world. The `_template/set.tsx` shows a small working example.
