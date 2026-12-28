# HAKU 白空 // 5-in-1 互動作品集總展館

**曾唯誠（白空 HAKU）** 跨領域工程師 × AIoT × 五大事業生態系作品集，收錄五套不同頂級風格的即時 3D / WebGL 互動網站，全部已部署於 **GitHub Pages**！

## 線上即時體驗（GitHub Pages）

- **總展館導覽首頁**：https://exhakuoho.github.io/haku-portfolios/
- **Edition 05 — Lando Norris F1 賽車作品集**：https://exhakuoho.github.io/haku-portfolios/lando-norris/
- **Edition 04 — Igloo 架構 × 蒸氣龐克 3D 工坊**：https://exhakuoho.github.io/haku-portfolios/steampunk-igloo/
- **Edition 03 — Active Theory 實驗性 GPU 粒子站**：https://exhakuoho.github.io/haku-portfolios/active-theory/
- **Edition 02 — Lusion 零重力 3D 雕塑互動官網**：https://exhakuoho.github.io/haku-portfolios/lusion/
- **Edition 01 — Bruno Simon 3D 賽博駕駛小車世界**：https://exhakuoho.github.io/haku-portfolios/bruno-simon/

## 專案目錄結構

| 資料夾 | 風格定位 | 核心技術 |
| --- | --- | --- |
| [`haku-lando-portfolio/`](./haku-lando-portfolio) | Lando Norris F1 賽車作品集 | Three.js 3D 碳纖空力、地形等高線、DRS 尾流、斜切轉場 |
| [`haku-steampunk-igloo/`](./haku-steampunk-igloo) | Igloo Inc. × 蒸氣龐克工坊 | 程式化真齒輪、訂製 GLSL 熔銅文字、5 座懸浮 3D 展示艙 |
| [`haku-active-theory/`](./haku-active-theory) | Active Theory 賽博實驗性站 | 13,500 GPU 變形粒子場、RGB 色差後製、長按躍遷 |
| [`haku-lusion-studio/`](./haku-lusion-studio) | Lusion 頂級創意工作室官網 | cannon-es 零重力滑鼠物理、Studio HDRI、GLSL 液態球 |
| [`haku-3d-portfolio/`](./haku-3d-portfolio) | Bruno Simon 3D 可駕駛小車 | cannon-es RaycastVehicle、UnrealBloom、16 地標＋遊樂場 |
| [`docs/`](./docs) | GitHub Pages 靜態發佈成品 | 5-in-1 展館入口 ＋ 五套已編譯生產包 |

## 本機開發任一版本
```bash
cd haku-lando-portfolio   # 或切換至任一版本資料夾
npm install
npm run dev
```
