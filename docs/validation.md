# Validation and delivery · 2026-12-31

## Automated test record

| Gate | Actual result |
|---|---|
| Registry integrity | PASS · 43 registry entries, 12 ready, 31 reference; all 99 declared local resource files verified by SHA-256, all vendored upstream bytes verified against Git blob SHA |
| Python 3.12 standard library | PASS · 13/13 routing, mobile audio request, non-pixel preference, pixel selection, engine filter, unknown/reference refusal, export closure, overwrite refusal, path traversal, symlink, mutation and dependency cycle |
| Node 24 | PASS · 20/20 actual PixelFX RGBA frame generation, real Proton particle simulations for six effects, five audible-duration PCM WAV payloads, two distinct noise-based ambience buffers, mixer owner lifecycle mock, and actual PNG geometry/alpha/digest |
| Headless Chromium | PASS · 9 smoke groups, real Canvas visual playback for all twelve choices, pause/resume, three theme switches, inventory healing/reset, twelve actual CC0 asset thumbnails, bundled atlas decoded, real Howler/jsfxr WebAudio decoding, two temporary local noise test tracks and mismatch rejection, 2 viewport widths, no failed/external requests |
| Atlas baker | PASS · six local PNG + JSON output sets; 377 total frames, all dimensions within 4096; bundled slash is 23 frames. No runtime or music acquisition. |
| Existing Skills CLI | PASS for two demonstration queries using local v1.1 candidate snapshot; existing engine/version warning remains where version unknown. No changes to existing repo. |

Browser details: Linux Chromium headless; viewport 1440×1050, then 390×844 and 320×844, reduced-motion startup. Real decoded browser audio was tested via playback state, not listening on physical speakers. Temporary matching and mismatched noise WAV files were synthesized solely for testing and were not stored in GitHub. No external network requests during interactive demo; credit links are optional manual navigation.

## Actual screenshots
- [Cinematic](preview-cinematic.jpg)
- [PixelFX plasma](preview-pixel.jpg)
- [390px mobile](preview-mobile.jpg)

## Reproduce

```bash
python3 tools/resources.py verify
python3 -m unittest discover -s tests -p 'test_*.py' -v
node --test tests/runtime.test.js
node tools/bake-atlases.mjs exports/pixel-atlases
# Browser regression only (optional, separate test dependencies):
# Install approved Python playwright + Chromium, or set CHROMIUM_PATH to installed Chromium
python3 tests/browser_smoke.py
```

The local lab itself requires no Playwright or npm install. Test screenshots go into gitignored .test-output. Atlas baker requires a new output directory. The committed example PNG is validated by hash and PNG decoding.

## Review / limits

- No cloud image generation, external media/music fetch, paid API, package install, GitHub Pages or production deployment was performed. JS noise SFX are original at runtime, no prerecorded tracks.
- Cinematic preview uses procedural curves and abstract target marker; it demonstrates reusable layers, not a finished character animation or a benchmark against AAA artwork. User visual acceptance is pending.
- iPhone 13 Pro real Safari, other physical phones, long-running GPU performance, actual hardware audio listening, React/Phaser/Pixi/Three/Godot/Unity project integration and sample-accurate music stems: NOT RUN. Browser viewport tests are not physical-device FPS measurements.
- Source code is reviewed for selected integration and file licensing, not a comprehensive third-party security audit. No claim of license clearance on reference-only entries.
- Exported pixel-atlas alpha is standard PNG/JSON, not a Unity/Godot importer. PNG runtime generic compatibility still depends on target engine configuration.
- The two repositories were observed public; no visibility settings changed. Original work uses MIT as a proposed choice for new authored code, third-party original licenses apply separately. No private user assets included.
- Repository initialization (empty main) and separate feature branch / PR only. Owner reviews and explicitly merges/deploys.
