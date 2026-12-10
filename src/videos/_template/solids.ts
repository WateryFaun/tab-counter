// TEMPLATE solids for the checkers + gate waivers (every waiver needs a reason the user accepted).
// Fresh world, fresh solids: list EVERY solid in the story's own world here
// as [x0, x1, y0, y1, z0, z1, label]. Do NOT import townSolids or any reused
// kit's solids — those belong to a world this skill must not reuse.
//
// Mill lesson: the solids are derived from the SAME numbers as the meshes
// (engine/world/props helpers: barrelSolid, crateSolid, treeSolid,
// wallSolid), so the gates see a prop exactly where the camera sees it.
// A prop built in set.tsx but missing here is invisible to the gates —
// that is how cameras end up inside walls and people walk through tables.
// The y0 of each solid comes from terrainH() (the same height function
// the ground mesh and the placements use), so a solid never floats or sinks.
import {terrainH} from './set';
import {barrelSolid, crateSolid, treeSolid, wallSolid, boxSolid, type SolidBox} from '../../engine/world/props';

type Box = SolidBox;
const y = (x: number, z: number) => terrainH(x, z);
export const SOLIDS: Box[] = [
  // cottage wall (z=2, 10 m wide, 3.2 m high) — the camera must not fly through it
  wallSolid([0, 0, 2], 10, 3.2, 0.4, 'cottage wall'),
  barrelSolid([-3.4, y(-3.4, 4.6), 4.6]),
  crateSolid([3.6, y(3.6, 4.9), 4.9]),
  crateSolid([3.55, y(3.55, 4.85) + 0.6, 4.85], 0.5),
  treeSolid([-7.5, y(-7.5, -4), -4], 1.1),
  treeSolid([7.5, y(7.5, -5), -5], 1.3),
  treeSolid([-9.5, y(-9.5, 10), 10], 0.9),
  // fence along the west yard (x=-8, z 4..12)
  boxSolid(-8, y(-8, 8), 8, 0.2, 1.1, 8.2, 'fence'),
  // shelf against the wall
  boxSolid(-4.3, y(-4.3, 2.55), 2.55, 1.3, 1.1, 0.35, 'shelf'),
];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
