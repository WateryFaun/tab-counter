# engine/fx — particle / effects systems (Mill patterns)

See `references/effects.md` for when to use what, the Medium/High
counts, and the rules (never cover a face, never a white frame).

| file | what (Mill source) |
|---|---|
| `index.ts` | `FX_MEDIUM` / `FX_HIGH` counts + all exports |
| `weather.tsx` | `Snow`, `Rain`, `Motes` (Mill `engine/fx2.ts`) |
| `dust.tsx` | `FlourCloud`, `Spark`, `PuffSystem` + `PuffCloud` (Mill `fx2.ts` / `vfx.ts`) |
| `fire.tsx` | `Flames`, `RuinEmbers` (Mill `fx2.ts`); `Fireball` — Medium approximation, NOT Mill's 64-step raymarcher (see the note in the file) |
| `blast.tsx` | `Debris`, `BlastEmbers`, `Flash`, `buildBlast()` + `<Blast/>` (Mill `engine/vfx.ts`) |

Every effect is a pure function of story time `t` (seconds) — geometry
built once from a seed, only uniforms / instance matrices rewritten per
frame — so any Coldframe chunk can render any frame range. Never
`Math.random()`; use `rng()` from `engine/world/rng.ts`.
