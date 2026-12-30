# Research and adoption notes · 2026-12-31

## Decision gate

Popularity is a discovery signal, not a license or quality guarantee. Check creator provenance, license for each distributed file, exact upstream revision, dependency closure, offline compatibility, CPU/audio lifecycle and integration fit. Stars below are a snapshot from GitHub API (not a ranking of quality). Ready means actually included and tested here; reference means discovery only. Browser portal access may differ by platform.

## GitHub sources

| Resource | Stars (snapshot) | License / scope | Disposition |
|---|---:|---|---|
| [Proton 7.1.5](https://github.com/drawcall/Proton) | 2,611 | MIT | ready · Pinned browser build, offline particle engine. |
| [PixelFX — selected upstream effects](https://github.com/patch-gg/pixelfx) | 14,604 | MIT | ready · Six actual effect modules and exact dependency closure, no proprietary font. |
| [Game-icons — Lorc selected icons](https://github.com/game-icons/icons) | 1,386 | CC-BY-3.0 | ready · 11 unmodified Lorc SVG assets; mandatory visible attribution. |
| [Nieobie Rounded Game Icons](https://github.com/Nieobie/game-icon-pack) | 751 | CC0-1.0 | ready · 14 selected rounded SVGs from the author’s CC0 asset pack. |
| [Sparklin Labs Pixel HUD](https://github.com/sparklinlabs/superpowers-asset-packs) | 1,339 | CC0-1.0 | ready · 23 actual PNG HUD elements from Pixel-boy’s CC0 asset packs. No music, characters or game levels included. |
| [Howler 2.2.4 core](https://github.com/goldfire/howler.js) | 25,531 | MIT | ready · Pinned browser playback library, no global unload. |
| [jsfxr + RIFFWAVE](https://github.com/chr15m/jsfxr) | 593 | Unlicense; RIFFWAVE Public Domain | ready · Procedural non-musical sound effects; no prerecorded music. |
| [open-era/OpenVFX](https://github.com/open-era/OpenVFX) | 17 | Zlib | reference · 17 GitHub stars at check; generated web exports are not included here; evaluate pinned source/build and runtime before reuse. |
| [effekseer/Effekseer](https://github.com/effekseer/Effekseer) | 3,021 | MIT | reference · Mature effect editor and runtime. Validate separate target integrations and sample licenses. |
| [effekseer/EffekseerForWeb](https://github.com/effekseer/EffekseerForWeb) | 4 | MIT | reference · Web adapter only; compatibility not tested. |
| [pixijs/pixijs](https://github.com/pixijs/pixijs) | 49,403 | MIT | reference · Engine choice stays with DeepGame Skills; no automatic adoption. |
| [pixijs/filters](https://github.com/pixijs/filters) | 1,180 | MIT | reference · Check Pixi major-version compatibility before installing. |
| [phaserjs/phaser](https://github.com/phaserjs/phaser) | 41,241 | MIT | reference · Existing engine; not bundled. |
| [Tonejs/Tone.js](https://github.com/Tonejs/Tone.js) | 15,217 | MIT | reference · Alternative interactive audio tool. No music content pulled or generated. |
| [pixijs/sound](https://github.com/pixijs/sound) | 484 | MIT | reference · Alternative audio owner; do not run in parallel with Howler without explicit plan. |
| [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge) | 14,508 | MIT | reference · Already evaluated in separate Skills Demo PR #4; image generation optional, not triggered. |
| [LibreSprite/LibreSprite](https://github.com/LibreSprite/LibreSprite) | 9,129 | GPL-2.0 | reference · GPL-2.0 editor only; do not vendor its code into this MIT resource pack. |
| [aseprite/aseprite](https://github.com/aseprite/aseprite) | 41,911 | custom; source-available | reference · Source-available editor under custom terms; not an open-source asset source; no bundled code. |
| [mapeditor/tiled](https://github.com/mapeditor/tiled) | 13,220 | mixed | reference · Editor with mixed licensing; generated data and assets require independent review. |
| [motiondivision/motion](https://github.com/motiondivision/motion) | 37,887 | MIT | reference · Optional React UI animation tool. |
| [juliangarnier/anime](https://github.com/juliangarnier/anime) | 76,758 | MIT | reference · Optional timeline; avoid duplicate animation ownership. |
| [tsparticles/tsparticles](https://github.com/tsparticles/tsparticles) | 9,208 | MIT | reference · Good ambient and decorative particles; combat benchmark not run. |
| [catdad/canvas-confetti](https://github.com/catdad/canvas-confetti) | 12,892 | ISC | reference · Useful rewards / confetti; not a combat VFX engine. |
| [microsoft/fluentui-system-icons](https://github.com/microsoft/fluentui-system-icons) | 11,092 | MIT | reference · Generic application UI icons; avoid using branded marks. |
| [KenneyNL/Starter-Kit-City-Builder](https://github.com/KenneyNL/Starter-Kit-City-Builder) | 1,561 | MIT | reference · Godot starter kit; code and individual asset rights must be verified separately. |

## itch.io / Hugging Face / other portals

| Candidate | License/status | Why / constraints |
|---|---|---|
| [itch.io CC0 UI — top rated](https://itch.io/game-assets/top-rated/assets-cc0/free/tag-user-interface) | per listing; CC0 filter only / reference | 116 listings at research; individual creator page and package license must be checked. No harvesting. |
| [itch.io CC0 Vector — top rated](https://itch.io/game-assets/top-rated/assets-cc0/free/tag-vector) | per listing; CC0 filter only / reference | Discover individual modular art, verify its own zip before import. |
| [Angais Pixel Art Atlas 1.4M](https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m) | CC0-1.0 on rights held; model/third-party caveats / reference | Synthetic 16×16 sprites; dataset-level dedication is not an asset-level provenance guarantee. No bulk download. |
| [OpenGameArt CC-BY dataset](https://huggingface.co/datasets/openlyne/OpenGameArt-CC-BY-4.0) | CC-BY-4.0 claimed; per-item attribution / reference | 43.8 GB mixed art/audio; discovery only. Never pull music, check original author records per asset. |
| [TMHS Free Game Dev Assets index](https://huggingface.co/datasets/TMHS/free-game-dev-assets) | mixed index; each asset separately / reference | Metadata index with license and commercial fields; confirm original pack. |
| [Itch free 2D assets harvest](https://huggingface.co/datasets/kaiqueramospessoal/itch-free-2d-assets) | mixed; per-item rights not verified / reference | 21.6 GB collection; aggregated licenses and creator permissions require source review. No mirroring. |
| [Sonniss GameAudioGDC](https://sonniss.com/gameaudiogdc/) | custom end-user terms / reference | Commercial project use advertised, no raw mirroring. https://sonniss.com/gdc-bundle-license/ . User acquires independently. |
| [Kenney game assets portal](https://kenney.nl/assets) | per-pack verify / reference | Portal blocked to current search fetch. Use official package license before import; no claim of tested pack. |
| [OpenGameArt portal](https://opengameart.org/) | mixed per asset / reference | Portal fetch blocked; per-file license and attribution required. |
| [Freesound](https://freesound.org/) | mixed per recording / reference | Discovery only; do not auto-download recordings. Confirm license, ownership and source author. |
| [Kenney UI Pack](https://kenney-assets.itch.io/ui-pack) | CC0-1.0 per author pack page / reference | 400+ sprites in five colors; free/pay-what-you-want 1.1 MB. Package not downloaded; verify archive and record hash. |
| [Pixel-boy & AAA Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) | CC0 per author pack page / reference | Popular complete modular top-down art pack; includes music so do not download whole archive automatically. Source-only; choose graphics separately. |

## Adoption decisions

- PixelFX: upstream has 244 coded effects at research; import only six plus exact dependency closure. Excludes Patch Pixel font (not MIT). Retain upstream notices for Hugo Duprez / Sprite Fusion and rehan-remade / Hollow Crown.
- Proton gives real particles with a small UMD build; DeepGame adds original continuous high-resolution paths and composition, no extra game engine.
- OpenVFX is promising but had 17 stars at inspection; no ready local browser bundle validated from pinned source here. Do not describe it as mature or automatically run its remote exporter.
- Effekseer is a mature visual editor/runtime, often useful for authored 3D particle effects; no web/native runtime tested here.
- Lorc SVG: source license.txt states CC BY 3.0 for contributors except named CC0 exemptions; the selected Lorc set is CC BY 3.0. [Example creator page](https://game-icons.net/1x1/lorc/broadsword.html). Visible attribution required.
- Nieobie [creator pack page](https://nieobie.itch.io/free-icons) identifies CC0, 800+ rounded icons, 5/5 from 76 ratings at check. Fourteen chosen SVGs copied from verified creator GitHub.
- Sparklin Labs / Pixel-boy official CC0 pack gives existing reusable pixel HUDs; selected PNG only. No bulk art, music, game levels or unrelated assets.
- Kenney UI pack [creator page](https://kenney-assets.itch.io/ui-pack) advertises 400+ sprites with CC0; archive not acquired. Itch top-rated results are discovery and may change.
- Hugging Face: Angais dataset [license](https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m/blob/main/LICENSE) only covers rights held and carries third-party caveats. Aggregated OpenGameArt/itch indexes are not asset-level authorization; no training weights, audio or bulk download.
- Sonniss [bundle terms](https://sonniss.com/gdc-bundle-license/) limit raw library redistribution; reference-only even if project-use is free. Freesound and OpenGameArt per-file rights need review. No external music acquired.
- Aseprite’s source availability does not make it an open-source redistributable dependency; LibreSprite is a separate GPL editor, not vendored.
- Alternative engine/audio/UI libraries would overlap existing project owners. Retain links for explicit evaluation; do not install them together.

All immutable upstream refs, original paths and actual Git blob hashes for vendored files are machine-readable in vendor/upstream.json.
