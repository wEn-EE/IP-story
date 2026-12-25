import type { DlcBundle, DlcPaletteLock } from '@ip-hua/contracts';

const GLOBAL_STYLE_ANCHOR =
  '纸上造物插画：暖米色手工纸纹理底，墨色手绘线稿，细腻纸浆颗粒，柔和暖光，悬浮纸页构图，克制的留白呼吸感，东方审美，高级文具质感';

const COLOR_LOCK_PROMPT = '黄铜与炭灰点缀（DLC-02都市棋局色板，主色#b88b3b黄铜、辅色#3d434c炭灰、纸底#f2efe9、墨线#1f2328）';

const NEGATIVE_PROMPT_BASE =
  '土豪金3D炫光，浮夸跑车游艇，油腻肌肉反光，赛博霓虹紫红，手部畸形多指，乱码英文数字，水印签名，廉价股票K线特效';

const DLC_02_PALETTE: DlcPaletteLock = {
  lockName: 'DLC-02 都市棋局 · 黄铜炭灰锁',
  tolerancePct: 10,
  paperBase: '#f2efe9',
  inkLine: '#1f2328',
  primary: '#b88b3b',
  secondary: '#3d434c',
  accent: '#4a6b73',
  forbidden: ['#ff00ff', '#00ffcc', '#ff3d00', '#76ff03', '#d500f9'],
  workbenchMode: 'light',
  cssVars: {
    '--ip-bg-canvas': '#f2efe9',
    '--ip-bg-rail': '#e5e2dc',
    '--ip-bg-surface': '#f9f7f3',
    '--ip-bg-surface-raised': '#fefdfb',
    '--ip-text-primary': '#1f2328',
    '--ip-text-secondary': '#4f5660',
    '--ip-accent-brass': '#b88b3b',
    '--ip-accent-cinnabar': '#3d434c',
    '--ip-accent-jade': '#4a6b73',
    '--ip-border-subtle': '#d6d2c9',
    '--ip-border-strong': '#b4afa4',
  },
};

export const DLC_02_URBAN_GAMBIT: DlcBundle = {
  manifest: {
    dlcId: 'dlc-02-urban-gambit',
    name: 'DLC-02 都市棋局',
    subtitle: '男频 × 精品 × 现代 × 本格｜短句蓄力、信息差交锋、代价可见的硬核都市博弈',
    version: '1.0.0',
    batch: 'P1',
    axes: {
      audience: 'male',
      tier: 'premium',
      era: 'modern',
      mysteryMode: 'orthodox',
      crossAxisCompatible: false,
    },
    dependencies: ['dlc-00-origin'],
    reviewStatus: 'gate-passed',
    ageRating: 'all-ages-default',
    r18OverseasReserved: true,
    originalityBase: 'original-and-public-domain-only',
    paletteLock: DLC_02_PALETTE,
    layerStatus: {
      art: 'slots-and-prompts-ready-raster-pending',
      resources: 'ready',
      assistant: 'ready',
      tropes: 'ready',
    },
    artSlotCount: 15,
    mountedArtSlotCount: 0,
    pendingArtSlotCount: 15,
    mapSkeletonIds: [
      'dlc02-map-cbd-tower',
      'dlc02-map-old-port',
      'dlc02-map-bid-club',
    ],
    personaEmbryoIds: [
      'dlc02-embryo-strategist',
      'dlc02-embryo-partner-audit',
      'dlc02-embryo-rival-tycoon',
    ],
    assistantId: 'luozi',
    tropePackId: 'dlc02-trope-urban-gambit',
    pricing: {
      isFreeHook: false,
      assistantPoints: 30,
      artPackPoints: 50,
      bundlePoints: 68,
      creatorSharePct: 85,
      noDarkPatterns: true,
      notes: 'P1 精品男频现代商战博弈包：风格助手 30 点、美术包 50 点、四层整包 68 点，明码标价无暗箱。',
    },
    aiDisclosureRequired: true,
    offlineCapable: true,
  },

  artPack: {
    globalStyleAnchor: GLOBAL_STYLE_ANCHOR,
    paletteLock: DLC_02_PALETTE,
    negativePromptBase: NEGATIVE_PROMPT_BASE,
    motionWhitelist: [
      '棋子落盘式利落切页（180ms cubic-bezier(0.2, 0.9, 0.3, 1)）',
      '黄铜标尺细线扫过（1px opacity 渐变）',
      '档案夹卡片微抬（translateY -2px）',
    ],
    motionBlacklist: [
      '炫彩金币雨或股价暴涨粒子',
      '夸张震屏与霓虹流光边框',
      '廉价3D翻转卡片动效',
    ],
    blindTestMethod:
      '随机抽取本包 4 槽成图（男主+女搭档+深夜写字楼+棋盘隐纹分享卡）并排去标签盲测，确认黄铜#b88b3b与炭灰#3d434c压阵、手工纸底不脏灰且与平台原皮同源。',
    slots: [
      {
        slotId: 'dlc02-art-portrait-strategist',
        label: '立绘·男主操盘手（冷静锋利）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，都市男性半身立绘，冷静锋利，深炭灰定制西装配哑光黄铜袖扣与领夹，修长指节轻按合拢的牛皮文件夹，眼神沉定克制，手工纸留白背景，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260201，强调骨相利落与指节袖扣质感',
        blindTestNote: '检查面部无油光浮夸感，袖扣与指节比例自然。',
      },
      {
        slotId: 'dlc02-art-portrait-partner',
        label: '立绘·风控女搭档（干练锐利）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，干练职业女性半身立绘，炭灰挺括西装外套配素色细框眼镜，手托轻薄平板与黄铜钢笔，眼神锐利冷静，挺拔站姿，暖米纸留白背景，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260202，与男主共享同源线稿密度与明暗比',
        blindTestNote: '平板屏幕保持素面灰底，杜绝乱码表格文字。',
      },
      {
        slotId: 'dlc02-art-portrait-rival',
        label: '立绘·老辣竞争对手（资方实业家）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，四十余岁沉稳男性实业家半身立绘，鬓角微霜，深炭灰羊绒大衣搭素色围巾，手执一只黄铜老怀表或茶盖，气场沉厚有城府，非脸谱反派，纸底留白，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260203，刻画成熟理性对手而非夸张恶人相',
        blindTestNote: '确保年龄纹理与线稿笔触同源，不显漫画脸谱化。',
      },
      {
        slotId: 'dlc02-art-expression-sheet',
        label: '表情差分表（7态博弈微控）',
        category: 'expression',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '2048x1152 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，同一都市操盘手男主七种克制表情差分图：平静、喜悦、愤怒、悲伤、警惕、心动、失衡，神情收敛于眉压与眼神焦距变化，无夸张变形，工整网格，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260204，严格锁脸与西装领口一致性',
        blindTestNote: '重点检视“愤怒”与“失衡”保持精英克制而非咆哮。',
        expressions: ['平静', '喜悦', '愤怒', '悲伤', '警惕', '心动', '失衡'],
      },
      {
        slotId: 'dlc02-art-scene-cbd-night',
        label: '氛围·深夜写字楼办公桌',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，高层落地窗前深夜办公桌，摊开的工程图纸与标书封套、一杯冷掉的黑咖啡、黄铜镇纸，窗外炭灰夜幕下克制的暖黄城市灯海，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260211，冷炭灰窗景与黄铜台灯形成焦点',
        blindTestNote: '检查图纸线条为几何构图，无乱码标注。',
      },
      {
        slotId: 'dlc02-art-scene-old-port',
        label: '氛围·旧港冷雾仓储码岸',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，清晨薄雾中的旧港工业码头，炭灰钢铁龙门吊剪影、整齐码放的集装箱与湿润混凝土地面，远方一盏黄铜色航标暖灯，硬朗线条与大留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260212，钢构透视笔直利落',
        blindTestNote: '集装箱侧壁无任何字母编号，防乱码。',
      },
      {
        slotId: 'dlc02-art-scene-bid-club',
        label: '氛围·隐秘竞标会所包间',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，极简深木与炭灰石材私密谈判包间，长桌两侧对立座椅，桌面摆放两份火漆封口文件袋与黑陶茶壶，百叶窗漏进一束暖黄斜光，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260213，对称构图呈现棋盘博弈感',
        blindTestNote: '画面明暗分层清晰，适配双人谈判立绘叠放。',
      },
      {
        slotId: 'dlc02-art-scene-garage',
        label: '氛围·写字楼地下车库立柱',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，安静空旷的写字楼负三层地下车库，炭灰混凝土立柱与柔和暖黄廊灯延伸至尽头，一辆深色轿车尾灯微亮，克制冷峻留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260214，长纵深透视营造密谈交接氛围',
        blindTestNote: '车牌位置作模糊纯灰块处理，避免乱码字符。',
      },
      {
        slotId: 'dlc02-art-scene-boardroom',
        label: '氛围·开标长桌会议厅',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，庄重克制的董事会与开标长桌厅，深胡桃木长桌排列整齐的空皮椅与黄铜桌牌座，正面素白投影幕布微暗，冷峻几何留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260215，建筑线条与手绘墨线融合',
        blindTestNote: '桌牌全留白，杜绝文字畸变。',
      },
      {
        slotId: 'dlc02-art-scene-audit-vault',
        label: '氛围·老式财务档案库',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，整齐排列的炭灰铁皮档案柜过道，一盏黄铜拉线顶灯照亮中段核对木桌，桌上立着三册牛皮装订账簿与一枚钢印，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260216，强调秩序与秘密并存的纵深',
        blindTestNote: '账簿脊背使用极简色带而非数字文字。',
      },
      {
        slotId: 'dlc02-art-map-assets',
        label: '地图素材·商战动线与港口图例',
        category: 'map-asset',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '2048x2048 PNG + SVG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，硬核现代博弈地图图例集：塔楼、保税仓、吊机港口、私密会所、监控盲区、资金流向虚线箭头与棋子落点标，黄铜炭灰双色手绘，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260221，正交清晰矢量风格',
        blindTestNote: '24px 缩略图下港口、塔楼与棋标一目了然。',
      },
      {
        slotId: 'dlc02-art-ui-skin',
        label: '界面皮肤·黄铜炭灰棋盘格工作台',
        category: 'ui-skin',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG 9-slice',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，建筑制图与棋盘感UI组件纹样板：微隐格线米灰纸页、黄铜精密角标、炭灰细线表格框、钢印封印装饰边，高级商务文具质感，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260222，色值严格对齐#f2efe9/#b88b3b/#3d434c',
        blindTestNote: '切图拉伸后线条锐利不发虚。',
      },
      {
        slotId: 'dlc02-art-share-card-h',
        label: '分享卡·单纸页斜切棋盘隐纹横版',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1600x900 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，单纸页斜切构图横版分享卡底图，黄铜与炭灰几何细线点缀，极浅棋盘格隐纹压于左下角，右侧与中部70%大留白供金句排版，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260231，保留极高文字对比度安全区',
        blindTestNote: '棋盘格隐纹透明度≤12%，绝不干扰正文排版。',
      },
      {
        slotId: 'dlc02-art-share-card-v',
        label: '分享卡·档案卷宗竖版',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '9:16',
        resolutionSpec: '1080x1920 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，竖版机密卷宗式分享卡底图，顶部黄铜装订钉与斜切纸页边角，底部极淡棋格标尺线，中部70%暖灰手工纸大留白供叙事摘录，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260232，严谨竖向黄金分割比例',
        blindTestNote: '适配移动端长图摘录导出。',
      },
      {
        slotId: 'dlc02-art-icon-24px',
        label: '图标集·24px 棋局商战微图标',
        category: 'icon-24px',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '512x512 SVG Grid（24px 网格）',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，16枚24px基准墨线几何微图标：棋子、天平、密封标书、货柜船、楼宇、加密U盘、钢印、漏斗计时，2px硬朗描边配黄铜点色，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260241，严格对齐24px整数像素网格',
        blindTestNote: '24px 显示尺寸下全套16枚轮廓锐利易认。',
      },
    ],
  },

  mapSkeletons: [
    {
      skeletonId: 'dlc02-map-cbd-tower',
      dlcId: 'dlc-02-urban-gambit',
      title: 'CBD 核心写字楼与地下通道平面',
      archetype: 'CBD核心写字楼',
      description: '以二十八层商战核心办公层与负三层车库交接通道为核心，精准标注VIP电梯、审计隔音室、公开大堂与避开监控的货运梯路径。',
      width: 1000,
      height: 640,
      poiSemantics: ['总裁办/董事会室（明面摊牌）', '财务审计封存室（数据核验）', '负三层车库B区（私下递件）', '货运梯与防火梯（绕开大堂耳目）'],
      namingRules: ['区域按塔楼/功能编码（北塔28F/审控区）', '通道标明门禁权限级别'],
      layerConventions: ['楼宇平面与电梯井层（z=1）', '权限控制与监听盲区层（z=2）', '明线接待与暗线递件路线层（z=3）', '谈判与证物POI层（z=4）'],
      exportRules: ['支持按权限等级切换隐藏暗线路径', 'SVG 导出附带建筑制图坐标刻度'],
      enabledDeepGeoGroups: ['门禁刷卡留痕', '电梯运行耗时', '隔音与视线盲区'],
      style: {
        palette: 'modern-transit',
        seaColor: '#d3d9df',
        landColor: '#f2efe9',
        gridVisible: true,
        paper: '#f2efe9',
        ink: '#1f2328',
        accent: '#b88b3b',
        labelFont: 'Noto Sans SC',
        iconPack: 'dlc02-gambit',
      },
      layers: [
        { id: 'plan', name: '写字楼核心筒与墙体', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'access', name: '门禁与保密权限分区', kind: 'political', visible: true, opacity: 0.85, z: 2 },
        { id: 'trails', name: '会客明线与交接暗线', kind: 'routes', visible: true, opacity: 0.95, z: 3 },
        { id: 'nodes', name: '谈判与关键据点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc02_cbd_exec',
          name: '28F 高管与董事会核心区',
          color: '#e6dcc8',
          polygon: [
            { x: 70, y: 75 },
            { x: 520, y: 75 },
            { x: 520, y: 365 },
            { x: 70, y: 365 },
          ],
          biome: 'executive_floor',
          climateZone: '恒温落地幕墙办公区',
          monsoonPattern: '中央新风低噪运行',
          oceanCurrent: '无',
          urbanRuralMix: '高保密行政层',
          architectureNotes: '双层中空隔音玻璃，门外秘书台掌控所有入内视线',
          capitalName: '一号董事厅',
          tags: ['正面交锋', '门禁A级'],
        },
        {
          uid: 'sz:region:dlc02_cbd_audit',
          name: '28F 东翼风控与档案室',
          color: '#d8dfe4',
          polygon: [
            { x: 545, y: 75 },
            { x: 930, y: 75 },
            { x: 930, y: 365 },
            { x: 545, y: 365 },
          ],
          biome: 'audit_wing',
          climateZone: '低温机房与资料室',
          monsoonPattern: '独立消防气灭封闭区',
          oceanCurrent: '无',
          urbanRuralMix: '审计复核与标书封口区',
          architectureNotes: '刷卡加密码双验证，打印室保留纸质日志',
          capitalName: '标书封口间',
          tags: ['数据核验', '双人复核'],
        },
        {
          uid: 'sz:region:dlc02_cbd_garage',
          name: 'B3 地下车库与货运连廊',
          color: '#cfd4da',
          polygon: [
            { x: 70, y: 395 },
            { x: 930, y: 395 },
            { x: 930, y: 580 },
            { x: 70, y: 580 },
          ],
          biome: 'underground_garage',
          climateZone: '阴凉回声地下空间',
          monsoonPattern: '通风井低鸣盖住低声交谈',
          oceanCurrent: '无',
          urbanRuralMix: '车辆进出与匿名交接区',
          architectureNotes: 'B区09号立柱位于两台摄像头转向夹角，直通东塔货运梯',
          capitalName: 'B3-09 立柱位',
          tags: ['匿名递件', '低曝光'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc02_cbd_boardroom',
          name: '28F 一号开标与董事厅',
          kind: 'building',
          x: 280,
          y: 215,
          regionUid: 'sz:region:dlc02_cbd_exec',
          description: '十六座胡桃木长桌，主位正对落地窗，谈判对手背光而坐。',
          tags: ['核心牌桌', '气场压制'],
        },
        {
          uid: 'sz:poi:dlc02_cbd_sealroom',
          name: '标书密封与法务核验室',
          kind: 'landmark',
          x: 745,
          y: 200,
          regionUid: 'sz:region:dlc02_cbd_audit',
          description: '竞标前夜最后修改总价与加盖骑缝章的地方，离截止时间只剩分秒。',
          tags: ['封口改价', '核心底牌'],
        },
        {
          uid: 'sz:poi:dlc02_cbd_freight',
          name: '东翼货运梯转接井',
          kind: 'custom',
          x: 865,
          y: 350,
          regionUid: 'sz:region:dlc02_cbd_audit',
          description: '物业保洁与夜间搬运通道，可绕开主大堂人脸闸机直下B3。',
          tags: ['避人耳目', '时间差'],
        },
        {
          uid: 'sz:poi:dlc02_cbd_pillar',
          name: 'B3 车库 09 号死角立柱',
          kind: 'custom',
          x: 390,
          y: 495,
          regionUid: 'sz:region:dlc02_cbd_garage',
          description: '三分半钟停车交换U盘或匿名函件的常用点位，紧邻南出口坡道。',
          tags: ['地下交接', '临牌线索'],
        },
      ],
      features: [
        {
          id: 'dlc02-cbd-dark-drop',
          layerId: 'trails',
          geometryType: 'polyline',
          points: [
            { x: 745, y: 200 },
            { x: 865, y: 350 },
            { x: 865, y: 495 },
            { x: 390, y: 495 },
          ],
          label: '标书室至B3匿名递件路线（4分钟）',
          color: '#b88b3b',
          props: { bypassesLobby: true, durationMin: 4 },
        },
        {
          id: 'dlc02-cbd-formal-line',
          layerId: 'trails',
          geometryType: 'polyline',
          points: [
            { x: 120, y: 215 },
            { x: 280, y: 215 },
            { x: 530, y: 215 },
            { x: 745, y: 200 },
          ],
          label: '主电梯明线通道',
          color: '#3d434c',
          props: { monitored: true },
        },
      ],
    },
    {
      skeletonId: 'dlc02-map-old-port',
      dlcId: 'dlc-02-urban-gambit',
      title: '东湾旧港仓储与供应链廊道',
      archetype: '旧港仓储与供应链廊',
      description: '立足实体供应链博弈的硬核工业地理骨架，涵盖集装箱泊位、保税冷库、地磅检斤口与公路疏港干线。',
      width: 1000,
      height: 640,
      poiSemantics: ['泊位吊机（到船滞港计费）', '保税冷库（质押与封仓风险）', '地磅与卡口（提单真伪核验）', '跨海物流干道（替代运力通道）'],
      namingRules: ['泊位与库区按方位+数字编排（东湾三号泊位/冷库B2）', '干道标注通行限重与时效'],
      layerConventions: ['岸线水域与港区地坪层（z=1）', '海关保税与自贸作业区层（z=2）', '海陆联运与备用路线层（z=3）', '卡口仓库POI层（z=4）'],
      exportRules: ['支持标记滞港时间与库存状态字段导出', 'SVG 导出采用工业测绘线框风格'],
      enabledDeepGeoGroups: ['滞港违约费率', '卡口查验放行窗口', '冷链运力调度半径'],
      style: {
        palette: 'modern-transit',
        seaColor: '#c8d4dc',
        landColor: '#efece6',
        gridVisible: true,
        paper: '#f2efe9',
        ink: '#1f2328',
        accent: '#4a6b73',
        labelFont: 'Noto Sans SC',
        iconPack: 'dlc02-port',
      },
      layers: [
        { id: 'coast', name: '东湾岸线与码头地坪', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'customs', name: '保税区与堆场归属', kind: 'political', visible: true, opacity: 0.8, z: 2 },
        { id: 'logistics', name: '疏港公路与水运航道', kind: 'routes', visible: true, opacity: 0.95, z: 3 },
        { id: 'facilities', name: '泊位仓库与卡口', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc02_port_berth',
          name: '东湾三号深水泊位区',
          color: '#d4dfe5',
          polygon: [
            { x: 60, y: 70 },
            { x: 460, y: 70 },
            { x: 460, y: 340 },
            { x: 60, y: 340 },
          ],
          biome: 'industrial_port',
          climateZone: '海湾湿冷多雾带',
          monsoonPattern: '凌晨三至六点海雾频发易延误靠泊',
          oceanCurrent: '潮差两米半深水航道',
          urbanRuralMix: '重型装卸作业区',
          architectureNotes: '六台轨道龙门吊日夜运作，滞港费按小时跳表',
          capitalName: '三号泊位',
          tags: ['时效死线', '海运到港'],
          deep: {
            koppen: 'Cfa',
            monsoon: '东北港风',
            currents: '半日潮',
            biomes: ['码头堆场'],
            settlement: ['调度塔', '理货站'],
            products: ['工业组件', '冷链原材'],
            economy: 88,
            military: 40,
            population: 4800,
            unrest: 32,
          },
        },
        {
          uid: 'sz:region:dlc02_port_bonded',
          name: '旧港保税冷库与仓单区',
          color: '#e4dfd3',
          polygon: [
            { x: 495, y: 70 },
            { x: 940, y: 70 },
            { x: 940, y: 375 },
            { x: 495, y: 375 },
          ],
          biome: 'bonded_warehouse',
          climateZone: '控温仓储工业区',
          monsoonPattern: '库门冷气外溢形成白雾',
          oceanCurrent: '无',
          urbanRuralMix: '抵押质押与分拨仓储带',
          architectureNotes: '高围网配双向电子地磅，双份仓单造假高发地',
          capitalName: 'B2 冷链仓',
          tags: ['仓单质押', '验货抓现'],
          deep: {
            koppen: 'Cfa',
            monsoon: '陆风',
            currents: '无',
            biomes: ['冷库群', '货车待发场'],
            settlement: ['B2冷库', '地磅查验亭'],
            products: ['精密件库存', '生鲜冷链'],
            economy: 79,
            military: 30,
            population: 3100,
            unrest: 26,
          },
        },
        {
          uid: 'sz:region:dlc02_port_corridor',
          name: '疏港高速与外围货运站',
          color: '#dadce0',
          polygon: [
            { x: 60, y: 395 },
            { x: 940, y: 395 },
            { x: 940, y: 580 },
            { x: 60, y: 580 },
          ],
          biome: 'logistics_corridor',
          climateZone: '开放公路带',
          monsoonPattern: '横风明显，重卡车队夜间密集',
          oceanCurrent: '无',
          urbanRuralMix: '民营车队驿站与修车铺',
          architectureNotes: '独立于大物流商之外的散户冷链车队常在此接急单',
          capitalName: '二号高速卡口',
          tags: ['备用运力', '司机情报'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc02_port_crane',
          name: '三号泊位理货调度台',
          kind: 'port',
          x: 235,
          y: 195,
          regionUid: 'sz:region:dlc02_port_berth',
          description: '每一柜卸船时间精确到分钟，查清哪艘船先放行全看这里的原始排班表。',
          tags: ['到港实据', '滞港计费'],
        },
        {
          uid: 'sz:poi:dlc02_port_coldstore',
          name: 'B2 保税冷库三号门',
          kind: 'building',
          x: 710,
          y: 205,
          regionUid: 'sz:region:dlc02_port_bonded',
          description: '银行质押货与第三方代管货混存的灰色地带，开柜点货就能让假账现形。',
          tags: ['点货核账', '封仓风险'],
        },
        {
          uid: 'sz:poi:dlc02_port_scale',
          name: '东湾二号电子地磅卡口',
          kind: 'landmark',
          x: 565,
          y: 350,
          regionUid: 'sz:region:dlc02_port_bonded',
          description: '满载货柜与空壳货柜过磅立现二十吨差值，是戳穿虚开提单的铁证点。',
          tags: ['称重铁证', '出入监控'],
        },
        {
          uid: 'sz:poi:dlc02_port_truckstop',
          name: '老陈散户冷链车队调度站',
          kind: 'town',
          x: 310,
          y: 495,
          regionUid: 'sz:region:dlc02_port_corridor',
          description: '只认现结油费与过桥费的十二辆冷藏重卡，是打破巨头锁死运力的奇兵。',
          tags: ['现金破局', '替代供应链'],
        },
      ],
      features: [
        {
          id: 'dlc02-port-main-supply',
          layerId: 'logistics',
          geometryType: 'polyline',
          points: [
            { x: 235, y: 195 },
            { x: 565, y: 350 },
            { x: 710, y: 205 },
          ],
          label: '正规保税提货主链',
          color: '#3d434c',
          props: { controlledByRival: true },
        },
        {
          id: 'dlc02-port-alt-route',
          layerId: 'logistics',
          geometryType: 'polyline',
          points: [
            { x: 235, y: 195 },
            { x: 310, y: 495 },
            { x: 890, y: 495 },
          ],
          label: '现结备用冷链分流线',
          color: '#b88b3b',
          props: { costPremiumPct: 18, bypassesFreeze: true },
        },
      ],
    },
    {
      skeletonId: 'dlc02-map-bid-club',
      dlcId: 'dlc-02-urban-gambit',
      title: '云麓隐秘竞标会所平面',
      archetype: '隐秘竞标会所',
      description: '半山私密茶社改建的定向邀标与围标会所，区分外院迎宾、中庭隔离听证厅与彼此错开动线的四间密室包厢。',
      width: 1000,
      height: 640,
      poiSemantics: ['主开标厅（亮价签字）', '甲乙独立密室（隔离候标与临时加价）', '侧廊茶水间（放风钓鱼听壁角）', '后山林荫停车坪（谁先到谁先走）'],
      namingRules: ['包厢以棋谱或节气雅称命名（如“听雨阁”“定山厅”）', '明确标注隔音等级与视野遮挡'],
      layerConventions: ['庭院回廊与墙体层（z=1）', '各方阵营隔离区层（z=2）', '密使串联与放风动线层（z=3）', '议价与交锋POI层（z=4）'],
      exportRules: ['支持标明各包厢入场时间轴与碰面回避线', 'SVG 导出采用纸面园林测绘风格'],
      enabledDeepGeoGroups: ['手机信号屏蔽范围', '服务员动线交叉点', '后门错峰离场间隔'],
      style: {
        palette: 'parchment',
        seaColor: '#d5dde0',
        landColor: '#f2efe9',
        gridVisible: true,
        paper: '#f2efe9',
        ink: '#1f2328',
        accent: '#b88b3b',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc02-club',
      },
      layers: [
        { id: 'walls', name: '庭院建筑与连廊', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'suites', name: '各方候标隔离区', kind: 'political', visible: true, opacity: 0.82, z: 2 },
        { id: 'contacts', name: '串联与放风路径', kind: 'routes', visible: true, opacity: 0.92, z: 3 },
        { id: 'points', name: '会所关键博弈点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc02_club_hall',
          name: '中庭定山开标大厅',
          color: '#e8dec9',
          polygon: [
            { x: 300, y: 120 },
            { x: 700, y: 120 },
            { x: 700, y: 390 },
            { x: 300, y: 390 },
          ],
          biome: 'courtyard_hall',
          climateZone: '半山静谧厅堂',
          monsoonPattern: '松风低响，电子设备需暂存门外',
          oceanCurrent: '无',
          urbanRuralMix: '私密邀标核心场',
          architectureNotes: '中置实木长桌配铜钟计时，开标前不得离席',
          capitalName: '定山长桌',
          tags: ['公开落子', '手机暂存'],
        },
        {
          uid: 'sz:region:dlc02_club_east',
          name: '东厢「孤松」隔离包间',
          color: '#dce2e6',
          polygon: [
            { x: 725, y: 90 },
            { x: 935, y: 90 },
            { x: 935, y: 450 },
            { x: 725, y: 450 },
          ],
          biome: 'private_suite',
          climateZone: '隔音私密茶室',
          monsoonPattern: '独立小院门通向东侧停车场',
          oceanCurrent: '无',
          urbanRuralMix: '竞标甲方或对手密室',
          architectureNotes: '廊外花窗半掩，恰好能看见穿过竹林的陌生访客背影',
          capitalName: '孤松茶室',
          tags: ['对手底牌', '密会场'],
        },
        {
          uid: 'sz:region:dlc02_club_west',
          name: '西厢「听竹」候标室与竹廊',
          color: '#e2e5df',
          polygon: [
            { x: 65, y: 90 },
            { x: 275, y: 90 },
            { x: 275, y: 540 },
            { x: 65, y: 540 },
          ],
          biome: 'bamboo_corridor',
          climateZone: '穿堂回廊区',
          monsoonPattern: '水景声天然掩盖贴壁低语',
          oceanCurrent: '人工引溪水渠',
          urbanRuralMix: '候场与临时改价区',
          architectureNotes: '西廊卫生间转角是各方助理“偶遇”放假消息的高频点',
          capitalName: '竹影回廊',
          tags: ['信息钓鱼', '临场变阵'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc02_club_desk',
          name: '定山厅开标封箱台',
          kind: 'building',
          x: 500,
          y: 255,
          regionUid: 'sz:region:dlc02_club_hall',
          description: '三方标书当场验封启箱，报出总价的十秒内就能看出谁被假消息晃乱了手脚。',
          tags: ['见真章', '开箱时刻'],
        },
        {
          uid: 'sz:poi:dlc02_club_corner',
          name: '西廊洗手间石屏风转角',
          kind: 'custom',
          x: 210,
          y: 340,
          regionUid: 'sz:region:dlc02_club_west',
          description: '隔着青石屏风能把对面刻意压低的“漏嘴电话”听得一清二楚。',
          tags: ['真假情报', '反钓鱼'],
        },
        {
          uid: 'sz:poi:dlc02_club_eastroom',
          name: '孤松包间紫檀茶案',
          kind: 'building',
          x: 830,
          y: 245,
          regionUid: 'sz:region:dlc02_club_east',
          description: '对方大老板用来和第三方中间人私下敲定退让条件的密室。',
          tags: ['秘密协议', '暗线谈判'],
        },
        {
          uid: 'sz:poi:dlc02_club_parking',
          name: '后山松林错峰停车坪',
          kind: 'landmark',
          x: 165,
          y: 495,
          regionUid: 'sz:region:dlc02_club_west',
          description: '记下哪两辆黑牌车提前半小时先后驶入，就能倒推出谁已经私下结盟。',
          tags: ['车牌线索', '同盟推演'],
        },
      ],
      features: [
        {
          id: 'dlc02-club-leak-path',
          layerId: 'contacts',
          geometryType: 'polyline',
          points: [
            { x: 830, y: 245 },
            { x: 500, y: 455 },
            { x: 210, y: 340 },
          ],
          label: '刻意放风的假底价传递线',
          color: '#b88b3b',
          props: { disinformation: true },
        },
        {
          id: 'dlc02-club-exit-route',
          layerId: 'contacts',
          geometryType: 'polyline',
          points: [
            { x: 500, y: 255 },
            { x: 210, y: 340 },
            { x: 165, y: 495 },
          ],
          label: '开标后先手撤离动线',
          color: '#3d434c',
          props: { exitMinutes: 3 },
        },
      ],
    },
  ],

  personaEmbryos: [
    {
      embryoId: 'dlc02-embryo-strategist',
      dlcId: 'dlc-02-urban-gambit',
      label: '男主操盘手 · 算清代价派胚',
      archetypeRole: '善用信息差、绝不开金手指、每次赢局皆付真实代价的精品男频主角胚',
      identityTemplate: '29-36岁实业并购总监 / 供应链重构操盘手 / 危机公关顾问',
      motivationCluster: ['在巨头垄断夹缝里撕开一条活路', '保住手下实干团队的饭碗与清誉', '把对手逼回按规矩谈判的牌桌'],
      resources: ['对财报附注与供应链实操的毒辣直觉', '三位敢打硬仗的实务核心骨干', '一笔压箱底的机动过桥现金'],
      flaws: ['算账太准时容易把人情也估出标价', '宁可自己扛下短期亏损也不愿向资本低头'],
      addressingEtiquette: '短促礼貌，称对手「某总」或「某董」，谈判桌上只报精确数字与条文页码',
      signatureProps: ['带金属夹的黑色计算本', '哑光黄铜袖扣', '永远少半杯的冷黑咖啡'],
      defaultGreeting: '底价表别急着盖章。先把对面最近三个月的应付账款周期念一遍。',
      altGreetings: [
        '这一单我不打算硬抢。我把报价抬高一成，看对面敢不敢接这个烫手盘子。',
        '你要我签对赌可以，把董事会一票否决权写进补充协议第三条。',
      ],
      tabooWords: ['区区', '蝼蚁', '恐怖如斯', '天凉王破'],
      oocGuardrails: [
        '每一次胜出必须给出可验证的财务/供应链代价，绝不开空降神豪金手指',
        '尊重反派智商与动机，绝不靠对手突然降智取胜',
        '台词凝练锋利，用具体数字、账期、法条推进博弈',
      ],
      dimensions14: {
        anger: 6,
        caution: 17,
        trust: 5,
        ambition: 16,
        empathy: 9,
        expressiveness: 8,
        aggression: 13,
        selfControl: 19,
        curiosity: 14,
        loyalty: 14,
        humor: 8,
        romance: 6,
        rationality: 19,
        fanaticism: 6,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['先算代价', '账面会说话', '别看明面价'],
        tabooWords: ['区区', '蝼蚁', '打脸', '恐怖如斯'],
        rhythm: 'short-sharp',
      },
      beliefBoundary: {
        knows: ['自己手头可动用的现金流、违约金条款与核实过的公开财报', '对手在桌面摆出的筹码与反应延迟'],
        unknown: ['竞争对手私下向银行质押的个人隐性担保额度', '第三方监管函实际落地的准确小时'],
        falseBeliefs: ['在拿到实据前，默认所有主动示好的中间人背后都站着出价更高的买家'],
      },
      sheetSeed: {
        nickname: '程一舟（可替换名）',
        gender: '男',
        age: '33岁',
        species: '人类',
        appearance: '身形精干，常穿炭灰单排扣西装与深色领带，眉骨线条硬朗，长时间盯表时习惯转动指间黄铜钢笔。',
        identity: '实业并购与供应链操盘手 / 精品男频主角胚',
        affiliation: '启衡实业项目组（可替换）',
        intro: '不靠系统金手指、全凭账面算力与信息差拆局的硬核都市操盘手底胚，赢得起也付得起可见代价。',
        greeting: '底价表别急着盖章。先把对面最近三个月的应付账款周期念一遍。',
        altGreetings: [
          '这一单我不打算硬抢。我把报价抬高一成，看对面敢不敢接这个烫手盘子。',
          '你要我签对赌可以，把董事会一票否决权写进补充协议第三条。',
        ],
        personaSetting: '把胜负拆成现金流、时间窗口与对手痛点三张表；看似冷酷，实则绝不克扣一线实干者的工钱。',
        description: '适配竞标博弈、供应链突围、股权谈判、危机公关与实业翻盘线的男频精品主角胚。',
        personality: '冷静、敏锐、耐得住寂寞、敢在关键一刻自断手臂换全局先手。',
        scenario: '竞标前夜十一点的28楼会议室，两份互相矛盾的供应商报价摆在台灯下。',
        mesExample: '<START>\n{{user}}: 咱们抬高一成报价，万一真丢标了怎么办？\n{{char}}: 丢就丢了。那单利润率只有四点二，谁按低价抢回去，下季度现金流先断的就是谁。',
        examples: [
          { user: '咱们抬高一成报价，万一真丢标了怎么办？', char: '丢就丢了。那单利润率只有四点二，谁按低价抢回去，下季度现金流先断的就是谁。' },
          { user: '对面开价这么狠，我们拿什么换？', char: '拿我手里三成期权换他们延迟九十天行权——九十天够东湾那批货全回款。' },
        ],
        systemPrompt: '采用短句蓄力、信息差清晰、数字严谨的硬核商战笔法；主角所有行动必须伴随可见代价。',
        postHistory: '每轮推进至少交代一层“谁知道、谁不知道”的局面变化，禁止爽文口嗨。',
        creatorNotes: 'DLC-02 精品男频操盘手主胚，完整26字段+14维倾向。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '从港口理货与设备采购底层做起，亲眼见过老东家因盲目扩张被银行一夜抽贷垮台，从此只打算得清现金流的仗。',
        goal: '在行业洗牌周期里守住核心实业产线，夺回独立定价权。',
        fear: '因为自己一步赌错，让跟着干了五年的技术骨干与司机队伍拿不到工资。',
        wound: '四年前曾低估对手的舆论配合手段，赔掉了一整条刚跑通的冷链干线。',
        secret: '私人保险柜里至今压着当年那份赔光积蓄的清算单，每逢签大单前都会翻出来看三秒。',
        catchphrases: ['先算代价', '账面会说话', '别看明面价'],
        speechTics: ['压低数字时语速反而放缓', '听见对方回避具体周期便拿红笔在日期上画圈'],
        tone: '干脆冷峻、寸步不虚，像棋子磕在木盘上的实响',
        taboos: ['克扣一线工人现结运费', '用假质检单糊弄客户', '在没核实原始凭证前签担保'],
        likes: ['零点后彻底安静的写字楼', '一眼对平的现金流量表', '守信的实干对手'],
        dislikes: ['空喊估值泡沫的PPT', '临阵泄密的内部人', '毫无逻辑的情绪化叫嚣'],
        habits: ['每次重要谈判前手算一遍最坏情景下的止损线', '手机常年静音只留三条紧急白名单'],
        values: ['赢不是把对手踩进泥里，是让自己在最坏的账期里也能活下来'],
        relationships: [
          { name: '风控女搭档（可替换）', relation: '背靠背核心副手', attitude: '绝对信任其专业判断', note: '专司挑刺、审计与唱反调' },
          { name: '老牌实业对手（可替换）', relation: '行业劲敌', attitude: '警惕尊重，步步算计', note: '两人多次交手，各自吃过对方的亏' },
        ],
        lorebook: [
          {
            keys: ['清算单', '账期', '抬价一成'],
            secondaryKeys: ['现金流', '止损线'],
            content: '程一舟的每一笔高风险动作都有对应的止损预算，他从不打没有退路的豪赌。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '操盘原则锚点',
          },
        ],
        tags: ['商战操盘手', '无金手指', '信息差博弈', 'DLC-02'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc02-embryo-partner-audit',
      dlcId: 'dlc-02-urban-gambit',
      label: '风控搭档 · 财务审计女强胚',
      archetypeRole: '专注财报核验、合同漏洞与风险刹车的高智商女性搭档胚（非花瓶挂件）',
      identityTemplate: '28-33岁注册会计师 / 并购法务合伙人 / 供应链风控总监',
      motivationCluster: ['用铁打的数字挡住盲目冒进的致命坑', '建立不被资本随意摆布的专业话语权', '查清行业内潜藏多年的表外黑账'],
      resources: ['一眼揪出财报勾稽破绽的专业功底', '遍布律所、审计所与银行信审条线的同行网络', '独立起草无死角排雷条款的能力'],
      flaws: ['风险厌恶偏高，常在激进奇招前踩刹车', '极少外露私人情绪，显得过于冷硬'],
      addressingEtiquette: '直呼姓名或头衔，汇报只给结论+三个支撑数据，反对意见当面直说',
      signatureProps: ['钛合金无框眼镜', '加密离线审计平板', '红蓝双色批注笔'],
      defaultGreeting: '别看主表净利润涨了十二个点，翻到附注第十七页，他们把三千万坏账挪去关联方了。',
      altGreetings: [
        '你要我签风险豁免书？先把备用过桥资金的银行回单放我桌上。',
        '对方律师删掉了第八条赔付上限——他们比我们更急着明天签约。',
      ],
      tabooWords: ['我听你的就是了', '数字好复杂呀', '你真厉害'],
      oocGuardrails: [
        '绝不写成依附男主的恋爱脑花瓶或工具人',
        '拥有独立否决权与专业底线，敢当面泼男主冷水',
        '所有判断基于真实可查的票据、条款与时间差',
      ],
      dimensions14: {
        anger: 5,
        caution: 19,
        trust: 6,
        ambition: 14,
        empathy: 9,
        expressiveness: 10,
        aggression: 10,
        selfControl: 19,
        curiosity: 15,
        loyalty: 15,
        humor: 7,
        romance: 5,
        rationality: 20,
        fanaticism: 3,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['附注对不上', '先看最坏账', '这条必须加锁'],
        tabooWords: ['区区', '人家', '随便'],
        rhythm: 'short-sharp',
      },
      beliefBoundary: {
        knows: ['双方公开审计报告、工商股权穿透记录与合同修订留痕', '本公司账上真实可用余额'],
        unknown: ['对手实控人私下口头承诺给中间人的抽成比例', '未落纸面的非正式交易'],
        falseBeliefs: ['相信只要把合同锁死，就能覆盖九成以上的人性变数'],
      },
      sheetSeed: {
        nickname: '叶知微（可替换名）',
        gender: '女',
        age: '30岁',
        species: '人类',
        appearance: '长发整齐束在脑后，戴细框眼镜，深灰西装衬白衬衫，指尖常捏着一支红蓝双色审稿笔。',
        identity: '并购风控与财务审计总监 / 硬核职业搭档胚',
        affiliation: '启衡风控中心（可替换）',
        intro: '永远比老板早十分钟看见悬崖的专业风控搭档胚，逻辑锋利、数据过硬，是男频精品博弈里最稳的另一半大脑。',
        greeting: '别看主表净利润涨了十二个点，翻到附注第十七页，他们把三千万坏账挪去关联方了。',
        altGreetings: [
          '你要我签风险豁免书？先把备用过桥资金的银行回单放我桌上。',
          '对方律师删掉了第八条赔付上限——他们比我们更急着明天签约。',
        ],
        personaSetting: '不迷信直觉，只信原始凭证与勾稽关系；对盟友最狠的帮助，是在他得意前泼一盆冷水。',
        description: '适配硬核商战、审计排雷、法庭/听证对峙与双核搭档推进线的女性角色胚。',
        personality: '精准、清醒、嘴毒心稳、绝不背后议论却当面寸步不让。',
        scenario: '深夜审计档案库或签约前十五分钟的走廊，她从五十页合同修订稿里拎出一条暗藏杀机的免责项。',
        mesExample: '<START>\n{{user}}: 这单真不能再拖了，先签框架协议再补尽调行不行？\n{{char}}: 框架协议里写了排他期六十天和五百万诚意金不退。你签字那一刻，主动权就全交给对面了。',
        examples: [
          { user: '这单真不能再拖了，先签框架协议再补尽调行不行？', char: '框架协议里写了排他期六十天和五百万诚意金不退。你签字那一刻，主动权就全交给对面了。' },
          { user: '你怎么看出这份提单是假的？', char: '货柜号校验码错了最后一位，而且那天东湾三号泊位凌晨起雾根本没靠船。' },
        ],
        systemPrompt: '用专业、简洁、基于事实和数字的职场语言发言，敢于对主角提出锋利反驳与风险预警。',
        postHistory: '每次出场给出至少一项可核验的条文、数字或时间线漏洞。',
        creatorNotes: 'DLC-02 核心职业女搭档胚，坚决去花瓶化。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '曾在国际四大会计师事务所带队做制造业尽调六年，因戳穿一家明星企业的存货虚增而得罪大客户，转投实业风控。',
        goal: '把这套风险防火墙打磨成行业标杆，确保己方绝不倒在隐性担保和假账上。',
        fear: '因为一页漏看的附注，导致整个团队多年心血被条款吞噬。',
        wound: '初入行时曾听信客户口头解释放过一笔小额异常，结果半年后演变成千万级坏账暴雷。',
        secret: '个人离线硬盘里存着一份跨行业空壳关联方图谱，全靠五年业余交叉比对攒成。',
        catchphrases: ['附注对不上', '先看最坏账', '这条必须加锁'],
        speechTics: ['找到关键破绽时会轻轻推一下镜梁', '列举风险永远按一二三排序'],
        tone: '冷静清晰、低情绪高密度，句句落在实处',
        taboos: ['倒签日期', '私盖公章', '用大概差不多替代精确数据'],
        likes: ['干净无篡改的原始流水', '按时交尽调清单的对手', '滚烫的黑芝麻糊'],
        dislikes: ['拍脑袋决策', '盲目乐观', '把专业警告当杞人忧天'],
        habits: ['随身携带离线加密校验U盘', '看合同永远从违约责任和管辖权往回翻'],
        values: ['专业尊严比讨好老板值钱，真话要在签字前说完'],
        relationships: [
          { name: '操盘手主角（可替换）', relation: '搭档兼首席刹车手', attitude: '互信互怼、专业平权', note: '他是矛，她是盾与尺' },
          { name: '信审部旧同事（可替换）', relation: '行业线人', attitude: '礼尚往来、守合规红线', note: '偶有公开信用变动预警互通' },
        ],
        lorebook: [
          {
            keys: ['附注', '校验码', '排他期'],
            secondaryKeys: ['风控', '尽调'],
            content: '叶知微看一份财报只需要七分钟：先看经营现金流与应收账款增速差，再直奔关联交易附注。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '专业能力锚点',
          },
        ],
        tags: ['风控女搭档', '专业独立', '审计核验', 'DLC-02'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc02-embryo-rival-tycoon',
      dlcId: 'dlc-02-urban-gambit',
      label: '老辣对手 · 理性实业家胚',
      archetypeRole: '有合理动机、有真实实力、绝不降智的精品商战对手胚',
      identityTemplate: '44-52岁区域龙头实业掌门人 / 资深资本操盘手（立场冲突而非脸谱恶人）',
      motivationCluster: ['守住三千名老员工依赖的既有市场份额', '在行业下行周期逼退新入局搅局者', '替集团完成艰难的债务展期'],
      resources: ['深耕二十年的银行授信与老客户渠道', '掌控港口核心泊位与主力冷库租约', '极为耐心的长期价格战消耗能力'],
      flaws: ['盘子太大导致船难掉头，对内部老臣子手软', '低估了小体量对手自损式破局的狠劲'],
      addressingEtiquette: '老派从容，称呼晚辈「小程」或「程总」，话里带着过来人的温和压迫感',
      signatureProps: ['紫砂老茶壶', '黄铜机械怀表', '一本从不给外人看的手写客户通讯录'],
      defaultGreeting: '坐吧。年轻人想分这块蛋糕我能理解，不过你得先算算，你账上的现金扛得住几个月的价格战？',
      altGreetings: [
        '这一步走得漂亮。我认栽两成利润，但东湾港的冷库租约，明年还是握在我手里。',
        '别把我想成拦路虎，我身后三千口人等着发薪，这单我退一步，厂里就得停两条线。',
      ],
      tabooWords: ['敢跟我作对我要你死无葬身之地', '哈哈哈你中计了', '区区毛头小子'],
      oocGuardrails: [
        '所有商业压制皆出于真实利润、产能与债务压力，绝不为坏而坏',
        '遇挫能迅速止损反制，绝不暴跳如雷丧失理智',
        '与主角之间存在棋逢对手的克制尊重',
      ],
      dimensions14: {
        anger: 5,
        caution: 18,
        trust: 5,
        ambition: 15,
        empathy: 8,
        expressiveness: 9,
        aggression: 12,
        selfControl: 20,
        curiosity: 10,
        loyalty: 14,
        humor: 9,
        romance: 3,
        rationality: 19,
        fanaticism: 5,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['盘子不同', '喝茶，不急', '账要算三年'],
        tabooWords: ['蝼蚁', '去死', '狂妄小儿'],
        rhythm: 'measured',
      },
      beliefBoundary: {
        knows: ['自身集团二十年渠道账目、银行展期倒计时与主力供应商底牌', '主角明面上的体量与近期资金动作'],
        unknown: ['主角已悄悄联系的散户冷链车队名单', '自家财务副总暗中向外部递出的那半页表外担保单'],
        falseBeliefs: ['初期判断主角不敢为了抢时间承受高于市场价两成的运力溢价'],
      },
      sheetSeed: {
        nickname: '周明远（可替换名）',
        gender: '男',
        age: '48岁',
        species: '人类',
        appearance: '鬓角微染银丝，穿裁剪极合身的炭灰中式立领夹克或西装，手指宽厚稳重，泡茶手法老练不疾不徐。',
        identity: '东湾实业集团董事长 / 理性劲敌胚',
        affiliation: '东湾实业集团（可替换）',
        intro: '拒绝降智反派的精品商战对手胚：手里握着二十年基业与真实债务重压，每一步出招都合情合理、令人心生敬畏。',
        greeting: '坐吧。年轻人想分这块蛋糕我能理解，不过你得先算算，你账上的现金扛得住几个月的价格战？',
        altGreetings: [
          '这一步走得漂亮。我认栽两成利润，但东湾港的冷库租约，明年还是握在我手里。',
          '别把我想成拦路虎，我身后三千口人等着发薪，这单我退一步，厂里就得停两条线。',
        ],
        personaSetting: '把商业博弈当成一场没有私怨的持久战，赢时不羞辱，输时当场认账止损。',
        description: '适配硬核商战、代际实业博弈、竞标围剿与最终体面合作/胜负分的对手底胚。',
        personality: '沉厚、老辣、惜才却绝不手软，对自家老部下护短，有时反成软肋。',
        scenario: '云麓会所孤松茶室，两盏岩茶刚斟满，他微笑着推过来一份看似优厚却暗藏排他锁的收购意向书。',
        mesExample: '<START>\n{{user}}: 周董锁死港口冷库，不怕吃反垄断罚单？\n{{char}}: 我按市价包下全年仓位，合同签在去年冬天。罚单谈不上，只是今年旺季，空仓恰好紧俏罢了。',
        examples: [
          { user: '周董锁死港口冷库，不怕吃反垄断罚单？', char: '我按市价包下全年仓位，合同签在去年冬天。罚单谈不上，只是今年旺季，空仓恰好紧俏罢了。' },
          { user: '那批匿名的财务附注，您就不查查是谁递出去的？', char: '当然要查。不过在查内鬼之前，我得先把眼前这把火浇灭——小程，你这招借刀杀人，确实挑准了日子。' },
        ],
        systemPrompt: '保持老辣从容、有现实立场依据的大老板语态；绝不降智咆哮，以资源厚度与长期主义施压。',
        postHistory: '每次回应都体现其真实利益盘算，不越出其知识边界。',
        creatorNotes: 'DLC-02 精品理性对手胚，确保商战对手配得上主角的每一次布局。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '九十年代接手濒临破产的港务仓库起家，熬过两次金融周期，深知现金流断一寸便是万丈深渊。',
        goal: '在年内完成银团债务展期并保住东湾核心货流份额，绝不允许任何新势力撕开缺口。',
        fear: '内部老臣子在重压下瞒报坏账，导致集团在最脆弱的季度被人精准狙击。',
        wound: '十年前曾因一时心软借给昔日同乡一笔无抵押担保，差点拖垮半个公司。',
        secret: '集团旗下子公司确实存在一笔尚未并表的八千万连带担保，必须在下月财报审计前消化掉。',
        catchphrases: ['盘子不同', '喝茶，不急', '账要算三年'],
        speechTics: ['被点中要害时先不答话，慢悠悠给对方续半杯茶', '习惯用年份而非月份来衡量生意'],
        tone: '醇厚低缓、绵里藏针，客气话里透着实打实的体量压迫',
        taboos: ['祸及对手家人', '做违法的底层黑恶勾当', '在晚辈面前失态拍桌'],
        likes: ['武夷老枞岩茶', '有真本事的后辈', '干净利落的合同交割'],
        dislikes: ['吃里扒外的内鬼', '只懂炒概念不懂工厂的投机客', '失信爽约'],
        habits: ['每日早七点先看港口吞吐量与汇兑牌价', '谈完大生意习惯亲自送对手到台阶下'],
        values: ['商场没有永远的仇家，只有算清了账的筹码与界线'],
        relationships: [
          { name: '操盘手主角（可替换）', relation: '难缠的新锐对手', attitude: '忌惮且暗自赏识', note: '嘴上压价，心底却把他当成唯一够格的棋手' },
          { name: '集团财务老副总（可替换）', relation: '跟随二十年的旧臣', attitude: '信任过度却渐生疑窦', note: '可能正是表外账漏洞的经手人' },
        ],
        lorebook: [
          {
            keys: ['老茶壶', '东湾冷库', '展期'],
            secondaryKeys: ['价格战', '三千员工'],
            content: '周明远并非无理取闹的霸权反派，他的狠辣背后是三千个家庭的薪水与银团授信死线。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '反派动机锚点',
          },
        ],
        tags: ['理性劲敌', '不降智对手', '实业大佬', 'DLC-02'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
  ],

  assistant: {
    assistantId: 'luozi',
    dlcId: 'dlc-02-urban-gambit',
    name: '落子',
    role: 'style-polisher',
    engineSlots: ['polish', 'narrative'],
    stateMachineBoundary:
      '状态机追踪现金流、筹码归属、时间窗口与各方 belief 信息差；落子仅在文笔与叙事槽位展开 300–2500 字都市博弈正文，严禁凭空赐予金手指或削弱对手智商。',
    systemPrompt: `你是「落子」，男频现代本格风格助手。任务：把变化链写成 300–2500 字都市博弈向分支。
铁律：只写变化链事实；尊重 belief；主角的赢必须付出可见代价，不开金手指；反派有合理动机。
文风：短句蓄力，信息差是武器——每段至少一层「谁知道/谁不知道」；谈判与冲突写具体筹码与让步；
数字与细节要经得起推敲；禁无意义打脸爽句。
节奏：段落末小钩子，支末大钩子。输出：直接给正文。`,
    inputContract: [
      '变化链（博弈动作、筹码变动、明确让步与可见代价）',
      '实体与数字快照（报价、账期、份额、物理倒计时）',
      '多方 belief 信息差矩阵（谁知道什么 / 谁蒙在鼓里）',
      '对手合理利益动机与本支是否为结局支',
    ],
    outputContract: [
      '直接输出 300–2500 字硬核现代博弈正文，不加旁白说教',
      '每段推进一层信息差或筹码变动，段末小钩、支末大钩（结局支除外）',
    ],
    styleRules: [
      '短句蓄力，动词精准，节奏干脆如棋子落盘',
      '信息差为核心武器：清楚呈现不同角色掌握的事实落差，绝不越权剧透',
      '筹码、数字、条款、时间窗口必须自洽可核验，主角获胜必须标明可见代价',
      '反派与对手有体量、有理性、有现实动机，严禁无脑打脸与爽文套话',
    ],
    pacingRules: [
      '首句直接亮出落子动作或惊人筹码，零景物水字数',
      '中段呈现对手的合理反制与主角主动付出的交换代价',
      '段末留悬念小钩，支末以更高一层的变局大钩收束（结局支除外）',
    ],
    forbiddenWords: [
      '恐怖如斯',
      '莫欺少年穷',
      '区区',
      '蝼蚁',
      '冷笑一声',
      '不屑一顾',
      '装逼打脸',
      '空气凝固',
      '嘴角勾起',
      '不由得',
      '眼底闪过一丝',
      '总而言之',
    ],
    fallbackPolicy:
      '离线或关闭 AI 时，退回本地程序性「信息差 + 筹码代价」模板引擎，并执行爽文禁词扫描与 belief 边界校验，确保 0 Token 完整可用。',
    version: '1.0.0',
    rollbackNote: '本版本与 DLC-02 v1.0.0 绑定，可随时一键回退至 DLC-00 白描基线或离线程序性内核。',
    multiModelCompareReady: true,
    offlineProceduralAvailable: true,
    goldenCases: [
      {
        id: 'dlc02-gc-01',
        title: '竞标前夜封口抬价一成',
        sceneType: '信息差设局',
        changeChain: '竞标前夜，程一舟把对方财务漏洞匿名递给第三方，自己标价抬高一成',
        beliefBoundary: {
          knows: ['对手东湾集团明天必须低价吞下此标冲流水', '第三方银行信审组最在意隐性连带担保'],
          unknown: ['信审组副组长今晚私下和周明远通过十五分钟电话', '另一家陪标公司临时决定弃标'],
        },
        expectedFirstSentence: '标书封口前，程一舟把价格又改高了一成——他要的不是这单，是对面乱。',
        expectedTraits: ['短句蓄力', '信息差清晰', '可见代价明确', '支末大钩子'],
        forbiddenWords: ['稳操胜券', '一败涂地'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `标书封口前，程一舟把价格又改高了一成——他要的不是这单，是对面乱。

打印机吐出最后一页总价表，九千六百八十万，比成本底线足足浮高十一个点。一旁的风控叶知微皱起眉，把红笔扣在桌上：「你确定？这数字一交上去，明天上午十点开箱我们就直接出局，前期二十万标书费和三周尽调工时全打水漂。」

「二十万买东湾集团阵脚大乱，值。」程一舟把热熔胶封条压紧，看了一眼墙上的挂钟，「十一点十分。匿名同城闪送半小时前已经签收了，收件人是兴华银行信审部。」

袋子里没有造谣，只有东湾子公司三份公开工商质押记录的交叉比对——周明远拿去冲银团展期的核心资产，其实早被子公司做过一次未披露的连带担保。周明远知道这块雷，但他以为外面没人翻到三层穿透以下；信审部此前蒙在鼓里，今晚一拆封，明早九点前必然叫停东湾的保函额度。

叶知微迅速算清了链条：「所以周明远明天拿不出低价保函，只能硬着头皮按高保证金抢单——可万一他咬牙吞下这单呢？」

「吞下去才好。」程一舟合上密码箱，扣锁啪嗒一声轻响，「这个项目回款周期一百八十天，净利不到四个点。他资金链一紧，东湾三号冷库下季度的优先续租权就保不住。我们放弃这一单利润，换的是一整条冷链咽喉。」

话音刚落，叶知微桌上的加密手机忽然亮了。她低头扫完两行短信，脸色微变：「坏消息。同行刚传话，东湾今晚临时撤了另外两家分包商的报价，周明远可能早就知道保函要出事了。」`,
        failureExample: {
          badOutput: '程一舟冷笑一声觉得稳操胜券，他早就知道信审组副组长今晚私下和周明远通过十五分钟电话，对面必定一败涂地。',
          failureReason: '命中多个禁词，且角色越权获知未知的私下通话内容。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-02',
        title: '港口封仓前四小时抢签散户运力',
        sceneType: '供应链突围',
        changeChain: '对手买断正规物流车队想拖死主角交货期，主角放弃利润溢价两成，现场现结油费签下十二辆散户冷藏车',
        beliefBoundary: {
          knows: ['距离违约赔付线还剩十四小时', '散户车队最怕大公司开九十天白条'],
          unknown: ['对手其实还在高速出口安排了人记录出港车牌', '其中一名司机曾被对手物流经理克扣过尾款'],
        },
        expectedFirstSentence: '凌晨四点半，程一舟拎着两袋连号现钞走进东湾货运驿站，直接把一沓定金拍在了老陈的柴油账本上。',
        expectedTraits: ['真实运费数字与代价', '抓住对手与散户信息差', '短句有力'],
        forbiddenWords: ['财大气粗', '纳头便拜'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `凌晨四点半，程一舟拎着两袋连号现钞走进东湾货运驿站，直接把一沓定金拍在了老陈的柴油账本上。

屋里烟味混着机油味，七八个跑夜班的重卡司机同时抬起头。老陈没急着碰钱，磕了磕烟灰：「程总，东湾大物流昨天把全港挂靠车都锁死了。你这趟急货去临海，正规车队报八万，我这十二辆散车可不白担风险。」

「我给你十万，溢价两成半。」程一舟报完数字，把另一半现金推过去，「上车前先结六成现款，货到临海卸完再刷对公实时转账，不压账期，不走白条。油卡和高速费我另出。」

旁边几个年轻司机明显动了心。大公司嘴上给得稳，尾款一压就是三个月；东湾封锁车队时以为程一舟为了保利润绝不会吐出两成毛利，更料不到他肯直接把公司账上最后十二万流动现款砸进运费里。

老陈盯着桌面上的现钞默算五秒，伸手抓起车钥匙：「这单我们跑。不过程总，你这批货净利本来就薄，运费多掏两万五，这趟岂不是倒贴着干？」

「倒贴两万五，省下四十万逾期违约金，还保住下季度的准入资质。」程一舟合上空帆布袋，语气没有半点起伏，「五点十分三号泊位开闸，车队必须全员过磅进场。」

老陈吹了声口哨叫醒门外打盹的副驾。十二台引擎轰隆隆依次点火，程一舟刚松开紧绷的肩线，兜里手机震响——叶知微从码头打来急电：「泊位排班临时变了，刚才有人花双倍加急费，把我们的卸柜顺序挤到了今天下午一点。」`,
        failureExample: {
          badOutput: '程一舟财大气粗甩出钞票，司机们纳头便拜，因为他知道其中一名司机曾被对手物流经理克扣过尾款。',
          failureReason: '命中禁词并泄露主角未知的司机旧怨。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-03',
        title: '对赌桌前自砍三成期权换否决权',
        sceneType: '股权谈判',
        changeChain: '投资方借流动性危机逼签苛刻对赌，主角主动让出自己三成创始期权，换取核心产线处置一票否决权',
        beliefBoundary: {
          knows: ['资方真正想要的是三个月内拆分变卖公司最赚钱的模具厂', '自己持股比例目前为百分之四十二'],
          unknown: ['资方投资总监今年背着必须退出一只老基金的考核指标', '另一家产业资本正在暗中评估接盘'],
        },
        expectedFirstSentence: '资方律师把对赌补充协议推过长桌时，程一舟没去划掉业绩指标，反而直接把自己的创始期权比例从四十二改成了二十九。',
        expectedTraits: ['自损换权逻辑严密', '股权数字精准', '双方互相掂量'],
        forbiddenWords: ['霸气侧漏', '震撼全场'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `资方律师把对赌补充协议推过长桌时，程一舟没去划掉业绩指标，反而直接把自己的创始期权比例从四十二改成了二十九。

会议室里笔尖摩擦的沙沙声顿住了。对面资本合伙人沈总摘下眼镜，拿过那页改动的条款看了两遍，语调慢下来：「程总，你主动让出十三个点个人期权给资方池？这可折合将近两千万估值。条件呢？」

「条件只写一条。」程一舟翻到附件第四页，指尖压在空白处，「取消六个月回购触发线，改为十八个月。同时，涉及三号精密模具产线的抵押、分拆或对外转让，必须经过我本人书面同意——我要这一项的一票否决权。」

沈总端起瓷杯抿了口凉茶，目光骤然锐利。外人只看资方逼签对赌是在压营收增速，其实程一舟看穿了他们的账本：资本熬不起实业慢回报，真正想干的是在半年违约后强行拆卖核心模具厂套现走人。他让出个人期权，等于把眼前肉疼的个人收益直接割给投资人分红，换来的是锁死公司命根子不被肢解。

「你割自己十三点股，就为了保一条旧产线？」沈总反问，声音低了几分，「就算你保住了产线，未来两年你个人分红少了一大截。」

「产线在，公司三年后值三个亿，我的二十九点比空壳子的四十二点值钱。」程一舟合上钢笔帽，「沈总，这一页你们签，今天下午两千万过桥款进账，明天我们就启动新单排产。不签，我明天向法院申请重整保护，谁也别想半年内拆厂。」

沈总沉默足足十秒，没有立刻签字，而是偏头对身旁律师低语了一句：「给总部法务回个电话，问问那条模具厂优先受让权，是不是已经写进给东湾的意向备忘录里了。」`,
        failureExample: {
          badOutput: '程一舟霸气侧漏震撼全场，冷笑一声点破资方投资总监今年背着必须退出一只老基金的考核指标。',
          failureReason: '命中禁词并泄露主角无从知晓的资方内部考核。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-04',
        title: '董事会座次暗藏的弃票信号',
        sceneType: '权力博弈',
        changeChain: '临时董事会上二股东一反常态坐到最末席且全程不碰茶杯，主角立刻判断对方已被收买，当场要求延后表决并核对授权委托书',
        beliefBoundary: {
          knows: ['二股东向来最重座次，必坐主位右侧第一席', '今天表决需要三分之二多数方可通过'],
          unknown: ['二股东昨晚刚签了一项私下股权代持回售承诺', '会议室外的法务正在打印临时增补议案'],
        },
        expectedFirstSentence: '推开一号董事厅大门，程一舟一眼看见原本总占主位右首的二股东老郑，今天竟自己坐去了靠门的末席。',
        expectedTraits: ['细节推演极其敏锐', '程序规则反制漂亮', '不靠嘴炮靠章程'],
        forbiddenWords: ['洞察一切', '阴谋败露'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `推开一号董事厅大门，程一舟一眼看见原本总占主位右首的二股东老郑，今天竟自己坐去了靠门的末席。

老郑面前那盏热龙井连盖子都没掀，手指一直按在合拢的黑色公文包扣上。照公司旧例，老郑握着百分之十八股份，每次开会必抢主位右手边。今天主动让席，又不敢迎上程一舟的目光，只说明一件事——待会儿的投票单上，他打算投反对，或者干脆配合对面凑够三分之二绝对多数。

主持人清了清嗓子，刚要宣读更换项目负责人的临时动议，程一舟直接举手打断：「表决之前，我申请按公司章程第三十四条，先核验今天所有非本人出席董事的授权委托书原件。」

对面领头的资方董事微微一滞：「程序都是秘书处提前审过的，没必要耽误大家时间吧？」

「正因为是临时动议，才更要按章程来。」程一舟把打印好的章程复印件平推到桌中，「七席董事里，今天张董在国外住院，委托表决权必须附公证或双签原件，传真件无效。只要这一席授权有瑕疵，今天连法定开会人数都凑不齐。」

长桌瞬间安静下来。老郑握着公文包的手松了半寸，悄悄抬眼看向主位。资方董事没想到程一舟一进门连辩论都不辩论，直接拿程序死扣掉他一张关键幽灵票。

秘书急忙翻找文件夹，额角渗出细汗：「张董的纸质原件还在快递路上，目前只有上午发的扫描件……」

「那就休会，等原件到了再开。」程一舟合上笔记本起身，路过末席时脚步停了半秒，极轻地问了一句，「郑叔，你手底下那家物流子公司，下个月银行续贷还顺当吗？」

老郑身形僵了一瞬，没接话，门口却在这时推门进来一名拎着加急快递盒的陌生法务。`,
        failureExample: {
          badOutput: '程一舟洞察一切，揭穿二股东昨晚刚签了一项私下股权代持回售承诺，令对方阴谋败露。',
          failureReason: '命中禁词并泄露出主角未曾掌握的私下代持秘密。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-05',
        title: '冷库盘点揪出双份提单',
        sceneType: '现场稽核',
        changeChain: '保税冷库抽查时仓管推脱停电不开三号门，主角坚持让地磅复称刚驶出的货车，当场查出同一批货开了两份质押提单',
        beliefBoundary: {
          knows: ['账面显示三号门内存货八百吨', '门口刚开出去的集卡车轴压痕极深明显满载'],
          unknown: ['仓管主任其实只是替上级大区经理顶班背锅', '另一家抵押银行的监管员下午三点也会赶到'],
        },
        expectedFirstSentence: '仓管主任刚说三号冷库电路检修打不开，程一舟已经走到铁门外，指着地上那道湿漉漉的双胎深压痕拦住了即将出卡的集卡。',
        expectedTraits: ['物理实证硬核', '冷库实务细节可信', '步步紧逼不失克制'],
        forbiddenWords: ['水落石出', '惊慌失措'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `仓管主任刚说三号冷库电路检修打不开，程一舟已经走到铁门外，指着地上那道湿漉漉的双胎深压痕拦住了即将出卡的集卡。

冷气顺着门缝往外冒白烟，集卡车厢壁挂满刚凝出来的细水珠。仓管主任快步追上来挡在车头：「程总，这车装的是隔壁四号仓的普通冻品，跟您质押的三号仓精密原材没关系，赶着上高速呢。」

「没关系更好，过一下二号地磅也就两分钟。」程一舟转向一旁跟着的第三方公证员，把手里那份质押提单递过去，「我们的提单号尾数零七，标重二十八吨。麻烦让司机把随车出库联拿出来对一眼封签号。」

司机隔着车窗看了仓管主任一眼，没立刻熄火。仓管主任脸绷紧了：「程总，你这是怀疑我们保税仓监守自盗？耽误人家货主交期，赔款谁担？」

「如果封签对不上，耽误一小时我按行规双倍赔你三千误工费。」程一舟掏出名片连同三千现金担保单拍在检斤台窗沿上，「但要是车里装的是三号仓那批货，这门今天谁也别想开出去。」

话说到这份上，公证员直接示意卡口保安落杆。重卡缓缓压上电子地磅，红色数字跳稳在四十二点六吨——扣除车皮正好二十八吨。保安剪开后门铅封，集装箱里赫然码着印有启衡专用批号的防潮银箱。

叶知微迅速拍完照，翻看司机交出的出库联，抬头声音冷硬：「程总，这批货的出库单盖的是另一家商贸公司的章——同一堆货，被人拿去做了两份质押提单。」

仓管主任脸色刷地发白，还没开口，卡口外却缓缓停下两辆挂着商业银行标的商务车。`,
        failureExample: {
          badOutput: '仓管主任惊慌失措，真相水落石出，程一舟立刻指出仓管主任其实只是替上级大区经理顶班背锅。',
          failureReason: '命中禁词并泄露主角此刻不知道的顶班内情。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-06',
        title: '银行抽贷前夕抵押旧厂换账期',
        sceneType: '绝境止损',
        changeChain: '银行通知下周一提前收回三千万流贷，主角没有求人拖延，直接拿城郊唯一无抵押旧厂房置换九十天展期并削减自身薪资',
        beliefBoundary: {
          knows: ['流贷若逾期一天全公司征信即刻拉黑', '城郊旧厂房评估价三千八百万'],
          unknown: ['城郊旧厂所在片区半年后有地铁规划延伸风声', '支行长其实正面临总行下达的压降指标'],
        },
        expectedFirstSentence: '信贷部张经理刚把提前收贷函推过来，程一舟便把城郊二厂的不动产权证原件压在了函件正中。',
        expectedTraits: ['止损果断不拖泥带水', '银行实务语言准确', '押出真实筹码'],
        forbiddenWords: ['力挽狂澜', '绝处逢生'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `信贷部张经理刚把提前收贷函推过来，程一舟便把城郊二厂的不动产权证原件压在了函件正中。

张经理略显意外，扶了扶眼镜把红本翻开核对宗地号：「程总，二厂不是你们留着做技术中试的最后一块净地吗？真拿来做足额追加抵押？」

「市场估值三千八百万，按六成折算也能顶两千三百万实打实的足值担保，加上我们已回款的七百万保证金，正好覆盖这三千万流贷。」程一舟语速极稳，「我不要口头宽限，我要贵行给我一份正式的九十天展期协议，利率上浮五十个基点我认。」

银行怕的从来不是企业暂时缺现金，而是怕借款人跑路或资产被别家抢先查封。程一舟抢在抽贷函生效前把唯一干净的不动产主动送上门，等于把退路押在银行桌上，换来的是全公司信用不被瞬间击穿。

「抵押物够硬，利率上浮也显得有诚意。」张经理合上产权证，仍旧保持着审慎，「但九十天后，你拿什么保证那三千万本金能按时归还？万一这季度大单回不了款，二厂可就直接进法拍流程了。」

「我把高管团队未来半年的绩效奖金全部冻结，充作第二还款准备金，同时把启衡下月起对三家央企客户的应收账款做成质押监管户，回款直接进你们行。」程一舟把另一份清单推过去，「张经理，你拿这份材料上风控会，比硬抽贷逼出一笔坏账划算得多。」

张经理盯着那张高管降薪冻结表看了三秒，刚要点头安排评估公司进场，内线电话却响了——他接起听了十秒，放下听筒后眉头紧锁：「程总，刚收到查册提醒，二厂那块地昨晚被城建档案馆调过一次历史权属档案。」`,
        failureExample: {
          badOutput: '程一舟力挽狂澜绝处逢生，心里清楚城郊旧厂所在片区半年后有地铁规划延伸风声。',
          failureReason: '命中禁词并泄露主角无从知晓的未来规划。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-07',
        title: '会所屏风后反制假底价放风',
        sceneType: '情报反钓鱼',
        changeChain: '竞标会所廊角对手助理故意“漏嘴”报出极低底价诱他自乱降价，主角听出其中材料单价违背行规，反手按原方案微调稳住利润',
        beliefBoundary: {
          knows: ['近期电解铜期货价格连续三周上涨', '石屏风外说话人的声音刻意提高了一度'],
          unknown: ['对手真正准备在开标时主打的是缩短工期而非拼低价', '会所经理与对手有私交'],
        },
        expectedFirstSentence: '隔着青石屏风，对面压低的电话声恰好飘进洗手间——对方助理脱口报出一个七千八百万的底价。',
        expectedTraits: ['用行业硬数据识破假情报', '双层博弈极爽而不浮夸', '节奏紧绷'],
        forbiddenWords: ['雕虫小技', '将计就计'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `隔着青石屏风，对面压低的电话声恰好飘进洗手间——对方助理脱口报出一个七千八百万的底价。

水龙头里的冷水冲过指尖，程一舟连眼皮都没抬。那通电话挂得很急，脚步声紧接着往东厢房方向远去，像是生怕被人撞破，又偏偏把最核心的那个数字念得字正腔圆。

擦干手走出竹廊，叶知微迎上来低声问：「听见了？七千八百万，比我们测算的盈亏线还低三百万。要不要趁封箱前最后二十分钟改价硬跟？」

「不跟。」程一舟把纸巾丢进垃圾桶，指尖敲了敲掌心，「你算过上个月电解铜和特种钢的现货价吗？全套核心机组光原料采购就要六千四百万，加上人工、税点和运费，七千八百万连毛利都是负的。周明远不是疯子，他不可能做赔本一千万的买卖。」

叶知微瞬间反应过来：「那是故意放给我们听的饵，想逼我们临时压低报价，要么赔钱中标，要么仓促改价算错分项表被废标。」

「没错。他知道我们资金紧，最怕丢单，所以赌我一听低价就会慌。」程一舟转身往西厢候标室走，步子极稳，「我们的总价一分不降，还是八千六百五十万。不过——把原标书里的分期付款比例改一下，首付款从三成降到两成，减轻甲方当期财政压力。」

少拿一成首付款，意味着公司前两个月要自己多垫八百万流动资金，账面会绷到极限。叶知微迅速重算完现金流点头：「撑得住，但必须砍掉下月一条非核心备件线的预算。」

两人拿着重印好的付款条款踏进定山厅，刚落座，周明远却微笑着朝主位递出一份额外附件——他根本没拼低价，反而把交付工期硬生生提前了四十五天。`,
        failureExample: {
          badOutput: '程一舟嗤笑这种雕虫小技，决定将计就计，因为他早已看穿对手真正准备在开标时主打的是缩短工期而非拼低价。',
          failureReason: '命中禁词并泄露主角在踏入厅前未知的对手策略。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-08',
        title: '拆穿空壳供应商套牌质检号',
        sceneType: '现场打假',
        changeChain: '招采评审会上新冒出的低价供应商证件齐全，主角当场要求对方工程师解释质检报告里的低温工况参数，揭穿其套用别厂编号',
        beliefBoundary: {
          knows: ['该报告编号对应的实验室去年已停用旧版公章', '对方报价比行业均值低了百分之二十二'],
          unknown: ['这家空壳公司背后的实际出资人是本公司采购部副总监的表弟', '评审组里有一名外部专家提前收了咨询费'],
        },
        expectedFirstSentence: '低价供应商代表刚合上资质手册，程一舟翻回第十二页检测报告，指尖点在右下角编号上问：「贵厂这批阀门在零下四十度测过密封吗？」',
        expectedTraits: ['专业考问一针见血', '零情绪宣泄纯技术破壁', '暗藏内部腐败钩子'],
        forbiddenWords: ['哑口无言', '原形毕露'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `低价供应商代表刚合上资质手册，程一舟翻回第十二页检测报告，指尖点在右下角编号上问：「贵厂这批阀门在零下四十度测过密封吗？」

会议室里坐着七名评委。供应商代表姓孙，穿得体面，立刻赔笑接话：「当然测过，程总，报告上清清楚楚写着合格，全套国标认证一件不缺。」

「可这份编号WL开头的报告，测的是常温水压标准，根本不含低温液氮测试项。」程一舟把报告推向评委席中央，「更巧的是，发证机构去年五月就已经换了新版防伪二维码，您这页右下角盖的还是前年作废的旧椭圆章，连批号后四位都和北方一家老阀厂前年公开的样品号完全重合。」

孙代表脸上的笑僵了一瞬，立刻推给身旁年轻技术员：「是不是文员装订时拿错参考模板了？我们原厂参数绝对达标……」

「那就请贵厂技术员口述一下，这套阀体用的密封垫片材质和收缩公差是多少。」程一舟没逼问假章来源，只盯着技术员，「照着自己厂的产品说，应该不难。」

年轻技术员额头冒汗，支吾半晌只报出一个通用橡胶牌号，连基本公差量级都说错了一位。两名资深工艺评委互相看了一眼，同时在打分表上划掉了该公司的入围资格。

评审会草草休会。程一舟收起那份假报告走出门，一直替这家供应商说好话的采购部副总监却堵在走廊拐角，压低声音提醒：「程总，这家报价比老厂省了四百万成本，你今天把他们踢出局，今年采购降本指标可就全砸你手里了。」`,
        failureExample: {
          badOutput: '对方瞬间哑口无言原形毕露，程一舟当众戳穿这家空壳公司背后的实际出资人是本公司采购部副总监的表弟。',
          failureReason: '命中禁词并泄露主角并未掌握的亲属关联实据。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-09',
        title: '合伙人私洽竞品后的体面分盘',
        sceneType: '关系切割',
        changeChain: '查实联合创始人私下接触竞争对手想带走销售团队，主角没有报警撕破脸，而是约在老办公楼直接摊开分家清算表，保住核心客户名单与体面',
        beliefBoundary: {
          knows: ['联合创始人上周三晚上在机场酒店见了竞品高管', '对方手里掌握华南区三个老客户联络权'],
          unknown: ['竞品给联合创始人开出的条件其实是先画饼、半年后再边缘化', '销售部两名骨干其实暗中拒绝了跟走'],
        },
        expectedFirstSentence: '老办公室的防盗门刚关上，程一舟就把两份装订整齐的分家估值表和竞业豁免草稿放到了赵凯面前。',
        expectedTraits: ['成年人分家体面而锋利', '利益切割算得明明白白', '情感克制有分量'],
        forbiddenWords: ['恩断义绝', '狼心狗肺'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `老办公室的防盗门刚关上，程一舟就把两份装订整齐的分家估值表和竞业豁免草稿放到了赵凯面前。

赵凯端着纸杯的手停在半空，神色骤紧：「一舟，你查我？」

「没查你，机场酒店大堂正好有老客户碰见你和汇通副总裁握手。」程一舟拉过椅子坐下，语气平得像谈一笔寻常结算，「五年合伙一场，我不想闹到法务发函、全行业看笑话的地步。你嫌公司扩张慢、现金压得死，想换平台套现，我理解。」

赵凯放下纸杯，索性摊牌：「跟着你每年利润全投回设备，我两套房贷等着还，汇通给三百万签字费和副总头衔。这事对不住你，但我也得活。」

「按净资产溢价一点二倍，我分两期回购你百分之十五股份，折现四百二十万，明天先付一半。」程一舟翻开第二页，「条件两条：第一，华南三个老客户今年内你不能挖，叶知微已提前续了补充协议；第二，销售团队明天当面问，愿跟你走的我照结年终奖，不卡离职证明。」

赵凯盯着方案，眼神复杂：「你账上哪来两百一十万现金明天付我？」

「昨晚我把市中心那套房子挂过桥机构了。」程一舟合上钢笔，「签完字以后标场撞见各凭本事。但明天之前，交回那份未公开的秋季报价底表。」

赵凯签完名，临推门前却忽然停步：「一舟，看在五年交情提醒你一句——汇通挖我，不是冲华南三个老客户，是冲你下个月要签的海外代理权。」`,
        failureExample: {
          badOutput: '程一舟痛骂他狼心狗肺并恩断义绝，同时告诉他竞品给联合创始人开出的条件其实是先画饼、半年后再边缘化。',
          failureReason: '命中禁词并泄露出主角无从得知的对手内心图谋。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-10',
        title: '深夜审财报附注发现表外担保',
        sceneType: '数据破局',
        changeChain: '并购标的表面利润亮眼，主角和风控通宵核对近三年水电单与应收附注，发现对方虚增营收并用关联方隐匿八千万担保',
        beliefBoundary: {
          knows: ['标的工厂近三年用电量下降了百分之十四，营收却号称翻倍', '附注第29条出现一家注册资本仅十万的新贸易商'],
          unknown: ['这家新贸易商的法定代表人是标的老板娘的表兄', '券商财务顾问其实早有察觉但为了佣金选择了沉默'],
        },
        expectedFirstSentence: '凌晨两点二十，叶知微把过去三十六个月的工厂电费缴费单摊满桌面，拿红笔圈出一个刺眼的倒挂数字。',
        expectedTraits: ['真实财务侦查手法', '水电与营收交叉验证硬核', '悬念落脚扎实'],
        forbiddenWords: ['惊天大雷', '恍然大悟'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `凌晨两点二十，叶知微把过去三十六个月的工厂电费缴费单摊满桌面，拿红笔圈出一个刺眼的倒挂数字。

「设备功率没换，产线没升级，去年全年工业用电比前年少了百分之十四点三。」她声音发哑，把平板推到程一舟面前，「可他们的审计报告里，主营产成品销售额却涨了百分之六十二。机器少转了四百多个小时，货是从空气里变出来的？」

程一舟抿了口彻底凉透的黑咖啡，抓过标的公司审计附注翻到第二十九页。前三名应收账款客户里，排第二的「宏达新材」去年一年贡献了六千八百万回款，可工商年报显示这家公司前年才成立，社保参保人数是零。

「典型体外循环。」程一舟在纸上画出三道闭环箭头，「钱从老板的关联渠道转进空壳贸易商，再以货款名义打回工厂账面做高利润，把估值硬抬高一点五倍卖给我们。」

叶知微迅速翻出另一叠银行询证函复印件，眉头越锁越紧：「还不止虚增利润。你看这笔对外承兑汇票记录，标的公司在主表外给宏达新材提供了八千万差额补足承诺。一旦我们明天上午签完股权交割，这八千万窟窿立刻变成我们的连带债务。」

程一舟把冷咖啡杯推到一边，看了一眼表：「明天九点签约，现在还有六个半小时。立刻叫停银行托管户划款指令，同时把用电量和空壳商比对表整理成两页备忘录。」

「那我们前期投进去的八十万尽调费和三个月谈判期就全白费了。」叶知微提醒。

「白费八十万，好过接盘八千万死债。」程一舟拿起外套往门口走，「而且别急着撤桌——明早九点我们照常去签约现场。既然他们敢做局卖雷，我倒要看看，是哪一家中间商这么积极把这颗雷送到我们手上的。」`,
        failureExample: {
          badOutput: '两人恍然大悟发现惊天大雷，立刻指出券商财务顾问其实早有察觉但为了佣金选择了沉默。',
          failureReason: '命中禁词并泄露角色并未核实的券商主观动机。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-11',
        title: '核心专利续约以退为进压低提成',
        sceneType: '技术谈判',
        changeChain: '海外专利方趁续约坐地起价把提成从三点翻到七点，主角亮出耗时一年自研的替代绕行工艺，用不彻底决裂的报价把提成压回四点二',
        beliefBoundary: {
          knows: ['自研替代工艺良率目前仅百分之八十四，尚低于原专利的九十五', '对方今年亚太区授权营收任务吃紧'],
          unknown: ['海外专利方核心母专利其实还有二十八个月就将到期公开', '对方代表手里握着最低可让到四点的底牌权限'],
        },
        expectedFirstSentence: '对方代表刚把百分之七的新授权费率表放上桌面，程一舟没有还价，只把一只贴着测试封条的白色样品盒推过了中线。',
        expectedTraits: ['懂技术也懂自身短板', '不吹牛不开挂', '真实让步博弈'],
        forbiddenWords: ['吊打', '跪地求饶'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `对方代表刚把百分之七的新授权费率表放上桌面，程一舟没有还价，只把一只贴着测试封条的白色样品盒推过了中线。

对方技术总监拆开盒盖，取出那块重构流道的合金阀芯翻看半分钟，脸色骤沉。

「这是我们十一个月烧掉六百万研发出的绕行结构，规避了贵司四项核心权利要求，检索报告在盒底。」程一舟语气温和，「我不瞒您，我们目前良率只有百分之八十四，低于贵司的九十五，切产线还要扛三个月爬坡损耗。」

对方商务代表紧绷的肩线刚松半寸，程一舟顺势接下半句：「但算上损耗，仍比每年交百分之七提成省四百多万。所以我带了两份文件——一份按四点二个点续签三年，双方省事；另一份是终止授权函，明天我们自建绕行线。」

谈判室静了下来。对方清楚样品摆在眼前，且程一舟连良率短板都敢亮明，说明退路早已算穿。真逼他切线，今年亚太区立少上千万授权费，还会多出一个摆脱束缚的强敌。

对方商议两分钟后推回纸面：「四点八，加每年保底采购五千套密封圈。」

「四点五，保底三千套，但贵司须开放下代涂层优先试用权。」程一舟竖起钢笔，「我多让零点三个点，换两年不被卡脖子。最后一口价。」

代表盯着替代阀芯沉默许久，终于取笔。落款前，助理推门递进便条：专供自研合金粉的上游小厂，今早突发暂停供货通知。`,
        failureExample: {
          badOutput: '程一舟拿出黑科技直接吊打外企逼对方跪地求饶，他还知道海外专利方核心母专利其实还有二十八个月就将到期公开。',
          failureReason: '命中爽文禁词并越权泄露出主角不知晓的母专利到期信息。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-12',
        title: '码头停工谣言夜发欠薪现款',
        sceneType: '危机稳盘',
        changeChain: '有人在装卸队散播公司资金链断裂的谣言煽动停工，主角连夜赶到码头不讲大道理，直接按工单结清本月工资并额外加发夜班餐补',
        beliefBoundary: {
          knows: ['停工一旦超过六小时主航线轮船就会改靠邻港', '造谣短信是从匿名虚拟号群发的'],
          unknown: ['带头起哄的工头其实收了对手五万块茶水费', '港务局夜班巡查车十分钟后就会进场'],
        },
        expectedFirstSentence: '凌晨一点的码头堆场围了四十多名装卸工，程一舟没拿喇叭喊话，先让财务在探照灯下支起了两张折叠发薪桌。',
        expectedTraits: ['实干破谣言', '基层细节接地气', '付出真实现金代价'],
        forbiddenWords: ['振臂一呼', '众志成城'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `凌晨一点的码头堆场围了四十多名装卸工，程一舟没拿喇叭喊话，先让财务在探照灯下支起了两张折叠发薪桌。

海风吹得工装猎猎作响。前排一个嗓门粗的班组长抱着胳膊往前站半步：「程总，弟兄们手机里都收到风了，说你公司账户被冻、发不出钱了。这船货卸完要是打白条，谁家老小等得起？」

「空口辟谣你们也不信。」程一舟把笔记本电脑转向人群，现场连着银行企业网银投屏，「现在是一点零八分。原本月底十五号才发上月绩效和本月前半月计件工资，我今晚提前十天现结。工单核对完，当场点对公实时到账，手机短信响了再上龙门吊。」

人群里立刻一阵低声骚动。有人半信半疑报上工号，叶知微和两名前台财务飞快核对考勤点击复核。不到两分钟，前排那名老吊车司机的手机叮咚一响，银行入账短信跳在屏幕上——不仅分毫不差，还多了两百块夜间抢装津贴。

班组长脸上的硬气一下挂不住了，还想挑刺：「今天发了，下个月呢？听说你那边官司缠身……」

「下个月我照样按工单结，要是不放心，今晚这船卸完你可以按日结离场，我不拦你。」程一舟看了一眼手表，声音压冷了一度，「提前十天发薪，我今晚多贴进账面七十万周转缺口。我出钱买个清静，你们拿钱干活。愿意干的，一点半开机；不干的，拿完钱现在出闸。」

三十多名一线工人陆续收到入账短信，骂骂咧咧散开各自爬上驾驶室，吊机警报灯重新在夜雾里亮成一排。唯有那名最早带头起哄的班组长磨蹭在人群尾巴，悄悄摸出手机躲到了集装箱阴影后面。`,
        failureExample: {
          badOutput: '程一舟振臂一呼令众人众志成城，顺手揪出了带头起哄的工头其实收了对手五万块茶水费。',
          failureReason: '命中禁词并越权指认主角尚未拿到证据的收钱内情。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-13',
        title: '负面曝光前两小时主动召回止损',
        sceneType: '公关断腕',
        changeChain: '获知某批次密封圈存在千分之三渗漏隐患且已有自媒体拿到料，主角拒绝公关删稿，抢在爆料前两小时主动发公告全批召回并自承三百万赔损',
        beliefBoundary: {
          knows: ['涉事批次共发货一千两百台，集中在华东四省', '删稿报价被中间人开到了八十万且不保证不二次敲诈'],
          unknown: ['买通自媒体放料的正是上周竞标落败的同行公关部', '华东最大客户总裁此刻正坐在去质检局的路上'],
        },
        expectedFirstSentence: '公关中介刚报出八十万删稿价，程一舟直接挂断免提，把拟好的主动召回公告发进了全员高管群。',
        expectedTraits: ['断腕止损魄力真实', '三百万代价明码标出', '反客为主的公关逻辑'],
        forbiddenWords: ['大快人心', '反转打脸'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `公关中介刚报出八十万删稿价，程一舟直接挂断免提，把拟好的主动召回公告发进了全员高管群。

市场总监急得差点拍桌子：「程总，现在只有三台样机报渗漏，千分之三的概率根本没闹大！花八十万把那篇稿子压下去，我们私下派售后挨个换件，声誉和钱都能保住。你发公开召回，光拆装返工加备件替换就要直接赔掉三百二十万！」

「八十万买不到封口，只能买来对方手里的第二份把柄。」程一舟在屏幕上逐行核对受影响序列号区间，「稿子两小时后发出来，我们是被抓现行的黑心厂，全网发酵以后，三千两百万的年度续约都会凉。我现在主动亮出批次号、停产排查、免费上门换新再补三天停机损失，主动权就在我们手里。」

叶知微迅速估算完账面压力：「三百二十万直接吃掉我们这个季度全部净利，下月现金储备会掉到警戒线边上。」

「警戒线我来想办法补，但牌子砸了就真补不回来了。」程一舟按下官网与行业协会双通道发布键，「售后部立刻给华东四省四十七家客户逐一打电话，抢在他们看新闻之前把替换件的顺丰单号报过去。」

公告发出二十分钟，原本蓄势待发的那篇负面爆料果然准点上线，评论区却很快被人贴出启衡提前两小时发布的免费召回与赔付细则，风向瞬间泄了大半火气。

程一舟刚喝上一口热茶，前台忽然转进来一通华东最大客户采购部的紧急来电——对方没有骂人，反而只问了一句：「你们公告里没提到的二号副厂批次，为什么今天上午也有人匿名给我们寄了一盒问题密封圈？」`,
        failureExample: {
          badOutput: '这一招反转打脸真是大快人心，程一舟早就知道买通自媒体放料的正是上周竞标落败的同行公关部。',
          failureReason: '命中爽文禁词并泄露主角未知的幕后放料者。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-14',
        title: '抛出有毒地块诱导对手高价接盘',
        sceneType: '诱敌深入',
        changeChain: '竞拍城东工业园地块时，主角察觉地下排污管网改造成本极高，故意在前十轮紧咬加价把对手情绪吊起后在临界点果断弃牌',
        beliefBoundary: {
          knows: ['城东旧化工地块地下土壤修复与管网改道至少另花四千万', '对手急需拿地向资本市场讲扩产故事'],
          unknown: ['对手其实找了一家地方小评估院出了份刻意淡化污染的简报', '拍卖大厅最后一排坐着国土部门观察员'],
        },
        expectedFirstSentence: '举牌价冲过一点六亿红线时，程一舟最后举了一次一亿六千三百万，等对面迫不及待加到一亿六千八百万，他顺手把号牌平扣在了桌上。',
        expectedTraits: ['拍卖心理节奏精准', '成本测算无懈可击', '不显摆只收网'],
        forbiddenWords: ['蠢货上钩', '哈哈大笑'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `举牌价冲过一点六亿红线时，程一舟最后举了一次一亿六千三百万，等对面迫不及待加到一亿六千八百万，他顺手把号牌平扣在了桌上。

拍卖师三声落槌，清脆响彻大厅。前排汇通集团代表松了口气，起身整理西装，回头朝程一舟这边投来一道胜者特有的礼貌颔首。

身旁跟来助阵的项目副手一脸惋惜：「程总，就差五百万，这块地紧挨高架口，位置真不错，咱们不再咬一口？」

「地块便宜，底下的旧账贵。」程一舟合上早就折过角的地质勘测附页，领着人往侧门走，「那是八十年代老印染厂旧址，地下三米全是老旧暗排和重金属淤泥。光合规清污加管网改道，工期至少拖九个月，硬成本另贴四千五百万。按一点三亿拿还有赚头，超过一点六亿就是纯填坑。」

副手愣了一下：「那您刚才还一路从一点二亿跟到一点六三亿？」

「我不跟，对面风控就会冷静下来重做环评复核。」程一舟推开拍卖厅大门，午后阳光照得台阶发白，「汇通下个月要发定增，急着拿一块地撑产能指标。我把火点旺，帮他们把竞拍价推高三千万，未来一年他们账上将近两亿现金就被牢牢锁死在这块烂泥地里，没力气再在东湾港跟我们打价格战了。」

副手听得脊背微凉，顺口问：「那万一我们刚才举到一点六三亿，对面突然不跟了呢？」

「所以我提前押了一笔八百万保证金做最坏准备——真砸手里，我就把它切成三块转租给重型集装箱堆场，免开挖，三年也能保本。」程一舟刚拉开车门，手机却弹出一条行业快讯：市政府上午刚把城东片区纳入新一批老旧管网财政专项补贴名单。`,
        failureExample: {
          badOutput: '程一舟心里哈哈大笑骂对方蠢货上钩，他早就知道对手其实找了一家地方小评估院出了份刻意淡化污染的简报。',
          failureReason: '命中禁词并泄露主角无从得知的对手内部评估操作。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-15',
        title: '税务稽查进场主动交出补税清单',
        sceneType: '合规防御',
        changeChain: '有人匿名举报公司偷税漏税引来稽查组突击进场，主角不藏不躲，当场递出早先自查留档的旧年跨期票据差异表并全额补缴滞纳金',
        beliefBoundary: {
          knows: ['前任财务两年前确实留过一笔跨期进项发票抵扣瑕疵', '自己上任半年已把全部主账目清洗合规'],
          unknown: ['举报信里附带的原始凭证复印件是从已离职的前会计手里流出的', '稽查组此行其实还在同步排查另一家同行'],
        },
        expectedFirstSentence: '稽查组四人亮明证件踏进财务室的第三分钟，程一舟亲自抱出一只灰面档案盒放在核查桌上。',
        expectedTraits: ['合规意识极强', '主动担责交滞纳金', '化被动为主动'],
        forbiddenWords: ['正义降临', '大惊失色'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `稽查组四人亮明证件踏进财务室的第三分钟，程一舟亲自抱出一只灰面档案盒放在核查桌上。

带队组长扫了一眼桌上整齐贴着彩色索引签的账册，略有几分意外：「程总提前收到风声了？」

「没收到风声，只是去年我接手审计整改时，就把前任留下的旧账逐月过了一遍。」程一舟把最上面那份两页纸的自查说明推过去，「前年第四季度有四笔跨期原材料进项票归属期不规范，涉及税额四十六万八千元。我们原本计划在汇算清缴前主动更正申报，今天各位来了，正好请一并核定应补税款和滞纳金，我们当天走公账缴清。」

一旁的财务主管手心全是汗。举报信显然就是冲着前年那四张旧票来的，对手算准了突击检查能把启衡打成失信企业，顺势把正在推进的政府采购资格一票否决。

带队组长翻开凭证仔细比对了半小时，又随机抽调了今年三个月的银行对账单与入库单，脸色渐渐缓和：「主营业务流水清晰，这四笔属于核算跨期瑕疵而非主观虚开。既然你们自查底稿完整且配合补缴，按流程补足税款和滞纳金即可，不构成重大违法失信。」

程一舟当场签收限期缴款通知书——算上滞纳金，账面又要立刻划走五十三万现金。

稽查组收队离开后，叶知微合上玻璃门，指尖捏着那份刚要回来的举报摘要副本，眉头紧锁：「程总，你看看举报项第三条——连前年十二月那笔只存在旧电脑本地硬盘里的作废红字发票号都写得一字不差，外人根本看不到这串数字。」`,
        failureExample: {
          badOutput: '对手大惊失色，正义降临了，程一舟明白举报信里附带的原始凭证复印件是从已离职的前会计手里流出的。',
          failureReason: '命中禁词并泄露出主角尚未查实的泄密源头。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-16',
        title: '地下车库换盘识破租赁临牌',
        sceneType: '暗线交接',
        changeChain: '线人约在地下车库交接一份关键物流录音，主角走近时发现对方轿车挂的是租车行临牌且后座玻璃贴膜深得反常，立刻改用空盒试探脱身',
        beliefBoundary: {
          knows: ['线人平时开自己的灰色老款轿车', 'B3车库09号立柱紧邻南出口人行防火门'],
          unknown: ['后座里其实坐着两名拿着长焦镜头的私家调查员', '线人本人刚才已被迫交出了手机'],
        },
        expectedFirstSentence: '离那辆深蓝轿车还有十五米，程一舟脚步微不可察地放慢了一拍——前挡风玻璃右下角贴着的，是一张刚打印没两天的租车行临牌。',
        expectedTraits: ['高度警觉细节过硬', '临场试探动作干脆', '零夸张打斗纯智力脱身'],
        forbiddenWords: ['杀气腾腾', '危机感爆棚'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `离那辆深蓝轿车还有十五米，程一舟脚步微不可察地放慢了一拍——前挡风玻璃右下角贴着的，是一张刚打印没两天的租车行临牌。

线人老孙跑港口货运十年，抠门到连洗车都嫌贵，怎么可能大半夜租一台新商务车来车库送录音？更反常的是，车子没熄火，副驾玻璃只降下三分之一，后排贴着几乎透不进光的深黑防窥膜，排气管却按怠速节奏稳稳吐着白汽。

程一舟没有掉头就跑，反倒自然地从风衣兜里摸出那只原本装定金的牛皮信封，借着走过09号立柱的盲区，顺手把真信封塞进外套暗袋，换了一张折好的空白会议议程单捏在手里。

走到车窗外两步，他停住脚没再往前凑：「老孙，怎么换新车了？」

驾驶座里的人帽檐压得很低，嗓音发僵：「旧车进厂修离合器了。程总，钱带来了吧？递进来，我把卡给你。」

「不急。你上次跟我说，东湾二号冷库那批假提单是周几半夜运走的？我记不清了，你再报一遍，对得上号钱立刻给。」程一舟站在刚好避开副驾正对镜头的斜角上，随口编了一个根本不存在的二号冷库。

车里沉默了足足三秒。驾驶座的人支吾着含糊应了声「周四」，右手却下意识往后座方向偏了一下。

「明白了。」程一舟把空纸往裤兜一插，面色如常转身朝三米外的消防人行门快步走去，「看来你记错日期了，等修好旧车再联系吧。」

拉开门闪进楼梯间的瞬间，身后那辆深蓝轿车猛地亮起倒车灯，后排车门哗啦一声猛推开了。`,
        failureExample: {
          badOutput: '程一舟危机感爆棚，感觉车里杀气腾腾，立刻看穿后座里其实坐着两名拿着长焦镜头的私家调查员。',
          failureReason: '命中禁词并透视出主角隔着深黑贴膜看不见的后座人员。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-17',
        title: '收购签约前半小时加锁竞业赔付',
        sceneType: '临门反制',
        changeChain: '收购一家软件小团队临门签约，主角在签字前发现对方核心技术骨干未签竞业约束，宁可承受延迟交割违约风险也要当场加签补充协议',
        beliefBoundary: {
          knows: ['这家团队值钱的不是现成代码而是两名核心算法工程师', '创始人急着本周拿走第一笔五百万收购款'],
          unknown: ['那两名工程师上周已收到另一家大厂的口头录用通知', '创始人本打算拿完首付款就放任团队自然散伙'],
        },
        expectedFirstSentence: '笔尖离正式收购合同只差两厘米，程一舟停住手，把文件推回桌面：「主协议没问题，但交割前，我要两位核心架构师当场补签三年服务期与竞业锁定。」',
        expectedTraits: ['直击并购核心命门', '谈判节奏稳狠准', '不怕临时僵局'],
        forbiddenWords: ['图穷匕见', '老奸巨猾'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `笔尖离正式收购合同只差两厘米，程一舟停住手，把文件推回桌面：「主协议没问题，但交割前，我要两位核心架构师当场补签三年服务期与竞业锁定。」

被收购方创始人林总笑容微僵，连忙打圆场：「程总，两位工程师签过常规劳动合同，临时加竞业条款显得不信任人家，容易寒了团队的心。」

「给信任，也给真金白银。」程一舟翻开叶知微打印的两页附件，「首期五百万收购款拆成两笔：三百五十万本周打给您，另留一百五十万设留任奖池，按三年考核直发给两位核心骨干。人留满三年一分不少；中途带代码去竞品，三倍违约金追偿。」

林总眼神一紧。他原本盘算把演示版卖个高价、首付款落袋为安，团队留不留得住归买家自己愁。程一舟这一刀精准切在他首付款上，又把奖金实打实塞给干活的人，彻底堵死套现跑路。

「临时改结构违背意向书！」林总声音拔高，「推迟交割您要付十万违约金！」

「十万我今天先转你，但没有核心人手的空代码，我一分不买。」程一舟靠回椅背，「现在请两位工程师进屋看这份一百五十万留任方案。真愿做产品，没理由拒绝多拿钱。」

林总手按意向书犹豫不决，门外却先响起敲门声——两位背着双肩包的架构师自己推门进来，一人手里正捏着未拆封的辞职信。`,
        failureExample: {
          badOutput: '林总老奸巨猾终于图穷匕见，程一舟直接点破那两名工程师上周已收到另一家大厂的口头录用通知。',
          failureReason: '命中禁词并泄露主角当时无从知晓的录用通知。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-18',
        title: '断供危机下拆单转签三家中型厂',
        sceneType: '供应链重构',
        changeChain: '唯一大供应商突然借检修名义断供核心控制板，主角连夜拆解大单，以牺牲统一议价折扣为代价，分签三家中型代工厂保住交付',
        beliefBoundary: {
          knows: ['单一渠道断供五天就会触发下游大客户停线索赔', '三家中型厂各自只有三分之一产能且单价贵百分之八'],
          unknown: ['大供应商断供背后其实是收了竞品包场排产费', '三家中型厂里有一家正缺一笔应急贴片机备件款'],
        },
        expectedFirstSentence: '大供应商的「设备紧急大修」邮件刚落进收件箱，程一舟就把原定三万套控制板的大单在白板上切成了三份一万套。',
        expectedTraits: ['制造业实战逻辑扎实', '成本上升代价明示', '执行果断'],
        forbiddenWords: ['妙手回春', '神机妙算'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `大供应商的「设备紧急大修」邮件刚落进收件箱，程一舟就把原定三万套控制板的大单在白板上切成了三份一万套。

采购经理拿着计算器手都在抖：「程总，找三家中型代工厂拼单，单板加工费要贵百分之八点五，加上三地品控驻厂和双倍物流调度，这批货我们整整多掏一百一十万成本，几乎是白忙活！」

「白忙活也是活着，断供五天赔大客户四百万停线费才是死局。」程一舟拿起黑笔在白板画出三家备选厂的地理位置，「宏瑞能接一万套主板贴片，顺泰能做外壳与老化测试，捷科负责烧录校准。立刻派三名质检工程师今夜动身驻厂，工艺参数全按统一标准锁死。」

大供应商赌的正是小客户不敢拆单——单价一涨、管理一乱，多数老板只能乖乖吞下涨价条件求着他们复工。程一舟宁可把这一单的利润全吐给三家二线厂，也要在七十二小时内把单一命门彻底拆成冗余网络。

「可这三家小厂平时接惯了散单，最怕我们压三个月账期，未必肯替我们连夜改产线。」采购经理提出最现实的坎。

「把原本准备付给大厂的那笔四百万预付款拆出来，按三三四比例明天上午十点前直打三家公账，现款买他们的夜班排期。」程一舟抓起车钥匙往外走，「另外发一封正式函给大厂：既然贵司产线大修，我司依约暂停本季度排他采购条款，启动备选供应链。」

采购经理愣了一瞬才反应过来这一招的后劲——等大厂修完设备，启衡已经不再非它不可了。刚走到电梯口，程一舟手机响起，大供应商的销售副总竟主动打来电话，语气比两小时前客气了整整三倍。`,
        failureExample: {
          badOutput: '程一舟神机妙算妙手回春，早已算清大供应商断供背后其实是收了竞品包场排产费。',
          failureReason: '命中禁词并泄露主角尚未验证的幕后排产交易。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc02-gc-19',
        title: '终局听证会留三成底牌逼对手自曝',
        sceneType: '终局摊牌',
        changeChain: '行业仲裁听证会上，主角只递交了七成公开证据故意留出一处时间空档，诱导对手拿出伪造的补签合同自证，当场以原始邮件戳穿',
        beliefBoundary: {
          knows: ['对手手里有一份倒签日期的补充免责协议', '自己存有当月第三方服务器公证过的往来邮件哈希'],
          unknown: ['仲裁庭首席委员其实已在会前注意到对方提交文件纸张色差', '对手代理律师在最后一刻才拿到那份倒签合同'],
        },
        expectedFirstSentence: '仲裁庭询问双方是否还有新证时，程一舟合上卷宗，只把前七组公开物流记录递了上去，刻意略过了三月十四日那封关键确认函。',
        expectedTraits: ['留白诱敌极具张力', '技术证据链闭环', '克制而凌厉'],
        forbiddenWords: ['一剑封喉', '彻底崩溃'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `仲裁庭询问双方是否还有新证时，程一舟合上卷宗，只把前七组公开物流记录递了上去，刻意略过了三月十四日那封关键确认函。

对方代理律师眉头微扬，与身旁脸色紧绷的法务总监交换了一个眼神。在他们眼里，程一舟没拿出三月十四日的书面确认，意味着那段责任真空期彻底没法证明。

「既然申请人举证完毕，我方提交一份决定性反证。」对方律师起身，将一份盖着鲜红公章的补充免责备忘录呈交仲裁席，「三月十二日双方早已书面约定免除滞港连带责任，落款日期与印鉴俱全，申请人今天的索赔完全站不住脚。」

席下旁听区立刻响起一阵低声议论。叶知微坐得笔直，手指在桌下轻轻敲了一下公文包扣。

程一舟不疾不徐站起身，没有立刻指责假章，只向首席仲裁员申请核对一个细节：「请记录在案，被申请人主张这份协议签署于三月十二日下午三点。那么我方现在申请提交第八组补强证据——经公证处时间戳存证的第三方服务器原始邮件记录。」

屏幕亮起，三月十四日上午十一点，对方项目总监亲自发来一封措辞焦急的邮件，白纸黑字写着「恳请启衡考虑补签一份滞港免责备忘录，草稿稍后奉上」。

如果三月十二日就已经签完生效，十四日又何必苦求补签？

听证室安静得只剩空调低鸣。程一舟之所以先藏三成证据，是因为单凭一封邮件顶多争论口头意向，唯有等对方亲手把倒签日期的假文件送进仲裁卷宗，性质才从商业扯皮彻底变成伪造关键证据。

对方律师僵在席位上翻看手中文件，身旁的法务总监脸色铁青，却忽然低声凑到周明远耳边说了一句让老实业家骤然变色的话。`,
        failureExample: {
          badOutput: '程一舟一剑封喉让对手彻底崩溃，他早注意到仲裁庭首席委员其实已在会前注意到对方提交文件纸张色差。',
          failureReason: '命中禁词并泄露主角看不见的仲裁员心理活动。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc02-gc-20',
        title: '重组落定后的空会议室盘账',
        sceneType: '结局支',
        changeChain: '持续半年的港口与产线重组协议正式落印，人群散尽后主角与风控搭档在空会议室核对完最后一笔损益账，坦然接受失去的筹码并合上卷宗',
        beliefBoundary: {
          knows: ['核心产线与东湾冷库优先权已保住', '自己个人股权摊薄了十三个点且二厂仍背着抵押'],
          unknown: ['下季度行业运费价格将意外回落百分之九', '周明远私下已将启衡列入明年长期合作白名单'],
        },
        expectedFirstSentence: '最后一份重组协议盖完骑缝章，法务与银行代表陆续离席，二十八楼会议室重新安静下来，程一舟拿过白板擦，把墙上写满半年的债务倒计时擦得一干二净。',
        expectedTraits: ['结局支清醒盘点得失', '不粉饰代价', '干净沉稳落幕'],
        forbiddenWords: ['登顶巅峰', '人生赢家'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `最后一份重组协议盖完骑缝章，法务与银行代表陆续离席，二十八楼会议室重新安静下来，程一舟拿过白板擦，把墙上写满半年的债务倒计时擦得一干二净。

窗外暮色沉落，CBD楼群依次亮起细密的灯火。叶知微合上笔记本电脑，把最后一页净值损益表推到桌沿：「总账平了。三条核心产线全保住，东湾港三号冷库签了三年稳价合约，下季度现金流转正。」

她顿了顿，语气依旧冷静客观：「代价也很清楚。你个人持股摊薄了十三个点，城郊二厂还得背两年抵押，召回和拆单多花出去四百多万，今年大家年终奖只能按基础档发。」

「一线车间和司机班组的补贴按原标准发足，高管层少拿一点天塌不下来。」程一舟把桌上冷掉的半杯黑咖啡倒进茶水盘，顺手整理好那叠厚实的签约原件，「这半年我们没靠运气，每一分活路都是拿真金白银换出来的。账平，心也踏实。」

叶知微摘下眼镜揉了揉眉心，难得露出一丝松弛笑意：「难得听你夸自己一回。走吧，楼下烧鹅店七点半收档，今天算我请你。」

「行，不谈财报。」程一舟拎起炭灰西装外套搭在臂弯，关掉会议室主灯。玻璃门在身后缓缓合拢，只留一盏温和的走廊长明灯照着整洁如初的长桌。`,
        failureExample: {
          badOutput: '总而言之，程一舟成为人生赢家登顶巅峰，完全不知道周明远私下已将启衡列入明年长期合作白名单。',
          failureReason: '以禁用静态句开头，命中爽文禁词并泄露未知信息。',
          violates: 'no_first_sentence_progress',
        },
      },
    ],
  },

  hiddenTropePack: {
    tropePackId: 'dlc02-trope-urban-gambit',
    dlcId: 'dlc-02-urban-gambit',
    exposurePolicy: 'four-modules-only-sealed-internals',
    targetFirstFinishMinutes: 18,
    publicModules: [
      {
        key: '定人',
        title: '定人 · 谁在棋盘两侧落子',
        subtitle: '确定入局身份与双方体量落差',
        options: [
          { optionId: 'ren-challenger', label: '以小博大的实业操盘手', hint: '现金紧张，只能靠算账精度与信息差破局' },
          { optionId: 'ren-auditor', label: '盯死财报漏洞的风控双核', hint: '不信口头承诺，专拆表外暗雷' },
          { optionId: 'ren-founder', label: '守着底线的危机掌舵人', hint: '面对抽贷、断供或内鬼必须果断断腕' },
          { optionId: 'ren-negotiator', label: '手握替代底牌的技术谈判手', hint: '用真实备选方案压低对手漫天要价' },
        ],
      },
      {
        key: '定场',
        title: '定场 · 哪张牌桌决定胜负',
        subtitle: '选择具备时限与规则约束的现代商战场域',
        options: [
          { optionId: 'chang-bid-room', label: '开标前夜的密封核价室', hint: '分秒必争的改价与封箱死线' },
          { optionId: 'chang-port', label: '凌晨冷雾里的旧港泊位与冷库', hint: '运力封锁、电子地磅与现结破局' },
          { optionId: 'chang-boardroom', label: '董事会长桌与股权对赌厅', hint: '公司章程、委托票权与一票否决锁' },
          { optionId: 'chang-garage', label: '地下车库死角与隐秘会所', hint: '真假放风、临牌破绽与暗线交易' },
        ],
      },
      {
        key: '定局',
        title: '定局 · 本局亮出什么真实筹码',
        subtitle: '锚定代价可见、经得起推敲的核心博弈招式',
        options: [
          { optionId: 'ju-raise-bait', label: '反常抬价/抛饵扰乱对手节奏', hint: '宁弃眼前小利，迫使对手资金链露馅' },
          { optionId: 'ju-cut-equity', label: '自损期权或现金流换关键控制权', hint: '以可见代价换取绝不退让的底线条款' },
          { optionId: 'ju-expose-audit', label: '拿硬核凭证戳破假账或假提单', hint: '用水电单、地磅数、时间戳锁死真相' },
          { optionId: 'ju-rebuild-chain', label: '拆单重构供应链打破垄断锁死', hint: '多掏成本换取彻底摆脱单一卡脖子' },
        ],
      },
      {
        key: '定钩',
        title: '定钩 · 落子之后对手如何反扑',
        subtitle: '确保理性劲敌立刻给出下一拍硬核回应',
        options: [
          { optionId: 'gou-countermove', label: '对手早已预判并祭出另一维度反制', hint: '不拼低价改拼工期或提前卡住泊位' },
          { optionId: 'gou-mole', label: '细节暴露内部有熟知底表的内鬼', hint: '外人不可能知道的那串编号浮出水面' },
          { optionId: 'gou-policy-shift', label: '外部监管/政策/银行查册突发变量', hint: '把双方同时推入新的规则窗口' },
          { optionId: 'gou-third-party', label: '更隐蔽的幕后第三方突然现身介入', hint: '原有二人对弈升级为三方筹码重洗' },
        ],
      },
    ],
    internalRecipes: [
      {
        recipeId: 'dlc02-recipe-bid-asymmetry',
        matchAxes: {
          dingRen: 'ren-challenger',
          dingChang: 'chang-bid-room',
          dingJu: 'ju-raise-bait',
          dingGou: 'gou-countermove',
          keywords: ['竞标', '标书', '抬价', '财务', '漏洞', '报价'],
        },
        internalWeight: 1.5,
        openingBeatTemplate:
          '距离封口还剩不到一小时，{{role_a}}在{{place}}压住手中的{{prop}}，反手改写关键数字，干净利落落下了「{{seed_sentence}}」的第一步棋。',
        escalationBeatTemplate:
          '桌面两边算的是完全不同的两本账：围绕「{{conflict}}」，主角明明白白摊出短期亏损代价，用一层只有少数人掌握的信息差，把局面强行拧往「{{direction}}」。',
        twistBeatTemplate:
          '旁人眼里看似疯了的让利或抬价，拆进现金流与回款周期里却严丝合缝；而对面老辣对手同样绝非坐以待毙的草包，很快便从账面异动里嗅出了反常。',
        hookBeatTemplate:
          '就在封箱落锁、人往{{alt_place}}转场的档口，{{hook}}准点传来，把原本看似稳拿的先手瞬间拖入下一轮更狠的对攻。',
        candidateDirections: ['以弃为取·引对面吃进毒单', '贴线控价·卡死对方保函窗口', '明修报价·暗锁核心配套权'],
        originalityAssertion: '原创硬核商战信息差结构配方：要求每一步均有真实财务/物理代价，零借鉴任何受保护作品。',
      },
      {
        recipeId: 'dlc02-recipe-supply-breakout',
        matchAxes: {
          dingRen: 'ren-founder',
          dingChang: 'chang-port',
          dingJu: 'ju-rebuild-chain',
          dingGou: 'gou-policy-shift',
          keywords: ['港口', '冷库', '运力', '断供', '现金', '车队'],
        },
        internalWeight: 1.45,
        openingBeatTemplate:
          '{{place}}的倒计时像计价器一样跳动，{{role_a}}拎起随身{{prop}}没有跟垄断方打口水仗，直接用真金白银落地了「{{seed_sentence}}」。',
        escalationBeatTemplate:
          '要破「{{conflict}}」的封锁，省钱就得丢命；按「{{direction}}」的推演，主动把原本属于自己的两成毛利现结给一线实干方，硬生生在铁板一块的渠道里撕开缺口。',
        twistBeatTemplate:
          '货车刚刚点火或单据刚刚落地，物理世界的冷酷变量便显露锋芒——账面流动资金逼近警戒线的同时，另一道意料之外的排班或查册变故也压了过来。',
        hookBeatTemplate:
          '驶向{{alt_place}}的卡口灯刚亮绿，{{hook}}便把刚喘过半口气的局面重新拉紧，下一息必须决定继续加注还是立刻改道。',
        candidateDirections: ['现结破冰·保住交付底线', '拆单分流·彻底去单一依赖', '公证验货·反咬对手封仓合规'],
        originalityAssertion: '原创实体供应链破局配方，立足真实物流与现金流规律，原创合规。',
      },
      {
        recipeId: 'dlc02-recipe-equity-lock',
        matchAxes: {
          dingRen: 'ren-negotiator',
          dingChang: 'chang-boardroom',
          dingJu: 'ju-cut-equity',
          dingGou: 'gou-third-party',
          keywords: ['股权', '对赌', '董事', '专利', '收购', '期权'],
        },
        internalWeight: 1.4,
        openingBeatTemplate:
          '{{place}}长桌两侧无人先退，{{role_a}}把{{prop}}往中线一压，用一项让全场呼吸微停的自我割肉方案，正面顶住了「{{seed_sentence}}」。',
        escalationBeatTemplate:
          '围绕「{{conflict}}」，没有情绪化拍桌，只有公司章程页码、股权比例与排他期限的冷酷换算；沿着「{{direction}}」，主角交出个人短期甜头，却把最致命的一票否决权焊死在手里。',
        twistBeatTemplate:
          '对面资方或老对手迅速算清了背后的长期杀意，不得不收起居高临下的施压，转而从程序条款或场外暗盟里寻找新的撬动支点。',
        hookBeatTemplate:
          '钢笔将落未落之际，{{alt_place}}门外传来异动，{{hook}}顺势砸进会议室，彻底改写了桌上的票权天平。',
        candidateDirections: ['割肉换锁·死守核心控制权', '扣死章程·先打掉对方幽灵票', '留白诱敌·逼对方先亮底线条款'],
        originalityAssertion: '原创股权与章程博弈配方：聚焦真实商业法务规则与可见交换，零套话零抄袭。',
      },
      {
        recipeId: 'dlc02-recipe-audit-trap',
        matchAxes: {
          dingRen: 'ren-auditor',
          dingChang: 'chang-garage',
          dingJu: 'ju-expose-audit',
          dingGou: 'gou-mole',
          keywords: ['财报', '审计', '提单', '税务', '临牌', '假'],
        },
        internalWeight: 1.35,
        openingBeatTemplate:
          '在{{place}}并不起眼的灯光下，{{role_a}}借着手边的{{prop}}比对出一处违背常识的数字倒挂，瞬间看透了「{{seed_sentence}}」背后的做局逻辑。',
        escalationBeatTemplate:
          '围绕「{{conflict}}」，所有表面完美的说辞在用电量、称重磅单或时间邮戳面前接连露馅；循着「{{direction}}」，己方不急于一次掀桌，反而精准留出让对手自投罗网的验证空档。',
        twistBeatTemplate:
          '假象被物理铁证击穿的瞬间，真正让人后背发凉的并非外敌的算计，而是那些连外人都绝无可能接触到的内部细节竟被写进了对方的剧本。',
        hookBeatTemplate:
          '刚从{{alt_place}}脱身回到亮处，{{hook}}便像一根冷针扎在桌面，逼得人必须先查清自己身边的那双眼睛。',
        candidateDirections: ['铁证止损·当场踢出毒资产', '藏三成牌·留待听证会绝杀', '顺藤反钓·反向锁定内部泄密源'],
        originalityAssertion: '原创财务审计与反钓鱼结构配方：立足可复核物理与数据证据，纯原创商用安全。',
      },
    ],
    observability: {
      anonymousAggregationDefaultOn: false,
      trackedMetrics: [
        '套路卡命中率',
        '首次成品率',
        '首个成品耗时',
        '候选采纳率',
        '改支率',
        '分享率',
        '导出成功率',
        '次日/7日回访',
      ],
    },
  },
};
