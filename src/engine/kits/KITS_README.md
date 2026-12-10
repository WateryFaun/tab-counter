# engine/kits/ — REFERENCE ONLY, not a default world

These folders (`downtown/`, `grocery/`, `suburb/`) are Version 6's ready-made
worlds (1930s downtown, grocery store, Roblox suburb). They are kept in this
skill ONLY because the engine itself imports their types and helpers
(`render/Video.tsx` uses `moodAt` from `grocery/store`; `core/staging.ts`
uses `CarP`/`MeterP` from `downtown/street`; the checkers use their solids
types). They compile; they must NOT be used as the world of a new video.

Rule (Watery, 2026-12-10): every video's world is built FRESH in that
video's own `set.tsx` / `solids.ts`, at Medium quality
(see `references/terrain-medium.md`). Do not import `Town`, `Set`,
`Car`, or any kit set piece into a new video's `set.tsx`. Do not copy a
kit folder into a video. If a story genuinely needs a car or a cart, build
that prop fresh in the story's own files (same style, new geometry).

Roblox worlds are NOT in this skill at all: this skill is Rick's Clips
only. The suburb kit files remain only as engine-internal code; do not
use them to make a Roblox video.
