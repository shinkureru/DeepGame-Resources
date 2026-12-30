# DeepGame Resources v1.0.0

獨立於 [DeepGame-Skills](https://github.com/shinkureru/DeepGame-Skills) 的**可選用、離線、可追溯遊戲資源庫**。取用現成的開源素材及工具，不要求每次製作遊戲都重新生圖。Skills 管理設計、架構及工程決策；Resources 管理程式、圖示、HUD、特效、音效與取用資料。

![實際 Chromium 特效驗收](docs/preview-cinematic.jpg)

## 立即驗收

下載本分支 ZIP、解壓，在專案根目錄執行：

```bash
python3 -m http.server 8000
```

Windows 也可用 `py -m http.server 8000`。打開 **http://localhost:8000/examples/lab/**。或用 VS Code Live Server 啟動專案根目錄。不需要 npm install、CDN、API key、付費服務或圖片生成模型。HTML 使用 ES modules，直接雙擊 file:// 會受瀏覽器限制。

- **6 款 Cinematic 高解析 Canvas 特效**：劍氣、雷擊、裂空、法陣、回復、炎爆（原創組合 + 實際 Proton 粒子模擬）。
- **6 款 PixelFX 原版特效**：實際上游模組，支援透明 RGBA；附 23 幀劍氣 PNG 圖集及六款全套圖集匯出工具。
- **3 套原創可移植 UI 主題**：Ember 暗黑奇幻、Astral 科幻、Pixel 復古。HUD、HP/MP、背包與操作狀態。
- **48 個原始可重用美術檔案**：11 個 Lorc SVG、14 個 Nieobie CC0 SVG、23 個 Pixel-boy / Sparklin Labs CC0 HUD PNG。
- **5 個本機合成非音樂 SFX**、2 層非音樂環境噪音、4 個音量 bus；支援 3 種情境和使用者自行提供的兩條合法循環音軌。初始關閉聲音。
- 43 項研究／資源記錄。其中 12 項 ready、31 項 reference。Reference 不代表具備再散布權或已實機相容。

## 讓 AI 自然取用指定資源

Python 3.10+，純標準庫。CLI 只讀索引、決策或匯出通過校驗的檔案，不自動抓取外部資源。

```bash
python3 tools/resources.py verify
python3 tools/resources.py route "我要華麗非像素的2D戰鬥劍氣特效" --engine react --category vfx
python3 tools/resources.py route "我的 iPhone 一開音樂就很卡，關掉就超順" --engine react --category audio
python3 tools/resources.py route "UI介面背包裝備" --category ui
python3 tools/resources.py route "圖集" --style pixel --category vfx
python3 tools/resources.py route "像素角色資料集" --include-reference
python3 tools/resources.py export cinematic-vfx ui-themes game-mixer --out my-game-resources
```

匯出路徑必須尚不存在。相依套件會自動加入，保留原始路徑、原作者授權、每個檔案 SHA-256 及版本清單；不覆寫使用者專案。Ready 表示本庫有實際檔案及相應測試，reference 只作研究入口；不讓文字匹配變成未授權安裝。

## 專案地圖

| 位置 | 責任 |
|---|---|
| [registry.json](registry.json) | 唯一資源索引、狀態、固定上游版本、授權、檔案 SHA-256 |
| [vendor/](vendor/) | 小型、固定版本、逐檔校驗的第三方資源 |
| [packs/](packs/) | 深度整合的資源模組、CSS 與範例圖集 |
| [examples/lab/](examples/lab/) | 單頁本地驗收實驗室，不是遠端素材生產網站 |
| [tools/](tools/) | 自然語句選擇器、驗證、選擇性匯出和圖集產生器 |
| [tests/](tests/) | Python、Node 原生測試及 Chromium 瀏覽器可重現測試 |
| [docs/research.md](docs/research.md) | GitHub、itch.io、Hugging Face 等實際研究 |
| [docs/integration.md](docs/integration.md) | DeepGame Skills 分工與遊戲引擎接線 |
| [docs/validation.md](docs/validation.md) | 實際驗收紀錄、限制、下一步 |

## 授權

本 Repo 新撰寫的程式與文件採 MIT（[LICENSE](LICENSE)）；第三方檔案依各自來源授權。[vendor/README.md](vendor/README.md) 和 [vendor/upstream.json](vendor/upstream.json) 保留上游資料。Lorc 圖示必須顯示作者與 CC BY 3.0 來源。所有圖示／HUD 原檔未修改。此庫不將資料集、企業資產、原始商業音效、音樂或使用者本機音軌上傳 GitHub。任何新增資源先驗證其版權與可再散布範圍。
