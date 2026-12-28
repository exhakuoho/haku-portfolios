export const STRATA = [
  { id: 'citadel', index: 0, code: '00', en: 'CITADEL', zh: '齒輪聖殿', alt: '000.0M' },
  { id: 'chrono', index: 1, code: '01', en: 'CHRONO', zh: '五階演進', alt: '-018.0M' },
  { id: 'vault', index: 2, code: '02', en: 'VAULT', zh: '五大事業艙', alt: '-036.0M' },
  { id: 'telegraph', index: 3, code: '03', en: 'TELEGRAPH', zh: '作品與電報', alt: '-054.0M' },
];

export const CHRONO_STAGES = [
  {
    num: 'I',
    code: 'GEAR.01',
    title: '技術累積者',
    en: 'PRECISION MACHINING & CNC',
    desc: '機械結構、CNC 精密切削與實體製造工藝底蘊。',
    state: 'CALIBRATED',
  },
  {
    num: 'II',
    code: 'GEAR.02',
    title: '跨領域工程師',
    en: 'INDUSTRIAL DESIGN × AIOT',
    desc: '產品設計、電路設計、嵌入式電控與智慧感測系統整合。',
    state: 'ENGAGED',
  },
  {
    num: 'III',
    code: 'GEAR.03',
    title: '技術創業者',
    en: 'VENTURE & COMMERCIALIZATION',
    desc: '從客製研發、自有產品開發到品牌建立與市場驗證。',
    state: 'OPERATIONAL',
  },
  {
    num: 'IV',
    code: 'GEAR.04',
    title: '系統型企業經營者',
    en: 'AI OPERATIONS ENGINE [PRIMARY]',
    desc: '建立制度、授權、財務模型、人才培育與 AI 企業營運管理中樞。',
    state: 'OVERDRIVE',
    active: true,
  },
  {
    num: 'V',
    code: 'GEAR.05',
    title: '事業生態系建立者',
    en: 'AUTONOMOUS MULTI-ENTITY FOUNDRY',
    desc: '跨企業資源串聯與多事業體自主運轉的百年鐘錶級系統。',
    state: 'HORIZON',
  },
];

export const VAULT_CUBES = [
  {
    id: 'rdlab',
    cubeNum: 'CUBE 01',
    artifact: 'spool',
    title: '白空科研 R&D Lab',
    en: 'ENGINEERING · DESIGN · MANUFACTURING',
    pillar: '工程 · 設計 · 製造',
    accent: '#e8a848',
    tagline: '精密機構研發、快速打樣與 R3D 專業 3D 列印耗材工坊',
    summary:
      '以硬核工程製造為根基，涵蓋機械結構設計、快速原型驗證以及 R3D 專業 3D 列印線材（霧面 PLA、亮面 PETG、耐高溫 PLA）供應體系，讓每個創意都能精準鑄造成型。',
    specs: [
      { k: '核心範疇', v: '機構設計 · 快速打樣 · 材料工程' },
      { k: '主力耗材', v: 'R3D 霧面 PLA / 亮面 PETG / 耐高溫 PLA' },
      { k: '技術肯定', v: '優選 R&D Lab · 多項工程技術獎' },
    ],
    tags: ['白空科研', '3D列印線材', '機構研發', 'R&D Lab'],
    links: [
      { label: 'R3D 霧面 PLA 賣場', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526416', primary: true },
      { label: '亮面 PETG', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526458' },
      { label: '耐高溫 PLA', url: 'https://myship.7-11.com.tw/general/detail/GM2610248510352' },
    ],
  },
  {
    id: 'designjarvis',
    cubeNum: 'CUBE 02',
    artifact: 'gyro',
    title: 'DesignJarvis',
    en: 'AI · EMBEDDED CONTROL · SMART SYSTEMS',
    pillar: 'AI · 電控 · 智慧系統',
    accent: '#4fd1c5',
    tagline: '智慧化設計整合 — 將 AI 演算法注入真實硬體與工廠場域',
    summary:
      '融合 AI 運算、嵌入式電控、工業設計與雲端系統的整合工坊。涵蓋 Factory Jarvis 智慧工廠、Smart Home / Home Guardian 居家安全系統與企業自動化中樞。',
    specs: [
      { k: '核心範疇', v: 'AIoT 軟硬體整合 · 智慧設計' },
      { k: '代表專案', v: 'Factory Jarvis · Smart Home · Home Guardian' },
      { k: '官方入口', v: 'home.designjarvis.com' },
    ],
    tags: ['DesignJarvis', 'AIoT', '電控系統', '智慧設計'],
    links: [
      { label: '造訪 DesignJarvis 官網', url: 'https://home.designjarvis.com/', primary: true },
      { label: 'Instagram @designjarvis', url: 'https://www.instagram.com/designjarvis/' },
    ],
  },
  {
    id: 'weiyan',
    cubeNum: 'CUBE 03',
    artifact: 'automaton',
    title: '微研科技教育 WEIYAN',
    en: 'CURRICULUM · HARDWARE KITS · AI×STEAM',
    pillar: '課程 · 教具 · 人才',
    accent: '#f59e0b',
    tagline: '原創九軸機器人教具 × AI×STEAM 實作課堂 × 62 篇深度科普',
    summary:
      '自主研發 MTC V2、九軸 PANDA 互動式機器人與微型射出成型機教具，開設 AI 自走車、雷切、3D 列印課程與偏鄉機器人營隊，並持續發表 62 篇生活物理與硬核工程專欄。',
    specs: [
      { k: '自研教具', v: '九軸 PANDA 機器人 · MTC V2 · 微型射出機' },
      { k: '科普內容', v: '56 篇每日深度科普 ＋ 6 篇系統教學教材' },
      { k: '課程體系', v: 'AI 自走車 · 雷切 · 3D 列印 · 機器人營隊' },
    ],
    tags: ['微研 WEIYAN', '九軸PANDA', '62篇科普', 'AI×STEAM'],
    links: [
      { label: '造訪微研官網', url: 'https://weiyan.designjarvis.com/', primary: true },
      { label: '閱讀 62 篇科學科普', url: 'https://weiyan.designjarvis.com/resources' },
      { label: 'IG @weiyan_aixsteam', url: 'https://www.instagram.com/weiyan_aixsteam/' },
      { label: 'LINE 官方 @963fstuh', url: 'https://lin.ee/rZW93KN' },
    ],
  },
  {
    id: 'formosa31',
    cubeNum: 'CUBE 04',
    artifact: 'tourbillon',
    title: 'FORMOSA31 唯誠鐘錶',
    en: 'PRECISION HOROLOGY · INDUSTRY · COMMERCE',
    pillar: '產業 · 製造 · 商業',
    accent: '#fbbf24',
    tagline: '精密鐘錶工藝與現代數位商務系統的完美嚙合',
    summary:
      '以台灣精密加工與鐘錶美學為核心的實體商業事業體。建置品牌官網、超過 1,880 筆線上數位商品目錄與門市員工數位工作台，讓經典鐘錶工藝邁入自動化零售時代。',
    specs: [
      { k: '核心範疇', v: '精密鐘錶 · 品牌營運 · 數位零售' },
      { k: '數位資產', v: '1,880+ 線上錶款索引與內部數位工作台' },
      { k: '官方網站', v: 'formosa31.com' },
    ],
    tags: ['FORMOSA31', '唯誠鐘錶', '精密計時', '數位商務'],
    links: [
      { label: 'FORMOSA31 官網', url: 'https://formosa31.com/', primary: true },
      { label: '精選錶款目錄', url: 'https://formosa31.com/watches' },
      { label: 'Facebook 粉絲專頁', url: 'https://www.facebook.com/formosatimes31/' },
    ],
  },
  {
    id: 'nkust406',
    cubeNum: 'CUBE 05',
    artifact: 'resonator',
    title: '高科大研究 × 406LAB',
    en: 'RESEARCH · VALIDATION · TECH TRANSFER',
    pillar: '研究 · 實驗 · 技術轉移',
    accent: '#e07a5f',
    tagline: '生態系技術驗證基座 · TIE 創新技術博覽會與工研院認證',
    summary:
      '作為整個事業生態系的實驗室與技術轉移基座，專注前瞻機電實驗、AI 視覺辨識與數據預測研究，榮獲 2024 & 2025 TIE 台灣創新技術博覽會、最佳技術獎與工研院多項 AI 實務認證。',
    specs: [
      { k: '展覽獲獎', v: '2024 & 2025 TIE 創新技術博覽會 · 最佳技術獎' },
      { k: '專業認證', v: '工研院 AI 消費行為預測 · 智能 CRM · 生成式 AI' },
      { k: '實驗節點', v: '406lab.designjarvis.com' },
    ],
    tags: ['406LAB', '高科大研究', 'TIE博覽會', '技術轉移'],
    links: [
      { label: '進入 406LAB', url: 'https://406lab.designjarvis.com/', primary: true },
    ],
  },
];

export const FOUNDRY_WORKS = [
  {
    code: 'MK-01',
    title: 'Factory Jarvis',
    zh: '智慧工廠產線與排程數位孿生',
    desc: '產線架構可視化、智慧換料監控與 3D 列印排程自動化系統。',
    tags: ['IIoT', '智慧製造'],
    links: [
      { label: '開啟 Factory Jarvis', url: 'https://factoryjarvis.designjarvis.com/', primary: true },
      { label: 'GitHub 架構庫', url: 'https://github.com/exhakuoho/factoryjarvis-diagram' },
    ],
  },
  {
    code: 'MK-02',
    title: 'PANDA 9-Axis & MTC V2',
    zh: '九軸互動機器人 × AI 自走車教具',
    desc: '微研原創教學機器人：組裝、PWM 動作、感測避障與 AI 電腦視覺。',
    tags: ['九軸機器人', 'MTC V2'],
    links: [
      { label: '九軸 PANDA', url: 'https://weiyan.designjarvis.com/tool/humanoid-robot', primary: true },
      { label: 'MTC V2', url: 'https://weiyan.designjarvis.com/tool/mtc-v2' },
    ],
  },
  {
    code: 'MK-03',
    title: 'Smart Home & Guardian',
    zh: 'AIoT 智慧空間與「守家」防護系統',
    desc: '環境感測節點、主動異常告警與跨裝置情景連動控制。',
    tags: ['AIoT', '守家系統'],
    links: [
      { label: 'Smart Home', url: 'https://smarthome.designjarvis.com/', primary: true },
      { label: 'Home Guardian', url: 'https://home.designjarvis.com/homeguardian/' },
    ],
  },
  {
    code: 'MK-04',
    title: 'Swirl Lamp · EcoTraker · FlexPro',
    zh: '螺旋光影燈具 × 永續追蹤 × 彈性結構',
    desc: '融合 3D 結構光學美學、環境永續數據與模組化工業設計三部曲。',
    tags: ['工業設計', '永續科技'],
    links: [
      { label: 'Swirl Lamp', url: 'https://swirl-lamp.designjarvis.com/', primary: true },
      { label: 'EcoTraker', url: 'https://ecotraker.designjarvis.com/' },
      { label: 'FlexPro', url: 'https://flexpro.designjarvis.com/' },
    ],
  },
  {
    code: 'MK-05',
    title: 'Coil Drawing AI & Ops Hub',
    zh: '線圈工程圖面辨識 × AI 營運自動化',
    desc: '電腦視覺輔助工程圖面判讀、CourseOps 營運儀表板與 Discord Bot。',
    tags: ['AI視覺', '自動化'],
    links: [
      { label: '線圈圖面辨識', url: 'https://coil-drawing-assistant.pages.dev/', primary: true },
      { label: 'GitHub', url: 'https://github.com/exhakuoho/' },
    ],
  },
  {
    code: 'MK-06',
    title: '62 Engineering Essays',
    zh: '微研 62 篇每日工程視角與物理科普',
    desc: '從 CNC 刀尖半徑、軸承三次方壽命到微波爐量光速的硬核圖解專欄。',
    tags: ['62篇科普', '生活物理'],
    links: [
      { label: '閱讀全部 62 篇', url: 'https://weiyan.designjarvis.com/resources', primary: true },
    ],
  },
];

export const TELEGRAPH_CHANNELS = [
  { ch: 'WIRE.01', platform: 'IG PERSONAL', label: '@hakuoho', desc: '白空個人創作與創業紀實', url: 'https://www.instagram.com/hakuoho/' },
  { ch: 'WIRE.02', platform: 'IG STUDIO', label: '@designjarvis', desc: '智慧化設計整合與 AIoT 作品', url: 'https://www.instagram.com/designjarvis/' },
  { ch: 'WIRE.03', platform: 'IG EDTECH', label: '@weiyan_aixsteam', desc: 'AI×STEAM 實作與科普 Reels', url: 'https://www.instagram.com/weiyan_aixsteam/' },
  { ch: 'WIRE.04', platform: 'GITHUB', label: 'github.com/exhakuoho', desc: '全端系統、機器人營隊與開源庫', url: 'https://github.com/exhakuoho/' },
  { ch: 'WIRE.05', platform: 'LINE DIRECT', label: 'LINE 官方 @963fstuh', desc: '課程諮詢與商業合作即時聯繫', url: 'https://lin.ee/rZW93KN' },
  { ch: 'WIRE.06', platform: 'FACEBOOK', label: 'Weiyan 微研 / FORMOSA31', desc: '品牌活動紀錄與鐘錶專業服務', url: 'https://www.facebook.com/profile.php?id=61592772120735' },
  { ch: 'WIRE.07', platform: 'COMMISSION', label: '專案委託 · 合作與招募表單', desc: 'AIoT 開發、企業內訓或加入團隊', url: 'https://docs.google.com/forms/d/e/1FAIpQLSefleubXqQhrU0ENegld88i3MlpzdKTO9B2RHrFzh6KoZZIrA/viewform' },
];
