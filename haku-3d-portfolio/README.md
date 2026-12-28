# HAKU 白空 // 3D 賽博駕駛作品集

致敬 [Bruno Simon](https://bruno-simon.com) 的 3D 物理駕駛互動個人作品集，以 **賽博龐克霓虹夜景** 風格打造，整合 **白空 HAKU（曾唯誠）** 的個人人物誌、五大事業生態系、代表作品、社群媒體作品集與物理遊樂場。

## 技術棧
- **Three.js**（WebGL 3D 場景、程式化霓虹貼圖、`UnrealBloomPass` 輝光後製）
- **cannon-es**（`RaycastVehicle` 懸吊載具物理 + 可撞擊剛體積木、保齡球瓶、跳台與足球）
- **Web Audio API**（免外部音檔、即時合成引擎聲浪、撞擊音效、賽博喇叭與得分音效）
- **Vite**（快速開發與靜態打包，可直接部署至 Cloudflare Pages / Vercel / Netlify）

## 區域與玩法
1. **中央廣場（HAKU Hub）**：可開車直接撞飛的 3D 實體方塊 **`H A K U`** 巨字 ＋ 五階段成長軌跡碑柱
2. **東北特區（五大事業生態系）**：白空科研 R&D Lab、DesignJarvis、微研科技教育 WEIYAN、FORMOSA31 唯誠鐘錶、高科大 406LAB
3. **西北大道（作品展示區）**：Factory Jarvis、Smart Home & Home Guardian、九軸 PANDA 機器人 & MTC V2、Swirl Lamp / EcoTraker / FlexPro、線圈圖面辨識
4. **東南傳送門（社群與聯絡）**：IG 三大品牌矩陣、微研 62 篇工程與物理科普專欄、GitHub `@exhakuoho`、LINE `@963fstuh` 與合作招募入口
5. **西南特技區（賽博遊樂場）**：霓虹飛車跳台＋空中得分圈、10 瓶賽博保齡球全倒挑戰、15 顆能量積木金字塔、電漿足球射門

## 操作方式
- `W A S D` / 方向鍵：駕駛
- `SHIFT`：氮氣加速（電漿噴射）
- `SPACE`：飄移煞車
- `H`：賽博喇叭
- `C`：切換視角（等距追隨 / 賽車追尾 / 自由環繞）
- `R`：重置車輛
- `ENTER`：在感應區內直接開啟主連結

## 如何本機執行或部署
> ⚠️ 若專案位於 Google Drive 雲端虛擬磁碟（`G:\`），建議複製到本機磁碟（如 `C:\dev\haku-3d-portfolio`）或直接推送至 GitHub 連結 Cloudflare Pages / Vercel，避免 `node_modules` 寫入雲端硬碟造成大量同步。

```bash
npm install
npm run dev      # 啟動本機開發伺服器
npm run build    # 打包靜態網站至 dist/
```

## 自訂內容
所有個人簡介、事業體、作品與社群連結都集中在 [`src/data/portfolioData.js`](./src/data/portfolioData.js)，修改後重新編譯即可同步更新 3D 霓虹看板與互動卡片。
