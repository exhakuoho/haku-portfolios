export const CHAPTERS = [
  { id: 'origin', code: '00', en: 'ORIGIN', zh: '核心序章', accent: '#38bdf8', secondary: '#6366f1' },
  { id: 'evolution', code: '01', en: 'EVOLUTION', zh: '五階演進', accent: '#818cf8', secondary: '#ec4899' },
  { id: 'ecosystem', code: '02', en: 'ECOSYSTEM', zh: '五大事業', accent: '#22d3ee', secondary: '#3b82f6' },
  { id: 'archive', code: '03', en: 'ARCHIVE', zh: '代表作品', accent: '#a855f7', secondary: '#14b8a6' },
  { id: 'transmission', code: '04', en: 'TRANSMIT', zh: '社群聯絡', accent: '#f43f8e', secondary: '#38bdf8' },
];

export const EVOLUTION_DATA = [
  {
    code: 'PHASE.01',
    title: '技術累積者',
    en: 'MECHANICAL & CNC FOUNDATION',
    detail: '機械結構、CNC 切削、精密加工與製造工藝實戰底蘊。',
    status: 'LOCKED_IN',
  },
  {
    code: 'PHASE.02',
    title: '跨領域工程師',
    en: 'PRODUCT × ELECTRONICS × AIOT',
    detail: '工業產品設計、電路設計、嵌入式電控與 AIoT 軟硬體整合。',
    status: 'SCALING',
  },
  {
    code: 'PHASE.03',
    title: '技術創業者',
    en: 'COMMERCIALIZATION & BRANDING',
    detail: '從接案開發、自有產品設計到品牌落地與實體市場驗證。',
    status: 'DEPLOYED',
  },
  {
    code: 'PHASE.04',
    title: '系統型企業經營者',
    en: 'AI OPERATIONS CORE [ACTIVE]',
    detail: '制度化管理、授權機制、財務模型、人才培育與 AI 營運管理中樞。',
    status: 'ACTIVE_NODE',
    active: true,
  },
  {
    code: 'PHASE.05',
    title: '事業生態系建立者',
    en: 'AUTONOMOUS MULTI-ENTITY MATRIX',
    detail: '跨企業資源串聯與多事業體自主運轉的長期生態架構。',
    status: 'TRAJECTORY',
  },
];

export const ECOSYSTEM_ENTITIES = [
  {
    id: 'rdlab',
    code: 'ENT_01',
    title: '白空科研 R&D Lab',
    en: 'ENGINEERING · DESIGN · MANUFACTURING',
    accent: '#38bdf8',
    tagline: '硬體研發、機構打樣與專業 3D 列印材料供應基地',
    summary:
      '聚焦機械結構、快速原型驗證與專業 3D 列印材料供應。打造自有研發實驗體系並經營 R3D 專業 3D 列印耗材（霧面 PLA、亮面 PETG、耐高溫 PLA），確保設計能以工業標準可靠製造。',
    specs: [
      { k: 'SECTOR', v: '工程 · 設計 · 製造' },
      { k: 'FLAGSHIP', v: 'R3D 霧面 PLA / 亮面 PETG / 耐高溫 PLA' },
      { k: 'RECOGNITION', v: '優選 R&D Lab · 多項工程技術獎' },
    ],
    tags: ['白空科研', '3D列印耗材', '快速原型', '機構設計'],
    links: [
      { label: 'R3D 霧面 PLA 賣場', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526416', primary: true },
      { label: '亮面 PETG', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526458' },
      { label: '耐高溫 PLA', url: 'https://myship.7-11.com.tw/general/detail/GM2610248510352' },
    ],
  },
  {
    id: 'designjarvis',
    code: 'ENT_02',
    title: 'DesignJarvis',
    en: 'AI · EMBEDDED CONTROL · SMART SYSTEMS',
    accent: '#818cf8',
    tagline: '智慧化設計整合 — 讓 AI 與電控系統真正落地運作',
    summary:
      '整合 AI 演算法、嵌入式電控、工業設計與雲端系統的一站式技術整合品牌。涵蓋 Factory Jarvis 智慧工廠、Smart Home / Home Guardian 居家安全與企業 AI 自動化營運中樞。',
    specs: [
      { k: 'SECTOR', v: 'AI · 電控 · 智慧系統整合' },
      { k: 'SYSTEMS', v: 'Factory Jarvis · Smart Home · Home Guardian' },
      { k: 'DOMAIN', v: 'home.designjarvis.com' },
    ],
    tags: ['DesignJarvis', 'AIoT', '電控整合', '智慧系統'],
    links: [
      { label: '造訪 DesignJarvis 官網', url: 'https://home.designjarvis.com/', primary: true },
      { label: 'Instagram @designjarvis', url: 'https://www.instagram.com/designjarvis/' },
    ],
  },
  {
    id: 'weiyan',
    code: 'ENT_03',
    title: '微研科技教育 WEIYAN',
    en: 'CURRICULUM · HARDWARE KITS · AI×STEAM',
    accent: '#14b8a6',
    tagline: '自研原創機器人教具、實作課程與 62 篇深度科學科普',
    summary:
      '以硬核工程思維打造 AI×STEAM 教育品牌。自主研發 MTC V2、九軸 PANDA 互動式機器人與微型射出成型教具，執行常態班與偏鄉 AI 機器人營隊，並持續輸出 62 篇工程與物理科普專欄。',
    specs: [
      { k: 'HARDWARE', v: '九軸 PANDA 機器人 · MTC V2 · 微型射出機' },
      { k: 'KNOWLEDGE', v: '56 篇每日科普 ＋ 6 篇系統教學教材' },
      { k: 'PROGRAMS', v: 'AI 自走車 · 雷切 · 3D 列印 · 創客營隊' },
    ],
    tags: ['微研 WEIYAN', 'AI×STEAM', '自研教具', '62篇科普'],
    links: [
      { label: '造訪微研官網', url: 'https://weiyan.designjarvis.com/', primary: true },
      { label: '閱讀 62 篇科普專欄', url: 'https://weiyan.designjarvis.com/resources' },
      { label: 'IG @weiyan_aixsteam', url: 'https://www.instagram.com/weiyan_aixsteam/' },
      { label: 'LINE @963fstuh', url: 'https://lin.ee/rZW93KN' },
    ],
  },
  {
    id: 'formosa31',
    code: 'ENT_04',
    title: 'FORMOSA31 唯誠鐘錶',
    en: 'PRECISION INDUSTRY · HOROLOGY · COMMERCE',
    accent: '#f59e0b',
    tagline: '精密工藝與鐘錶零售的數位商業轉型實踐',
    summary:
      '連結精密製造基因與實體鐘錶服務的商業事業體。導入品牌數位官網、超過 1,880 筆線上商品索引與內部員工數位工作台，讓傳統鐘錶門市躍升為高效率數位零售體系。',
    specs: [
      { k: 'SECTOR', v: '產業 · 精密製造 · 商業零售' },
      { k: 'CATALOG', v: '1,880+ 線上數位化商品與內部工作台' },
      { k: 'PORTAL', v: 'formosa31.com' },
    ],
    tags: ['FORMOSA31', '唯誠鐘錶', '數位商務', '精密工藝'],
    links: [
      { label: 'FORMOSA31 官網', url: 'https://formosa31.com/', primary: true },
      { label: '精選錶款目錄', url: 'https://formosa31.com/watches' },
      { label: 'Facebook 粉絲專頁', url: 'https://www.facebook.com/formosatimes31/' },
    ],
  },
  {
    id: 'nkust406',
    code: 'ENT_05',
    title: '高科大研究 × 406LAB',
    en: 'RESEARCH · VALIDATION · TECH TRANSFER',
    accent: '#f43f8e',
    tagline: '產學研發驗證基座 · TIE 博覽會與工研院 AI 認證',
    summary:
      '作為整個事業生態系的前瞻技術驗證與轉移引擎，深入機電整合、AI 視覺辨識與數據行為預測，屢獲 2024 & 2025 TIE 台灣創新技術博覽會、最佳技術獎與工研院多項 AI 培訓認證。',
    specs: [
      { k: 'AWARDS', v: '2024 & 2025 TIE 台灣創新技術博覽會 · 最佳技術獎' },
      { k: 'CERTS', v: '工研院 AI 消費行為預測 · 智能 CRM · 生成式 AI' },
      { k: 'LAB_NODE', v: '406lab.designjarvis.com' },
    ],
    tags: ['406LAB', '高科大研究', 'TIE博覽會', '技術轉移'],
    links: [
      { label: '進入 406LAB', url: 'https://406lab.designjarvis.com/', primary: true },
    ],
  },
];

export const ARCHIVE_WORKS = [
  {
    id: 'factory-jarvis',
    code: 'ARC_01',
    year: '2026',
    category: 'INDUSTRIAL IIOT',
    title: 'Factory Jarvis',
    zh: '智慧工廠產線與排程數位孿生',
    accent: '#38bdf8',
    summary:
      '將製造現場設備感測、智慧換料監控與 3D 列印排程整合為即時架構系統，讓中小型工廠能快速邁向可視化自動化營運。',
    highlights: [
      '產線數位架構可視化系統（Factory Jarvis Diagram）',
      '延伸整合智慧換料監控與 3D 列印排程管理',
    ],
    tags: ['IIoT', '智慧工廠', '產線排程', '自動化'],
    links: [
      { label: '開啟 Factory Jarvis', url: 'https://factoryjarvis.designjarvis.com/', primary: true },
      { label: 'GitHub 架構庫', url: 'https://github.com/exhakuoho/factoryjarvis-diagram' },
    ],
  },
  {
    id: 'panda-mtc',
    code: 'ARC_02',
    year: '2026',
    category: 'ROBOTICS HARDWARE',
    title: 'PANDA 9-Axis & MTC V2',
    zh: '九軸互動式人形機器人 × AI 自走車教具',
    accent: '#14b8a6',
    summary:
      '微研原創開發的模組化教學機器人平台，涵蓋九軸關節組裝、PWM 動作控制、感測避障與電腦視覺辨識，完整落地於常態班與偏鄉 AI 機器人營隊。',
    highlights: [
      '九軸 PANDA 四大模組：組裝、動作、感測、視覺完整實作路徑',
      'MTC V2 AI 自走車已應用於多梯次全國與偏鄉營隊',
    ],
    tags: ['九軸機器人', 'MTC V2', 'AI視覺', '原創教具'],
    links: [
      { label: '九軸 PANDA 介紹頁', url: 'https://weiyan.designjarvis.com/tool/humanoid-robot', primary: true },
      { label: 'MTC V2 教具頁', url: 'https://weiyan.designjarvis.com/tool/mtc-v2' },
      { label: 'AI 自走車常態班', url: 'https://weiyan-aicar-2026.pages.dev/' },
    ],
  },
  {
    id: 'smarthome',
    code: 'ARC_03',
    year: '2026',
    category: 'AIOT SMART SPACE',
    title: 'Smart Home & Guardian',
    zh: '智慧空間自動化與「守家」主動安全守護',
    accent: '#818cf8',
    summary:
      '結合感測硬體節點、即時通訊告警與雲端自動化控制，打造主動感知環境異常與日常情景連動的智慧家居體系。',
    highlights: [
      'Home Guardian 即時居家異常偵測與主動守護流程',
      '跨裝置整合操控介面與開源系統架構',
    ],
    tags: ['Smart Home', 'Home Guardian', 'AIoT', '安全系統'],
    links: [
      { label: 'Smart Home 入口', url: 'https://smarthome.designjarvis.com/', primary: true },
      { label: 'Home Guardian 守家', url: 'https://home.designjarvis.com/homeguardian/' },
      { label: 'GitHub Repo', url: 'https://github.com/exhakuoho/home-guardian' },
    ],
  },
  {
    id: 'design-trio',
    code: 'ARC_04',
    year: '2025–26',
    category: 'INDUSTRIAL × SUSTAINABILITY',
    title: 'Swirl Lamp · EcoTraker · FlexPro',
    zh: '螺旋光影燈具 × 永續追蹤 × 彈性結構設計',
    accent: '#f43f8e',
    summary:
      '跨越工業造型美學與環境永續數據的代表作三部曲：結合 3D 結構光學的 Swirl Lamp、環境追蹤平台 EcoTraker 與彈性化工程系統 FlexPro。',
    highlights: [
      '融合 3D 結構製造工藝、燈光設計與互動網頁呈現',
      '展現從實體工業設計到數位產品開發的跨域整合能力',
    ],
    tags: ['Swirl Lamp', 'EcoTraker', 'FlexPro', '工業設計'],
    links: [
      { label: 'Swirl Lamp', url: 'https://swirl-lamp.designjarvis.com/', primary: true },
      { label: 'EcoTraker', url: 'https://ecotraker.designjarvis.com/' },
      { label: 'FlexPro', url: 'https://flexpro.designjarvis.com/' },
    ],
  },
  {
    id: 'coil-ai',
    code: 'ARC_05',
    year: '2026',
    category: 'COMPUTER VISION & AI OPS',
    title: 'Coil Drawing AI & Ops Hub',
    zh: '線圈工程圖面辨識 × AI 自動化營運工具',
    accent: '#22d3ee',
    summary:
      '針對真實工業工程判讀與團隊協作痛點開發的 AI 工具組，涵蓋線圈工程圖面辨識、CourseOps 課程營運儀表板與 DesignJarvis 自動化機器人。',
    highlights: [
      '線圈圖面辨識系統：自動化提取關鍵工程規格參數',
      'CourseOps 營運儀表板 ＋ Discord 自動化工作流 Bot',
    ],
    tags: ['AI視覺辨識', 'Coil Drawing', 'CourseOps', '自動化'],
    links: [
      { label: '開啟線圈圖面辨識', url: 'https://coil-drawing-assistant.pages.dev/', primary: true },
      { label: 'GitHub @exhakuoho', url: 'https://github.com/exhakuoho/' },
    ],
  },
  {
    id: 'science-62',
    code: 'ARC_06',
    year: '2026',
    category: 'SCIENCE CONTENT MATRIX',
    title: '62 Engineering Essays',
    zh: '微研 62 篇每日硬核工程與生活物理科普',
    accent: '#f59e0b',
    summary:
      '持續輸出 56 篇原創深度科普與 6 篇系統教學教材，以工程師視角拆解 CNC 刀尖半徑、軸承三次方壽命、馬達微步扭矩與微波爐量光速等硬核知識。',
    highlights: [
      '「滑板車多載一倍，軸承壽命不是剩一半，是剩八分之一」',
      '「規格寫 ±0.1 公釐的機器手臂，實際位置可能差 15 公釐」',
      '「鎖螺絲的力氣，九成輸給摩擦」',
    ],
    tags: ['62篇科普', '工程視角', '生活物理', '圖解實驗'],
    links: [
      { label: '瀏覽全部 62 篇專欄', url: 'https://weiyan.designjarvis.com/resources', primary: true },
      { label: 'IG @weiyan_aixsteam', url: 'https://www.instagram.com/weiyan_aixsteam/' },
    ],
  },
];

export const TRANSMISSIONS = [
  {
    freq: 'CH.01 // IG PERSONAL',
    label: '@hakuoho',
    desc: '白空個人創作、跨領域創業與開發紀實',
    url: 'https://www.instagram.com/hakuoho/',
    accent: '#f43f8e',
  },
  {
    freq: 'CH.02 // IG STUDIO',
    label: '@designjarvis',
    desc: 'AIoT 智慧設計整合與軟硬體原型展示',
    url: 'https://www.instagram.com/designjarvis/',
    accent: '#818cf8',
  },
  {
    freq: 'CH.03 // IG EDTECH',
    label: '@weiyan_aixsteam',
    desc: '微研 AI×STEAM 課堂實錄與 Reels 科普短影音',
    url: 'https://www.instagram.com/weiyan_aixsteam/',
    accent: '#14b8a6',
  },
  {
    freq: 'CH.04 // CODE REPO',
    label: 'github.com/exhakuoho',
    desc: '全端系統、AI 工具、營隊與營運工作台開源庫',
    url: 'https://github.com/exhakuoho/',
    accent: '#38bdf8',
  },
  {
    freq: 'CH.05 // LINE DIRECT',
    label: 'LINE 官方 @963fstuh',
    desc: '微研科技教育官方 LINE · 課程與合作即時聯繫',
    url: 'https://lin.ee/rZW93KN',
    accent: '#10b981',
  },
  {
    freq: 'CH.06 // FACEBOOK',
    label: 'Weiyan 微研 / FORMOSA31',
    desc: '品牌社群更新、活動紀錄與鐘錶專業服務',
    url: 'https://www.facebook.com/profile.php?id=61592772120735',
    accent: '#60a5fa',
  },
  {
    freq: 'CH.07 // UPLINK FORM',
    label: '專案委託 · 合作與招募表單',
    desc: 'AIoT 開發、企業內訓、營隊合作或加入白空團隊',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSefleubXqQhrU0ENegld88i3MlpzdKTO9B2RHrFzh6KoZZIrA/viewform',
    accent: '#f59e0b',
  },
];
