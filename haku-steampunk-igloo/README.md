# HAKU FOUNDRY // 蒸氣龐克 3D WebGL 生態系（Igloo Inc. 架構致敬版）

借鏡 Awwwards 年度網站 [Igloo Inc.](https://igloo.inc) 的純 WebGL 垂直下潛空間體驗與訂製 Shader 文字美學，全面重構為 **蒸氣龐克黃銅機械工坊（Steampunk Aether Foundry）**，完美契合 **曾唯誠（白空 HAKU）** 的精密加工、鐘錶工藝與 AIoT 事業生態系！

## 核心 WebGL 工藝亮點
- **程式化生成真齒輪 3D 機械聖殿（Procedural Beveled Gears + Astrolabe）**
  - 使用 `THREE.Shape` + `ExtrudeGeometry` 程式化生成具備真實輪齒、鏤空輻條與倒角反光的黃銅／紅銅咬合齒輪組，搭配三層迴轉星盤與熔爐核心。
- **訂製 GLSL 熔銅熱浪 3D Shader 文字（Custom GLSL Typography）**
  - 仿效 Igloo.inc 經典 Shader 字體，於 3D 空間直接渲染 `HAKU FOUNDRY`，具備動態熔金掃光、滑鼠熱浪擾動，以及垂直下潛時的蒸氣雜訊熔解（Noise Dissolve）特效！
- **Igloo 招牌懸浮玻璃展示艙 × 五大事業體專屬 3D 機械藏品（Stratum 02）**
  - 5 座懸浮於霧氣中的黃銅鉚釘燻黑玻璃展示艙，艙內各自旋轉著專屬程式化 3D 蒸氣龐克藏品（白空科研線材齒輪捲軸、DesignJarvis 銅製陀螺儀、微研發條熊貓頭、FORMOSA31 陀飛輪錶芯、高科大光學稜鏡），滑鼠可直接懸停放大並點擊開啟工程藍圖檔案！
- **體積蒸氣雲層 × 2,200 顆熔爐火星 × 機械鐘錶音效**
  - 按 `SPACE` 或右上 **`VENT STEAM`** 可觸發蒸氣洩壓（加速全場齒輪、捲起火星與熱浪並播放高壓蒸氣嘶鳴音效）；開啟 **`SOUND`** 即可聆聽細緻的機械擒縱器滴答聲與暖爐低鳴。

## 內容自訂
所有五階段成長、五大事業體展示艙、六大代表作品與七大電報社群連結皆位於 [`src/data/foundryData.js`](./src/data/foundryData.js)。
