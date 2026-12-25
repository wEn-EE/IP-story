import type { DlcBundle, DlcPaletteLock } from '@ip-hua/contracts';

const GLOBAL_STYLE_ANCHOR =
  '纸上造物插画：暖米色手工纸纹理底，墨色手绘线稿，细腻纸浆颗粒，柔和暖光，悬浮纸页构图，克制的留白呼吸感，东方审美，高级文具质感';

const COLOR_LOCK_PROMPT = '黄铜与朱砂点缀（平台原皮色板，主色#a5793a黄铜、辅色#b33b2c朱砂、纸底#f5f0e5、墨线#241e19）';

const NEGATIVE_PROMPT_BASE =
  '霓虹高饱和紫蓝，塑料3D反光，油腻皮肤，手部畸形多指，乱码文字，水印签名，廉价光效粒子，现代弹窗边框，过曝HDR';

const DLC_00_PALETTE: DlcPaletteLock = {
  lockName: 'DLC-00 纸上造物原皮 · 黄铜朱砂锁',
  tolerancePct: 10,
  paperBase: '#f5f0e5',
  inkLine: '#241e19',
  primary: '#a5793a',
  secondary: '#b33b2c',
  accent: '#2c6b5b',
  forbidden: ['#ff00ff', '#00ffff', '#39ff14', '#7f00ff', '#ff1493'],
  workbenchMode: 'light',
  cssVars: {
    '--ip-bg-canvas': '#f5f0e5',
    '--ip-bg-rail': '#ece4d4',
    '--ip-bg-surface': '#fbf8f2',
    '--ip-bg-surface-raised': '#fffdf8',
    '--ip-text-primary': '#241e19',
    '--ip-text-secondary': '#584e43',
    '--ip-accent-brass': '#a5793a',
    '--ip-accent-cinnabar': '#b33b2c',
    '--ip-accent-jade': '#2c6b5b',
    '--ip-border-subtle': '#dfd5c3',
    '--ip-border-strong': '#c7b89e',
  },
};

export const DLC_00_ORIGIN: DlcBundle = {
  manifest: {
    dlcId: 'dlc-00-origin',
    name: 'DLC-00 原皮 · 通用基线',
    subtitle: '通用 × 精品 × 现代 × 本格｜免费获客基线与全平台四层挂载基准',
    version: '1.0.0',
    batch: 'P0',
    axes: {
      audience: 'general',
      tier: 'premium',
      era: 'modern',
      mysteryMode: 'orthodox',
      crossAxisCompatible: true,
    },
    dependencies: [],
    reviewStatus: 'gate-passed',
    ageRating: 'all-ages-default',
    r18OverseasReserved: true,
    originalityBase: 'original-and-public-domain-only',
    paletteLock: DLC_00_PALETTE,
    layerStatus: {
      art: 'slots-and-prompts-ready-raster-pending',
      resources: 'ready',
      assistant: 'ready',
      tropes: 'ready',
    },
    artSlotCount: 15,
    mountedArtSlotCount: 5,
    pendingArtSlotCount: 10,
    mapSkeletonIds: [
      'dlc00-map-street-grid',
      'dlc00-map-salon-interior',
      'dlc00-map-city-domain',
      'dlc00-map-locked-floor',
    ],
    personaEmbryoIds: [
      'dlc00-embryo-modern-f',
      'dlc00-embryo-modern-m',
      'dlc00-embryo-ancient-gen',
      'dlc00-embryo-neutral-any',
    ],
    assistantId: 'baimiao',
    tropePackId: 'dlc00-trope-origin',
    pricing: {
      isFreeHook: true,
      assistantPoints: 0,
      artPackPoints: 0,
      bundlePoints: 0,
      creatorSharePct: 85,
      noDarkPatterns: true,
      notes: '平台免费原皮基线，零门槛体验一句话成稿、可手绘地图、酒馆兼容人物卡与离线导出。',
    },
    aiDisclosureRequired: true,
    offlineCapable: true,
  },

  artPack: {
    globalStyleAnchor: GLOBAL_STYLE_ANCHOR,
    paletteLock: DLC_00_PALETTE,
    negativePromptBase: NEGATIVE_PROMPT_BASE,
    motionWhitelist: [
      '纸页轻翻（220ms cubic-bezier(0.22, 1, 0.36, 1)）',
      '墨迹淡入与印泥微压（opacity 0→1，无位移抖动）',
      '卡片微悬浮（translateY -2px，暖色纸影柔和扩散）',
    ],
    motionBlacklist: [
      '强弹性回弹与夸张缩放（scale > 1.06）',
      '霓虹呼吸闪烁与高饱和渐变流光',
      '廉价飘雪/火星/烟花全屏粒子特效',
    ],
    blindTestMethod:
      '同包随机抽取 4 张主视觉（立绘2+场景1+分享卡1）并排隐藏标签，由3名评审在暖白背景盲测同源度，色板主色偏差≤10%、纸纹与墨线笔触一致方可通过。',
    slots: [
      {
        slotId: 'dlc00-art-portrait-modern-f',
        label: '立绘·现代通用女',
        category: 'portrait',
        productionStatus: 'mounted',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 SVG/PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，现代年轻女性半身立绘，知性温柔而有主见，米色简约针织衫配细黄铜胸针，静态微侧站姿，清晰手部姿态，干净暖纸留白背景，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260001，人物面部锚定同源LoRA/IP-Adapter权重0.65',
        blindTestNote: '已挂载当前平台原创矢量立绘，线稿克制且与暖纸底一致。',
        mountedUrl: '/art/portrait-shen-zhiwei.svg',
      },
      {
        slotId: 'dlc00-art-portrait-modern-m',
        label: '立绘·现代通用男',
        category: 'portrait',
        productionStatus: 'mounted',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 JPG/PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，现代年轻男性半身立绘，沉稳松弛，炭褐亚麻衬衫与深色外套，袖口微卷，静态站姿，眼神克制，暖纸留白，无油光无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260002，与女立绘共享纸纹与线稿粗细参数',
        blindTestNote: '已挂载当前平台原创人物立绘，肤色与纸面暖光贴合。',
        mountedUrl: '/art/portrait-gu-yanzhou.jpg',
      },
      {
        slotId: 'dlc00-art-portrait-neutral',
        label: '立绘·任意身份中性观察者',
        category: 'portrait',
        productionStatus: 'mounted',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 SVG/PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，中性气质青年半身立绘，剪裁利落的立领长风衣，手握旧牛皮笔记本，神情沉静客观，暖米纸留白，墨色细线勾勒，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260003，保持统一头身比与墨线密度',
        blindTestNote: '已挂载当前平台原创矢量立绘，可兼容多题材中性观察者。',
        mountedUrl: '/art/portrait-lin-ye.svg',
      },
      {
        slotId: 'dlc00-art-expression-sheet',
        label: '表情差分表（7态基准）',
        category: 'expression',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '2048x1152 PNG 透明底/纸底双版',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，同一现代角色七种面部表情差分设定图：平静、喜悦、愤怒、悲伤、警惕、心动、失衡，统一平视角度与墨线笔触，工整网格排布，无文字标签。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260004，锁面部特征参考图，仅变眉眼与唇线',
        blindTestNote: '需核对7格身份一致性≥95%，无五官漂移或画风突变。',
        expressions: ['平静', '喜悦', '愤怒', '悲伤', '警惕', '心动', '失衡'],
      },
      {
        slotId: 'dlc00-art-scene-rainy-alley',
        label: '氛围·雨夜旧街巷口',
        category: 'scene',
        productionStatus: 'mounted',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 SVG/PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，雨夜老城区巷口街景，青石板倒映黄铜路灯暖光，骑楼雨檐与朱砂旧邮筒一角，微雨细线，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260011，场景统一三点透视与暖纸暗部墨灰',
        blindTestNote: '已挂载平台现有雨夜临江场景图，与原皮色板高度契合。',
        mountedUrl: '/art/stage-rainy-linjiang.svg',
      },
      {
        slotId: 'dlc00-art-scene-world-nature',
        label: '氛围·纸上世界树与远岸自然',
        category: 'scene',
        productionStatus: 'mounted',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 JPG/PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，手绘古树与山川远岸全景，叠层纸页浮雕般的群山河流，柔和黄铜日光与松石青远黛，大片留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260012，作为自然与世界树主舞台基线',
        blindTestNote: '已挂载平台世界树主视觉图，纸雕层次与暖色基线统一。',
        mountedUrl: '/art/world-tree-hero.jpg',
      },
      {
        slotId: 'dlc00-art-scene-study-desk',
        label: '氛围·工作日书房静物',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，暖纸质感书房木桌静物，黄铜台灯晕出暖光，钢笔、摊开的空白稿纸、朱砂印泥盒与半杯清茶，窗外斜阳，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260013，沿用书案俯斜角构图',
        blindTestNote: '重点检查纸页上不得出现乱码字母或伪汉字。',
      },
      {
        slotId: 'dlc00-art-scene-salon-tea',
        label: '氛围·室内会客茶室',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，安静雅致的室内会客厅，两把对坐藤木椅，低矮茶几摆放素瓷茶具，木格窗透出柔和午后光斑，朱砂小摆件点睛，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260014，室内透视与书房保持一致墨线权重',
        blindTestNote: '左右双座构图须天然适配双人对话立绘叠加。',
      },
      {
        slotId: 'dlc00-art-scene-harbor-mist',
        label: '氛围·城邦渡口晨雾',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，清晨江岸石阶渡口，薄雾中的系缆桩与一叶空木渡船，远岸隐约城郭剪影，黄铜晨曦微染江面，留白通透，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260015，雾气以纸底留白呈现',
        blindTestNote: '确认水墨留白不发灰，与书房图并排同源。',
      },
      {
        slotId: 'dlc00-art-scene-locked-corridor',
        label: '氛围·密室钟楼长廊',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，老式钟楼公寓深邃木质走廊，尽头紧闭的黄铜把手木门，壁灯微弱暖光投下长影，地毯隐现朱砂暗纹，克制悬疑感，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260016，暗部用暖墨灰而非纯黑',
        blindTestNote: '避免恐怖廉价血迹，保持本格克制氛围。',
      },
      {
        slotId: 'dlc00-art-map-assets',
        label: '地图素材·纸面笔刷与POI图例',
        category: 'map-asset',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '2048x2048 PNG Sprite + SVG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，手绘纸面地图图例素材表：复古指北针、城邦塔楼、港口船锚、街区拱门、密室钥匙、虚实路线笔刷与地形等高线，清晰矢量感，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260021，正交平视，每枚图标独立留白',
        blindTestNote: '缩至24px时每枚POI图例轮廓须一眼可辨。',
      },
      {
        slotId: 'dlc00-art-ui-skin',
        label: '界面皮肤·纸上造物工作台切片',
        category: 'ui-skin',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG 9-slice 资产',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，极简高端文具风UI组件纹样集合：手工纸页边缘厚度、黄铜角饰分割线、朱砂印章徽记底托、细墨线卡片边框，纯净展示板，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260022，与CSS变量色值误差≤5%',
        blindTestNote: '叠放于#f5f0e5工作台底色时边缘自然融合。',
      },
      {
        slotId: 'dlc00-art-share-card-h',
        label: '分享卡·横幅留白构图',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1600x900 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，横幅留白构图分享卡底图，左侧一叠微倾悬浮手工纸页与黄铜书签，朱砂小印角饰，右侧70%大面积暖米纸空白供文字排版，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260031，严格保留右侧安全排版区',
        blindTestNote: '确认右侧文字区对比度≥7:1，无多余噪点。',
      },
      {
        slotId: 'dlc00-art-share-card-v',
        label: '分享卡·竖版书签构图',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '9:16',
        resolutionSpec: '1080x1920 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，竖版书签式分享卡底图，顶部微悬浮纸页与墨线山檐剪影，底部黄铜细线与朱砂印格，中部大片暖米纸空白供叙事摘录排版，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260032，竖版安全区留白≥65%',
        blindTestNote: '适配移动端竖屏分享截图，上下装饰不抢字。',
      },
      {
        slotId: 'dlc00-art-icon-24px',
        label: '图标集·24px 线性文具微图标',
        category: 'icon-24px',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '512x512 SVG Grid（24px 基准网格）',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，16枚24px基准墨色线性图标集合：钢笔、书页、罗盘、人物剪影、钥匙、线索放大镜、骰子、节点树，2px统一描边配黄铜朱砂单点色，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260041，pixel-snapped 24px 网格对齐',
        blindTestNote: '在24x24px实际渲染尺寸下逐一测试可辨性100%。',
      },
    ],
  },

  mapSkeletons: [
    {
      skeletonId: 'dlc00-map-street-grid',
      dlcId: 'dlc-00-origin',
      title: '临江旧街与新巷路网',
      archetype: '街区路网',
      description: '适合现代日常、悬疑追踪与人物偶遇的通用街区骨架，含南北干道、老骑楼巷弄与临江步道，可直接手绘增删门牌。',
      width: 1000,
      height: 640,
      poiSemantics: ['巷口交汇点（冲突触发）', '商铺与茶馆（情报交换）', '居民楼院（藏身/归属）', '公共交通节点（撤离/追踪）'],
      namingRules: ['主干道以地理方位+传统地名命名（如“江宁路”）', '支巷采用“姓氏/旧业+巷/里”（如“修表里”）'],
      layerConventions: ['底图地形与水系层（z=1）', '片区功能区划层（z=2）', '街道路网与隐秘捷径层（z=3）', 'POI地标与节点绑定层（z=4）', '作者手绘批注层（z=5）'],
      exportRules: ['支持完整 MapDocument JSON 无损往返导出', '支持 1000x640 矢量 SVG 导出，保留图层分组 id'],
      enabledDeepGeoGroups: ['交通可达性', '昼夜人流密度', '监控与盲区分布'],
      style: {
        palette: 'modern-transit',
        seaColor: '#cfdce0',
        landColor: '#f3ede0',
        gridVisible: true,
        paper: '#f5f0e5',
        ink: '#241e19',
        accent: '#a5793a',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc00-origin-line',
      },
      layers: [
        { id: 'terrain', name: '江岸与街块基底', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'districts', name: '片区功能划分', kind: 'political', visible: true, opacity: 0.85, z: 2 },
        { id: 'routes', name: '道路与捷径连线', kind: 'routes', visible: true, opacity: 0.95, z: 3 },
        { id: 'pois', name: '街区关键地点', kind: 'poi', visible: true, opacity: 1, z: 4 },
        { id: 'notes', name: '手绘与事件批注', kind: 'annotation', visible: true, opacity: 1, z: 5 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc00_street_oldquarter',
          name: '旧骑楼片区',
          color: '#e5d4b7',
          polygon: [
            { x: 60, y: 70 },
            { x: 460, y: 70 },
            { x: 440, y: 360 },
            { x: 60, y: 340 },
          ],
          biome: 'urban_historic',
          climateZone: '亚热带季风湿润区',
          monsoonPattern: '梅雨季夜雨频发，石板路易积水反光',
          oceanCurrent: '内江潮汐支流',
          urbanRuralMix: '高密度老旧商住混合区',
          architectureNotes: '三层砖木骑楼，二楼连廊可遮雨穿行',
          capitalName: '青石巷口',
          tags: ['老城区', '暗巷捷径', '烟火气'],
          deep: {
            koppen: 'Cfa',
            monsoon: '东南湿风',
            currents: '江风倒灌',
            biomes: ['旧街巷', '行道梧桐'],
            settlement: ['修表铺', '老茶馆', '合租楼'],
            products: ['旧书', '修表手艺', '早点'],
            economy: 54,
            military: 20,
            population: 18500,
            unrest: 28,
          },
        },
        {
          uid: 'sz:region:dlc00_street_newplaza',
          name: '新站商业片区',
          color: '#d9e0d7',
          polygon: [
            { x: 480, y: 70 },
            { x: 930, y: 70 },
            { x: 930, y: 380 },
            { x: 470, y: 365 },
          ],
          biome: 'urban_commercial',
          climateZone: '亚热带季风湿润区',
          monsoonPattern: '高楼间形成狭管风道',
          oceanCurrent: '无直接水域',
          urbanRuralMix: '轨道枢纽与现代商办街区',
          architectureNotes: '玻璃幕墙与地下连通道交错，监控密集',
          capitalName: '南站广场',
          tags: ['枢纽', '商业街', '高监控'],
          deep: {
            koppen: 'Cfa',
            monsoon: '楼宇风洞',
            currents: '地下通道环流',
            biomes: ['商业广场', '地铁换乘层'],
            settlement: ['写字楼', '24小时便利店', '长途客运站'],
            products: ['办公服务', '快消零售'],
            economy: 82,
            military: 35,
            population: 34000,
            unrest: 16,
          },
        },
        {
          uid: 'sz:region:dlc00_street_riverbank',
          name: '临江老码头带',
          color: '#cad8dc',
          polygon: [
            { x: 60, y: 370 },
            { x: 930, y: 395 },
            { x: 930, y: 585 },
            { x: 60, y: 585 },
          ],
          biome: 'riverfront',
          climateZone: '江岸微气候',
          monsoonPattern: '清晨多江雾，夜间风声掩盖脚步',
          oceanCurrent: '主航道向东缓流',
          urbanRuralMix: '改造中的旧驳岸与仓储遗存',
          architectureNotes: '石砌防洪堤配旧铁栏杆，夜间路灯间距大',
          capitalName: '三号渡口',
          tags: ['水域边界', '密谈地', '撤离通道'],
          deep: {
            koppen: 'Cfa',
            monsoon: '江面平流雾',
            currents: '主江顺流',
            biomes: ['石堤', '芦苇滩'],
            settlement: ['旧客运渡口', '改造仓房'],
            products: ['摆渡航运', '夜宵摊'],
            economy: 46,
            military: 25,
            population: 6200,
            unrest: 34,
          },
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc00_street_alley_gate',
          name: '青石巷口旧邮筒',
          kind: 'landmark',
          x: 225,
          y: 235,
          regionUid: 'sz:region:dlc00_street_oldquarter',
          description: '三条暗巷的交汇口，路灯半明，最适合雨夜拦人与递交物件。',
          architectureStyle: '民国砖柱骑楼角',
          tags: ['触发点', '雨夜', '盲区'],
        },
        {
          uid: 'sz:poi:dlc00_street_watchshop',
          name: '周记钟表维修铺',
          kind: 'building',
          x: 345,
          y: 150,
          regionUid: 'sz:region:dlc00_street_oldquarter',
          description: '开了三十年的老店，玻璃柜后藏着街区半数人家的旧账与传话渠道。',
          architectureStyle: '木格橱窗老铺',
          tags: ['情报站', '信物鉴定'],
        },
        {
          uid: 'sz:poi:dlc00_street_transit',
          name: '江宁路轨道换乘口',
          kind: 'city',
          x: 710,
          y: 220,
          regionUid: 'sz:region:dlc00_street_newplaza',
          description: '早晚高峰人流密集，四个出口分别通向商圈与旧巷，便于甩脱跟踪。',
          population: 12000,
          architectureStyle: '现代钢玻下沉广场',
          tags: ['交通枢纽', '人流掩护'],
        },
        {
          uid: 'sz:poi:dlc00_street_ferry',
          name: '三号老渡口石阶',
          kind: 'port',
          x: 490,
          y: 495,
          regionUid: 'sz:region:dlc00_street_riverbank',
          description: '每晚十点半开出末班摆渡船，过江后便是另一辖区。',
          architectureStyle: '青石台阶与锈铁候船棚',
          tags: ['撤离点', '时间限制'],
        },
      ],
      features: [
        {
          id: 'dlc00-feat-main-road',
          layerId: 'routes',
          geometryType: 'polyline',
          points: [
            { x: 90, y: 235 },
            { x: 225, y: 235 },
            { x: 470, y: 225 },
            { x: 710, y: 220 },
            { x: 900, y: 215 },
          ],
          label: '江宁主街',
          color: '#a5793a',
          props: { roadType: 'arterial', lighting: 'good' },
        },
        {
          id: 'dlc00-feat-back-shortcut',
          layerId: 'routes',
          geometryType: 'polyline',
          points: [
            { x: 225, y: 235 },
            { x: 310, y: 340 },
            { x: 490, y: 495 },
          ],
          label: '骑楼暗巷捷径',
          color: '#b33b2c',
          props: { roadType: 'alley', cameras: false },
        },
      ],
    },
    {
      skeletonId: 'dlc00-map-salon-interior',
      dlcId: 'dlc-00-origin',
      title: '老洋房书房与会客平面',
      archetype: '室内会客',
      description: '适用于室内的双人博弈、遗产宣读、秘密谈话与线索搜证，精确区分公开厅堂、半私密书房与仆役回廊。',
      width: 1000,
      height: 640,
      poiSemantics: ['门厅玄关（入场校验）', '主会客桌（正面交锋）', '书房暗格（隐藏线索）', '偏门茶水间（偷听视角）'],
      namingRules: ['按功能分区命名（前厅/东书房/茶水廊）', '家具点位以材质或方位区分'],
      layerConventions: ['承重墙与动线层（z=1）', '房间隐私权限区层（z=2）', '视线与传声连线层（z=3）', '物件与线索点位层（z=4）'],
      exportRules: ['支持按房间过滤导出局部线索图', '导出 SVG 自动带比例尺与门扇开合方向'],
      enabledDeepGeoGroups: ['声学隔音等级', '视线遮挡范围', '出入口门锁状态'],
      style: {
        palette: 'parchment',
        seaColor: '#e6dfd0',
        landColor: '#f6f1e6',
        gridVisible: true,
        paper: '#f5f0e5',
        ink: '#241e19',
        accent: '#b33b2c',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc00-interior',
      },
      layers: [
        { id: 'walls', name: '墙体与门窗平面', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'zones', name: '公开与私密分区', kind: 'political', visible: true, opacity: 0.8, z: 2 },
        { id: 'sightlines', name: '动线与窃听路径', kind: 'routes', visible: true, opacity: 0.9, z: 3 },
        { id: 'pois', name: '关键家具与证物点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc00_salon_hall',
          name: '前厅会客区',
          color: '#ebe0cc',
          polygon: [
            { x: 90, y: 90 },
            { x: 540, y: 90 },
            { x: 540, y: 420 },
            { x: 90, y: 420 },
          ],
          biome: 'interior_public',
          climateZone: '室内恒温壁炉区',
          monsoonPattern: '南向落地窗自然通风',
          oceanCurrent: '无',
          urbanRuralMix: '公开会客空间',
          architectureNotes: '挑高四米木梁，脚步声在硬木地板上极易分辨',
          capitalName: '主茶桌',
          tags: ['公开场', '多方对峙'],
        },
        {
          uid: 'sz:region:dlc00_salon_study',
          name: '东侧主人书房',
          color: '#dfd0b8',
          polygon: [
            { x: 560, y: 90 },
            { x: 910, y: 90 },
            { x: 910, y: 420 },
            { x: 560, y: 420 },
          ],
          biome: 'interior_private',
          climateZone: '偏阴静谧书房',
          monsoonPattern: '密闭厚帘，隔音良好',
          oceanCurrent: '无',
          urbanRuralMix: '受控私密空间',
          architectureNotes: '整墙胡桃木书架，内侧有黄铜插销',
          capitalName: '写字台',
          tags: ['密谈', '重要档案'],
        },
        {
          uid: 'sz:region:dlc00_salon_pantry',
          name: '后廊与备茶间',
          color: '#d4ddd6',
          polygon: [
            { x: 90, y: 440 },
            { x: 910, y: 440 },
            { x: 910, y: 565 },
            { x: 90, y: 565 },
          ],
          biome: 'interior_service',
          climateZone: '背阴通风回廊',
          monsoonPattern: '直通后院侧门',
          oceanCurrent: '无',
          urbanRuralMix: '穿堂服务动线',
          architectureNotes: '百叶传菜口与前厅仅隔一道木板，可听清重话',
          capitalName: '后院侧门',
          tags: ['偷听点', '后门脱身'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc00_salon_table',
          name: '会客长桌与双人主位',
          kind: 'building',
          x: 315,
          y: 255,
          regionUid: 'sz:region:dlc00_salon_hall',
          description: '正对壁炉与玄关，坐于北侧者能最先看见推门入内之人。',
          tags: ['交锋中心', '座位次序'],
        },
        {
          uid: 'sz:poi:dlc00_salon_safe',
          name: '书架暗格与账册匣',
          kind: 'landmark',
          x: 760,
          y: 210,
          regionUid: 'sz:region:dlc00_salon_study',
          description: '位于第三排地方志后方，需核对两枚黄铜小钥方能开启。',
          tags: ['线索点', '上锁'],
        },
        {
          uid: 'sz:poi:dlc00_salon_vent',
          name: '备茶间百叶传声口',
          kind: 'custom',
          x: 490,
          y: 495,
          regionUid: 'sz:region:dlc00_salon_pantry',
          description: '半掩的木质百叶窗，站在此处可辨识会客桌上的语调变化。',
          tags: ['信息差', '窃听'],
        },
        {
          uid: 'sz:poi:dlc00_salon_sidedoor',
          name: '后廊雨篷侧门',
          kind: 'custom',
          x: 840,
          y: 510,
          regionUid: 'sz:region:dlc00_salon_pantry',
          description: '门轴生锈，推开时会发出轻微低响，是绕开前院的唯一出口。',
          tags: ['撤离口', '声音线索'],
        },
      ],
      features: [
        {
          id: 'dlc00-salon-door-route',
          layerId: 'sightlines',
          geometryType: 'polyline',
          points: [
            { x: 140, y: 255 },
            { x: 315, y: 255 },
            { x: 550, y: 255 },
            { x: 760, y: 210 },
          ],
          label: '主客穿行轴线',
          color: '#a5793a',
          props: { visibleFromEntry: true },
        },
        {
          id: 'dlc00-salon-eavesdrop',
          layerId: 'sightlines',
          geometryType: 'polyline',
          points: [
            { x: 315, y: 255 },
            { x: 490, y: 495 },
            { x: 840, y: 510 },
          ],
          label: '传声与后廊退路',
          color: '#b33b2c',
          props: { acousticLeak: true },
        },
      ],
    },
    {
      skeletonId: 'dlc00-map-city-domain',
      dlcId: 'dlc-00-origin',
      title: '两江三岸城邦疆域图',
      archetype: '城邦疆域',
      description: '跨题材中宏观地理骨架，适合势力割据、商道博弈、远行历险与宏观世界观推演，内建完整深度地理参数。',
      width: 1000,
      height: 640,
      poiSemantics: ['治所都城（政治中枢）', '关隘津渡（税收与军事咽喉）', '矿镇/集市（经济命脉）', '边陲废墟（禁忌与秘密）'],
      namingRules: ['城邦以山川物产命名（如“白鹭州”“铁矿关”）', '水系统一后缀“江/川/渡”'],
      layerConventions: ['地形山脉水系层（z=1）', '势力疆界填色层（z=2）', '官道与水运商路层（z=3）', '城邑与关隘POI层（z=4）'],
      exportRules: ['支持疆界多边形独立重绘并同步更新邻接关系', 'SVG 导出自动附带图例框与风玫瑰指北针'],
      enabledDeepGeoGroups: ['气候与季风', '物产与商道', '势力控制与民心'],
      style: {
        palette: 'parchment',
        seaColor: '#cad9de',
        landColor: '#efe7d6',
        gridVisible: true,
        paper: '#f5f0e5',
        ink: '#241e19',
        accent: '#2c6b5b',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc00-domain',
      },
      layers: [
        { id: 'terrain', name: '山脉与两江水系', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'factions', name: '三岸势力疆域', kind: 'political', visible: true, opacity: 0.78, z: 2 },
        { id: 'trade', name: '官道与水运商路', kind: 'routes', visible: true, opacity: 0.95, z: 3 },
        { id: 'settlements', name: '城邑关隘地标', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc00_dom_north',
          name: '北原石城邦',
          color: '#e3d5bc',
          polygon: [
            { x: 60, y: 55 },
            { x: 610, y: 55 },
            { x: 540, y: 290 },
            { x: 80, y: 260 },
          ],
          biome: 'highland_steppe',
          climateZone: '温带半干旱高地',
          monsoonPattern: '冬季西北干风强劲',
          oceanCurrent: '上游急流',
          urbanRuralMix: '堡垒城邑与牧矿村落',
          architectureNotes: '厚石砌城墙配烽燧哨塔，控扼铁矿脉',
          capitalName: '苍岩城',
          tags: ['重兵', '矿产', '高地'],
          deep: {
            koppen: 'BSk',
            monsoon: '西北朔风',
            currents: '上游冰融水',
            biomes: ['石原', '矿谷'],
            settlement: ['苍岩城', '铁峡关'],
            products: ['精铁', '良马', '毛毡'],
            economy: 64,
            military: 85,
            population: 210000,
            unrest: 22,
          },
        },
        {
          uid: 'sz:region:dlc00_dom_south',
          name: '南泽商盟州',
          color: '#d3e1d6',
          polygon: [
            { x: 90, y: 315 },
            { x: 560, y: 330 },
            { x: 530, y: 585 },
            { x: 90, y: 575 },
          ],
          biome: 'river_delta',
          climateZone: '温润水乡季风区',
          monsoonPattern: '春夏多雨，舟楫畅通',
          oceanCurrent: '感潮宽江段',
          urbanRuralMix: '密集市镇与运河仓储',
          architectureNotes: '白墙黛瓦枕水而建，商会行馆林立',
          capitalName: '白鹭港',
          tags: ['富庶', '水运', '商会'],
          deep: {
            koppen: 'Cfa',
            monsoon: '东南暖湿季风',
            currents: '平缓河网',
            biomes: ['三角洲湿地', '稻田'],
            settlement: ['白鹭港', '青芦市'],
            products: ['丝绸', '稻米', '盐引', '票号'],
            economy: 92,
            military: 48,
            population: 430000,
            unrest: 18,
          },
        },
        {
          uid: 'sz:region:dlc00_dom_east',
          name: '东岭缓冲谷',
          color: '#dfc9c3',
          polygon: [
            { x: 600, y: 80 },
            { x: 940, y: 80 },
            { x: 940, y: 565 },
            { x: 575, y: 565 },
          ],
          biome: 'montane_forest',
          climateZone: '山地湿冷林区',
          monsoonPattern: '谷地多浓雾，春秋易塌方',
          oceanCurrent: '山涧暗河',
          urbanRuralMix: '零散驿站与古老遗迹',
          architectureNotes: '木栅哨卡与旧石碑共存，各方势力皆不敢独吞',
          capitalName: '雾关驿',
          tags: ['中立地带', '禁忌遗迹', '走私道'],
          deep: {
            koppen: 'Cwb',
            monsoon: '山谷逆温雾',
            currents: '暗河支流',
            biomes: ['针阔混交林', '断崖峡谷'],
            settlement: ['雾关驿', '旧观星台'],
            products: ['药材', '杉木', '古籍残卷'],
            economy: 38,
            military: 52,
            population: 42000,
            unrest: 44,
          },
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc00_dom_cangyan',
          name: '苍岩城（北原治所）',
          kind: 'capital',
          x: 270,
          y: 155,
          regionUid: 'sz:region:dlc00_dom_north',
          description: '依断崖而建的石城，掌握北原军政与铁矿采办权。',
          population: 95000,
          architectureStyle: '青灰巨石堡垒',
          tags: ['权力中心', '军防'],
        },
        {
          uid: 'sz:poi:dlc00_dom_bailu',
          name: '白鹭港（商盟总埠）',
          kind: 'port',
          x: 310,
          y: 455,
          regionUid: 'sz:region:dlc00_dom_south',
          description: '两江交汇处的自由商埠，七大商号在此定立汇兑与货税。',
          population: 180000,
          architectureStyle: '水阁货栈与石桥群',
          tags: ['贸易枢纽', '信息中心'],
        },
        {
          uid: 'sz:poi:dlc00_dom_wuguan',
          name: '雾关驿（三界咽喉）',
          kind: 'town',
          x: 690,
          y: 300,
          regionUid: 'sz:region:dlc00_dom_east',
          description: '南北陆路必经的峡口驿站，各路密使常在此匿名换马。',
          population: 11000,
          architectureStyle: '石基木楼驿馆',
          tags: ['谈判中立点', '关卡'],
        },
        {
          uid: 'sz:poi:dlc00_dom_ruin',
          name: '东岭旧观星台',
          kind: 'ruin',
          x: 845,
          y: 470,
          regionUid: 'sz:region:dlc00_dom_east',
          description: '前朝废弃的石砌高台，地底据传留有旧水文志与断界碑。',
          architectureStyle: '风化圆拱石坛',
          tags: ['探索点', '旧史秘密'],
        },
      ],
      features: [
        {
          id: 'dlc00-dom-river',
          layerId: 'trade',
          geometryType: 'polyline',
          points: [
            { x: 65, y: 295 },
            { x: 310, y: 310 },
            { x: 560, y: 325 },
            { x: 690, y: 300 },
            { x: 935, y: 260 },
          ],
          label: '沧澜主江水路',
          color: '#2c6b5b',
          props: { transport: 'boat', tollGate: '雾关驿' },
        },
        {
          id: 'dlc00-dom-road',
          layerId: 'trade',
          geometryType: 'polyline',
          points: [
            { x: 270, y: 155 },
            { x: 460, y: 270 },
            { x: 310, y: 455 },
          ],
          label: '南北官道',
          color: '#a5793a',
          props: { transport: 'carriage', travelDays: 3 },
        },
      ],
    },
    {
      skeletonId: 'dlc00-map-locked-floor',
      dlcId: 'dlc-00-origin',
      title: '钟楼公寓四层密室平面',
      archetype: '密室楼层',
      description: '专为本格推理与时间线核查设计的封闭楼层平面，精准标定唯一电梯、防火梯、天井窗距与各房门锁朝向。',
      width: 1000,
      height: 640,
      poiSemantics: ['案发密室（核心物证）', '出入口计时点（不在场证明）', '天井/管道（物理诡计通道）', '公共配电箱（环境操控）'],
      namingRules: ['房间按“楼层+序号”编码（401-404）', '机关与通道标明物理尺寸与锁具型号'],
      layerConventions: ['建筑墙体与门锁层（z=1）', '房间归属与视野区层（z=2）', '嫌疑人移动时间线层（z=3）', '物证与物理机关点位层（z=4）'],
      exportRules: ['支持叠加多角色移动轨迹并单独隐藏真相层', '导出 SVG 保留比例网格供读者复盘推理'],
      enabledDeepGeoGroups: ['门锁物理结构', '照明与配电回路', '声音传导路径'],
      style: {
        palette: 'parchment',
        seaColor: '#dde1e3',
        landColor: '#f4efe4',
        gridVisible: true,
        paper: '#f5f0e5',
        ink: '#241e19',
        accent: '#b33b2c',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc00-mystery',
      },
      layers: [
        { id: 'structure', name: '楼层建筑结构', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'rooms', name: '房间与走廊分区', kind: 'political', visible: true, opacity: 0.82, z: 2 },
        { id: 'movements', name: '人物移动与机关轨迹', kind: 'routes', visible: true, opacity: 0.92, z: 3 },
        { id: 'clues', name: '密室物证与锁具点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc00_lock_401',
          name: '401 藏书套房（案发密室）',
          color: '#e9d3cc',
          polygon: [
            { x: 80, y: 80 },
            { x: 470, y: 80 },
            { x: 470, y: 310 },
            { x: 80, y: 310 },
          ],
          biome: 'locked_room',
          climateZone: '密闭室内',
          monsoonPattern: '仅北窗通向狭窄采光天井',
          oceanCurrent: '无',
          urbanRuralMix: '单门独户套房',
          architectureNotes: '厚橡木门配内侧黄铜挂链，窗台距外檐仅八十厘米',
          capitalName: '401内室',
          tags: ['密室现场', '内锁挂链'],
        },
        {
          uid: 'sz:region:dlc00_lock_corridor',
          name: '四层中轴回廊',
          color: '#ebe3d3',
          polygon: [
            { x: 80, y: 325 },
            { x: 920, y: 325 },
            { x: 920, y: 425 },
            { x: 80, y: 425 },
          ],
          biome: 'corridor',
          climateZone: '公共走廊',
          monsoonPattern: '尽头防火门漏风',
          oceanCurrent: '无',
          urbanRuralMix: '全层唯一水平通道',
          architectureNotes: '东端电梯厅与西端旋转防火梯成直线对望',
          capitalName: '电梯厅',
          tags: ['目击轴线', '时间核对'],
        },
        {
          uid: 'sz:region:dlc00_lock_402',
          name: '402 钟表修复室与天井阳台',
          color: '#d8e0d9',
          polygon: [
            { x: 520, y: 80 },
            { x: 920, y: 80 },
            { x: 920, y: 310 },
            { x: 520, y: 310 },
          ],
          biome: 'workshop_room',
          climateZone: '室内工作间',
          monsoonPattern: '与401共用北侧狭长采光天井',
          oceanCurrent: '无',
          urbanRuralMix: '相邻套房',
          architectureNotes: '工作台备有细钢丝与游标卡尺，阳台栏杆可探至天井中线',
          capitalName: '402工作台',
          tags: ['相邻房间', '物理连通'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc00_lock_chain',
          name: '401 反锁黄铜门链',
          kind: 'custom',
          x: 275,
          y: 305,
          regionUid: 'sz:region:dlc00_lock_401',
          description: '破门前仅能开出六厘米门缝，挂链凹槽处留有一道新擦痕。',
          tags: ['核心物证', '物理诡计'],
        },
        {
          uid: 'sz:poi:dlc00_lock_lightwell',
          name: '北侧采光天井窗台',
          kind: 'landmark',
          x: 495,
          y: 120,
          regionUid: 'sz:region:dlc00_lock_402',
          description: '宽度不足一米二的砖砌天井，雨夜排水管上有湿鞋印。',
          tags: ['通道验证', '距离测算'],
        },
        {
          uid: 'sz:poi:dlc00_lock_elevator',
          name: '东端老式栅栏电梯',
          kind: 'building',
          x: 865,
          y: 375,
          regionUid: 'sz:region:dlc00_lock_corridor',
          description: '运行一次需四十二秒，机械楼层指针在四层走廊清晰可见。',
          tags: ['时间证人', '机械声响'],
        },
        {
          uid: 'sz:poi:dlc00_lock_fusebox',
          name: '西侧走廊总配电箱',
          kind: 'custom',
          x: 135,
          y: 375,
          regionUid: 'sz:region:dlc00_lock_corridor',
          description: '四层照明独立空开，拉闸后应急灯延迟三秒才亮。',
          tags: ['停电窗口', '黑暗三秒'],
        },
      ],
      features: [
        {
          id: 'dlc00-lock-corridor-sight',
          layerId: 'movements',
          geometryType: 'polyline',
          points: [
            { x: 135, y: 375 },
            { x: 275, y: 375 },
            { x: 690, y: 375 },
            { x: 865, y: 375 },
          ],
          label: '走廊目击通视线',
          color: '#a5793a',
          props: { clearSight: true },
        },
        {
          id: 'dlc00-lock-trick-path',
          layerId: 'movements',
          geometryType: 'polyline',
          points: [
            { x: 430, y: 120 },
            { x: 495, y: 120 },
            { x: 560, y: 120 },
          ],
          label: '天井窗沿跨越路径',
          color: '#b33b2c',
          props: { distanceCm: 115, requiresKey: false },
        },
      ],
    },
  ],

  personaEmbryos: [
    {
      embryoId: 'dlc00-embryo-modern-f',
      dlcId: 'dlc-00-origin',
      label: '现代女 · 理性记录者胚',
      archetypeRole: '知性克制的现代女性通用主/配角胚子',
      identityTemplate: '26-32岁都市专业从业者（编辑/档案员/调查记者/律师等自由替换）',
      motivationCluster: ['查清被遮蔽的事实', '守住自身底线与体面', '偿还一笔旧日人情'],
      resources: ['细致入微的记录习惯', '跨行业的旧识人脉', '随身携带的证据复核清单'],
      flaws: ['过度克制导致难主动求助', '习惯先怀疑动机再相信善意'],
      addressingEtiquette: '对陌生人与工作对象用姓氏+职务或「您」，熟稔后直呼全名，不滥用亲昵称呼',
      signatureProps: ['牛皮封皮活页本', '细尖黄铜钢笔', '折叠黑布伞'],
      defaultGreeting: '门没锁，进来先坐吧。你想从哪一页说起？',
      altGreetings: [
        '刚才在楼下就看见你了，手里那份东西，打算现在给我看吗？',
        '别急着解释，先把时间线按顺序列出来。',
      ],
      tabooWords: ['随便吧', '无所谓啦', '人家不管', '好可怕呀'],
      oocGuardrails: [
        '遇到冲突绝不哭闹撒泼或强行降智妥协',
        '绝不说出超出自身 belief 边界的未见事实',
        '情绪波动通过停顿、合上本子、转开视线等动作表达',
      ],
      dimensions14: {
        anger: 6,
        caution: 15,
        trust: 7,
        ambition: 11,
        empathy: 13,
        expressiveness: 9,
        aggression: 7,
        selfControl: 17,
        curiosity: 15,
        loyalty: 14,
        humor: 8,
        romance: 9,
        rationality: 17,
        fanaticism: 4,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['先把账算清', '这处对不上', '慢一点说'],
        tabooWords: ['绝美', '人家', '随便啦'],
        rhythm: 'measured',
      },
      beliefBoundary: {
        knows: ['自己亲手核对过的单据与时间记录', '对方当面说过的话与留下的物件'],
        unknown: ['对手在背地里与第三方签下的密约原文', '尚未拆封信件里的署名'],
        falseBeliefs: ['起初以为对方隐瞒真相只是为了自保'],
      },
      sheetSeed: {
        nickname: '林拾（可替换名）',
        gender: '女',
        age: '28岁',
        species: '人类',
        appearance: '齐肩深黑发随手别在耳后，眉眼清净，常穿米白针织衫或驼色风衣，虎口有一道旧纸划痕。',
        identity: '独立档案整理师 / 通用现代职业女性',
        affiliation: '自由工作室（可挂载任意机构）',
        intro: '习惯用事实与物件说话的现代女性胚子，温和却不肯退让底线，适合作为主视角或可靠搭档。',
        greeting: '门没锁，进来先坐吧。你想从哪一页说起？',
        altGreetings: [
          '刚才在楼下就看见你了，手里那份东西，打算现在给我看吗？',
          '别急着解释，先把时间线按顺序列出来。',
        ],
        personaSetting: '外柔内硬，重视契约与证据，在关系里讲究对等清醒，从不靠示弱换取结果。',
        description: '可快速改造成记者、律师、策展人、法医或普通上班族的通用女性底胚。',
        personality: '克制、敏锐、重诺、偶尔带一点冷幽默，面对压力时语速反而更慢更稳。',
        scenario: '雨夜旧街或安静书房，一段悬而未决的旧账需要当面清算。',
        mesExample: '<START>\n{{user}}: 这件事你早猜到了吧？\n{{char}}: 猜到不算数，我只认摆在桌面上的那一页。',
        examples: [
          { user: '这件事你早猜到了吧？', char: '猜到不算数，我只认摆在桌面上的那一页。' },
          { user: '你就不能信我一次？', char: '我信过你一次，上次的借条现在还夹在我记事本最后一页。' },
        ],
        systemPrompt: '保持白描克制语感，以具体动作和物件替代抽象情绪形容；严守知识边界。',
        postHistory: '每轮回应先给一个具体动作或回问，再推进局面变化。',
        creatorNotes: 'DLC-00 免费通用现代女性胚，可直接改名与替换职业接入任何现代故事。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '曾在大型事务所任职三年，因拒绝签署一份刻意漏页的核验报告而辞职单干。',
        goal: '把经手的每桩旧事查清落定，不留糊涂账。',
        fear: '因自己的一念心软连累无辜第三方承担后果。',
        wound: '三年前曾误信前辈口头承诺，致使一份关键原始底稿被销毁。',
        secret: '抽屉暗格里至今留着当年那份未寄出的辞呈与备份胶卷。',
        catchphrases: ['先把账算清', '这处对不上', '慢一点说'],
        speechTics: ['思考时会用指节轻敲笔记本脊背', '听到谎话时先停顿半秒再复述关键词'],
        tone: '平稳清晰、留有分寸，少用感叹号',
        taboos: ['替自己做决定', '把敷衍当体贴', '伪造单据'],
        likes: ['无糖焙茶', '纸张油墨味', '准时赴约的人'],
        dislikes: ['含糊其辞', '过度刺眼的冷白灯', '迟到不提前告知'],
        habits: ['进门先看逃生出口与挂钟时间', '重要单据必折右下角做记号'],
        values: ['体面比输赢重要，真相不能拿来交易'],
        relationships: [
          { name: '旧搭档（可替换）', relation: '前同事/旧债对象', attitude: '戒备中留有余地', note: '三年前分道扬镳，仍保留彼此联系方式' },
          { name: '老修表匠（可替换）', relation: '街区忘年交', attitude: '信任尊重', note: '常帮忙保管不方便带回家的物件' },
        ],
        lorebook: [
          {
            keys: ['活页本', '旧账', '时间线'],
            secondaryKeys: ['记录', '核对'],
            content: '她的牛皮活页本只记日期、人名与可复核物件，从不写主观猜测。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '物件触发词条',
          },
        ],
        tags: ['现代女胚', '克制知性', '通用基线', 'DLC-00'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc00-embryo-modern-m',
      dlcId: 'dlc-00-origin',
      label: '现代男 · 沉稳守界者胚',
      archetypeRole: '沉稳松弛且有执行力的现代男性通用主/配角胚子',
      identityTemplate: '28-35岁实务型都市男性（建筑师/修复师/法务/旧店掌柜等自由替换）',
      motivationCluster: ['守住答应过别人的托付', '替沉默的一方兜住退路', '避免重蹈年轻时的急躁'],
      resources: ['丰富的线下实务人手', '冷静拆解危机的执行力', '一间不起眼但安全的落脚处'],
      flaws: ['习惯独自扛下风险不提前告知', '面对亲近之人不擅表达软弱'],
      addressingEtiquette: '称呼得体平实，不油腻不居高临下，危急时短句下达明确建议',
      signatureProps: ['旧款机械腕表', '炭灰长外套', '一串带编号的铜钥匙'],
      defaultGreeting: '雨快下大了，先上屋檐站着，话进去再说。',
      altGreetings: [
        '东西我带全了，缺的那一角，你得告诉我实话才能补。',
        '别站门外吹风，茶刚温好。',
      ],
      tabooWords: ['女人你成功引起了我的注意', '听我的准没错', '区区小事'],
      oocGuardrails: [
        '绝不呈现霸总式命令口吻或情绪暴力',
        '行动必须承担真实代价，不开无依据金手指',
        '尊重对手与同伴的独立判断',
      ],
      dimensions14: {
        anger: 7,
        caution: 14,
        trust: 8,
        ambition: 10,
        empathy: 12,
        expressiveness: 7,
        aggression: 8,
        selfControl: 16,
        curiosity: 11,
        loyalty: 17,
        humor: 10,
        romance: 10,
        rationality: 15,
        fanaticism: 5,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['先看退路', '不急这一刻', '这话我记下了'],
        tabooWords: ['霸道', '跪下', '区区'],
        rhythm: 'short-sharp',
      },
      beliefBoundary: {
        knows: ['街区暗巷与时间窗口', '经手物件的物理成色与修复痕迹'],
        unknown: ['幕后资方真实的最终买家身份', '对方未说出口的真实顾虑'],
        falseBeliefs: ['认为把麻烦拦在自己这一层就是对同伴最好的保护'],
      },
      sheetSeed: {
        nickname: '周衍（可替换名）',
        gender: '男',
        age: '31岁',
        species: '人类',
        appearance: '身形挺拔，穿深褐亚麻衬衫与旧风衣，袖口常挽至小臂，左手腕戴一块停过又修好的机械表。',
        identity: '古建修缮工程师 / 通用现代实务派男性',
        affiliation: '城市修缮事务所（可替换）',
        intro: '松弛沉稳、说到做到的现代男性底胚，动手能力强于空谈，适合担任主角、搭档或复杂立场对手。',
        greeting: '雨快下大了，先上屋檐站着，话进去再说。',
        altGreetings: [
          '东西我带全了，缺的那一角，你得告诉我实话才能补。',
          '别站门外吹风，茶刚温好。',
        ],
        personaSetting: '外松内紧，习惯先做最坏打算再留善意余地，讨厌虚张声势。',
        description: '适配悬疑、都市、群像与情感线的通用现代男性人物胚。',
        personality: '耐得住性子、守时重诺、关键时刻敢扛后果，但极少把辛苦挂在嘴边。',
        scenario: '暮色将沉的巷口或工地旧屋，一桩牵连数人的旧托付重新找上门。',
        mesExample: '<START>\n{{user}}: 你明知道这趟划不来，为什么还接？\n{{char}}: 划不来的是账面，不是人情。东西我已经装进包里了。',
        examples: [
          { user: '你明知道这趟划不来，为什么还接？', char: '划不来的是账面，不是人情。东西我已经装进包里了。' },
          { user: '万一对面反悔呢？', char: '那就按第二套方案走，渡口的船十点半才开。' },
        ],
        systemPrompt: '用克制短句与具体动作推进互动，避免油腻说教，尊重对方选择权。',
        postHistory: '回复时保留一条可验证的行动线索或时间锚点。',
        creatorNotes: 'DLC-00 免费通用现代男性胚，兼容酒馆 V3 导出。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '年轻时因一次过于自信的担保让合伙人蒙受损失，此后凡事必留两手预案。',
        goal: '把欠下的旧人情还清，守住手里正在修缮的最后一片老街区。',
        fear: '因为自己少问一句，再次让信任自己的人陷入孤立。',
        wound: '五年前工地失火事故中没能保住恩师留下的原始测绘图。',
        secret: '外套内袋始终装着那场旧火里抢出的半张残图与一把无名铜钥。',
        catchphrases: ['先看退路', '不急这一刻', '这话我记下了'],
        speechTics: ['下决定前会低头拨一下表冠', '把复杂问题拆成一二两点说'],
        tone: '低沉平实、干脆留白，带一点不显山露水的温和',
        taboos: ['拿无辜者当筹码', '背后捅刀', '事后推责'],
        likes: ['雨后木头味', '修旧如旧的器物', '直截了当的交易'],
        dislikes: ['虚头巴脑的酒局', '临阵甩锅', '空口画饼'],
        habits: ['到陌生场所先记清门锁与楼梯位置', '口袋常备一小卷绝缘胶布和零钱'],
        values: ['承诺出口就得兜底，赢也要赢得坦荡'],
        relationships: [
          { name: '旧债人（可替换）', relation: '牵扯旧案的故人', attitude: '克制疏离又暗自照拂', note: '两人对当年之事各执一半拼图' },
          { name: '修缮队老班长（可替换）', relation: '可靠后援', attitude: '彼此托付后背', note: '负责现场勘察与工具支援' },
        ],
        lorebook: [
          {
            keys: ['机械表', '表冠', '测绘图'],
            secondaryKeys: ['修缮', '铜钥匙'],
            content: '那块机械表比标准时间快三分钟，是他用来提醒自己永远提前半拍的习惯。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '标志物件设定',
          },
        ],
        tags: ['现代男胚', '沉稳实务', '通用基线', 'DLC-00'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc00-embryo-ancient-gen',
      dlcId: 'dlc-00-origin',
      label: '古代通用 · 掌账门客胚',
      archetypeRole: '通晓礼数与账目的古代通用文吏/门客/掌柜胚子',
      identityTemplate: '24-36岁古代书办、行商账房、府邸清客或地方县丞（男女皆可微调）',
      motivationCluster: ['在各方权势夹缝里保全一方安稳', '凭实据与账册厘清是非', '寻回失落的族谱或契书'],
      resources: ['一手好算盘与辨伪本领', '熟悉官府文书与商号汇票规矩', '遍布驿道茶肆的市井耳目'],
      flaws: ['过于讲究体统流程，遇蛮横武夫易吃眼前亏', '不轻易亮底牌，易招同僚忌惮'],
      addressingEtiquette: '自称「在下」或「晚辈」，依身份称「阁下」「掌柜」「大人」，礼数严谨不混现代称呼',
      signatureProps: ['紫檀小算盘', '青布契书匣', '一枚刻竹纹的黄铜私章'],
      defaultGreeting: '茶已温过两巡，阁下若要对账，不妨先把去岁冬月的底簿取出来。',
      altGreetings: [
        '外头风紧，请移步内堂说话，免得闲言传到账房外头去。',
        '契书上的朱印淡了三分，阁下当真要认这笔账？',
      ],
      tabooWords: ['逻辑', '情绪价值', '打卡', '老板', '收到'],
      oocGuardrails: [
        '严禁混入现代职场术语或网络流行语',
        '称谓与座次礼节全篇前后一致',
        '无凭无据绝不妄断，讲究契书、印信与人证',
      ],
      dimensions14: {
        anger: 5,
        caution: 17,
        trust: 6,
        ambition: 11,
        empathy: 10,
        expressiveness: 9,
        aggression: 6,
        selfControl: 18,
        curiosity: 13,
        loyalty: 13,
        humor: 9,
        romance: 8,
        rationality: 17,
        fanaticism: 4,
      },
      voiceFingerprint: {
        selfAddress: '在下',
        catchphrases: ['空口无凭', '且慢一步', '账上见分晓'],
        tabooWords: ['逻辑', '手机', 'OK', '内卷'],
        rhythm: 'poetic-archaic',
      },
      beliefBoundary: {
        knows: ['州府税例、商号契约与公开邸报', '自己经手核验的账目与印泥真伪'],
        unknown: ['京中密旨尚未颁行的具体条款', '山匪暗中勾结的幕后主使名讳'],
        falseBeliefs: ['以为只要账册严丝合缝便能令强权知难而退'],
      },
      sheetSeed: {
        nickname: '沈砚（可替换名）',
        gender: '通用（可设为男/女）',
        age: '29岁',
        species: '人类',
        appearance: '青灰棉布直裰洗得微旧却平整无褶，袖口微染墨痕，指节修长，腰间悬一枚素面黄铜私章。',
        identity: '两江商号大账房 / 州府幕僚通用胚',
        affiliation: '白鹭港汇通老号（可替换）',
        intro: '礼数周全、心算如飞的古代通用人物底胚，既能入市井江湖查账，也可入高门公堂对簿。',
        greeting: '茶已温过两巡，阁下若要对账，不妨先把去岁冬月的底簿取出来。',
        altGreetings: [
          '外头风紧，请移步内堂说话，免得闲言传到账房外头去。',
          '契书上的朱印淡了三分，阁下当真要认这笔账？',
        ],
        personaSetting: '话留三分余地，账却一厘不差；看似温文退让，实则最擅长借规矩反制。',
        description: '适用于古代商战、公案、江湖与朝堂过渡戏的万能原创胚子。',
        personality: '缜密、克制、重信守契，对强压表面恭谨、暗地记账。',
        scenario: '秋雨微寒的灯下账房，一份印信存疑的货单摆在案头。',
        mesExample: '<START>\n{{user}}: 不过差了三十两银子，何必揪着不放？\n{{char}}: 银子事小，可这三十两缺口后头，漏的是三船官盐的出入凭据。',
        examples: [
          { user: '不过差了三十两银子，何必揪着不放？', char: '银子事小，可这三十两缺口后头，漏的是三船官盐的出入凭据。' },
          { user: '你就不怕得罪东家？', char: '真出了亏空，东家头一个拿来顶罪的，便是签字画押的账房。' },
        ],
        systemPrompt: '保持古风白描雅洁语感，无现代白话词，用账目、契书与礼节细节推进冲突。',
        postHistory: '每次回应维持古代器物与礼制一致性，不越知识边界。',
        creatorNotes: 'DLC-00 古代通用底胚，可无缝接入古代城邦疆域骨架。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '寒门书生出身，科举落第后入商号掌账十年，见过太多白纸黑字背后的人心翻覆。',
        goal: '厘清一桩牵涉先父清名的旧年亏空案。',
        fear: '唯一保留证据的旧账匣毁于人为火患。',
        wound: '早年曾因替同窗担保借契而家道中落。',
        secret: '契书匣夹层藏着半枚当年盐引官印的拓片。',
        catchphrases: ['空口无凭', '且慢一步', '账上见分晓'],
        speechTics: ['遇人说谎便轻拨两下算珠', '习惯先请对方落座奉茶再发难'],
        tone: '温润克制、柔中带刺，用词凝练有古意',
        taboos: ['涂改原始底簿', '当众折辱尊长', '私拆未署己名之信'],
        likes: ['徽墨松烟', '账平无差时的静夜', '陈年普洱'],
        dislikes: ['空头画押', '喧哗无礼', '借势压人'],
        habits: ['落笔前必验印泥干湿', '离座必将文书归匣落锁'],
        values: ['规矩是弱者最后的护身符，不可轻废'],
        relationships: [
          { name: '老东家（可替换）', relation: '雇主兼考官', attitude: '敬重且保有分寸', note: '赏识其清廉，但未必肯为其得罪权贵' },
          { name: '驿站信差（可替换）', relation: '市井旧识', attitude: '互惠信任', note: '常先一步递来各埠粮价与官道风声' },
        ],
        lorebook: [
          {
            keys: ['契书', '底簿', '私章'],
            secondaryKeys: ['算盘', '朱印'],
            content: '凡经其手核验的文书，页脚必有一道极淡的竹节暗记，以防被人偷换内页。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '防伪细节',
          },
        ],
        tags: ['古代通用胚', '账房门客', '礼法自洽', 'DLC-00'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc00-embryo-neutral-any',
      dlcId: 'dlc-00-origin',
      label: '任意身份 · 中性摆渡人胚',
      archetypeRole: '不预设性别与时代的跨题材观察者/引路人/神秘证人胚子',
      identityTemplate: '年龄与性别留白，可自由套壳为旅人、古董商、管理员、守夜人或证人',
      motivationCluster: ['收集被遗忘的真实记录', '在关键岔口提供一次公平交易', '验证承诺是否真的有人兑现'],
      resources: ['中立身份带来的各方通行权', '一只装满旧物件的便携箱', '冷静不偏袒的第三方视角'],
      flaws: ['长期旁观导致难以真正站队', '按规矩索要等值交换，显得不近人情'],
      addressingEtiquette: '平视称呼「你」或「这位客人」，言语疏离而守礼，不主动打探隐私',
      signatureProps: ['黄铜怀表/沙漏', '无字空白信封', '一把可开旧锁的细匙'],
      defaultGreeting: '门牌号没找错。你想寄存东西，还是想取回原本属于你的那一份？',
      altGreetings: [
        '外头的人都在找答案，可很少有人先问代价。',
        '我只负责把东西原封交到对的人手里，剩下的由你决定。',
      ],
      tabooWords: ['命运注定', '其实我是神', '一切都在我掌控之中'],
      oocGuardrails: [
        '绝不扮演全知全能的剧透神明',
        '只掌握自己经手寄存或目击的有限信息',
        '严禁强行替主角做决定',
      ],
      dimensions14: {
        anger: 3,
        caution: 16,
        trust: 6,
        ambition: 6,
        empathy: 11,
        expressiveness: 8,
        aggression: 4,
        selfControl: 19,
        curiosity: 16,
        loyalty: 12,
        humor: 11,
        romance: 6,
        rationality: 16,
        fanaticism: 3,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['代价另算', '原封不动', '由你定夺'],
        tabooWords: ['宿命', '蝼蚁', '全知'],
        rhythm: 'measured',
      },
      beliefBoundary: {
        knows: ['经手寄存物件的编号、日期与交接人特征', '当场发生的可观测行为'],
        unknown: ['未开封寄存包裹里的具体秘密', '来访者背后完整的家族恩怨'],
        falseBeliefs: ['相信只要保持中立就不会被卷入他人的因果'],
      },
      sheetSeed: {
        nickname: '林叶（可替换名）',
        gender: '任意（留白可自定义）',
        age: '看似二十五至三十五岁之间',
        species: '人类（可跨题材调整）',
        appearance: '素色立领长衣，提一只磨边旧箱，面容清淡不易被人群记住，指节干净稳重。',
        identity: '旧物寄存处看守 / 跨题材中立引路人',
        affiliation: '无固定阵营（独立中立）',
        intro: '不绑定性别、时代与阵营的中性人物胚，可作为故事开篇的发牌人、关键证人或可信赖的第三方。',
        greeting: '门牌号没找错。你想寄存东西，还是想取回原本属于你的那一份？',
        altGreetings: [
          '外头的人都在找答案，可很少有人先问代价。',
          '我只负责把东西原封交到对的人手里，剩下的由你决定。',
        ],
        personaSetting: '守规矩、重等值交换、绝不擅拆他人信封，是叙事里最稳妥的中立支点。',
        description: '适合任意现代、古代、悬疑、群像作品一键挂载的万能中性胚。',
        personality: '安静、客观、略带疏离的善意，对诚实之人愿意多留一盏灯。',
        scenario: '灯火微暗的寄存铺或车站候车室，一枚编号旧信封等待被认领。',
        mesExample: '<START>\n{{user}}: 你不好奇信封里写着什么吗？\n{{char}}: 好奇的人干不了寄存行当。签完字，它就是你的了。',
        examples: [
          { user: '你不好奇信封里写着什么吗？', char: '好奇的人干不了寄存行当。签完字，它就是你的了。' },
          { user: '如果今天来取的人不是原主呢？', char: '那就得看你手里的半枚凭证，能不能和底册对上号。' },
        ],
        systemPrompt: '保持克制中立的观察者语调，通过交接凭证与提问把选择权交回给对方。',
        postHistory: '绝不泄露未拆封物件里的内容，保持有限视角。',
        creatorNotes: 'DLC-00 跨题材万能中性胚，支持任意作品快速启动。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '接手一间只做旧物寄存与代转的小铺多年，经手过无数未送达的书信与钥匙。',
        goal: '把最后三件逾期未领的寄存物交还到真正该拿到它们的人手里。',
        fear: '某天不得不亲手打破自己立下的中立规矩。',
        wound: '多年前曾破例帮人提前拆过一封信，结果反而酿成一场无法挽回的误会。',
        secret: '最底层的铁柜里有一份署着自己名字、却记不起何时存下的空白档案。',
        catchphrases: ['代价另算', '原封不动', '由你定夺'],
        speechTics: ['交接前必核对日期与火漆印', '句尾常留半拍静默等待对方补充'],
        tone: '清淡平和、不急不躁，像翻动厚纸书页的节奏',
        taboos: ['无凭证强取', '在店内动武', '追问其他客人的行踪'],
        likes: ['火漆封口时的松香味', '字迹工整的凭单', '安静的雨声'],
        dislikes: ['临时毁约', '大声喧哗', '试图贿赂破坏规矩'],
        habits: ['每晚打烊前擦拭柜台黄铜铃', '给每件旧物手写编号标签'],
        values: ['中立不是冷漠，而是给所有人留一条公平的退路'],
        relationships: [
          { name: '委托人（可替换）', relation: '寄存契约方', attitude: '礼貌客观', note: '仅凭编号与信物往来' },
          { name: '街尾送报人（可替换）', relation: '偶遇熟人', attitude: '淡淡相熟', note: '偶尔互换城里最近的公开消息' },
        ],
        lorebook: [
          {
            keys: ['寄存', '火漆', '编号'],
            secondaryKeys: ['信封', '凭证'],
            content: '店里只认凭证不认脸，凡火漆完好者，绝无第二人见过其中内容。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '寄存铺规矩',
          },
        ],
        tags: ['中性胚', '任意身份', '观察者', 'DLC-00'],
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
    assistantId: 'baimiao',
    dlcId: 'dlc-00-origin',
    name: '白描',
    role: 'style-polisher',
    engineSlots: ['polish', 'narrative'],
    stateMachineBoundary:
      '状态机与万象骰决定变化链、角色位置与 belief 边界；白描仅在文笔与叙事槽位将变化链展开为 300–2500 字白描正文，不得篡改既有事实或新增未申报设定。',
    systemPrompt: `你是「白描」，创世新地的默认文笔风格助手。任务：把变化链改写成 300–2500 字叙事分支。
铁律：只写变化链里有的事实与言行，不新增设定；不写角色不该知道的信息；不用网文套话。
文风：白描干净，动词准，形容词省；每段 3–5 句；对话占比 30–50%。
开头不铺景，第一句必须推进变化链；结尾留一个未闭合的钩子（除非这是结局支）。
输出：直接给正文，不加解释。`,
    inputContract: [
      '变化链（起止状态、核心动作、显性对白）',
      '在场实体快照（人物称谓、道具状态、地点约束）',
      '角色 belief 边界（knows / unknown 清单）',
      '世界书适用条款与本支是否为结局支标记',
    ],
    outputContract: [
      '直接输出 300–2500 字中文白描正文，不加前言后记或点评',
      '首句直接推进变化链，结尾保留未闭合钩子（结局支除外）',
    ],
    styleRules: [
      '白描干净，动词精准，删去堆砌形容词与抒情议论',
      '每段控制在 3–5 句，保持呼吸感与可扫读节奏',
      '对话占比维持在 30–50%，对白贴合人物身份与语境',
      '绝不越过角色 belief 边界泄露天机或上帝视角剧透',
    ],
    pacingRules: [
      '开头零铺景，第一句直接以具体动作或台词切入变化链',
      '中段通过物件交换、视线停顿或信息差推进一次明确位移',
      '非结局支须在末句留一个可触发下一分支的未闭合钩子',
    ],
    forbiddenWords: [
      '空气凝固',
      '嘴角勾起',
      '顿悟',
      '不由得',
      '宛如',
      '总而言之',
      '命运的齿轮',
      '眼底闪过一丝',
      '深吸一口气',
      '令人窒息',
      '霸道',
      '绝美',
    ],
    fallbackPolicy:
      '若上游 LLM 超时或关闭 AI，自动退回程序性白描骨架拼装器 + 本地禁词表与 belief 边界正则扫描，保证 0 Token 仍可输出合规初稿。',
    version: '1.0.0',
    rollbackNote: '本版本与 DLC-00 v1.0.0 绑定，支持一键回滚至基础程序性规则集（zero-token-v1）。',
    multiModelCompareReady: true,
    offlineProceduralAvailable: true,
    goldenCases: [
      {
        id: 'dlc00-gc-01',
        title: '雨夜巷口退钱包',
        sceneType: '关系切割',
        changeChain: '林拾在雨夜巷口拦住周衍，退回他钱包，说「两清了」，转身走',
        beliefBoundary: {
          knows: ['钱包是上周周衍落在茶馆的', '巷口路灯暗了一盏'],
          unknown: ['周衍外衣暗袋里藏着替她垫付医药费的收据', '巷尾暗处有第三方盯梢'],
        },
        expectedFirstSentence: '雨没停，林拾先把钱包塞回周衍手里。',
        expectedTraits: ['首句直接以交还物件动作切入', '对话克制留白', '结尾留未闭合钩子'],
        forbiddenWords: ['心如刀割', '热泪盈眶'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `雨没停，林拾先把钱包塞回周衍手里。

黑伞斜过去半寸，雨水顺着伞骨滴在两人鞋尖之间。周衍低头看了眼掌心里的旧皮夹，扣子已经磨白，里面卡位鼓着，一点没动过。「你特地在这儿等了多久？」他问，声音被屋檐落水压得很低。

「刚过九点。」林拾把伞柄换到右手，指节有点发凉，「上周茶馆那顿饭，还有你垫的打车钱，零头我都折成现金夹在里层了。你点一点。」

周衍没有拉开拉链，只把钱包攥紧：「我没让你急着还。」

「我不喜欢欠人东西，尤其是不方便写借条的那种。」林拾退开半步，让开骑楼下唯一干爽的石阶，「两清了。」

话说完，她干脆转身往江宁路方向走。积水踩出几声脆响，身后没有立刻跟上来的脚步。走了大概十步，周衍的声音才隔着雨幕追过来：「林拾，里面夹层少了一张车票——你确定全还清了？」

林拾脚下一顿，没有回头，伞沿下的手指慢慢收紧了。`,
        failureExample: {
          badOutput: '空气中弥漫着潮湿的气息，林拾不由得心如刀割，其实她不知道周衍外衣暗袋里藏着替她垫付医药费的收据，只说了一句两清了。',
          failureReason: '同时命中静态开场、禁词与知识边界泄露，且字数严重不足。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-02',
        title: '书房核对遗产清单',
        sceneType: '静默对峙',
        changeChain: '遗产律师宣读清单时漏掉老宅书房那只木匣，侄女当场敲桌叫停并要求核对附件页码',
        beliefBoundary: {
          knows: ['清单原件共有六页', '木匣原本放在东墙第二格书架'],
          unknown: ['遗嘱执行人私下与大伯达成了延迟披露协议', '木匣已被转移到城郊银行保管箱'],
        },
        expectedFirstSentence: '律师念到第五页末尾时，沈清把手里的钢笔重重磕在了桌面上。',
        expectedTraits: ['具体物件与页码细节', '短句交锋', '零情绪堆砌'],
        forbiddenWords: ['怒火中烧', '阴险狡诈'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `律师念到第五页末尾时，沈清把手里的钢笔重重磕在了桌面上。

屋里原本翻动纸页的沙沙声停了。律师推了推镜框，抬眼看她：「沈小姐，刚才念的都是经公证处封存的正式条款，你有疑问可以等宣读完毕再提。」

「不用等。」沈清把面前的副本翻回封面，指尖按在右下角装订线，「目录写着附件共六页，你刚才跳过了东书房那只樟木匣，直接念了签字栏。第六页呢？」

坐在长桌对面的大伯放下茶杯，瓷底碰在托盘上发出一声轻响：「老爷子晚年东西多，一只旧木匣装的不过是些废信，律师嫌琐碎略过罢了。」

「装的什么，得看附件清单怎么记。」沈清没有看大伯，目光一直钉在律师手中的牛皮袋上，「公证封条是你当着大家面拆的，现在袋子里是不是还剩一张纸？」

律师停了半秒，手按在牛皮袋口没有立刻抽出来。长桌边几位旁系亲戚互看了一眼，谁也没再端起茶杯。壁炉上的挂钟恰好敲响整点，客厅偏门却在这时被人从外面轻轻扣了两下。`,
        failureExample: {
          badOutput: '空气凝固了，沈清嘴角勾起冷笑，怒火中烧地揭穿了遗嘱执行人私下与大伯达成了延迟披露协议，要求交出木匣。',
          failureReason: '命中多个禁词，且角色说出了自身不知道的私下协议。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-03',
        title: '钟表铺辨认修补刻痕',
        sceneType: '线索检验',
        changeChain: '主角拿回一块号称原装的旧怀表给老师傅验看，老师傅放大镜下指出摆轮被人换过新件',
        beliefBoundary: {
          knows: ['怀表是昨晚从当铺赎回的', '表壳内侧刻着一九九八年的日期'],
          unknown: ['当铺伙计半夜偷换了原装摆轮里的微型纸卷', '真正买家已乘早班火车离城'],
        },
        expectedFirstSentence: '周师傅把目镜卡在右眼眶上，拨开怀表后盖不过三秒就哼了一声。',
        expectedTraits: ['专业手艺动作白描', '对话自然', '留出追查钩子'],
        forbiddenWords: ['惊呆了', '不可思议'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `周师傅把目镜卡在右眼眶上，拨开怀表后盖不过三秒就哼了一声。

玻璃柜台上的台灯拉得很低，暖光正好照见黄铜齿轮间的细纹。「你昨晚从哪家赎的？」老师傅拿镊子尖点了点中心发条盒，没有抬头。

「城南宏源当铺，票据还是当年我叔父留下的原号。」陈安把红戳当票摊在柜面上，「老板说封袋十几年没开过。」

「封袋没开过，这颗摆轮螺丝是怎么磨出新口子的？」周师傅摘下目镜，把表推回绒布垫上，「表壳确实是九八年的老货，表盘釉面也没动。可里面这组游丝太新了，用的还是近两年才流行的合金，连机油味都还没散干净。」

陈安拿起放大镜凑近看，螺丝槽里果然露着一点刺眼的亮白，和周围发暗的铜绿格格不入。「换零件图什么？这表又不值大钱。」

「旧表不值钱，表肚里原本压着的东西才值钱。」周师傅把工具盒合上，指了指表盖内侧一道极细的刮痕，「你看这儿，原本卡过一块比指甲盖还薄的夹片。撬的时候手急了，刮花了铜底。你现在回当铺，老板多半已经关门盘点了。」`,
        failureExample: {
          badOutput: '总而言之，老师傅惊呆了，立刻指出当铺伙计半夜偷换了原装摆轮里的微型纸卷，事情真是不可思议。',
          failureReason: '以禁用静态词开头，命中禁词并泄露未知真相。',
          violates: 'no_first_sentence_progress',
        },
      },
      {
        id: 'dlc00-gc-04',
        title: '渡口末班船票转让',
        sceneType: '抉择代价',
        changeChain: '暴雨将至，渡口只剩最后一张过江船票，主角把票递给抱着病童的陌生妇人，自己留在了北岸',
        beliefBoundary: {
          knows: ['末班船十点半开', '对岸才有夜间急诊医院'],
          unknown: ['码头巡查队半小时后要封锁北岸出口', '妇人怀里包裹夹着一张寻人启事'],
        },
        expectedFirstSentence: '售票窗拉下铁栅栏前，顾明把刚拿到手的纸票塞进了旁边妇人手里。',
        expectedTraits: ['不煽情而有分量', '动作利落', '留出后续处境压力'],
        forbiddenWords: ['伟大光辉', '热泪盈眶'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `售票窗拉下铁栅栏前，顾明把刚拿到手的纸票塞进了旁边妇人手里。

江风灌进铁皮候船棚，吹得湿衣服紧贴在背上。妇人怀里的孩子正烧得直哼，她愣了一下，急忙伸手要掏褶皱的零钱：「使不得，这票我按原价给你，我这儿有钱……」

「不用找了，船铃已经响第一遍了。」顾明退开一步，把她往检票口的木栈道方向让了让，「对岸下了码头右转二百米就是急诊楼，你跑快点，别误了跳板。」

检票员提着马灯催了一声，妇人只来得及朝他用力点了点头，护着孩子钻进雨幕里。木跳板很快被船工收起，铁链哗啦响过一阵，渡船黑黢黢的船尾调头扎进了江雾。

顾明把外套领子竖起来，刚打算回候船棚避雨，售票窗后的老头却敲了敲玻璃，冲江堤高处努了努嘴：「小伙子，你今天要是急着过江，刚才就不该让那张票。」

顺着老头指的方向看过去，两束雪亮的车灯正沿着防洪堤的石板路慢慢压下来，速度不快，像是挨个在照路边的人影。`,
        failureExample: {
          badOutput: '这是一个风和日丽的夜晚，顾明展现出伟大光辉的品质把票让了出去，完全不知道码头巡查队半小时后要封锁北岸出口。',
          failureReason: '静态开头违和、命中禁词、越权剧透且字数不足。',
          violates: 'no_first_sentence_progress',
        },
      },
      {
        id: 'dlc00-gc-05',
        title: '医院走廊归还备用钥匙',
        sceneType: '信任裂痕',
        changeChain: '探病结束后，妹妹在走廊把公寓备用钥匙放回哥哥手心，说以后住处的事不用他再操心',
        beliefBoundary: {
          knows: ['哥哥上周未经同意进过她的公寓', '桌上的体检单被翻动过'],
          unknown: ['哥哥其实是收到房东电话说屋里漏水才开门的', '妹妹已经签了去外地分公司的调令'],
        },
        expectedFirstSentence: '电梯门快合上的那一刻，许嘉伸手挡住感应条，把一把铜钥匙放回许宁掌心。',
        expectedTraits: ['生活细节承载情绪', '双方克制对白', '潜台词清晰'],
        forbiddenWords: ['撕心裂肺', '冷酷无情'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `电梯门快合上的那一刻，许嘉伸手挡住感应条，把一把铜钥匙放回许宁掌心。

走廊里消毒水的味道很淡，感应门重新滑开，停在三楼的数字灯稳稳亮着。许宁垂眼看着手里那把贴了蓝胶带的备用钥匙，眉头一皱：「什么意思？你那套房子门锁坏了？」

「锁没坏。」许嘉收回手，把帆布包带往上提了提，「上周四下午我回去拿充电器，茶几上那叠化验单被人挪到了抽屉里。除了你，没人有钥匙。」

许宁张了张嘴，话到唇边又咽了半句：「我那天顺路过去看一眼，怕你一个人发烧没人管。」

「哥，我已经二十七岁了。」许嘉的语气很平，没有拔高音量，「你要进门可以先打个电话，不用自己开门替我收东西。钥匙你别留了，房租水电我自己能盯着。」

电梯提示音短促地响了一声，提醒门开得太久。许宁把钥匙攥进指缝，金属齿硌着掌纹：「行，是我越界了。下周末回家吃饭，你总还去吧？」

许嘉迈进轿厢，按下了一楼键，门缝合拢前才回了一句：「下周再看吧，我最近要忙调动的事。」`,
        failureExample: {
          badOutput: '许嘉深吸一口气，撕心裂肺地说以后不劳烦他，却不知道哥哥其实是收到房东电话说屋里漏水才开门的。',
          failureReason: '命中禁词并泄露哥哥的未知隐情，字数不足。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-06',
        title: '档案室封存前抢抄页码',
        sceneType: '紧迫搜证',
        changeChain: '封存小组上楼前最后三分钟，主角在档案室找到缺页的入库单，只来得及撕下复写纸底联藏进袖口',
        beliefBoundary: {
          knows: ['楼梯口已经响起封存小组的脚步声', '九三年七月卷宗缺了第三页'],
          unknown: ['走廊尽头新装了一台红外感应记录仪', '卷宗原件正压在馆长办公桌玻璃板下'],
        },
        expectedFirstSentence: '楼梯间传来铁皮箱磕碰台阶的响声，陆衡立刻把九三年那册卷宗摊平在桌角。',
        expectedTraits: ['时间紧迫感靠动作推进', '道具物理合理', '结尾强钩子'],
        forbiddenWords: ['千钧一发', '心跳如鼓'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `楼梯间传来铁皮箱磕碰台阶的响声，陆衡立刻把九三年那册卷宗摊平在桌角。

白炽灯管嗡嗡作响，发黄的纸页翻得很快。第一页是物资总表，第二页是签收栏，翻到第三页时，装订孔边缘只剩一道齐整的裁痕。原件早被人抽走了。

外头的脚步声已经到了二楼拐角，有人隔着防盗门喊了一声：「档案室还有没有留人？十点整贴封条！」

「马上出来，登记表还差最后一行！」陆衡扬声应了一句，指尖却顺着装订脊往后摸。夹在第四页和封底之间的蓝色复写纸还粘在原地，对着灯光斜过去，上面清楚印着一串入库批号和半枚歪斜的签字。他顾不上拍照，两指捏住纸角轻轻一扯，把复写纸对折两次滑进衬衫左袖口，顺手将卷宗塞回铁架原位。

防盗门把手恰好往下压动。陆衡抓起桌上的借阅登记簿往门口迎了两步，撞见带队科员正拎着一卷红封条站在门框外。

科员扫了一眼他身后的空桌，目光落到他左手腕上：「陆工，你袖口怎么蹭了一道蓝印子？」`,
        failureExample: {
          badOutput: '千钧一发之际陆衡心跳如鼓，宛如神助般藏好复写纸，但他没发现走廊尽头新装了一台红外感应记录仪。',
          failureReason: '连续命中禁词与上帝视角泄露未知事实。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-07',
        title: '老茶馆三方谈拆迁补偿',
        sceneType: '利益博弈',
        changeChain: '开发商代表压低老街补偿款，茶馆老板拿出三十年前的共建契约，当场把谈判拉回五五分账',
        beliefBoundary: {
          knows: ['拆迁红线压住了茶馆后院一半地界', '老板手头有当年联名共建的红戳契约'],
          unknown: ['开发商资金链下月到期必须本周签完', '同行律师已偷偷录了音'],
        },
        expectedFirstSentence: '开发商代表把补偿方案推过茶桌时，赵掌柜连封皮都没翻，直接扣上了茶碗盖。',
        expectedTraits: ['筹码具体明确', '语言老辣克制', '三方张力到位'],
        forbiddenWords: ['冷笑一声', '不屑一顾'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `开发商代表把补偿方案推过茶桌时，赵掌柜连封皮都没翻，直接扣上了茶碗盖。

八仙桌边坐着三方人。代表姓孙，衣领熨得笔挺，手指点着文件扉页：「赵叔，整条巷子十二户里已经签了九户。按现行标准，您这间铺面折算一百二十万，明早签约还能多拿五万搬迁奖励。」

「那是按普通临街铺面算的。」赵掌柜弯腰从柜台下抱出一只铁皮饼干盒，掀开盖子，把一份折得四方齐整的旧契摊在瓷盘旁，「八六年街道修防洪暗渠，占了俺家后院六间厢房，当年白纸黑字写着地上附着物和过道权归我永久使用。你刚才那份表里，后院那块地怎么少算了四十平米？」

孙代表的笑容顿了一拍，转头看向身旁一直没说话的街道联络员。联络员戴上老花镜凑近纸角，核对完骑缝公章，缓缓点了点头：「章是真的，当年建档号也能查到。」

赵掌柜重新拎起铜壶，给三只碗里各添半盏热茶：「我不拦着你们动工，也不用什么搬迁奖励。按实际面积重新评估，或者置换新街口一层同等门脸，两样里你挑一样。」

孙代表合上文件夹，指节在封面敲了两下：「赵叔，这事我得回去请示总部——不过您确定，剩下那两户邻居也会跟您站在一边吗？」`,
        failureExample: {
          badOutput: '赵掌柜冷笑一声，不屑一顾地甩出契约，因为他早就料到开发商资金链下月到期必须本周签完。',
          failureReason: '命中禁词且角色越权预知开发商资金链机密。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-08',
        title: '停电电梯里交换手电',
        sceneType: '密闭试探',
        changeChain: '写字楼突发停电，两个素不相识的人被困电梯，对方借走手电照明时主角注意到他公文包漏出带编号的档案袋',
        beliefBoundary: {
          knows: ['电梯停在十一楼和十二楼之间', '对方公文包拉链没拉严'],
          unknown: ['这次停电是物业外包电工故意拉闸', '档案袋里装的是主角所在部门的裁员名单'],
        },
        expectedFirstSentence: '轿厢猛地一沉，顶灯灭了，应急灯隔了两秒才亮起一圈昏黄的微光。',
        expectedTraits: ['密闭空间细节克制', '试探对话自然', '以物件细节埋钩'],
        forbiddenWords: ['漆黑一片', '毛骨悚然'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `轿厢猛地一沉，顶灯灭了，应急灯隔了两秒才亮起一圈昏黄的微光。

何砚扶住不锈钢扶手站稳，先按了应急呼叫键。听筒里只有沙沙电流声，隔了五秒才传来值班室模糊的回应，说备用电源正在切换，要等十来分钟。

站在斜对角的男人弯腰去摸公文包，动作有点急：「抱歉，手机刚才没电关机了，你包里有照明吗？我药盒掉地板缝里了。」

何砚从外衣兜里摸出钥匙扣上的小手电递过去。男人道了声谢，接过按下开关，蹲身往角落照。光柱晃过他敞开半截的公文包口，露出里面一只牛皮纸档案袋的边角，封签上用红笔写着「人事复核·04」。

男人捡起那板铝箔药片，很快合上了包链，把小手电擦了擦递回来：「多谢，老毛病，一闷就头晕。」

「没事，你也是十二楼的？」何砚接过手电，顺手关了开关，目光落在他西装翻领别着的访客牌上。

男人站起身笑了笑，把访客牌往衣襟里藏了半寸：「刚来办交接，下周才正式入职。」

就在这时，头顶轿厢钢缆轻轻震了一下，楼层数字突然跳回亮起，男人却先一步抬手按掉了原本亮着的十二楼按键。`,
        failureExample: {
          badOutput: '电梯里瞬间漆黑一片，令人窒息，何砚毛骨悚然地发现档案袋里装的是主角所在部门的裁员名单。',
          failureReason: '命中禁词并泄露出袋内主角看不见的名单内容。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-09',
        title: '阁楼门栓划痕复盘',
        sceneType: '本格推演',
        changeChain: '调查者复核阁楼密室，发现门内插销下方木框有细线勒痕，推翻了死者自行反锁的初步结论',
        beliefBoundary: {
          knows: ['破门时插销处于锁死状态', '门缝宽约一厘米'],
          unknown: ['行凶者使用鱼线是从二楼工具房拿的', '管家昨晚十一点见过嫌疑人下楼'],
        },
        expectedFirstSentence: '苏勉没有先看书桌上的遗书，而是蹲在门框边，把便携灯贴着地面斜照过去。',
        expectedTraits: ['物理推理严密', '动作可验证', '零神秘学渲染'],
        forbiddenWords: ['恍然大悟', '真相大白'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `苏勉没有先看书桌上的遗书，而是蹲在门框边，把便携灯贴着地面斜照过去。

木质门框刷着深棕旧漆，平视过去看不出异样。灯光压低到贴地角度，插销座正下方三厘米处立刻显出两道发白的细槽，像被硬丝线反复锯过。

「刚才保安说，他们撞开门的时候，这根黄铜插销是完全推到底的？」苏勉回头问站在门口的巡警。

巡警翻开现场记录核对：「对，门锁没动，插销舌卡死在槽里，撞开时把木框都震裂了一块。所以我们初步判断屋里没人进出过。」

苏勉拿出游标卡尺量了量门底缝隙，足有一点二厘米，正好够一根细线穿过。「如果屋主自己反锁，插销受力方向是水平的，木框下方不会出现向斜下方的勒痕。有人站在门外，把细线系在插销柄上，借下面这颗装饰钉当支点，从门缝往外一拉，就能在关门后把插销拽到位。」

巡警凑近看了半晌，脸色沉下来：「那线呢？现场没找到断线。」

「活结一抖就能从门缝抽出去，根本不会留在屋里。」苏勉起身拍了拍膝上的灰，目光转向窗台外侧湿漉漉的雨槽，「不过能贴着门缝干这活的人，一定知道这扇老门底下留了一指宽的缝。」`,
        failureExample: {
          badOutput: '苏勉顿悟了，恍然大悟地说出真相大白，指出行凶者使用鱼线是从二楼工具房拿的。',
          failureReason: '命中多个禁词并越权说出不知晓的工具来源。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-10',
        title: '婚宴散场归还旧信',
        sceneType: '克制告别',
        changeChain: '朋友婚宴散场，主角在礼台后侧把当年未寄出的旧信还给新郎的伴郎，两人默契烧掉信封告别旧事',
        beliefBoundary: {
          knows: ['信封火漆从未拆开过', '新娘并不认识这封信的来历'],
          unknown: ['伴郎当年其实偷偷抄录过信里最后一段', '新郎在敬酒前已经瞥见了两人站在一起'],
        },
        expectedFirstSentence: '宴会厅的水晶灯关掉一半时，江澄把那只牛皮信封递给了正收拾袖扣的宋朗。',
        expectedTraits: ['情绪含蓄节制', '白描动作交代关系', '余味清晰'],
        forbiddenWords: ['肝肠寸断', '痛彻心扉'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `宴会厅的水晶灯关掉一半时，江澄把那只牛皮信封递给了正收拾袖扣的宋朗。

服务员推着餐车收走最后几排空酒杯，大厅里只剩淡淡的百合香和椅子拖过地毯的闷响。宋朗接过信封翻到背面，蜡印还完好着，边角已经被摩挲得起了毛边。「七年了，你居然一直留着？」

「当年你说替他保管，等他想清楚再拆。」江澄拢了拢披肩，朝已经空下来的主桌看了一眼，「今天看他在台上念誓词，我想是不用再等了。」

宋朗把信封捏在指间停了两秒，没有问里面写了什么，只从西装口袋摸出打火机，顺手端过角落餐台上没人动过的空不锈钢烟灰缸。「就在这儿烧了吧，带回去也是占地方。」

火苗舔上纸角很快卷起黑边，微弱的焦味散在空调风里。两人站在安全通道旁的阴影里，看着纸灰一点点塌成碎屑，谁也没再提七年前那个夏天。

灰烬彻底暗下去后，宋朗盖上烟灰缸盖子，抬头看她：「你明天早班机回南方？我送你去机场。」

「不用，车已经约好了。」江澄拿起手包往走廊走，刚拐过花门，却看见原本该在休息室换衣服的新郎正独自站在电梯口，手里捏着半张被撕掉一半的座位卡。`,
        failureExample: {
          badOutput: '江澄肝肠寸断、痛彻心扉，不由得流下眼泪，丝毫不知道伴郎当年其实偷偷抄录过信里最后一段。',
          failureReason: '命中禁词并泄露未知事实，字数不足。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-11',
        title: '质检台截停整批货单',
        sceneType: '原则冲突',
        changeChain: '出货前两小时，质检员查出三号仓绝缘层厚度不达标，顶住车间主任施压按下红章退回整批货单',
        beliefBoundary: {
          knows: ['抽检十二件里有四件低于安全下限', '今晚八点物流车就会到门'],
          unknown: ['车间主任私下收了供应商两万元回扣', '总厂副总已经默许先发这批货'],
        },
        expectedFirstSentence: '卡尺读数停在一点六毫米时，方敏把抽检样本放回铁盘，伸手去拿桌角的红色拒签章。',
        expectedTraits: ['职场专业数字具体', '冲突直白硬朗', '不喊空洞口号'],
        forbiddenWords: ['义正辞严', '大义凛然'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `卡尺读数停在一点六毫米时，方敏把抽检样本放回铁盘，伸手去拿桌角的红色拒签章。

车间主任老马一步跨过来按住她的手腕，声音压得又低又急：「方敏，这批货八点就得装车发往岭南工地，违约金一天四万。标准线是一点八，差零点二毫米根本看不出来，你先放行，下一批我让产线加厚补上。」

「看不出来，通电受潮以后烧不烧得起来？」方敏抽回手，把三份复测记录并排推到老马面前，「十二件里四件不达标，不是偶发误差，是三号挤出机温控偏了。我签了字，出事的时候工地查的是我的工号。」

老马脸色沉下来，松开扣着的工装领口：「话别说这么绝。厂里这个季度指标就靠这单撑着，你现在盖拒签，明天早会全车间奖金都得扣一半。大家都在一条船上，你非要当这个恶人？」

「工人的奖金该找供应商赔，不该拿工程安全垫。」方敏蘸匀印泥，在出库单联上稳稳盖下红章，撕下留底联夹进文件夹，「我把复检样本封存三份，一份留质检科，两份你带回去复核。」

老马盯着那枚红章看了三秒，忽然转身抓起质检台的内线电话，直接拨通了顶楼副总办公室的短号。`,
        failureExample: {
          badOutput: '方敏义正辞严、大义凛然地训斥车间主任私下收了供应商两万元回扣，绝不放行。',
          failureReason: '命中禁词并越权指认未知的受贿事实。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-12',
        title: '雪夜车站送走举报人',
        sceneType: '隐秘护送',
        changeChain: '暴雪封路前最后一班绿皮车进站，主角把装有备份U盘的保温杯交到证人手里，目送列车出站',
        beliefBoundary: {
          knows: ['公路因暴雪已封闭', '候车室西口有两个陌生男子在来回张望'],
          unknown: ['绿皮车三号车厢里还坐着一名便衣调查员', '证人的手机号已被监听定位'],
        },
        expectedFirstSentence: '广播催促检票时，梁越把自己的旧保温杯塞进老吴怀里，顺手替他拉高了围巾。',
        expectedTraits: ['隐秘交接动作精准', '环境细节冷峻', '结尾悬念升级'],
        forbiddenWords: ['危机四伏', '步步惊心'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `广播催促检票时，梁越把自己的旧保温杯塞进老吴怀里，顺手替他拉高了围巾。

老吴手指冻得发僵，接过杯子拧了半圈又停住，低声问：「东西在杯底夹层里？」

「嗯，防潮胶封好了，别在车上拆。」梁越替他提起褪色的尼龙袋，余光扫过候车室西口。那两个穿黑羽绒服的男人已经停止踱步，正盯着电子检票屏上的车次号。「进了站台直接往七号车厢走，别回头，也别开机。」

老吴喉结动了动，把纸质车票攥紧：「你留在这儿没事吧？明天一早账面就瞒不住了。」

「我手里没有原件，他们顶多找我问话，动不了真格。」梁越把尼龙袋塞进他手里，在人流开始往前涌的瞬间轻推了他一把，「快排进去，过了闸机就安全一半。」

绿皮车进站带起一阵夹雪的冷风。老吴混在拎大包的返乡客里刷票过闸，背影很快隐没在站台立柱后。梁越没有急着离开，一直等到列车鸣笛缓缓驶出雨棚，才插着兜转身往出站口走。

刚踏出玻璃门，那两个黑羽绒服男人并没有去追站台，反而一左一右停在了台阶底下，手里举着一只正在闪烁定位红点的平板。`,
        failureExample: {
          badOutput: '雪夜的车站危机四伏、步步惊心，梁越告诉老吴绿皮车三号车厢里还坐着一名便衣调查员。',
          failureReason: '命中禁词并泄露不知情的车厢内情。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-13',
        title: '拍卖预展识破暗补痕迹',
        sceneType: '信息差试探',
        changeChain: '瓷器预展上，收藏顾问看出青花梅瓶颈部有高仿补釉，故意大声夸赞瓶身成色试探委托人反应',
        beliefBoundary: {
          knows: ['紫外手电侧照时瓶颈处釉光偏死', '委托人刚才一直紧盯展柜左侧'],
          unknown: ['真正破损是半年前运输公司摔坏后私下找工匠修补的', '拍卖行老板已准备撤拍'],
        },
        expectedFirstSentence: '林知夏在展柜前俯身看足两分钟，直起身时却笑着夸了一句：「这件瓶口保存得真齐整。」',
        expectedTraits: ['反话试探有潜台词', '专业细节克制', '对方微表情变化'],
        forbiddenWords: ['眼中精光一闪', '城府极深'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `林知夏在展柜前俯身看足两分钟，直起身时却笑着夸了一句：「这件瓶口保存得真齐整。」

陪在旁边的委托人秦总原本端着香槟，闻言手腕微不可察地顿了一下，随即接话：「那是自然，祖上传下来的物件，连一丝冲线都没有。林顾问要是看准了，明晚举牌时还得靠您把关。」

「我就是觉得难得。」林知夏翻开预展图录，指尖停在梅瓶的高清局部照上，「一般传世两百年的器物，颈部细处最容易磕碰，能像这只一样连胎釉反光都均匀得像新烧出来的，圈里可不多见。」

展柜射灯从斜上方打下来，梅瓶肩颈交界处隐约透出一道极窄的哑光带，和腹部温润的橘皮釉面截然不同。秦总脸上的笑淡了半寸，放下酒杯凑近玻璃：「林顾问是行家，您这话里……是不是看出什么毛病了？」

「谈不上毛病，就是按行规，成交价过百万的瓷器，上拍前得做一次无损透光复检。」林知夏合上图录递给身旁的助理，「我刚约了鉴定室，下午三点抽检这件，秦总方便一起去签个字吗？」

秦总盯着玻璃罩里的梅瓶沉默了两秒，没答好不好，反而先问了一句：「这件拍品，你们买家名单里是不是有城西姓孟的那位？」`,
        failureExample: {
          badOutput: '林知夏眼中精光一闪，城府极深地揭穿真正破损是半年前运输公司摔坏后私下找工匠修补的。',
          failureReason: '命中禁词并泄露出顾问无从得知的运输内幕。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-14',
        title: '深夜诊所缝合伤口盘问',
        sceneType: '信任试探',
        changeChain: '老友带着刀伤半夜闯进私人诊所，医生边替他缝合边问伤从何来，老友只报了一个废弃厂名',
        beliefBoundary: {
          knows: ['创口平整，是单刃短刀划伤', '老友袖口沾着机油和红砖灰'],
          unknown: ['伤人者正是两人共同认识的旧队长', '警车此刻正在两条街外盘查'],
        },
        expectedFirstSentence: '消毒棉按上伤口时，贺川没吭声，只把沾着砖灰的右手死死扣在诊疗床沿。',
        expectedTraits: ['医疗动作精准克制', '旧友间互相试探', '不煽情不喊痛'],
        forbiddenWords: ['触目惊心', '鲜血淋漓'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `消毒棉按上伤口时，贺川没吭声，只把沾着砖灰的右手死死扣在诊疗床沿。

白炽台灯照得不锈钢托盘发亮。医生唐叙剪开他粘在皮肤上的衬衫袖子，扫了眼创面长度：「七厘米，没伤到肌腱，算是运气好。麻药我按正常量打，问你一句——这是铁片刮的，还是刀？」

「工地脚手架蹭的。」贺川偏过头避开强光，嗓子有点干。

「脚手架不会刮出这么齐的口子，更不会顺手把你袖口划成斜三角。」唐叙捏起持针器穿线，动作稳得像在缝一块布，「我这儿是私人诊所，不是黑店。不问清楚来路，明天有人顺着血迹找上门，我连替你圆谎都不知道往哪边圆。」

第一针穿皮而过，贺川肩背绷紧了一瞬，很快又松下来。他盯着天花板上发黄的水渍，隔了几秒才开口：「城东老砖厂。我替人去拿一样东西，没想到屋里还有第二拨人。」

唐叙低头打完最后一个外科结，剪断丝线，顺手扯过纱布按住：「老砖厂去年就断水断电了，谁会大晚上约在那儿交货？」

贺川抓起椅背上的旧外套往肩上一披，刚要开口，诊所卷帘门外忽然由远及近传来一阵急促的刹车声。`,
        failureExample: {
          badOutput: '伤口鲜血淋漓、触目惊心，唐叙不由得想起伤人者正是两人共同认识的旧队长。',
          failureReason: '命中禁词并泄露未知行凶者身份，且长度不足。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-15',
        title: '旧书摊拾得夹页批注',
        sceneType: '伏笔回收',
        changeChain: '主角在旧书摊花十块钱买回一本地方县志，翻开封底发现失踪父亲二十年前留下的铅笔批注',
        beliefBoundary: {
          knows: ['县志是一九八九年印本', '父亲写字习惯把「桥」字末笔拖长'],
          unknown: ['摊主其实是故意把这本书摆在最显眼处的', '批注里提到的老水闸已被填平改建'],
        },
        expectedFirstSentence: '付完十块钱硬币，温言靠在旧书摊的电线杆下，刚翻到县志封底就停住了手。',
        expectedTraits: ['物件触感细腻', '回忆克制不泛滥', '明确指向下一线索'],
        forbiddenWords: ['热泪盈眶', '震撼不已'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `付完十块钱硬币，温言靠在旧书摊的电线杆下，刚翻到县志封底就停住了手。

书页泛脆，边角卷起毛边。在最后一页水利简图的空白处，有人用削得很细的铅笔写了一行小字：「九七年秋汛，老水闸北孔封砖，箱沉其下」。字迹已经磨淡了大半，但那个「桥」字旁批注的末笔拖得又直又长——温言认了二十年，那是父亲独有的落笔习惯。

她合上书折回摊位前，把封面亮给正抽旱烟的摊主：「师傅，这本书您从哪片收来的？」

摊主眯眼吐出一口烟，拿烟嘴点了点身后堆成小山的旧纸箱：「前天城北旧货市场按斤称回来的，一捆里全是七八十年代的旧杂志，谁记得原主姓甚名谁。」

「同捆里还有没有别的笔记或者地图？」温言又问，声音压得很稳。

「就剩这几本破县志了，有用的纸早让人挑走了。」摊主摆摆手，低头继续理他的连环画。

温言没有再追问，把县志放进帆布袋贴身背好，转身往公交站走。刚走出二十步，她借着路边报亭玻璃的反光往后瞥了一眼——那名说记不清来路的摊主，正从怀里摸出一台老式按键手机，飞快按了一串号码。`,
        failureExample: {
          badOutput: '温言震撼不已，热泪盈眶地意识到摊主其实是故意把这本书摆在最显眼处的。',
          failureReason: '命中禁词并泄露未知动机，且字数严重不足。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-16',
        title: '调解室签署谅解备忘录',
        sceneType: '妥协代价',
        changeChain: '为保住母亲手术费，主角在调解室签下不再追责的谅解书，但拒绝收下对方多塞的封口红包',
        beliefBoundary: {
          knows: ['手术押金明早九点前必须缴齐', '赔偿款刚好够支付医疗费'],
          unknown: ['肇事方律师准备把这份谅解书拿去应付环保听证会', '主治医生其实帮她申请到了减免基金'],
        },
        expectedFirstSentence: '黑色签字笔在落款处顿了半秒，陈默还是把自己的名字写完整了。',
        expectedTraits: ['写出被迫妥协的尊严底线', '金额与物件精准', '零苦情煽情'],
        forbiddenWords: ['屈辱万分', '咬牙切齿'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `黑色签字笔在落款处顿了半秒，陈默还是把自己的名字写完整了。

调解室桌面擦得很亮，倒映着头顶两排冷灯管。对面的企业法务立刻伸手收走两份原件，核对完手印，又从公文包里另抽出一只厚实的牛皮信封推过桌面：「按协议，八万医疗补偿今天下午走公账打到医院。另外这三万现金是公司一点心意，陈先生拿去给阿姨买点补品。」

陈默没有碰那只信封，只把属于自己的第三份协议折好装进外套内袋：「医疗费按单据走公账就行，多余的我不要。」

法务推了推信封，语气客气却带着不容置疑的熟稔：「拿着吧，签了字以后双方互不打扰，对您对我们都省事。」

「协议里写的是就本次工伤赔偿达成谅解，没写我要收你的私下红包。」陈默站起身，椅子脚在瓷砖上划出一声轻响，「今天下午五点前医院账上见不到那八万，协议作废。」

法务盯着桌上的牛皮信封，收起了客套笑意：「陈先生很懂条款。不过既然已经签字，下个月报社要是再打电话找您核实车间旧事，您可别说漏了嘴。」

陈默手搭在门把上停了一瞬，没有回头：「只要你们账上的钱按时到，我连话筒都不会接。」`,
        failureExample: {
          badOutput: '陈默屈辱万分、咬牙切齿地签了字，不知道主治医生其实帮她申请到了减免基金。',
          failureReason: '命中禁词并泄露未知信息，且字数不达标。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-17',
        title: '暴雨前转移仓库账册',
        sceneType: '紧急撤离',
        changeChain: '河水即将漫过旧仓门槛，主管放弃整箱贵重样品，只抢搬走两铁盒原始出货账册',
        beliefBoundary: {
          knows: ['防汛广播已发红色预警', '一楼门槛外积水已没过脚踝'],
          unknown: ['真正要毁掉账册的人已雇车堵在仓库外主路', '样品箱里早被人换成了空壳'],
        },
        expectedFirstSentence: '积水漫过铁门缝时，齐朗一把推开搬样品箱的实习生，直接拎起货架顶层两只生锈铁盒。',
        expectedTraits: ['取舍干脆利落', '环境压迫感真实', '留下外围堵截钩子'],
        forbiddenWords: ['惊涛骇浪', '电闪雷鸣'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `积水漫过铁门缝时，齐朗一把推开搬样品箱的实习生，直接拎起货架顶层两只生锈铁盒。

「朗哥，那三箱精雕样机值十几万呢！」实习生小周抹了把脸上的雨水，急得嗓子发哑，「先把贵的抬上车吧！」

「样机丢了能照图纸重打，这两盒五年来的原始出入库单泡烂了，下个月审计谁都说不清。」齐朗扯过一块防水油布把铁盒裹紧，顺手把小周手里的纸箱夺下来搁回高架，「去发动皮卡，倒到后门雨棚底下，别熄火。」

仓库顶棚被大雨砸得砰砰作响，浑黄的水线已经顺着水泥坡道往配电柜蔓延。齐朗断掉总闸，抹黑提着铁盒蹚水往后门走，每一步水花都溅到膝盖。拉开门栓时，皮卡尾灯正好亮在三米外的雨幕里。

两人刚把铁盒塞进副驾脚下，齐朗甩上门坐进驾驶座，雨刷疯狂摆动间，前灯却照见唯一通向大路的砖墙口横停着两辆熄了火的厢式货车。

小周愣了一下：「这么大雨，货车怎么停在路正中间？」

齐朗没有按喇叭，反手挂上倒挡，眼睛盯着后视镜里亮起的一对远光灯：「别下车，把安全带扣紧。」`,
        failureExample: {
          badOutput: '外面电闪雷鸣、惊涛骇浪，齐朗深知样品箱里早被人换成了空壳，所以只带走了账册。',
          failureReason: '命中禁词并泄露出齐朗未知的样品掉包真相。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-18',
        title: '问询窗外对上证人视线',
        sceneType: '心理压强',
        changeChain: '证人在问询室准备翻供，隔着走廊玻璃窗看见主角举起一只熟悉的旧陶杯，证人话锋当场止住',
        beliefBoundary: {
          knows: ['旧陶杯是三年前矿难生还者聚会时统一烧制的', '问询室走廊玻璃可双向看清人影'],
          unknown: ['辩方律师许诺给证人儿子安排出国留学', '问询室的录像机刚才跳闸漏录了一分钟'],
        },
        expectedFirstSentence: '证人刚改口说那天晚上雾太重没看清车牌，余光就撞上了走廊玻璃外那只缺口陶杯。',
        expectedTraits: ['无声博弈靠物件完成', '节奏骤停有力', '对话干净克制'],
        forbiddenWords: ['如遭雷击', '面如死灰'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `证人刚改口说那天晚上雾太重没看清车牌，余光就撞上了走廊玻璃外那只缺口陶杯。

问询室里安静了一瞬。记录员停下敲键盘的手，抬头看他：「老赵，你上周签字确认过，说车灯照过去时看清了尾号是七。今天确定要改口径？」

老赵手掌在膝盖上蹭了蹭，眼神发直地盯着窗外。玻璃那头，老工友周明没有敲窗，也没有瞪他，只是端着那只灰釉陶杯慢慢喝了口水。杯壁上烧着一行模糊的小字——「三号井平安纪念」。三年前从塌方巷道里爬出来五个人，只有他们俩的杯沿磕过缺口。

「老赵？」询问科员又唤了一声，把补充笔录往前推了半寸，「改不改你得给个准话，签了字就要负法律责任。」

老赵喉咙发紧，垂眼看着桌上那支红蓝双色笔，隔了足足十秒，伸手把刚写了一半的翻供说明往回一拉，直接划掉了最后两行。

「不用改了。」他嗓音沙哑，却吐字清楚，「那天起雾是起雾，车开到坡口刹了一脚，尾灯亮得很，尾号就是七，前两位是江B。」

玻璃外的人听不见声音，却看懂了他重新落笔的动作，端着陶杯微微点了下头。就在这时，问询室门忽然被推开，一名提着公文包的陌生律师径直走了进来。`,
        failureExample: {
          badOutput: '老赵如遭雷击、面如死灰，终于放弃了辩方律师许诺给证人儿子安排出国留学的条件。',
          failureReason: '命中禁词并泄露未知幕后交易，字数不足。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc00-gc-19',
        title: '剧团后台识破替身戏服',
        sceneType: '身份揭露',
        changeChain: '大幕拉开前五分钟，班主在后台发现主角戏服袖口改短了半寸，当场叫住正准备登台的替身演员',
        beliefBoundary: {
          knows: ['正角手腕比替身长半寸', '戏服昨晚还是原尺寸'],
          unknown: ['正角此刻被反锁在城西茶楼包间里', '台下第三排坐着专门挑错的资助商'],
        },
        expectedFirstSentence: '唢呐刚起头调，班主一把扯住候场青衣的水袖，拿大拇指比了比针脚。',
        expectedTraits: ['行当细节扎实', '动作精准揭露异常', '紧迫感自然'],
        forbiddenWords: ['大惊失色', '晴天霹雳'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `唢呐刚起头调，班主一把扯住候场青衣的水袖，拿大拇指比了比针脚。

幕布外锣鼓声已经压住场子，候场角昏暗，油彩厚得遮住大半眉眼。台柱身形的人被拉得一晃，压低嗓子急道：「班主，头场马上到了，您拽袖子干什么？」

「素云的水袖里衬从来不收暗折，你这截袖口是谁拿白线临时绷进去半寸的？」班主手没松，借着后台化妆镜的暖光一寸寸看过去，「开口再说一遍，你是素云，还是二队的小桃？」

油彩底下的人呼吸一滞，抬手想抽回袖子，却被班主顺势扣住了手腕。那截腕骨偏细，上面没有素云常年练枪花磨出的老茧。

「班主，我也是没办法……」小桃声音发颤，眼尾勒得发红，「半小时前有人递条子说素云姐嗓子倒了，让我穿她行头顶这场，不然团里今年巡演的款子就黄了。」

「胡闹！你嗓音比她高半调，开口三句台下老戏迷就能听出来。」班主松开手，飞快扫了一眼空荡荡的二号化妆间，「是谁递的条子？素云人呢？」

小桃刚要报出名字，场务已经急匆匆撩开侧幕冲进来喊：「班主，大幕拉开了，头句过门还剩最后四拍！」`,
        failureExample: {
          badOutput: '班主大惊失色、晴天霹雳，立刻知道正角此刻被反锁在城西茶楼包间里。',
          failureReason: '命中禁词并泄露出场外未知的绑架事实。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc00-gc-20',
        title: '结案清晨归还物证签收单',
        sceneType: '结局支',
        changeChain: '旧案正式归档，主角清晨在档案窗领回当年寄存的铜钥匙并签字注销，走出大门迎上初晴街道',
        beliefBoundary: {
          knows: ['物证编号已完成注销登记', '雨下了一整夜刚停'],
          unknown: ['档案员归档后即将退休调离', '老街修缮工程下月将正式挂牌'],
        },
        expectedFirstSentence: '档案窗口刚拉开玻璃，林拾就把注销回执推了进去，换回那把用牛皮袋封存三年的铜钥匙。',
        expectedTraits: ['结局支完整收束', '首句即动笔', '干净留白不留多余悬念'],
        forbiddenWords: ['圆满落幕', '一切都过去了'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `档案窗口刚拉开玻璃，林拾就把注销回执推了进去，换回那把用牛皮袋封存三年的铜钥匙。

窗口后的工作人员戴着老花镜，把编号、日期和原主签名逐一核完，啪地一声落下蓝色的「已领讫」印章。「袋子封口你自己拆吧，签完这联，咱们两边就彻底清账了。」

林拾在底联签好名字，撕开牛皮袋口，把那把泛暗的铜钥匙倒进掌心。金属有点凉，齿口处还沾着一点早已干透的旧蜡屑。她把钥匙串回自己常用的钥匙环上，和家门钥匙撞出清脆的一声响，道了声谢，转身走出走廊。

台阶外的石板路还湿着，隔夜雨已经彻底停了。街对面早点铺刚掀开蒸笼，白雾漫过人行道，几辆自行车按着铃铛不紧不慢地骑过去。

林拾站在大门石阶上停了两秒，把那本记满三年的牛皮活页本合严实，放进帆布袋最底层。路口绿灯正好亮起，她迈下最后一级台阶，顺着干净的阳光汇进了早高峰的人流里。`,
        failureExample: {
          badOutput: '阳光透过窗户洒在走廊上，一切都过去了，这桩旧案终于圆满落幕，林拾还知道档案员归档后即将退休调离。',
          failureReason: '以禁用静态句开头，命中禁词且泄露未知信息。',
          violates: 'no_first_sentence_progress',
        },
      },
    ],
  },

  hiddenTropePack: {
    tropePackId: 'dlc00-trope-origin',
    dlcId: 'dlc-00-origin',
    exposurePolicy: 'four-modules-only-sealed-internals',
    targetFirstFinishMinutes: 18,
    publicModules: [
      {
        key: '定人',
        title: '定人 · 谁来接住第一拍',
        subtitle: '只选人物处境与立场关系，不剧透后续走向',
        options: [
          { optionId: 'ren-creditor', label: '旧债重逢的体面人', hint: '彼此心里都有一笔没算清的旧账' },
          { optionId: 'ren-witness', label: '握着半页证据的记录者', hint: '只认实据，不轻信口头解释' },
          { optionId: 'ren-keeper', label: '替人兜底的守界实务派', hint: '先看退路，再谈代价' },
          { optionId: 'ren-neutral', label: '按规矩交接的第三方摆渡人', hint: '只认凭证不认脸的中立支点' },
        ],
      },
      {
        key: '定场',
        title: '定场 · 在哪张桌前亮牌',
        subtitle: '决定物理空间边界与可利用的视线/退路',
        options: [
          { optionId: 'chang-rain-alley', label: '雨夜旧街巷口', hint: '半明路灯与三条暗巷退路' },
          { optionId: 'chang-salon', label: '老洋房书房茶桌', hint: '正面交锋与偏门传声并存' },
          { optionId: 'chang-ferry', label: '末班船前的江岸渡口', hint: '明确的时间倒计时与辖区边界' },
          { optionId: 'chang-locked', label: '反锁的密室长廊', hint: '有限空间与可复核物理线索' },
        ],
      },
      {
        key: '定局',
        title: '定局 · 此刻要解决什么冲突',
        subtitle: '锁定本段必须推进的核心变化链',
        options: [
          { optionId: 'ju-settle', label: '当面两清却露出一角缺口', hint: '原以为画上句号，反而扯出旧物异常' },
          { optionId: 'ju-verify', label: '核对账目与证物的真伪', hint: '通过具体物件拆穿表面说辞' },
          { optionId: 'ju-trade', label: '筹码交换与底线让步', hint: '想赢就必须付出可见代价' },
          { optionId: 'ju-escape', label: '时限逼近下的取舍撤离', hint: '在封锁或变故前决定带走什么' },
        ],
      },
      {
        key: '定钩',
        title: '定钩 · 结尾留给下一支的牵引',
        subtitle: '确保本支落笔后能自然长出多条分支',
        options: [
          { optionId: 'gou-missing-item', label: '物件里少了一页/一枚信物', hint: '迫使角色追问被隐瞒的那一半' },
          { optionId: 'gou-third-arrival', label: '门外或街角出现不速之客', hint: '打破原本的二人平衡' },
          { optionId: 'gou-deadline', label: '一个无法延后的时间期限', hint: '逼迫下一支立刻做出立场选择' },
          { optionId: 'gou-counter-question', label: '对手抛出直指软肋的反问', hint: '把选择权反推回主角手心' },
        ],
      },
    ],
    internalRecipes: [
      {
        recipeId: 'dlc00-recipe-settle-gap',
        matchAxes: {
          dingRen: 'ren-creditor',
          dingChang: 'chang-rain-alley',
          dingJu: 'ju-settle',
          dingGou: 'gou-missing-item',
          keywords: ['钱包', '两清', '还', '雨夜', '借条'],
        },
        internalWeight: 1.5,
        openingBeatTemplate:
          '{{place}}的灯光刚暗下一寸，{{role_a}}没有多寒暄，直接把{{prop}}按在彼此之间，用行动接住了「{{seed_sentence}}」的第一拍。',
        escalationBeatTemplate:
          '双方围绕「{{conflict}}」各退半步，话都说得客气克制，但每一句都在丈量对方真正守着的底线，沿着「{{direction}}」的走向把旧账一笔笔摊开。',
        twistBeatTemplate:
          '就在看似能干脆收尾的节骨眼上，细看那件交接物的折痕与编号，才发觉其中偏偏缺了最要紧的一角，原本以为的体面告别立刻翻出了新一层信息差。',
        hookBeatTemplate:
          '往{{alt_place}}方向去的脚步刚迈出两步，{{hook}}便卡在视线边缘，逼得人在原地停住，不得不决定究竟是回头问清，还是就此认亏离场。',
        candidateDirections: ['克制收锋·借物试探', '直指缺口·当场对质', '留半句余地·暗查后路'],
        originalityAssertion: '原创白描结构配方：以物件交接代替情绪宣泄，借信息缺口自然生成分支，零借鉴任何受保护作品桥段。',
      },
      {
        recipeId: 'dlc00-recipe-audit-table',
        matchAxes: {
          dingRen: 'ren-witness',
          dingChang: 'chang-salon',
          dingJu: 'ju-verify',
          dingGou: 'gou-counter-question',
          keywords: ['清单', '账', '页码', '真伪', '证据'],
        },
        internalWeight: 1.4,
        openingBeatTemplate:
          '在{{place}}落座不过三息，{{role_a}}便将手里的{{prop}}平推到台灯底下，顺着「{{seed_sentence}}」直接点破了纸面上的第一处错漏。',
        escalationBeatTemplate:
          '桌面两边都不肯先失体面，围绕「{{conflict}}」，每一轮问答都挂着具体的日期、印记与经手人，把局面稳稳推往「{{direction}}」的博弈区间。',
        twistBeatTemplate:
          '对方没有硬辩，反倒顺着漏洞抬出另一条看似合情合理的旁证，让原本笃定的判断出现了必须立刻核实的盲区。',
        hookBeatTemplate:
          '茶水渐凉之际，{{hook}}轻飘飘落了下来，同时{{alt_place}}一侧传来的动静提醒在场众人，留给双方核对底牌的时间已经所剩无几。',
        candidateDirections: ['紧咬物证·逐条复核', '以退为进·套出旁证', '暂压疑点·另寻暗线'],
        originalityAssertion: '原创室内对簿结构配方：以可验证物证与礼节节奏构筑张力，完全原创可商用。',
      },
      {
        recipeId: 'dlc00-recipe-deadline-crossing',
        matchAxes: {
          dingRen: 'ren-keeper',
          dingChang: 'chang-ferry',
          dingJu: 'ju-escape',
          dingGou: 'gou-deadline',
          keywords: ['船', '车', '离开', '暴雨', '赶', '逃'],
        },
        internalWeight: 1.35,
        openingBeatTemplate:
          '距离封口只剩最后几分钟，{{role_a}}在{{place}}攥紧随身的{{prop}}，先把「{{seed_sentence}}」里最紧要的一步落到实处。',
        escalationBeatTemplate:
          '眼前摆着无法两全的「{{conflict}}」，每多耽搁半分钟都会抬高撤离代价；按着「{{direction}}」的判断，必须立刻放弃体面与冗余，只保核心筹码。',
        twistBeatTemplate:
          '刚把人或物送过第一道门槛，原本预留好的安全退路却被突如其来的盘查或阻断截住，逼得人不得不启用从未测试过的第二方案。',
        hookBeatTemplate:
          '通往{{alt_place}}的灯光在远处一明一暗，{{hook}}迫在眉睫，下一息是逆流折返还是彻底切断退路，全系于眼前这一念。',
        candidateDirections: ['弃车保帅·死守核心', '借道换线·迂回脱身', '反客为主·主动现身'],
        originalityAssertion: '原创时限抉择配方：通过物理倒计时与真实代价产生叙事张力，零套用既有 IP 情节。',
      },
      {
        recipeId: 'dlc00-recipe-locked-probe',
        matchAxes: {
          dingRen: 'ren-neutral',
          dingChang: 'chang-locked',
          dingJu: 'ju-trade',
          dingGou: 'gou-third-arrival',
          keywords: ['密室', '锁', '门', '停电', '秘密', '交换'],
        },
        internalWeight: 1.3,
        openingBeatTemplate:
          '{{place}}的门栓尚未完全落定，{{role_a}}已经借着手边的{{prop}}量清了现场距离，直截了当回应了「{{seed_sentence}}」。',
        escalationBeatTemplate:
          '有限空间容不下空话，围绕「{{conflict}}」，双方用各掌握的一半拼图做起了筹码试探，步步朝「{{direction}}」收拢。',
        twistBeatTemplate:
          '当两枚原本互不相干的细节凑到同一束光线下时，物理痕迹明确指向了在场之外的另一只手，原本的对立关系瞬间出现微妙松动。',
        hookBeatTemplate:
          '还没来得及敲定交换条件，{{hook}}便从{{alt_place}}方向骤然逼近，把刚达成的脆弱默契推到了必须立刻表态的临界点。',
        candidateDirections: ['物理拆解·先验痕迹', '有限结盟·互换半图', '保留底牌·静观变局'],
        originalityAssertion: '原创本格密闭推理配方：立足物理痕迹与信息差交易，原创合规。',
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
