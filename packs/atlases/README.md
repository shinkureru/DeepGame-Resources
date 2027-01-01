# Transparent pixel effect atlases

`slash.png` / `slash.json` is a real pre-baked 23-frame sword effect. The underlying PixelFX is MIT; keep the upstream PixelFX license, notices and dependency licenses alongside exported art. No character sprite is included. Generated from pinned upstream source at 30 frames per second, no AI generation.

For six full atlases (slash / rune / plasma / lightning / heal / fire), run `node tools/bake-atlases.mjs exports/pixel-atlases` from the repository root. Output must not already exist. Each PNG contains straight RGBA transparency and each JSON defines the frame rectangles, pivot/origin (top-left relative), frame timing and looping. Dimensions are at most 4096×4096. The runtime supports Canvas directly. Generic PNG/JSON can be imported into other 2D engines; adjust filtering to nearest-neighbor and pivot to the recorded origin. Import in Godot, Unity, Phaser and Pixi is not claimed tested here.

Node 20+ only, no package installation. `slash.png` is bundled as a convenience; the other five atlases are generated locally on demand to avoid storing duplicate generated files.
