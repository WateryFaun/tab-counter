// Mill face + alive system, adapted to RCM's 3D 2-bone IK rig.
//
// Mill (style-short engine/cast.ts) draws characters as 2D canvas
// billboards. RCM's characters are real 3D cut-outs (rig.tsx +
// charparts.ts) with their own face layers (eyes/brows/mouth textures).
// This file does NOT re-implement Mill's canvas drawing. It carries the
// PATTERNS that made Mill's faces read:
//   - 10 Mill expressions, each defined by EYES + BROWS + MOUTH together
//     (never by the mouth alone), mapped onto RCM's Expr triplets.
//   - viseme 1-4 lip-sync OVERLAID on the expression: the mouth talks,
//     the eyes and brows keep the expression (Mill cast.ts viseme()).
//   - the alive() layer: characters are never still — slow sway, a blink
//     every ~3.2 s for ~0.09 s, an eye dart ~0.55 s every ~1.9 s,
//     each actor on its own phase.
//   - CastSpec: one per-character spec (clothes/hat/height/belly/...) so
//     characters differ by identity, not just by colour.
import {EXPR, LOOKS, type Expr, type Vis, type Who} from './charparts';

/** Mill's 10 faces (cast.ts `Face`). */
export type MillFace =
  | 'neutral' | 'smug' | 'determined' | 'angry' | 'laugh'
  | 'shock' | 'worried' | 'blow' | 'smirk' | 'sleepy';

/**
 * Mill face -> RCM Expr. Mill's faces are eye+brow+mouth triplets, and
 * RCM's EXPR table is the same shape, so most map 1:1. Two need a note:
 * - Mill 'shock' is wide eyes + an open "O" mouth; RCM 'shock' is a
 *   teeth-grid peak face, so Mill shock maps to RCM 'surprised'
 *   (wide eyes, high brows, 'o' mouth).
 * - Mill 'laugh' / 'blow' / 'sleepy' / 'determined' had no RCM entry;
 *   they were added to EXPR in charparts.ts (see there).
 */
export const MILL_FACE: Record<MillFace, Expr> = {
  neutral: 'neutral',
  smug: 'smug',
  determined: 'determined',
  angry: 'angry',
  laugh: 'laugh',
  shock: 'surprised',
  worried: 'worried',
  blow: 'blow',
  smirk: 'smirk',
  sleepy: 'sleepy',
};

/** Use in stage.ts: `expr: millFace('laugh')` instead of a raw string. */
export function millFace(face: MillFace): Expr {
  return MILL_FACE[face];
}

/** The eye/brow/mouth triplet a Mill face resolves to (for the judge). */
export function millFaceParts(face: MillFace) {
  return EXPR[MILL_FACE[face]];
}

/**
 * Mill viseme 1-4 -> RCM Vis. Mill: 1 closed smile, 2 small open,
 * 3 teeth grin, 4 "O". RCM: M closed, E small open, A open, O round.
 * The viseme REPLACES only the mouth (mouthTex does this already when
 * talk is on); eyes and brows keep the expression.
 */
export function millViseme(k: 1 | 2 | 3 | 4): Vis {
  return k === 1 ? 'M' : k === 2 ? 'E' : k === 3 ? 'A' : 'O';
}

// ---------------------------------------------------------------- alive()
// Mill film.ts alive(): tilt/lean/bob sway + blink + eye dart, on top of
// whatever the shot asks for, each actor on its own phase
// (phase = 1.7 * (cast index + 1) in Mill; here derived from the
// character's seed so two actors never share a phase).

/** Per-actor alive phase from the rig seed (radians of phase offset). */
export function alivePhase(seed: number): number {
  return 1.7 * (1 + ((seed * 7.13) % 5));
}

/** Head-tilt sway (rad), body-lean sway (rad), vertical bob (m). */
export function aliveSway(t: number, phase: number): {tilt: number; lean: number; bob: number} {
  return {
    tilt: 0.05 * Math.sin(t * 1.6 + phase) + 0.02 * Math.sin(t * 3.3 + 2 * phase),
    lean: 0.02 * Math.sin(t * 1.05 + 3 * phase),
    bob: 0.004 * Math.sin(t * 2.3 + phase),
  };
}

/**
 * Mill blink: every 3.2 s, closed for ~0.09 s (3 frames at 30 fps),
 * per-actor phase. Faces with closed eyes already (laugh / sleepy /
 * blow / closed) do not blink on top.
 */
export function aliveBlink(f: number, seed: number): boolean {
  const per = 96; // 3.2 s * 30 fps
  const off = Math.floor((((seed * 13.7) % 1) + 1) % 1 * per);
  return ((f + off) % per) < 3;
}

/**
 * Mill eye dart: the eyes flick aside for 0.55 s every 1.9 s,
 * alternating sides, on top of where the shot has them looking.
 * Returns the extra look offset (-0.45 / 0 / +0.45).
 */
export function eyeDart(t: number, phase: number): number {
  const tt = t + phase * 0.37;
  const k = Math.floor(tt / 1.9);
  const c = tt - k * 1.9;
  return c > 1.35 ? (k % 2 ? 0.45 : -0.45) : 0;
}

/** Faces whose eyes are already closed — no blink, no dart. */
export const CLOSED_FACES: Expr[] = ['closed', 'laugh', 'sleepy', 'blow'];

// ---------------------------------------------------------------- CastSpec
/**
 * Mill CastSpec, adapted to RCM's Look. In Mill a character is one line:
 * body/shirt/hat/hatColor/hair/height/belly/mustache/apron/scarf/
 * waistcoat/hatStripes/scarfDots/blush/seed. RCM's LOOKS entries now
 * carry the same fields (see charparts.ts `Look`); this type is the
 * story-facing shape, and castSpecOf() reads a Who back out of it.
 * Two characters must never differ only by a moustache or glasses.
 */
export type CastSpec = {
  body: string; // outfit main colour
  shirt: string; // second colour, shows at the collar
  hat?: string; // hat kind, or 'none'
  hatColor?: string;
  hair: string;
  height: number; // metres, feet to crown (Mill cast: 1.42-1.58)
  belly?: number; // 0..1, a wider bottom
  mustache?: boolean;
  apron?: boolean;
  scarf?: string;
  waistcoat?: boolean;
  hatStripes?: string;
  scarfDots?: string;
  blush?: boolean; // pink cheek ovals (Mill: about half the cast)
  seed: number;
};

export function castSpecOf(who: Who): CastSpec {
  const L = LOOKS[who];
  return {
    body: L.main,
    shirt: L.second,
    hat: L.hat ?? 'none',
    hatColor: L.hatCol,
    hair: L.hair,
    height: L.height ?? 1.5,
    belly: L.belly,
    mustache: L.mustache,
    apron: L.apron,
    scarf: L.scarf,
    waistcoat: L.waistcoat,
    hatStripes: L.hatStripes,
    scarfDots: L.scarfDots,
    blush: L.blush,
    seed: L.seed ?? 7,
  };
}
