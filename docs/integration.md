# 使用方式與原有 Skills 的分工

## 版本與職責

- 舊 Repo 的 main 保持 `c2bd8b8adb79e0ecfc164fcf29a6b646b977db46`（1.0.0）。Router 修正候選分支 `2440173a717d426a748fe28e513e3272bd4ee41e`。45 Skills 美術候選 `e49d16259b8b8d61570f8a7a6f3140eb6123020e`（1.1.0）；Dot 的 Sprite Forge combat lab `5aa6d1978c1a54f802780383a9f7f07c6dcf19a2`。它們是獨立成果，本次沒有修改或合併。
- **Skill Router → 開發方法與必要的技能**，確認任務、版本、平台與安全限制。
- **Resource selector → 可否使用既有檔案**，只提供候選／匯出，不接管引擎與生命週期。
- **實際遊戲專案 → 執行層**，依專案現有 renderer、React lifecycle、效能預算及 audio owner 選擇資源。

| 需求 | Skills 參考（1.1 候選） | Resources |
|---|---|---|
| 華麗非像素 2D 戰鬥 | game-combat-system、game-rendering-feedback、game-art-direction、game-performance-profiling | cinematic-vfx + proton |
| 像素風法術 | game-pixel-art、game-animation-pipeline、game-sprite-pipeline | pixel-vfx 或 pixel-atlas-export |
| 背包、卡牌、戰鬥 HUD | game-ui-ux、game-inventory、game-art-direction | ui-themes、game-icons-lorc、rounded-icons、pixel-hud |
| iPhone 音樂卡頓 | game-audio-system、game-performance-profiling、game-mobile-optimization、game-lifecycle | game-mixer；原本 audio owner 先 profiling，不強制換 Howler |
| 角色與新動畫 | game-character-art、game-animation-pipeline、game-sprite-pipeline、game-art-review | Sprite Forge reference；Dot 已有 Demo，按需評估，這次不重做 |

上述是人工角色分工表，不宣稱原本 Skills CLI 自動選擇完全相同的集合。舊主支 1.0.0 不包含後續新美術 Skills；只在固定 1.1.0 候選使用新技能。兩個 Repo 沒有 runtime dependency。要讓新的遊戲工作區自然查詢 Resources，可在它的 AGENTS.md 加下列可選段落（不要覆寫原有規範）。

```text
當設計或程式任務涉及可重用的遊戲美術、特效、UI 或音訊時，
先按現有 DeepGame Skills Router 與專案 AGENTS.md 確認範圍。
若本地存在已授權的 DeepGame-Resources 工作區，執行 resources.py verify，
再以實際引擎與 category route，只匯出必要的 ready 資源與相依授權。
未安裝資源庫時列出候選、來源和限制，不自行下載或生圖。
禁止自動更換引擎、修改無關模組、增加音訊 owner、上傳使用者音軌、合併或部署。
```

## 最小接線

從選擇性匯出開始。保留目錄，將 vendor scripts 從遊戲的本地靜態資產載入；禁止任意透過 CDN 或動態遠端 script。

### Cinematic / Canvas

```js
import {createCinematicEffect} from './packs/vfx/cinematic.js';
// Browser UMD proton.min.js must be loaded once before use.
// The caller owns requestAnimationFrame and its Canvas coordinate transform.
const fx = createCinematicEffect('slash', { quality: 0.55 });
function draw(dt, context) {
  fx.step(dt); // seconds, clamped internally
  fx.draw(context); // logical 800 × 460, origin at (400, 275)
  if (fx.done) fx.destroy();
}
// On teardown, always call fx.destroy(); no internal event handlers or RAF.
```

Do not use the demo's requestAnimationFrame alongside an existing game loop. React should store an instance in a ref, create/dispose in the effect lifecycle, and integrate into its existing canvas loop. Phaser / Pixi / Three.js already owns its frame loop and renderer; for those engines use PNG atlas or evaluate a dedicated renderer adapter. The Canvas implementation does not assert production Phaser/Pixi/Three compatibility.

### PixelFX and sprite atlas

```js
import {createPixelEffect} from './packs/vfx/pixel.js';
const fx = createPixelEffect('plasma', {seed: 3});
fx.step(1/60);
const rgba = fx.pixels(); // width × height × 4, reused Uint8ClampedArray
// Canvas ImageData / own texture adapter: use fx.w, fx.h, fx.origin.
fx.destroy();
```

Generate all six transparent PNG + JSON atlases offline with Node 20+:

```bash
node tools/bake-atlases.mjs exports/pixel-atlases
```

The included slash PNG is directly usable; JSON holds 30 FPS timing, rects, origin and looping. Pixel art should use nearest filtering. Generic atlas integration in Unity/Godot is not validated; no renderer/plugin is required to inspect files.

### UI

Import `packs/ui/themes.css`, place scoped class `dg-ui` on a component root and set `data-theme="ember|astral|pixel"`. Use `dg-panel`, `dg-btn`, `dg-slot`, `dg-meter` and `dg-title`. See lab HTML and CSS for usage. Do not apply styles globally. HUD values and inventory state stay owned by the game.

### Audio

Load the bundled Howler core and RIFFWAVE + jsfxr scripts once. Then import `GameMixer`.

```js
import {GameMixer} from './packs/audio/mixer.js';
const mixer = new GameMixer();
// Optional prepare during a game loading flow, not while animating.
mixer.prepare('slash');
// Inside a real pointer/keyboard interaction:
mixer.enable();
mixer.setScene('combat');
mixer.play('slash');
mixer.setLevel('master', 0.6);
// If user provides a locally owned or licensed file: await mixer.loadTrack('calm', file)
// Call startTracks() from user interaction. Two tracks must be same duration and beat-aligned.
// On visibility/blur pause(), on return resume(), on unmount destroy().
```

Default buses are master, ambience, SFX and user-provided music. Pooled sound instances are owned locally (3 voices per sound, 8 total). No global Howler stop or unload. Dynamic loops are crossfaded; two equal-length tracks start with separate Howler play calls (best-effort phase alignment, **not** sample-accurate stem sync). Existing audio architecture may use native WebAudio instead; do not create two competing owners. Verify on an actual iPhone and track decode/voice/CPU before shipping.

## Adding a resource safely

1. Verify creator, exact asset-level license and upstream version; inspect content for restrictions, executable code, embedded media, package scripts or external calls. No mass mirroring.
2. Fetch exact small subset, retain provenance and authorization/attribution. Keep unknown items reference-only.
3. Assign registry id, category, styles, engines, tags, scope and dependencies. Add explicit file list and SHA-256. New copied upstream files require source commit and Git blob SHA in vendor/upstream.json.
4. Verify and test actual runtime/format; avoid claiming compatibility for an untested engine. Review diff in an isolated branch and wait for owner approval before merge/deploy.
