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
  // stone base strips along the wall foot, flanking the door (v2)
  // v4: dark shadow band under the wall's top edge (y 4.3..5.0)
  boxSolid(0, y(0, -8) + 4.3, -7.76, 20, 0.7, 0.1, 'wall shadow band'),
  boxSolid(-6.1, y(-6.1, -7.72), -7.72, 7.8, 0.5, 0.16, 'wall base L'),
  boxSolid(6.1, y(6.1, -7.72), -7.72, 7.8, 0.5, 0.16, 'wall base R'),
  // workbench (1.5, 5.5) and the hero Cessna (centre z=-2, wingspan 9.5 m).
  // The Cessna solid is SPLIT to match the real geometry, not one big
  // bounding box: a single box would claim the empty air beside the
  // fuselage is solid, and a camera framing the plane (takes.ts uses
  // pos: points just outside the parts) would read as occluded by its
  // own solid. v2: the plane is rotated ry -0.65, so each part is 3-4
  // short axis-aligned boxes STEPPED along its diagonal — the AABB of
  // one long diagonal box would be fat enough to occlude the wingtips.
  // Fuselage (4 segments along local z -2.4..2.4, 1.7 long, 1.15 wide):
  boxSolid(1.45, y(1.45, -3.91), -3.91, 2.05, 1.8, 1.94, 'cessna fuselage 1'),
  boxSolid(0.48, y(0.48, -2.64), -2.64, 2.05, 1.8, 1.94, 'cessna fuselage 2'),
  boxSolid(-0.48, y(-0.48, -1.36), -1.36, 2.05, 1.8, 1.94, 'cessna fuselage 3'),
  boxSolid(-1.45, y(-1.45, -0.09), -0.09, 2.05, 1.8, 1.94, 'cessna fuselage 4'),
  // Wing (3 segments along local x -3.2..3.2, 3.2 long, 1.45 deep, thin):
  boxSolid(-2.31, y(-2.31, -4.25) + 1.79, -4.25, 3.42, 0.14, 3.09, 'cessna wing 1'),
  boxSolid(0.24, y(0.24, -2.32) + 1.79, -2.32, 3.42, 0.14, 3.09, 'cessna wing 2'),
  boxSolid(2.79, y(2.79, -0.38) + 1.79, -0.38, 3.42, 0.14, 3.09, 'cessna wing 3'),
  // Tail fin + stabiliser (both at the tail, local z -2.9):
  boxSolid(1.75, y(1.75, -4.31) + 1.5, -4.31, 0.87, 1.2, 0.70, 'cessna tail fin'),
  boxSolid(1.75, y(1.75, -4.31) + 1.5, -4.31, 2.36, 0.1, 2.05, 'cessna stabiliser'),
  boxSolid(1.5, y(1.5, 5.5), 5.5, 2.2, 1.0, 0.9, 'workbench'),
  // stomach display (x=12, z=6): stand + J-shape stomach + gantry + doctor's chart.
  // v3: stand tabletop widened 1.6 -> 2.0 (comparison slice fits on it);
  // stomach solid widened + raised to cover the J-shape (esophagus top
  // y 3.35, pylorus x 13.25, body bottom y 0.95); chart solid widened
  // 0.9 -> 0.95, height to the board top (1.95).
  boxSolid(12, y(12, 6), 6, 2.0, 1.1, 1.2, 'stomach stand'),
  boxSolid(12, y(12, 6) + 0.95, 6, 2.5, 2.45, 1.1, 'stomach display'),
  boxSolid(12, y(12, 6), 6, 2.4, 3.4, 0.3, 'display gantry'),
  boxSolid(14.3, y(14.3, 4.6), 4.6, 0.95, 1.95, 0.3, 'doctor chart'),
  // piles of eaten things (one box per pile — the bikes/carts/TVs inside
  // are too small to solid individually). Bikes front-left, TVs + carts
  // back row, chandelier frame far west (v2: no longer front-centre).
  boxSolid(-5, y(-5, 3), 3, 3.2, 1.0, 2.8, 'bicycle pile'),
  boxSolid(-7.2, y(-7.2, 8.8), 8.8, 2.8, 2.4, 1.0, 'chandelier frame'),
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
