export const TELEPORT_POINTS = {
  hub: {
    id: 'hub',
    name: '中央廣場 // HAKU HUB',
    pos: { x: 0, y: 1.2, z: 15.2 },
    yaw: 0,
    color: '#22d3ee',
  },
  ecosystem: {
    id: 'ecosystem',
    name: '東北特區 // 事業生態系',
    pos: { x: 30, y: 1.2, z: -12 },
    yaw: -Math.PI * 0.25,
    color: '#38bdf8',
  },
  projects: {
    id: 'projects',
    name: '西北大道 // 作品展示區',
    pos: { x: -30, y: 1.2, z: -12 },
    yaw: Math.PI * 0.25,
    color: '#a855f7',
  },
  social: {
    id: 'social',
    name: '東南傳送門 // 社群與聯絡',
    pos: { x: 28, y: 1.2, z: 26 },
    yaw: -Math.PI * 0.72,
    color: '#f43f8e',
  },
  playground: {
    id: 'playground',
    name: '西南特技區 // 賽博遊樂場',
    pos: { x: -28, y: 1.2, z: 26 },
    yaw: Math.PI * 0.72,
    color: '#f59e0b',
  },
};

export const INTERACTIVE_ZONES = [
  // ========================
  // CENTER HUB: ABOUT & 5-STAGE EVOLUTION
  // ========================
  {
    id: 'about-haku',
    district: 'hub',
    category: 'ABOUT // 人物誌與成長軌跡',
    title: '曾唯誠 · 白空 HAKU',
    subtitle: '「從做得出來，到讓別人接得住」',
    shortLines: ['AI 與企業營運管理中樞', '策略 · 決策 · 資源整合', '五階段事業演進路線'],
    description:
      '跨足精密加工、機電電控、AIoT 產品設計、科技教育與品牌經營的跨領域創業者。目前聚焦打造「AI 與企業營運管理中樞」，整合知識、財務、專案與自動化流程，串聯五大事業體自主運作。',
    tags: ['系統型企業經營者', 'AIoT 跨領域工程師', '事業生態系', '精密製造 × AI'],
    highlights: [
      '01 技術累積者：機械、CNC、精密加工與製造',
      '02 跨領域工程師：產品設計、電子、電控與 AIoT',
      '03 技術創業者：接案、產品開發、品牌與商業化',
      '04 系統型企業經營者：制度、授權、財務、人才與 AI 協作（轉型重點）',
      '05 事業生態系建立者：跨企業資源整合與組織自主運作',
    ],
    links: [
      { label: '主網域 designjarvis.com', url: 'https://designjarvis.com/', primary: true },
      { label: '個人 IG @hakuoho', url: 'https://www.instagram.com/hakuoho/' },
      { label: 'GitHub @exhakuoho', url: 'https://github.com/exhakuoho/' },
    ],
    pos: { x: 0, z: -15 },
    rotY: 0,
    color: '#22d3ee',
    sculpture: 'core',
  },

  // ========================
  // NORTH-EAST: 5 BUSINESS ENTITIES (事業生態系)
  // ========================
  {
    id: 'biz-rdlab',
    district: 'ecosystem',
    category: '事業體 01 // 工程・設計・製造',
    title: '白空科研 R&D Lab',
    subtitle: '硬體研發 · 3D 列印線材 · 快速打樣製造',
    shortLines: ['工程設計與製造研發基地', 'R3D 霧面 PLA / PETG / 耐高溫耗材', '從原型驗證到量產製造'],
    description:
      '聚焦機械結構、快速原型驗證與專業 3D 列印材料供應。打造自有研發實驗體系並經營 R3D 專業 3D 列印線材賣場，提供霧面 PLA、亮面 PETG 與耐高溫工程材料。',
    tags: ['白空科研', '3D 列印線材', '機構設計', 'R&D Lab'],
    highlights: [
      'R3D 霧面 PLA / 亮面 PETG / 耐高溫 PLA 專業列印耗材',
      '跨領域機構設計、打樣驗證與精密製造整合',
      '曾獲優選 R&D Lab 與多項工程技術獎項肯定',
    ],
    links: [
      { label: 'R3D 霧面 PLA 賣貨便', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526416', primary: true },
      { label: '亮面 PETG', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526458' },
      { label: '耐高溫 PLA', url: 'https://myship.7-11.com.tw/general/detail/GM2610248510352' },
    ],
    pos: { x: 26, z: -30 },
    rotY: -0.35,
    color: '#38bdf8',
    sculpture: 'spool',
  },
  {
    id: 'biz-designjarvis',
    district: 'ecosystem',
    category: '事業體 02 // AI・電控・智慧系統',
    title: 'DesignJarvis 智慧化設計整合',
    subtitle: 'AI × 電控 × AIoT 軟硬體整合品牌',
    shortLines: ['智慧工廠 Factory Jarvis', '智慧家居與守家安全系統', 'AI 驅動產品設計整合'],
    description:
      '以「讓設計與科技真正落地運作」為核心，整合 AI 演算法、嵌入式電控、工業設計與雲端系統，涵蓋智慧製造（Factory Jarvis）、智慧空間（Smart Home / Home Guardian）與創新硬體產品。',
    tags: ['DesignJarvis', 'AIoT', '電控整合', '智慧系統'],
    highlights: [
      '整合軟硬體原型到雲端儀表板的一站式開發',
      '涵蓋工廠自動化、居家防護、永續追蹤與燈光設計',
      '結合生成式 AI 打造自動化營運與知識系統',
    ],
    links: [
      { label: 'DesignJarvis 官網', url: 'https://home.designjarvis.com/', primary: true },
      { label: 'Instagram @designjarvis', url: 'https://www.instagram.com/designjarvis/' },
    ],
    pos: { x: 42, z: -38 },
    rotY: -0.55,
    color: '#a855f7',
    sculpture: 'ai_node',
  },
  {
    id: 'biz-weiyan',
    district: 'ecosystem',
    category: '事業體 03 // 課程・教具・人才',
    title: '微研科技教育 WEIYAN',
    subtitle: 'AI × STEAM 實作教育 · 原創教具 · 每日科普',
    shortLines: ['AI 自走車 · 雷切 · 3D 列印 · 人形機器人', 'MTC V2 & 九軸 PANDA 機器人教具', '62 篇原創生活物理與工程科普'],
    description:
      '結合真實工程視角與動手實作的科技教育品牌。從自研教具（MTC V2、九軸 PANDA 互動式機器人、微型射出成型）到常態課程、偏鄉 AI 機器人營隊與 62 篇深度科普專欄，培養下一代解決真實問題的工程思維。',
    tags: ['微研 WEIYAN', 'AI×STEAM', '自研教具', '62 篇科普'],
    highlights: [
      '常態班與營隊：AI 自走車、雷射切割、3D 列印、人形機器人',
      '自研原創教具：MTC V2、九軸 PANDA 機器人、微型射出機',
      '持續輸出 56 篇每日工程科普 ＋ 6 篇系統教學資源',
    ],
    links: [
      { label: '微研官網 WEIYAN', url: 'https://weiyan.designjarvis.com/', primary: true },
      { label: 'IG @weiyan_aixsteam', url: 'https://www.instagram.com/weiyan_aixsteam/' },
      { label: 'LINE 官方 @963fstuh', url: 'https://lin.ee/rZW93KN' },
    ],
    pos: { x: 54, z: -22 },
    rotY: -1.15,
    color: '#14b8a6',
    sculpture: 'robot',
  },
  {
    id: 'biz-formosa31',
    district: 'ecosystem',
    category: '事業體 04 // 產業・製造・商業',
    title: 'FORMOSA31 唯誠鐘錶',
    subtitle: '精密工藝 × 鐘錶美學 × 數位轉型商業實踐',
    shortLines: ['精密加工與鐘錶事業體', '品牌官網與 1,800+ 商品數位化', '結合門市專業服務與線上入口'],
    description:
      '連結台灣精密製造底蘊與鐘錶零售服務的實體產業事業體。導入數位商品目錄、門市工作台系統與品牌官網，讓傳統精密工藝與現代數位商業無縫接軌。',
    tags: ['FORMOSA31', '唯誠鐘錶', '精密製造', '數位商業'],
    highlights: [
      '精選錶款數位化管理與品牌故事網站建置',
      '提供專業鐘錶門市維修與顧問服務',
      '開發內部員工數位工作台提升營運效率',
    ],
    links: [
      { label: 'FORMOSA31 官網', url: 'https://formosa31.com/', primary: true },
      { label: '精選錶款', url: 'https://formosa31.com/watches' },
      { label: 'Facebook 粉絲專頁', url: 'https://www.facebook.com/formosatimes31/' },
    ],
    pos: { x: 52, z: -4 },
    rotY: -1.65,
    color: '#f59e0b',
    sculpture: 'watch',
  },
  {
    id: 'biz-nkust',
    district: 'ecosystem',
    category: '事業體 05 // 研究・實驗・技術轉移',
    title: '高科大研究與技術創新 · 406LAB',
    subtitle: '產學研發驗證 · 國際發明展與技術獲獎',
    shortLines: ['406LAB 技術研究與實驗驗證', '2024 & 2025 TIE 創新技術博覽會', '最佳技術獎 · 工研院 AI 雙認證'],
    description:
      '作為整個事業生態系的研發驗證與技術轉移基座，專注於前瞻機電實驗、AI 視覺辨識、數據預測與實務技術轉化，累積多項全國競賽與博覽會獎項。',
    tags: ['高科大', '406LAB', 'TIE 博覽會', '最佳技術獎'],
    highlights: [
      '2024 & 2025 TIE 台灣創新技術博覽會展出與獲獎',
      'ExpTech 最佳技術獎、綠色工程與創創工作坊獲獎肯定',
      '工研院「AI 預測消費者行為」「智能 CRM」「生成式 AI 實務」認證',
    ],
    links: [
      { label: '406LAB 入口', url: 'https://406lab.designjarvis.com/', primary: true },
    ],
    pos: { x: 38, z: 6 },
    rotY: -2.2,
    color: '#ec4899',
    sculpture: 'prism',
  },

  // ========================
  // NORTH-WEST: PROJECTS BOULEVARD (作品展示大道)
  // ========================
  {
    id: 'proj-factoryjarvis',
    district: 'projects',
    category: 'PROJECT 01 // 智慧製造',
    title: 'Factory Jarvis 智慧工廠系統',
    subtitle: '產線數據整合 · 設備自動化監控',
    shortLines: ['工廠設備數位孿生與架構圖解', '智慧換料與 3D 列印排程整合', '以 AI 降低現場營運門檻'],
    description:
      '專為中小型製造現場設計的智慧化整合方案，串聯感測器、排程管理與視覺化介面，協助傳統加工與製造流程升級為可追蹤、可預測的智慧產線。',
    tags: ['智慧工廠', 'IIoT', '數位架構', '自動化'],
    highlights: [
      '整合產線架構可視化（Factory Jarvis Diagram）',
      '延伸應用：智慧換料監控與 3D 列印自動排程',
    ],
    links: [
      { label: '查看 Factory Jarvis', url: 'https://factoryjarvis.designjarvis.com/', primary: true },
      { label: 'GitHub 架構開源', url: 'https://github.com/exhakuoho/factoryjarvis-diagram' },
    ],
    pos: { x: -24, z: -26 },
    rotY: 0.45,
    color: '#22d3ee',
    sculpture: 'cube_stack',
  },
  {
    id: 'proj-smarthome',
    district: 'projects',
    category: 'PROJECT 02 // AIoT 智慧空間',
    title: 'Smart Home & Home Guardian 守家',
    subtitle: '居家自動化與智慧守護系統',
    shortLines: ['AIoT 居家環境感測與自動化連動', 'Home Guardian 即時安全守護', '直覺化跨裝置操控介面'],
    description:
      '結合感測硬體、通訊協定與安全告警機制的智慧家庭解決方案，讓空間從被動控制進化為主動感知與守護。',
    tags: ['Smart Home', 'Home Guardian', 'AIoT', '安全防護'],
    highlights: [
      '整合居家設備狀態監測與異常即時通知',
      '兼顧實用性與美學的介面設計與系統架構',
    ],
    links: [
      { label: 'Smart Home 入口', url: 'https://smarthome.designjarvis.com/', primary: true },
      { label: 'Home Guardian 守家', url: 'https://home.designjarvis.com/homeguardian/' },
      { label: 'GitHub Repo', url: 'https://github.com/exhakuoho/home-guardian' },
    ],
    pos: { x: -40, z: -36 },
    rotY: 0.65,
    color: '#a855f7',
    sculpture: 'shield',
  },
  {
    id: 'proj-robotics',
    district: 'projects',
    category: 'PROJECT 03 // 機器人與原創教具',
    title: '九軸 PANDA 機器人 & MTC V2',
    subtitle: '微研自研 AI×STEAM 教學硬體平台',
    shortLines: ['九軸 PANDA：組裝 · 動作 · 感測 · 視覺', 'MTC V2 AI 自走車與循跡避障', '微型射出成型機跨領域教具'],
    description:
      '由微研科技教育自主研發的完整教學硬體生態，將工業機器人關節、PWM 伺服控制、感測避障與電腦視覺轉化為學生親手做得出來的實戰課程。',
    tags: ['九軸機器人', 'MTC V2', '自走車', 'STEAM 教具'],
    highlights: [
      'PANDA 四大模組：組裝、動作控制、感測互動、AI 視覺',
      '已應用於多梯次 AI 自走車常態班與偏鄉 AI 機器人營隊',
    ],
    links: [
      { label: '九軸 PANDA 教具頁', url: 'https://weiyan.designjarvis.com/tool/humanoid-robot', primary: true },
      { label: 'MTC V2 教具頁', url: 'https://weiyan.designjarvis.com/tool/mtc-v2' },
      { label: 'AI 自走車課程', url: 'https://weiyan-aicar-2026.pages.dev/' },
    ],
    pos: { x: -54, z: -22 },
    rotY: 1.15,
    color: '#14b8a6',
    sculpture: 'robot',
  },
  {
    id: 'proj-industrial',
    district: 'projects',
    category: 'PROJECT 04 // 產品設計與永續科技',
    title: 'Swirl Lamp · EcoTraker · FlexPro',
    subtitle: '光影結構美學 × 永續追蹤 × 彈性工程設計',
    shortLines: ['Swirl Lamp 螺旋光影燈具設計', 'EcoTraker 永續環境數據追蹤', 'FlexPro 模組化工程應用'],
    description:
      '橫跨工業產品美學與資料應用的多款代表作：從結合 3D 列印結構的 Swirl Lamp 燈具，到關注環境永續數據的 EcoTraker 與強調靈活結構的 FlexPro。',
    tags: ['Swirl Lamp', 'EcoTraker', 'FlexPro', '工業設計'],
    highlights: [
      '融合 3D 結構設計、燈光表現與軟硬體整合',
      '展現從外觀造型到數據應用的跨域設計能力',
    ],
    links: [
      { label: 'Swirl Lamp', url: 'https://swirl-lamp.designjarvis.com/', primary: true },
      { label: 'EcoTraker', url: 'https://ecotraker.designjarvis.com/' },
      { label: 'FlexPro', url: 'https://flexpro.designjarvis.com/' },
    ],
    pos: { x: -52, z: -4 },
    rotY: 1.65,
    color: '#f43f8e',
    sculpture: 'lamp',
  },
  {
    id: 'proj-ai-vision',
    district: 'projects',
    category: 'PROJECT 05 // AI 視覺與自動化工具',
    title: '線圈圖面辨識 & AI 營運工具',
    subtitle: '工程圖面 AI 輔助判讀 × 營運儀表板',
    shortLines: ['Coil Drawing Assistant 工程圖辨識', 'CourseOps 課程營運 MVP 儀表板', 'DesignJarvis Discord 自動化 Bot'],
    description:
      '針對真實工業現場與團隊協作痛點開發的 AI 工具群，運用電腦視覺與自動化工作流，大幅縮短工程判讀與日常營運管理時間。',
    tags: ['AI 視覺辨識', 'Coil Drawing', '營運自動化', 'Discord Bot'],
    highlights: [
      '線圈工程圖面辨識系統：協助快速提取關鍵規格參數',
      'CourseOps 營運儀表板與 DesignJarvis 自動化機器人',
    ],
    links: [
      { label: '線圈圖面辨識', url: 'https://coil-drawing-assistant.pages.dev/', primary: true },
      { label: 'GitHub 開源總覽', url: 'https://github.com/exhakuoho/' },
    ],
    pos: { x: -38, z: 8 },
    rotY: 2.2,
    color: '#38bdf8',
    sculpture: 'ai_node',
  },

  // ========================
  // SOUTH-EAST: SOCIAL MEDIA PORTFOLIO & CONTACT (社群媒體作品集與聯絡)
  // ========================
  {
    id: 'social-instagram',
    district: 'social',
    category: 'SOCIAL PORTFOLIO // INSTAGRAM 矩陣',
    title: 'Instagram 品牌與個人作品集',
    subtitle: '三大帳號串聯工程實作、設計與生活',
    shortLines: ['@hakuoho — 白空個人創作與創業紀實', '@designjarvis — 智慧化設計與 AIoT 作品', '@weiyan_aixsteam — 科普短影音與 STEAM 課堂'],
    description:
      '透過三大主題 Instagram 頻道完整記錄從精密製造、智慧硬體開發到科技教育現場的幕後花絮、Reels 短影音與設計作品。',
    tags: ['Instagram', '@hakuoho', '@designjarvis', '@weiyan_aixsteam'],
    highlights: [
      '@hakuoho：個人視角、跨領域創業與開發日常',
      '@designjarvis：智慧化設計整合作品與原型展示',
      '@weiyan_aixsteam：AI×STEAM 教學實錄與 Reels 科普短片',
    ],
    links: [
      { label: '白空個人 @hakuoho', url: 'https://www.instagram.com/hakuoho/', primary: true },
      { label: 'DesignJarvis IG', url: 'https://www.instagram.com/designjarvis/' },
      { label: '微研 @weiyan_aixsteam', url: 'https://www.instagram.com/weiyan_aixsteam/' },
    ],
    pos: { x: 24, z: 36 },
    rotY: -2.6,
    color: '#f43f8e',
    sculpture: 'social_ring',
  },
  {
    id: 'social-science-content',
    district: 'social',
    category: 'CONTENT PORTFOLIO // 科普自媒體',
    title: '微研 62 篇每日工程與物理科普',
    subtitle: '用硬核工程眼看世界 · 附圖解與親子實驗',
    shortLines: ['56 篇每日深度科普 ＋ 6 篇互動教材', '涵蓋 CNC、3D 列印、機器人、天文、生活物理', '每篇皆含精選圖解與動手實驗視角'],
    description:
      '持續累積超過 60 篇高品質原創科學與工程專欄，將「螺絲預拉力、CNC 刀尖半徑、馬達微步扭矩、微波爐量光速、火星直升機音速」等硬核知識轉化為大人小孩都看得懂的爆款內容。',
    tags: ['62 篇原創科普', '工程視角', '生活物理', '週末動手玩'],
    highlights: [
      '「滑板車多載一倍，軸承壽命不是剩一半，是剩八分之一」',
      '「規格寫 ±0.1mm 的機器手臂，實際位置可能差 15mm」',
      '「鎖螺絲的力氣，九成輸給摩擦」',
    ],
    links: [
      { label: '閱讀全部 62 篇科普', url: 'https://weiyan.designjarvis.com/resources', primary: true },
      { label: '微研教育理念', url: 'https://weiyan.designjarvis.com/steam' },
    ],
    pos: { x: 42, z: 42 },
    rotY: -2.2,
    color: '#14b8a6',
    sculpture: 'prism',
  },
  {
    id: 'social-github',
    district: 'social',
    category: 'CODE PORTFOLIO // GITHUB 開源庫',
    title: 'GitHub @exhakuoho',
    subtitle: '全端網站 · 機器人營隊 · AI 自動化程式碼',
    shortLines: ['DesignJarvis & FORMOSA31 系統原始碼', 'AI 自走車 / 3D 列印營隊專案庫', 'Coil Drawing / EcoTraker / Home Guardian'],
    description:
      '收錄跨事業體的網頁系統、硬體整合專案、活動報名站與自動化工具程式碼，見證從構想快速落地的全端工程力。',
    tags: ['GitHub', 'Open Source', 'Full-Stack', 'AIoT'],
    highlights: [
      '涵蓋網站系統、營運工作台、Discord Bot 與營隊教學網站',
      '持續迭代的實戰程式碼作品集',
    ],
    links: [
      { label: '前往 GitHub @exhakuoho', url: 'https://github.com/exhakuoho/', primary: true },
    ],
    pos: { x: 52, z: 26 },
    rotY: -1.75,
    color: '#a855f7',
    sculpture: 'core',
  },
  {
    id: 'social-contact',
    district: 'social',
    category: 'CONTACT PORTAL // 合作與聯絡',
    title: '商業合作 · 專案委託 · 師資招募',
    subtitle: 'LINE 官方帳號 · Facebook · 合作表單傳送門',
    shortLines: ['微研官方 LINE @963fstuh', 'Weiyan 微研 & FORMOSA31 粉專', '技術整合 / 企業內訓 / 課程合作'],
    description:
      '無論是 AIoT 軟硬體整合開發、品牌數位轉型、STEAM 課程營隊合作，或是加入團隊成為夥伴，歡迎直接透過下方入口聯絡白空團隊！',
    tags: ['商業合作', '技術顧問', 'LINE 官方', '招募夥伴'],
    highlights: [
      '微研官方 LINE：課程諮詢、營隊報名與即時聯繫',
      '合作與招募表單：開放講師、助教與跨界專案合作提案',
    ],
    links: [
      { label: 'LINE 官方 @963fstuh', url: 'https://lin.ee/rZW93KN', primary: true },
      { label: '合作與招募表單', url: 'https://docs.google.com/forms/d/e/1FAIpQLSefleubXqQhrU0ENegld88i3MlpzdKTO9B2RHrFzh6KoZZIrA/viewform' },
      { label: 'Weiyan FB 粉專', url: 'https://www.facebook.com/profile.php?id=61592772120735' },
    ],
    pos: { x: 40, z: 16 },
    rotY: -2.0,
    color: '#22d3ee',
    sculpture: 'social_ring',
  },

  // ========================
  // SOUTH-WEST: PLAYGROUND GUIDE SIGN
  // ========================
  {
    id: 'playground-hub',
    district: 'playground',
    category: 'CYBER PLAYGROUND // 特技遊樂場',
    title: '賽博飛車特技場',
    subtitle: '四大物理互動關卡 · 釋放氮氣盡情衝撞！',
    shortLines: ['01 霓虹飛車跳台 ＋ 空中發光得分環', '02 10 瓶賽博保齡球全倒挑戰', '03 能量積木金字塔 ＋ 電漿足球射門'],
    description:
      '向 Bruno Simon 致敬的硬核物理遊樂場！善用 SHIFT 氮氣加速與 SPACE 飄移甩尾，飛躍彩虹霓虹跳台穿過空中得分圈、撞倒全部 10 支賽博保齡球瓶、轟垮能量方塊塔，還能把發光足球頂進霓虹球門！',
    tags: ['飛車跳台', '保齡球全倒', '能量積木塔', '電漿足球'],
    highlights: [
      '飛躍空中霓虹光圈：+250 分',
      '撞倒賽博保齡球瓶：每瓶 +50 分（全倒額外加分！）',
      '電漿足球進門：+300 分 ＋ 霓虹煙火音效',
      '隨時可按上方「重建積木」重置所有物理道具',
    ],
    links: [
      { label: '探索微研物理科普原理', url: 'https://weiyan.designjarvis.com/resources', primary: true },
    ],
    pos: { x: -16, z: 36 },
    rotY: 2.35,
    color: '#f59e0b',
    sculpture: 'prism',
  },
];
