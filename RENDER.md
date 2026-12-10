# Render — Coldframe on GitHub (primary), PC / sandbox (fallback)

Source: Watery, 2026-12-11. Repo public `WateryFaun/tab-counter`
(formerly `kit`, renamed as a disguise), branch `main`, workflow
`coldframe` active. Test render 2026-12-10: Preview 540p, 150 frames,
2 chunks, 4.1 min total, 150/150 frames, no webpack/`ieee754` failure.

## Primary route: Coldframe (Watery, 2026-12-11)

Every animation render uses Coldframe, unless Watery asks otherwise.

1. Commit + push the video's code to `main` (render only runs from
   what is pushed — uncommitted local edits are NOT rendered).
2. `coldframe render Video720 --chunks 20`
   (`--chunks 20` is explicit every time — Coldframe's default is 8.
   Max chunks = floor(total frames / 60), because a chunk is never
   shorter than 60 frames: a 150-frame video can only use 2 chunks,
   600 frames max 10, 1200+ frames can use the full 20.)
3. Wait (Ctrl+C only stops waiting, not the render), then download:
   the MP4 lands in `out/cloud/` (default name `<Comp>-<run>.mp4`).
4. Verify before reporting done: ffprobe frame count = total frames,
   duration = frames/30, resolution 720x1280; extract frames from
   different scenes and look at them.

- Composition: **`Video720` — 720x1280, 30 fps.** Full render AND
  preview both use 720p. Use 1080p (`Video`) only when Watery
  explicitly says 1080p.
- Time estimates (measured 2026-12-10 at 540p, ~1.6 s/frame per chunk
  in parallel; 720p/1080p not yet measured for a full 60 s video):
  540p ~4–5 min, 720p ~7–10 min, 1080p ~10–15 min for 1,800 frames.
  A chunk that hits the 60-min `chunk-timeout` is killed; re-running
  starts a fresh timer (no cooldown), but a chunk that keeps failing
  on the same frames means those frames are too heavy — raise
  `chunk-timeout`, use fewer frames per chunk, or lighten the scene.
- Public repo = free and unlimited GitHub Actions minutes, but the
  code is visible to everyone. No secrets/tokens in this repo.
- If a chunk fails: `gh run view <run-id> --log-failed`.

## Fallback routes: PC GPU via Tailscale, sandbox

Use only if Coldframe fails or Watery asks.

- PC: Windows, hostname ATLAS-JS2IPLBVE, Tailscale IP 100.123.117.96,
  user `mahzuan`, SSH key `~/.ssh/id_ed25519` through the runtime
  tunnel proxy (port 3130). All projects, cache and renders go on
  drive **E:**, never C: (except the sandbox server's own C: drive,
  which Hermes manages). Delete leftover files/cache after every
  render, especially anything on C:. Do NOT use `--gl=swiftshader`
  or `--gl=swangle` on the PC (software rendering); Vulkan was
  fastest in the 2026-12-08 benchmark (~4.1 s/frame).
- Sandbox: `sb-status` / `sb-sync` / `sb-render` / `sb-clean` /
  `sb-log`. Full guide: `~/workspace/render_output/manual_loop.txt`.

## VM previews (no GPU)

This VM has no GPU. The only working VM render route is
`--gl=swangle --timeout=240000 --concurrency=1` (~18 s/frame).
Use it for 1–10 frame cross-scene checks only. A full 60 s Short
(~1,800 frames) would take ~9 hours on the VM — never do that.
