# Ricks Clips Maker adaptation (2026-12-10) — READ THIS FIRST
This kit is Version 6 animated-shorts-kit v3, adapted for Ricks Clips Maker:
Rick's Clips ONLY (the Roblox videos, `chars/roblox.tsx`, the suburb kit
and the Roblox voice trick were removed), worlds are built FRESH per video
(the engine `kits/` folders are reference-only, see
`src/engine/kits/KITS_README.md`), and the only video folder is
`_template` (world-free; build your world in its `set.tsx`).
Version 6's original README below this header was removed because it
described videos and tools that are not in this kit. The engine map lives
in `src/engine/ENGINE.md`.

## Run it
1. Install Node.js (LTS) from nodejs.org (and ffmpeg + Python 3 for the
   voice / caption / lip-sync tools).
2. Terminal: `npm install`, then `VIDEO=<name> npm run gates`,
   `VIDEO=<name> npm run preview` (Windows: `set VIDEO=<name>` first).
   Edit live: `VIDEO=<name> npm run studio`.
   LIGHT: `REMOTION_LOOK=lite` (default) | `full`.
Render on the user's own computer (fast — see the skill's
`references/render.md`). A cloud sandbox is fine for single stills, not
for whole videos. This VM can only do 1–10 frame swangle previews.

## Make your own video
Copy `src/videos/_template` to `src/videos/<name>`, then edit:
- `timeline.ts` — words + shots (generated from your voice with
  `src/engine/tools/timeline.py`)
- `stage.ts` — who stands / walks where per frame
- `takes.ts` — the camera, one take per shot (`K(...)`)
- `set.tsx` — the story's FRESH world (never a reused kit world), AUDIO
  files, face lights, lip sync
- `look.ts` — light per time (`TOD`)
- `solids.ts` — collision boxes for the checks · `VERSION` — v1, v2…
  (bump it for every new render)
Then run the gates and render. Full workflow: the skill's `SKILL.md`.

## Tools (src/engine/tools/)
| tool | what |
|---|---|
| `timeline.py script.txt words.json voice.wav timeline.ts` | real voice word timings (Whisper) → timeline + captions |
| `mouth.py voice.wav mouth.ts` | voice loudness per frame → lip sync |
| `sheet.py`, `sbs.py` | contact sheets / side-by-side compare (watch the WHOLE video) |
| `stills.mjs` | render single frames headless (cloud) |

## Engine map (src/engine/) — read ENGINE.md
| path | what |
|---|---|
| chars/charparts.ts, rig.tsx (+ chars_full/) | Ricks Clips characters, 2-bone IK rig, faces (Full light swaps in chars_full); 16 expressions + talking mouth shapes |
| kits/downtown/*, kits/grocery/* | REFERENCE ONLY — engine-internal types/helpers; do NOT use as a video's world (see KITS_README.md) |
| look/look.ts, premium.ts, ink.ts, draw.ts | all light + colour (Lite/Full), textures |
| render/Video.tsx | the composition: lights, post chain, captions |
| core/*, camera/*, check/* | clock, staging, camera takes, logic + framing checks, gates |
