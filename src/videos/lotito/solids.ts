// Lotito solids for the checkers + gate waivers (every waiver needs a reason the user accepted).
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
  // hangar back wall (z=-8, 20 m wide, 5 m high) + its sliding door panel
  wallSolid([0, 0, -8], 20, 5, 0.4, 'hangar wall'),
  boxSolid(0, y(0, -8), -8, 4, 4.2, 0.15, 'hangar door'),
  // workbench (z=4) and the hero Cessna (centre z=-2, wingspan 9.5 m).
  // The Cessna solid is SPLIT to match the real geometry, not one big
  // bounding box: a single box would claim the empty air beside the
  // fuselage is solid, and a camera framing the plane (takes.ts uses
  // pos: points just outside the parts) would read as occluded by its
  // own solid. Fuselage + thin wing + fin + stabiliser.
  boxSolid(0, y(0, 4), 4, 2.2, 1.0, 0.9, 'workbench'),
  boxSolid(0, y(0, -2), -2, 1.2, 1.8, 7.2, 'cessna fuselage'),
  boxSolid(0, y(0, -2) + 1.79, -0.4, 9.6, 0.14, 1.4, 'cessna wing'),
  boxSolid(0, y(0, -2) + 1.5, -2.9, 0.14, 1.2, 1.0, 'cessna tail fin'),
  boxSolid(0, y(0, -2) + 1.5, -2.9, 2.4, 0.1, 0.75, 'cessna stabiliser'),
  // stomach display (x=12, z=6): stand + stomach + gantry + doctor's chart
  boxSolid(12, y(12, 6), 6, 1.6, 1.1, 1.2, 'stomach stand'),
  boxSolid(12, y(12, 6) + 1.1, 6, 2.4, 1.8, 1.4, 'stomach display'),
  boxSolid(12, y(12, 6), 6, 2.4, 3.4, 0.3, 'display gantry'),
  boxSolid(14.3, y(14.3, 4.6), 4.6, 0.9, 1.5, 0.3, 'doctor chart'),
  // piles of eaten things (one box per pile — the bikes/carts/TVs inside
  // are too small to solid individually). Front row: bikes + chandelier
  // frame; back row: TVs + carts (see set.tsx for why the tall frame
  // sits in front).
  boxSolid(-5, y(-5, 3), 3, 3.2, 1.0, 2.8, 'bicycle pile'),
  boxSolid(2.5, y(2.5, 3), 3, 2.8, 2.4, 1.0, 'chandelier frame'),
  boxSolid(-4.5, y(-4.5, 10.5), 10.5, 3.2, 1.2, 2.4, 'television pile'),
  boxSolid(4.5, y(4.5, 10.5), 10.5, 2.8, 1.0, 2.4, 'shopping cart pile'),
  // yard dressing
  barrelSolid([-4.5, y(-4.5, 6.5), 6.5]),
  crateSolid([4.5, y(4.5, 6.8), 6.8]),
  crateSolid([4.45, y(4.45, 6.75) + 0.6, 6.75], 0.5),
  treeSolid([-11, y(-11, -4), -4], 1.1),
  treeSolid([11, y(11, -5), -5], 1.3),
  treeSolid([-11, y(-11, 12), 12], 0.9),
  // fence along the west yard (x=-12, z 4..12)
  boxSolid(-12, y(-12, 8), 8, 0.2, 1.1, 8.2, 'fence'),
  // shelf against the hangar wall
  boxSolid(-6, y(-6, -7.4), -7.4, 1.3, 1.1, 0.35, 'shelf'),
];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
