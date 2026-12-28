export const EVOLUTION_STAGES = [
  {
    num: '01',
    role: '技術累積者',
    en: 'PRECISION CRAFTSMAN',
    desc: '機械結構、CNC 切削、精密加工與製造工藝底蘊',
    status: 'FOUNDATION',
  },
  {
    num: '02',
    role: '跨領域工程師',
    en: 'MULTIDISCIPLINARY ENGINEER',
    desc: '工業產品設計、電子電路、嵌入式電控與 AIoT 系統整合',
    status: 'DEEPENING',
  },
  {
    num: '03',
    role: '技術創業者',
    en: 'TECH FOUNDER',
    desc: '從客製專案、自有產品開發到品牌建立與商業化落地',
    status: 'PROVEN',
  },
  {
    num: '04',
    role: '系統型企業經營者',
    en: 'SYSTEMIC OPERATOR',
    desc: '建立制度、授權機制、財務模型、人才培育與 AI 營運協作中樞',
    status: 'ACTIVE FOCUS',
    active: true,
  },
  {
    num: '05',
    role: '事業生態系建立者',
    en: 'ECOSYSTEM ARCHITECT',
    desc: '跨企業資源整合與多事業體自主運作的長期藍圖',
    status: 'HORIZON',
  },
];

export const BUSINESS_ENTITIES = [
  {
    id: 'rdlab',
    index: '01',
    name: '白空科研 R&D Lab',
    enName: 'HAKU R&D LAB',
    pillar: '工程 · 設計 · 製造',
    accent: '#1a56ff',
    bgTint: '#0b1838',
    tagline: '從原型打樣到專業 3D 列印材料的硬核研發基地',
    summary:
      '聚焦機械結構設計、快速原型驗證與專業 3D 列印材料供應。打造自有研發實驗體系並經營 R3D 專業 3D 列印耗材（霧面 PLA、亮面 PETG、耐高溫 PLA），讓創意以工業級品質落地。',
    metrics: [
      { k: '核心定位', v: '硬體研發 / 快速打樣 / 材料供應' },
      { k: '代表產品', v: 'R3D 霧面 PLA · 亮面 PETG · 耐高溫 PLA' },
      { k: '榮譽紀錄', v: '優選 R&D Lab · 多項工程技術獎項' },
    ],
    tags: ['機構設計', '3D 列印材料', '快速打樣', 'R&D'],
    links: [
      { label: 'R3D 霧面 PLA 賣場', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526416', primary: true },
      { label: '亮面 PETG', url: 'https://myship.7-11.com.tw/general/detail/GM2610258526458' },
      { label: '耐高溫 PLA', url: 'https://myship.7-11.com.tw/general/detail/GM2610248510352' },
    ],
  },
  {
    id: 'designjarvis',
    index: '02',
    name: 'DesignJarvis',
    enName: 'DESIGNJARVIS STUDIO',
    pillar: 'AI · 電控 · 智慧系統',
    accent: '#4f46e5',
    bgTint: '#111033',
    tagline: '智慧化設計整合 — 讓 AI 與硬體真正為現場運作',
    summary:
      '整合 AI 演算法、嵌入式電控、工業設計與雲端儀表板的一站式開發品牌。涵蓋智慧工廠（Factory Jarvis）、智慧空間（Smart Home / Home Guardian）以及企業 AI 自動化營運中樞。',
    metrics: [
      { k: '核心定位', v: 'AIoT 軟硬體整合 · 智慧設計' },
      { k: '代表系統', v: 'Factory Jarvis · Smart Home · Home Guardian' },
      { k: '官網入口', v: 'home.designjarvis.com' },
    ],
    tags: ['AIoT', '智慧製造', '電控開發', '企業自動化'],
    links: [
      { label: '造訪 DesignJarvis 官網', url: 'https://home.designjarvis.com/', primary: true },
      { label: 'Instagram @designjarvis', url: 'https://www.instagram.com/designjarvis/' },
    ],
  },
  {
    id: 'weiyan',
    index: '03',
    name: '微研科技教育 WEIYAN',
    enName: 'WEIYAN AI × STEAM',
    pillar: '課程 · 教具 · 人才',
    accent: '#0d9488',
    bgTint: '#062624',
    tagline: '用真實工程視角打造 AI×STEAM 原創教具、營隊與 62 篇深度科普',
    summary:
      '自研 MTC V2、九軸 PANDA 互動式機器人與微型射出成型機教具，開設 AI 自走車、雷射切割、3D 列印常態班與偏鄉 AI 機器人營隊，並持續輸出 62 篇生活物理與硬核工程科普專欄。',
    metrics: [
      { k: '原創教具', v: '九軸 PANDA 機器人 · MTC V2 · 微型射出機' },
      { k: '內容資產', v: '56 篇每日深度科普 ＋ 6 篇互動教材' },
      { k: '課程體系', v: 'AI 自走車 · 雷切 · 3D 列印 · 機器人營隊' },
    ],
    tags: ['AI×STEAM', '原創教具', '62 篇科普', '人才培育'],
    links: [
      { label: '造訪微研官網', url: 'https://weiyan.designjarvis.com/', primary: true },
      { label: '閱讀 62 篇科學科普', url: 'https://weiyan.designjarvis.com/resources' },
      { label: 'IG @weiyan_aixsteam', url: 'https://www.instagram.com/weiyan_aixsteam/' },
      { label: 'LINE 官方 @963fstuh', url: 'https://lin.ee/rZW93KN' },
    ],
  },
  {
    id: 'formosa31',
    index: '04',
    name: 'FORMOSA31 唯誠鐘錶',
    enName: 'FORMOSA31 TIMEPIECES',
    pillar: '產業 · 製造 · 商業',
    accent: '#d97706',
    bgTint: '#261807',
    tagline: '精密工藝 × 鐘錶美學 × 現代數位商業轉型',
    summary:
      '連結台灣精密製造底蘊與實體鐘錶服務的產業事業體。建置品牌官網、超過 1,800 件商品數位目錄與內部員工工作台系統，讓經典製錶美學與現代數位體驗無縫結合。',
    metrics: [
      { k: '核心定位', v: '精密鐘錶零售 · 品牌數位轉型' },
      { k: '數位規模', v: '1,880+ 線上商品目錄與內部工作台' },
      { k: '品牌據點', v: 'formosa31.com · 門市專業服務' },
    ],
    tags: ['FORMOSA31', '精密鐘錶', '數位商務', '品牌營運'],
    links: [
      { label: 'FORMOSA31 品牌官網', url: 'https://formosa31.com/', primary: true },
      { label: '瀏覽精選錶款', url: 'https://formosa31.com/watches' },
      { label: 'Facebook 粉絲專頁', url: 'https://www.facebook.com/formosatimes31/' },
    ],
  },
  {
    id: 'nkust406',
    index: '05',
    name: '高科大研究與 406LAB',
    enName: 'NKUST × 406LAB',
    pillar: '研究 · 實驗 · 技術轉移',
    accent: '#e11d48',
    bgTint: '#2b0918',
    tagline: '生態系技術驗證基座 — TIE 博覽會與工研院 AI 認證',
    summary:
      '作為整個事業生態系的研發驗證與技術轉移基座，深入機電控制、AI 視覺辨識與數據預測研究，累積 2024 & 2025 TIE 台灣創新技術博覽會、最佳技術獎與工研院多項 AI 實務認證。',
    metrics: [
      { k: '展覽獲獎', v: '2024 & 2025 TIE 台灣創新技術博覽會' },
      { k: '技術肯定', v: 'ExpTech 最佳技術獎 · 綠色工程與創創獲獎' },
      { k: '專業認證', v: '工研院 AI 行為預測 · 智能 CRM · 生成式 AI' },
    ],
    tags: ['406LAB', '技術轉移', 'TIE 博覽會', 'AI 研究'],
    links: [
      { label: '進入 406LAB', url: 'https://406lab.designjarvis.com/', primary: true },
    ],
  },
];

export const FEATURED_WORKS = [
  {
    id: 'factory-jarvis',
    year: '2026',
    category: 'INDUSTRIAL AI / IIOT',
    title: 'Factory Jarvis',
    zhTitle: '智慧工廠與產線數位孿生架構',
    accent: '#2563eb',
    gradient: ['#0c1c4e', '#1a2ffb', '#38bdf8'],
    summary:
      '將中小型製造現場的設備感測、3D 列印排程與智慧換料監控整合成可視化決策系統，讓產線狀態即時透明、降低現場營運門檻。',
    highlights: [
      '整合產線系統架構圖解（Factory Jarvis Diagram）與自動化監控',
      '延伸部署智慧換料與 3D 列印自動排程管理模組',
    ],
    tags: ['IIoT', '智慧製造', '數位架構', '自動化'],
    links: [
      { label: '開啟 Factory Jarvis', url: 'https://factoryjarvis.designjarvis.com/', primary: true },
      { label: 'GitHub 架構庫', url: 'https://github.com/exhakuoho/factoryjarvis-diagram' },
    ],
  },
  {
    id: 'panda-robotics',
    year: '2026',
    category: 'ROBOTICS / EDTECH HARDWARE',
    title: 'PANDA 9-Axis & MTC V2',
    zhTitle: '九軸互動式人形機器人與 AI 自走車平台',
    accent: '#14b8a6',
    gradient: ['#052e2b', '#0d9488', '#5eead4'],
    summary:
      '微研科技教育原創開發的教學機器人硬體家族，涵蓋九軸關節組裝、PWM 伺服動作編程、感測避障與 AI 電腦視覺四大實戰模組。',
    highlights: [
      '九軸 PANDA 四大模組：組裝、動作、感測、AI 視覺完整教材',
      'MTC V2 已成功落地於多梯次 AI 自走車常態班與偏鄉機器人營隊',
    ],
    tags: ['九軸機器人', 'MTC V2', 'PWM 伺服控制', 'AI 視覺'],
    links: [
      { label: '九軸 PANDA 介紹頁', url: 'https://weiyan.designjarvis.com/tool/humanoid-robot', primary: true },
      { label: 'MTC V2 教具頁', url: 'https://weiyan.designjarvis.com/tool/mtc-v2' },
      { label: 'AI 自走車常態班', url: 'https://weiyan-aicar-2026.pages.dev/' },
    ],
  },
  {
    id: 'smarthome-guardian',
    year: '2026',
    category: 'SMART SPACE / AIOT',
    title: 'Smart Home & Guardian',
    zhTitle: 'AIoT 智慧家居與「守家」主動防護系統',
    accent: '#7c3aed',
    gradient: ['#1c0f42', '#6d28d9', '#c084fc'],
    summary:
      '結合環境感測節點、自動化連動與即時告警機制的智慧空間方案，讓居住環境從被動遙控進化為主動感知與守護。',
    highlights: [
      '整合居家設備狀態監測、場景連動與異常安全提醒',
      '同步提供開源專案架構與直覺化跨裝置介面',
    ],
    tags: ['Smart Home', 'Home Guardian', 'AIoT', '空間感知'],
    links: [
      { label: 'Smart Home 入口', url: 'https://smarthome.designjarvis.com/', primary: true },
      { label: 'Home Guardian 守家', url: 'https://home.designjarvis.com/homeguardian/' },
      { label: 'GitHub Repo', url: 'https://github.com/exhakuoho/home-guardian' },
    ],
  },
  {
    id: 'industrial-trio',
    year: '2025–26',
    category: 'PRODUCT DESIGN / SUSTAINABILITY',
    title: 'Swirl Lamp · EcoTraker · FlexPro',
    zhTitle: '光影工業設計 × 永續環境追蹤 × 彈性結構系統',
    accent: '#ec4899',
    gradient: ['#3b0726', '#db2777', '#f9a8d4'],
    summary:
      '橫跨造型美學與環境科技的軟硬體作品集：從 3D 螺旋光影結構燈具 Swirl Lamp、永續追蹤平台 EcoTraker 到模組化結構設計 FlexPro。',
    highlights: [
      '展現從工業造型、3D 製造工藝到數據前端介面的全鏈路能力',
      '每一件作品皆具備實際可運作原型與線上展示入口',
    ],
    tags: ['Swirl Lamp', 'EcoTraker', 'FlexPro', '工業設計'],
    links: [
      { label: 'Swirl Lamp', url: 'https://swirl-lamp.designjarvis.com/', primary: true },
      { label: 'EcoTraker', url: 'https://ecotraker.designjarvis.com/' },
      { label: 'FlexPro', url: 'https://flexpro.designjarvis.com/' },
    ],
  },
  {
    id: 'coil-ai-vision',
    year: '2026',
    category: 'COMPUTER VISION / AI OPS',
    title: 'Coil Drawing AI & Ops Hub',
    zhTitle: '線圈工程圖面辨識 × AI 營運自動化工具群',
    accent: '#0284c7',
    gradient: ['#07223d', '#0284c7', '#7dd3fc'],
    summary:
      '直擊工業現場與跨團隊營運痛點的 AI 工具矩陣，涵蓋工程圖面參數辨識、CourseOps 課程營運儀表板與 DesignJarvis Discord 自動化 Bot。',
    highlights: [
      '線圈圖面辨識系統：協助快速提取關鍵工程規格與參數',
      '以 AI 營運管理中樞串聯知識庫、專案排程與日常工作流',
    ],
    tags: ['AI 視覺辨識', 'Coil Drawing', 'CourseOps', '自動化 Bot'],
    links: [
      { label: '線圈圖面辨識', url: 'https://coil-drawing-assistant.pages.dev/', primary: true },
      { label: 'GitHub 開源總覽', url: 'https://github.com/exhakuoho/' },
    ],
  },
  {
    id: 'science-62',
    year: '2026',
    category: 'SCIENCE MEDIA / 62 ARTICLES',
    title: '62 Daily Engineering Essays',
    zhTitle: '微研 62 篇硬核工程視角與生活物理科普',
    accent: '#f59e0b',
    gradient: ['#361d04', '#d97706', '#fde047'],
    summary:
      '把「軸承 L10 壽命三次方定律」、「CNC 內角半徑」、「馬達微步扭矩」、「微波爐量光速」等硬核物理工程知識，轉化為附原創圖解與親子實驗的深度專欄。',
    highlights: [
      '「滑板車多載一倍，軸承壽命不是剩一半，是剩八分之一」',
      '「規格寫 ±0.1 公釐的機器人手臂，實際位置可能差 15 公釐」',
      '「鎖螺絲的力氣，九成輸給摩擦」',
    ],
    tags: ['62 篇原創專欄', '工程視角', '生活物理', '週末動手玩'],
    links: [
      { label: '瀏覽全部 62 篇科普', url: 'https://weiyan.designjarvis.com/resources', primary: true },
      { label: '微研 IG 短影音', url: 'https://www.instagram.com/weiyan_aixsteam/' },
    ],
  },
];

export const SOCIAL_MATRIX = [
  {
    platform: 'INSTAGRAM · PERSONAL',
    handle: '@hakuoho',
    desc: '白空個人創作、跨領域創業與開發紀實',
    url: 'https://www.instagram.com/hakuoho/',
    accent: '#ec4899',
  },
  {
    platform: 'INSTAGRAM · STUDIO',
    handle: '@designjarvis',
    desc: 'AIoT 智慧設計整合與軟硬體原型展示',
    url: 'https://www.instagram.com/designjarvis/',
    accent: '#6366f1',
  },
  {
    platform: 'INSTAGRAM · EDTECH',
    handle: '@weiyan_aixsteam',
    desc: '微研 AI×STEAM 課堂實錄與 Reels 科普短影音',
    url: 'https://www.instagram.com/weiyan_aixsteam/',
    accent: '#14b8a6',
  },
  {
    platform: 'GITHUB · OPEN SOURCE',
    handle: 'github.com/exhakuoho',
    desc: '全端系統、AI 工具、營隊專案與工作台原始碼',
    url: 'https://github.com/exhakuoho/',
    accent: '#2563eb',
  },
  {
    platform: 'LINE OFFICIAL · CONTACT',
    handle: '@963fstuh',
    desc: '微研科技教育官方 LINE · 課程與合作即時聯繫',
    url: 'https://lin.ee/rZW93KN',
    accent: '#10b981',
  },
  {
    platform: 'FACEBOOK · BRANDS',
    handle: 'Weiyan 微研 / FORMOSA31',
    desc: '社群活動更新、教學紀錄與鐘錶品牌動態',
    url: 'https://www.facebook.com/profile.php?id=61592772120735',
    accent: '#3b82f6',
  },
  {
    platform: 'COLLABORATION · FORM',
    handle: '專案委託 · 合作與招募表單',
    desc: 'AIoT 開發、企業內訓、營隊合作或加入白空團隊',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSefleubXqQhrU0ENegld88i3MlpzdKTO9B2RHrFzh6KoZZIrA/viewform',
    accent: '#f59e0b',
  },
];
