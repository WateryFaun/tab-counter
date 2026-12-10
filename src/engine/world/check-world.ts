// WORLD CHECK — run for one video, next to the gates.
//   VIDEO=<name> npx tsx --tsconfig src/videos/<name>/tsconfig.json src/engine/world/check-world.ts
// Reads the video's set.tsx (it must export `terrainH` and
// `WORLD_PLACEMENTS`) and solids.ts, and reports FLOAT / EMPTY issues.
// Exit 0 = PASS, 1 = FAIL. A video that does not export the world data
// is UNWIRED (exit 1) — wire it before rendering, do not waive it.
import {checkPlacements, checkEmptyGround, type WorldIssue} from './check';
import {terrainH, WORLD_PLACEMENTS} from '@story/set';
import {SOLIDS} from '@story/solids';

const issues: WorldIssue[] = [];
if (typeof terrainH !== 'function' || !Array.isArray(WORLD_PLACEMENTS)) {
  issues.push({kind: 'UNWIRED', msg: 'set.tsx must export terrainH() and WORLD_PLACEMENTS (see _template/set.tsx)'});
} else {
  issues.push(...checkPlacements(WORLD_PLACEMENTS, terrainH));
  // solids are boxes, not placements: check their bottoms sit on the ground.
  // Stacked props (bottom > 0.3 m, e.g. a crate on a crate) sit on another
  // prop, not on the ground — the FLOAT check does not apply to them.
  const solidItems = SOLIDS.map(([x0, x1, y0, _y1, z0, z1, label]) => ({
    label: `solid ${label}`,
    x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: y0,
  })).filter((s) => s.y < 0.3);
  issues.push(...checkPlacements(solidItems, terrainH, 0.1));
  const clutter = WORLD_PLACEMENTS.filter((p) => p.kind === 'clutter');
  issues.push(...checkEmptyGround([-12, 12, -6, 16], clutter));
}
if (issues.length === 0) {
  console.log('WORLD CHECK: PASS  (no floating props, yard covered)');
  process.exit(0);
}
for (const i of issues) console.log(`${i.kind.padEnd(7)} ${i.msg}`);
console.log(`\nWORLD CHECK: FAIL  issues=${issues.length}`);
process.exit(1);
