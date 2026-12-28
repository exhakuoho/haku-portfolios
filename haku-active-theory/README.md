# HAKU // EXPERIMENTAL WEBGL ECOSYSTEM (Active Theory Style)

致敬 [Active Theory](https://activetheory.net) 實驗性 WebGL 創意開發風格，以 **深邃賽博虛空、GPU 13,500 顆即時變形粒子場、RGB 色差與超空間躍遷後製著色器、動態解碼字體與空間章節飛行** 打造 **曾唯誠（白空 HAKU）** 個人與五大事業生態系互動體驗站。

## 實驗性 WebGL 亮點
- **13,500 顆 GPU 粒子流體矩陣（Custom GLSL Vertex & Fragment Shaders）**
  - 隨 5 大空間章節即時在 GPU 進行 3D 數學拓撲變形：
    - `00 ORIGIN`：量子環面結星雲（Quantum Torus-Knot Nebula）＋ 虹彩黑曜石浮空單體
    - `01 EVOLUTION`：雷達地形訊號波浪網格（Topographic Signal Grid）
    - `02 ECOSYSTEM`：五大事業體星系節點群（5-Node Orbital Constellation）
    - `03 ARCHIVE`：超空間賽博隧道（Hyperspace Tunnel）
    - `04 TRANSMIT`：超新星擴張球體（Radiant Supernova Sphere）
- **實時滑鼠電磁渦流 & 長按超空間躍遷（HOLD TO WARP）**
  - 滑鼠移動即時對周圍粒子施加旋轉流體推力；**長按畫面空白處、長按 `SPACE` 或右上 `WARP` 按鈕** 即可觸發超空間星光拉伸、視野衝刺與 RGB 色差後製特效。
- **Active Theory 招牌後製與互動細節**
  - `EffectComposer` + `UnrealBloomPass` + 自訂 **RGB Chromatic Aberration / Film Grain / Vignette / Barrel Warp** `ShaderPass`
  - 動態字元解碼動畫（Kinetic Scramble Text）、精準十字準星游標、即時示波器波形圖（Web Audio `AnalyserNode`）、全螢幕 `INDEX` 矩陣導覽與技術檔案抽屜。

## 客製修改內容
所有章節配色、五階段成長、五大事業體、六大代表作品與七大社群入口皆集中於 [`src/data/activeData.js`](./src/data/activeData.js)。
