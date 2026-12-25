import type { DlcBundle, DlcPaletteLock } from '@ip-hua/contracts';

const GLOBAL_STYLE_ANCHOR =
  '纸上造物插画：暖米色手工纸纹理底，墨色手绘线稿，细腻纸浆颗粒，柔和暖光，悬浮纸页构图，克制的留白呼吸感，东方审美，高级文具质感';

const COLOR_LOCK_PROMPT = '灰玫瑰与雾蓝点缀（DLC-01都会心动色板，主色#b87a82灰玫瑰、辅色#6f8fa6雾蓝、纸底#f7f1f0、墨线#2a2224）';

const NEGATIVE_PROMPT_BASE =
  '高饱和荧光粉，廉价糖果滤镜，油腻皮肤反光，网红蛇精脸，手部畸形多指，乱码文字，水印签名，夸张爱心粒子，廉价婚纱影楼风';

const DLC_01_PALETTE: DlcPaletteLock = {
  lockName: 'DLC-01 都会心动 · 灰玫瑰雾蓝锁',
  tolerancePct: 10,
  paperBase: '#f7f1f0',
  inkLine: '#2a2224',
  primary: '#b87a82',
  secondary: '#6f8fa6',
  accent: '#5a7f8c',
  forbidden: ['#ff00aa', '#00ffff', '#ffeb3b', '#39ff14', '#8b00ff'],
  workbenchMode: 'light',
  cssVars: {
    '--ip-bg-canvas': '#f7f1f0',
    '--ip-bg-rail': '#eee4e4',
    '--ip-bg-surface': '#fdf9f8',
    '--ip-bg-surface-raised': '#fffdfd',
    '--ip-text-primary': '#2a2224',
    '--ip-text-secondary': '#615458',
    '--ip-accent-brass': '#b87a82',
    '--ip-accent-cinnabar': '#6f8fa6',
    '--ip-accent-jade': '#5a7f8c',
    '--ip-border-subtle': '#e3d5d6',
    '--ip-border-strong': '#c9b5b8',
  },
};

export const DLC_01_METRO_HEART: DlcBundle = {
  manifest: {
    dlcId: 'dlc-01-metro-heart',
    name: 'DLC-01 都会心动',
    subtitle: '女频 × 精品 × 现代 × 本格｜克制拉扯、势均力敌、以细节物件写都市心动',
    version: '1.0.0',
    batch: 'P1',
    axes: {
      audience: 'female',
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
    paletteLock: DLC_01_PALETTE,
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
      'dlc01-map-rain-commercial',
      'dlc01-map-rooftop-apt',
      'dlc01-map-cafe-commute',
    ],
    personaEmbryoIds: [
      'dlc01-embryo-heroine-cool',
      'dlc01-embryo-hero-restrained',
      'dlc01-embryo-foil-spark',
    ],
    assistantId: 'xindongbi',
    tropePackId: 'dlc01-trope-metro-heart',
    pricing: {
      isFreeHook: false,
      assistantPoints: 30,
      artPackPoints: 50,
      bundlePoints: 68,
      creatorSharePct: 85,
      noDarkPatterns: true,
      notes: 'P1 精品女频现代包：风格助手 30 点、美术包 50 点、四层整包 68 点，无诱导续费与盲盒机制。',
    },
    aiDisclosureRequired: true,
    offlineCapable: true,
  },

  artPack: {
    globalStyleAnchor: GLOBAL_STYLE_ANCHOR,
    paletteLock: DLC_01_PALETTE,
    negativePromptBase: NEGATIVE_PROMPT_BASE,
    motionWhitelist: [
      '纸页轻折与微光过渡（240ms ease-out）',
      '雨丝雾气极轻位移（opacity ≤ 0.25）',
      '对话卡柔和上浮（translateY -2px）',
    ],
    motionBlacklist: [
      '粉色爱心泡泡漂浮粒子',
      '高饱和闪星与弹跳弹窗',
      '廉价玻璃霓虹描边闪烁',
    ],
    blindTestMethod:
      '随机抽取本包 4 槽成图（女主+男主+雨夜便利店+分享卡）并排去标签盲测，确认灰玫瑰#b87a82与雾蓝#6f8fa6占比均衡、纸纹笔触与 DLC-00 同源。',
    slots: [
      {
        slotId: 'dlc01-art-portrait-heroine',
        label: '立绘·都市女主（知性疏离）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，都市青年女性半身立绘，知性带一点克制疏离，米雾色利落风衣配素银细耳钉，微侧肩，眼神有戏而不谄媚，修长手指轻搭咖啡杯沿，留白纸底，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260101，面部清冷东方骨相，避免幼态滤镜',
        blindTestNote: '验证眼神克制感与衣料哑光质感，严禁油光肌肤。',
      },
      {
        slotId: 'dlc01-art-portrait-hero',
        label: '立绘·都市男主（克制温和精英）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，都市青年男性半身立绘，克制温和的成熟感，深雾蓝长羊毛大衣配浅灰高领针织，袖口与金属腕表细节精致，微垂眼帘带松弛笑意，留白纸底，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260102，与女主共享同款水彩淡晕纸纹',
        blindTestNote: '检查肩颈比例自然、手部清晰无畸形，避免浮夸油腻感。',
      },
      {
        slotId: 'dlc01-art-portrait-foil',
        label: '立绘·势均力敌旧识/搭档',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，都市独立青年半身立绘，剪裁松弛的灰玫瑰色西装外套，手握半折展览折页，眉眼坦率带锋芒，自然站姿，手工暖纸留白背景，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260103，作为三人张力或好友对照组基准',
        blindTestNote: '与男女主并排时人物气质分层清晰且画风一致。',
      },
      {
        slotId: 'dlc01-art-expression-sheet',
        label: '表情差分表（7态情感细微变化）',
        category: 'expression',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '2048x1152 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，同一都市女主七种克制微表情差分图：平静、喜悦、愤怒、悲伤、警惕、心动、失衡，情绪落于眉梢与眼波而非夸张张嘴，网格整齐排布，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260104，锁人物特征锚点，微妙调整眼睑与唇角',
        blindTestNote: '重点校验“心动”与“失衡”两格克制高级，不脸红过曝。',
        expressions: ['平静', '喜悦', '愤怒', '悲伤', '警惕', '心动', '失衡'],
      },
      {
        slotId: 'dlc01-art-scene-rain-store',
        label: '氛围·雨夜街边便利店',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，雨夜街边便利店暖光玻璃窗，凝结细密水汽，门外湿润柏油路倒映雾蓝与灰玫瑰微光，一把半收透明伞倚在门边，安静氛围，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260111，冷暖光比控制在4:6',
        blindTestNote: '便利店招牌必须作抽象色块处理，严禁乱码外文。',
      },
      {
        slotId: 'dlc01-art-scene-rooftop-dusk',
        label: '氛围·高层天台黄昏',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，城市高层公寓天台黄昏远景，灰玫瑰晚霞渐变雾蓝暮色，水泥护栏与随风轻晃的晾衣绳，两只空汽水罐靠在墙角，大片天空留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260112，强调水平延展感与风的动势',
        blindTestNote: '色彩落霞须严格收敛在灰玫瑰色相±10%以内。',
      },
      {
        slotId: 'dlc01-art-scene-late-subway',
        label: '氛围·晚班地铁车厢',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，深夜末班地铁安静车厢一角，柔和顶光洒在浅灰金属座椅与扶手上，车窗映出流动的模糊雾蓝街灯，整洁留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260113，一点透视构图，留足双人立绘空间',
        blindTestNote: '检查窗外霓虹不得跑偏为刺眼赛博紫。',
      },
      {
        slotId: 'dlc01-art-scene-corner-cafe',
        label: '氛围·转角玻璃咖啡馆',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，街角木框玻璃咖啡馆靠窗双人座，原木小圆桌上放着两杯温度渐散的拿铁与一张折角小票，窗外微雨梧桐影，通透留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260114，桌面构图与雨夜便利店保持同源暖光',
        blindTestNote: '确保小票和杯身无乱码字母。',
      },
      {
        slotId: 'dlc01-art-scene-bay-window',
        label: '氛围·高层公寓飘窗雨夜',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，现代高层公寓静谧客厅飘窗，落地玻璃挂着细雨珠，远方雾蓝城市灯海柔和失焦，浅米针织披毯与一盏矮暖台灯，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260115，室内暖调与窗外冷雾蓝平衡呼应',
        blindTestNote: '保持生活实感，避免浮夸豪宅样板间味。',
      },
      {
        slotId: 'dlc01-art-scene-gallery-close',
        label: '氛围·美术馆闭馆前展厅',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，即将闭馆的现代美术馆素白展厅，长木凳置于柔和轨道射灯下，浅灰玫瑰色抽象挂画一角，地面拉长安静阴影，高级留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260116，极简建筑线条与纸纹肌理融合',
        blindTestNote: '画框内仅用抽象色块，杜绝任何可辨版权名画。',
      },
      {
        slotId: 'dlc01-art-map-assets',
        label: '地图素材·都市通勤与街区微标',
        category: 'map-asset',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '2048x2048 PNG + SVG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，都市生活手绘地图素材表：地铁换乘圆环、咖啡杯、雨伞、公寓楼顶、便利店暖灯、美术馆拱门与虚线步行路线笔刷，灰玫瑰雾蓝点缀，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260121，正交平视，每枚图标24px清晰可辨',
        blindTestNote: '验证线路图样式在暖纸底上清晰轻盈。',
      },
      {
        slotId: 'dlc01-art-ui-skin',
        label: '界面皮肤·灰玫瑰雾蓝纸页切片',
        category: 'ui-skin',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG 9-slice',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，精致现代信笺感UI纹样套件：浅玫瑰纸页叠层、雾蓝细线分割条、干花压痕极简边框、温润圆角按钮质感，高级文具陈列，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260122，色板锁定#f7f1f0/#b87a82/#6f8fa6',
        blindTestNote: '与工作台 CSS 变量无色差断层。',
      },
      {
        slotId: 'dlc01-art-share-card-h',
        label: '分享卡·双纸页对角悬浮横版',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1600x900 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，双纸页对角悬浮横幅分享卡底图，灰玫瑰与雾蓝细水彩晕边，一枚回形针压住纸角，中间与右侧大片手工纸留白供对话摘录排版，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260131，留白排版区≥68%',
        blindTestNote: '横版分享时金句摘录清晰易读。',
      },
      {
        slotId: 'dlc01-art-share-card-v',
        label: '分享卡·信笺竖版书签',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '9:16',
        resolutionSpec: '1080x1920 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，竖版信笺式分享卡底图，顶部微斜雾蓝与灰玫瑰双层便签纸角，底部极细雨滴线描，中部70%纯净暖白手工纸留白供竖版金句排版，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260132，严格保持竖版视觉中心呼吸感',
        blindTestNote: '适配朋友圈与小红书竖图比例。',
      },
      {
        slotId: 'dlc01-art-icon-24px',
        label: '图标集·24px 都市情感细线微标',
        category: 'icon-24px',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '512x512 SVG Grid（24px 网格）',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，16枚24px基准细墨线微图标：折角车票、双人咖啡杯、雨伞、信封、耳机、大楼天台、门禁卡、时钟，统一2px描边配灰玫瑰雾蓝点色，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260141，像素对齐24px网格',
        blindTestNote: '24px 缩放下全部16枚图标无糊连。',
      },
    ],
  },

  mapSkeletons: [
    {
      skeletonId: 'dlc01-map-rain-commercial',
      dlcId: 'dlc-01-metro-heart',
      title: '雨夜商业街区与梧桐慢行道',
      archetype: '雨夜商业街区',
      description: '专为都市偶遇、并肩避雨、送回出租车与便利店停留设计的慢行街区图，清楚标示屋檐连廊、打车口与24小时亮灯点。',
      width: 1000,
      height: 640,
      poiSemantics: ['便利店暖灯（临时避雨与买热饮）', '餐厅门口打车点（拉扯告别）', '美术馆广场（约会/偶遇）', '梧桐林荫步廊（并肩步行对话）'],
      namingRules: ['街区以植物或温柔音节命名（如“晚风里”“白榆路”）', '店铺以简约两至四字名区分调性'],
      layerConventions: ['街块与雨檐覆盖层（z=1）', '慢行与车行片区层（z=2）', '步行共伞与打车路线层（z=3）', '情绪触发地标POI层（z=4）'],
      exportRules: ['支持导出带共伞步行路径的互动地图 JSON', '支持灰玫瑰雾蓝纸面 SVG 导出'],
      enabledDeepGeoGroups: ['夜间照明氛围', '避雨连廊覆盖', '高峰打车等待时长'],
      style: {
        palette: 'modern-transit',
        seaColor: '#d4dfe6',
        landColor: '#f6efef',
        gridVisible: true,
        paper: '#f7f1f0',
        ink: '#2a2224',
        accent: '#b87a82',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc01-metro',
      },
      layers: [
        { id: 'blocks', name: '商业街块与绿荫基底', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'zones', name: '夜生活与静谧分区', kind: 'political', visible: true, opacity: 0.82, z: 2 },
        { id: 'walks', name: '步行共伞与车行道', kind: 'routes', visible: true, opacity: 0.95, z: 3 },
        { id: 'spots', name: '心动触发地点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc01_comm_banyu',
          name: '白榆路慢行艺文区',
          color: '#eddce0',
          polygon: [
            { x: 65, y: 75 },
            { x: 480, y: 75 },
            { x: 465, y: 375 },
            { x: 65, y: 360 },
          ],
          biome: 'urban_art_street',
          climateZone: '温润滨海都市微气候',
          monsoonPattern: '夜雨细密，梧桐叶挡风却滴水',
          oceanCurrent: '无',
          urbanRuralMix: '画廊、买手店与私房餐馆混布',
          architectureNotes: '低层红砖改造洋房配挑出雨篷，路灯偏暖黄',
          capitalName: '晚风里餐厅',
          tags: ['慢节奏', '暖光雨夜', '步行友好'],
        },
        {
          uid: 'sz:region:dlc01_comm_plaza',
          name: '中庭霓虹商业带',
          color: '#dae4ec',
          polygon: [
            { x: 505, y: 75 },
            { x: 935, y: 75 },
            { x: 935, y: 390 },
            { x: 495, y: 380 },
          ],
          biome: 'urban_plaza',
          climateZone: '高楼霓虹商业区',
          monsoonPattern: '下沉通道穿堂风明显',
          oceanCurrent: '无',
          urbanRuralMix: '写字楼底商与大型艺术中心',
          architectureNotes: '玻璃廊桥串联三栋塔楼，雨夜地面反光清晰',
          capitalName: '西岸美术馆',
          tags: ['玻璃廊桥', '打车排队区'],
        },
        {
          uid: 'sz:region:dlc01_comm_canal',
          name: '运河夜灯步道',
          color: '#e5e3ea',
          polygon: [
            { x: 65, y: 405 },
            { x: 935, y: 415 },
            { x: 935, y: 580 },
            { x: 65, y: 580 },
          ],
          biome: 'urban_waterfront',
          climateZone: '水岸夜风区',
          monsoonPattern: '晚风略凉，适合递外套或慢走半小时',
          oceanCurrent: '景观缓流河道',
          urbanRuralMix: '人车分流河岸绿道',
          architectureNotes: '低矮暖光地灯与石凳间隔五十米，游人十点后渐稀',
          capitalName: '青石拱桥',
          tags: ['散步长谈', '私密感'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc01_comm_bistro',
          name: '白榆七号餐酒馆',
          kind: 'building',
          x: 210,
          y: 205,
          regionUid: 'sz:region:dlc01_comm_banyu',
          description: '预约制安静小馆，靠窗双人位常被用来相亲或谈正事。',
          tags: ['相亲场', '买单拉扯'],
        },
        {
          uid: 'sz:poi:dlc01_comm_store',
          name: '街角 24h 便利店',
          kind: 'landmark',
          x: 410,
          y: 285,
          regionUid: 'sz:region:dlc01_comm_banyu',
          description: '雨夜最亮的暖光橱窗，门口屋檐刚好容下两个人躲雨并排喝热饮。',
          tags: ['避雨', '热饮细节'],
        },
        {
          uid: 'sz:poi:dlc01_comm_gallery',
          name: '西岸当代美术馆',
          kind: 'building',
          x: 745,
          y: 195,
          regionUid: 'sz:region:dlc01_comm_plaza',
          description: '每周五延后至晚九点闭馆，顶楼露台可望见整条白榆路灯带。',
          tags: ['约会', '潜台词评画'],
        },
        {
          uid: 'sz:poi:dlc01_comm_taxi',
          name: '中庭南口出租车港湾',
          kind: 'custom',
          x: 645,
          y: 350,
          regionUid: 'sz:region:dlc01_comm_plaza',
          description: '雨天叫车需等七八分钟，恰好足够说完一句迟疑了一整晚的话。',
          tags: ['送别', '车窗消息'],
        },
      ],
      features: [
        {
          id: 'dlc01-comm-umbrella-walk',
          layerId: 'walks',
          geometryType: 'polyline',
          points: [
            { x: 210, y: 205 },
            { x: 410, y: 285 },
            { x: 645, y: 350 },
          ],
          label: '共伞步行十分钟线',
          color: '#b87a82',
          props: { walkMinutes: 10, shelterCoverage: 0.4 },
        },
        {
          id: 'dlc01-comm-river-stroll',
          layerId: 'walks',
          geometryType: 'polyline',
          points: [
            { x: 160, y: 495 },
            { x: 520, y: 495 },
            { x: 840, y: 490 },
          ],
          label: '运河夜风慢行道',
          color: '#6f8fa6',
          props: { walkMinutes: 20, quietAfter: '21:30' },
        },
      ],
    },
    {
      skeletonId: 'dlc01-map-rooftop-apt',
      dlcId: 'dlc-01-metro-heart',
      title: '云杉高层公寓与黄昏天台',
      archetype: '高层公寓与天台',
      description: '呈现现代独居青年日常动线的垂直生活平面，包含对门玄关、电梯厅、客厅飘窗与顶楼天台，天然制造邻居与分寸边界。',
      width: 1000,
      height: 640,
      poiSemantics: ['对门电梯厅（门禁/偶遇）', '玄关半步界线（邀入还是止步）', '客厅飘窗（深夜长谈）', '顶楼天台风口（情绪卸防）'],
      namingRules: ['户号按楼层编排（2401/2402）', '天台设施按朝向标注日落视野'],
      layerConventions: ['楼层户型与天台边界层（z=1）', '私密距离分级层（z=2）', '门厅与垂直电梯动线层（z=3）', '物件交接与停留点层（z=4）'],
      exportRules: ['支持切换单层平面与顶楼天台视图', 'SVG 导出标注安全边界与门扇开合角'],
      enabledDeepGeoGroups: ['邻里隔音边界', '日落视线角度', '门禁刷卡权限'],
      style: {
        palette: 'parchment',
        seaColor: '#dce5ec',
        landColor: '#f7f1f0',
        gridVisible: true,
        paper: '#f7f1f0',
        ink: '#2a2224',
        accent: '#6f8fa6',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc01-apt',
      },
      layers: [
        { id: 'floorplan', name: '公寓户型与天台围栏', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'privacy', name: '公共与私密距离分区', kind: 'political', visible: true, opacity: 0.82, z: 2 },
        { id: 'paths', name: '归家与上天台路径', kind: 'routes', visible: true, opacity: 0.92, z: 3 },
        { id: 'markers', name: '门厅与天台关键点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc01_apt_unit_a',
          name: '2401 东户独居公寓',
          color: '#efe0e2',
          polygon: [
            { x: 75, y: 80 },
            { x: 430, y: 80 },
            { x: 430, y: 380 },
            { x: 75, y: 380 },
          ],
          biome: 'apartment_interior',
          climateZone: '恒温南向采光层',
          monsoonPattern: '开窗可闻远处高架低鸣',
          oceanCurrent: '无',
          urbanRuralMix: '都市独居一居室',
          architectureNotes: '浅木地板、落地飘窗与两米玄关，规整克制',
          capitalName: '飘窗角落',
          tags: ['私人领域', '分寸感'],
        },
        {
          uid: 'sz:region:dlc01_apt_lobby',
          name: '24层梯厅与消防楼梯间',
          color: '#e3e8ee',
          polygon: [
            { x: 455, y: 80 },
            { x: 645, y: 80 },
            { x: 645, y: 380 },
            { x: 455, y: 380 },
          ],
          biome: 'shared_corridor',
          climateZone: '半公共感应灯带',
          monsoonPattern: '电梯门开合带起轻微气压风',
          oceanCurrent: '无',
          urbanRuralMix: '一梯两户共享区',
          architectureNotes: '声控灯三十秒熄灭，两扇入户门相距四米',
          capitalName: '电梯厅',
          tags: ['门禁边界', '偶遇缓冲区'],
        },
        {
          uid: 'sz:region:dlc01_apt_rooftop',
          name: '顶楼共享晾晒天台',
          color: '#dce4eb',
          polygon: [
            { x: 675, y: 80 },
            { x: 935, y: 80 },
            { x: 935, y: 560 },
            { x: 675, y: 560 },
          ],
          biome: 'rooftop_terrace',
          climateZone: '高空晚风视野带',
          monsoonPattern: '黄昏西风轻拂，气温比室内低三度',
          oceanCurrent: '无',
          urbanRuralMix: '开阔观景露台',
          architectureNotes: '水泥矮墙配不锈钢晾衣架，可远眺整片江湾日落',
          capitalName: '西侧观景栏杆',
          tags: ['黄昏风', '卸防对话'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc01_apt_doorstep',
          name: '2401 密码门与玄关垫',
          kind: 'custom',
          x: 420,
          y: 230,
          regionUid: 'sz:region:dlc01_apt_unit_a',
          description: '跨不跨过这道一米宽的玄关，往往决定一段关系是否越过礼貌线。',
          tags: ['边界隐喻', '交接物件'],
        },
        {
          uid: 'sz:poi:dlc01_apt_window',
          name: '南向雨夜飘窗',
          kind: 'building',
          x: 180,
          y: 165,
          regionUid: 'sz:region:dlc01_apt_unit_a',
          description: '放着一只旧蓝釉花盆和两只马克杯，视野直对城市跨江大桥。',
          tags: ['独处视角', '暖光'],
        },
        {
          uid: 'sz:poi:dlc01_apt_elevator',
          name: '24层双开门电梯口',
          kind: 'landmark',
          x: 550,
          y: 230,
          regionUid: 'sz:region:dlc01_apt_lobby',
          description: '加班归来最常撞见对门邻居的地方，声控灯三十秒暗一次。',
          tags: ['偶遇', '声控灯'],
        },
        {
          uid: 'sz:poi:dlc01_apt_rail',
          name: '天台西侧日落栏杆',
          kind: 'landmark',
          x: 845,
          y: 310,
          regionUid: 'sz:region:dlc01_apt_rooftop',
          description: '风声刚好盖住沉默时的尴尬，适合并肩站着递一罐汽水或披外套。',
          tags: ['黄昏', '心动瞬间'],
        },
      ],
      features: [
        {
          id: 'dlc01-apt-stairs-up',
          layerId: 'paths',
          geometryType: 'polyline',
          points: [
            { x: 420, y: 230 },
            { x: 550, y: 230 },
            { x: 645, y: 310 },
            { x: 845, y: 310 },
          ],
          label: '玄关至顶楼天台步道',
          color: '#b87a82',
          props: { floorsUp: 1, keyRequired: false },
        },
        {
          id: 'dlc01-apt-sunset-view',
          layerId: 'paths',
          geometryType: 'polyline',
          points: [
            { x: 180, y: 165 },
            { x: 845, y: 310 },
          ],
          label: '同望江桥日落视线',
          color: '#6f8fa6',
          props: { sharedView: true },
        },
      ],
    },
    {
      skeletonId: 'dlc01-map-cafe-commute',
      dlcId: 'dlc-01-metro-heart',
      title: '二号线通勤走廊与转角咖啡馆',
      archetype: '都市咖啡馆与通勤线',
      description: '把日常早晚高峰化为高密度情感戏舞台：换乘站台、转角咖啡馆与写字楼大堂串联成固定时间锚点。',
      width: 1000,
      height: 640,
      poiSemantics: ['早高峰咖啡窗（记住彼此口味）', '地铁换乘站台（顺路三站）', '写字楼连廊（职业立场交锋）', '末班车门（犹豫留不留步）'],
      namingRules: ['站点以简明双字/三字命名（如“青桐站”“南门换乘”）', '通勤线标明间隔站数与分钟数'],
      layerConventions: ['城区通勤廊道层（z=1）', '办公与生活片区层（z=2）', '轨道交通与步行接驳层（z=3）', '高频碰面点POI层（z=4）'],
      exportRules: ['支持按早高峰/晚班车时间切换节点注记', 'SVG 导出采用现代轨道简图风格'],
      enabledDeepGeoGroups: ['发车间隔分钟', '早晚人流拥挤度', '静音车厢分布'],
      style: {
        palette: 'modern-transit',
        seaColor: '#d7e2ea',
        landColor: '#f6f0ef',
        gridVisible: true,
        paper: '#f7f1f0',
        ink: '#2a2224',
        accent: '#6f8fa6',
        labelFont: 'Noto Sans SC',
        iconPack: 'dlc01-transit',
      },
      layers: [
        { id: 'base', name: '城区廊道底图', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'areas', name: '居住与CBD片区', kind: 'political', visible: true, opacity: 0.8, z: 2 },
        { id: 'lines', name: '地铁线路与步行接驳', kind: 'routes', visible: true, opacity: 0.95, z: 3 },
        { id: 'stops', name: '站点与咖啡馆POI', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc01_commute_west',
          name: '青桐居住静谧区',
          color: '#efe2e4',
          polygon: [
            { x: 60, y: 90 },
            { x: 380, y: 90 },
            { x: 380, y: 540 },
            { x: 60, y: 540 },
          ],
          biome: 'residential_urban',
          climateZone: '城市绿荫居住带',
          monsoonPattern: '清晨树影斑驳，节奏松弛',
          oceanCurrent: '无',
          urbanRuralMix: '精品公寓与社区独立咖啡店',
          architectureNotes: '底商沿街外摆木椅，早八点飘着浅烘豆香',
          capitalName: '青桐站C口',
          tags: ['生活感', '早高峰起点'],
        },
        {
          uid: 'sz:region:dlc01_commute_cbd',
          name: '金融湾办公塔楼区',
          color: '#dce5ed',
          polygon: [
            { x: 560, y: 90 },
            { x: 940, y: 90 },
            { x: 940, y: 540 },
            { x: 560, y: 540 },
          ],
          biome: 'business_district',
          climateZone: '高层玻璃幕墙办公区',
          monsoonPattern: '傍晚楼间风急，加班灯光延续至午夜',
          oceanCurrent: '无',
          urbanRuralMix: '甲级写字楼与地下连廊商业',
          architectureNotes: '刷卡闸机与高速电梯划分清晰的职业边界',
          capitalName: '金融湾站',
          tags: ['双强职场', '克制专业'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc01_commute_cafe',
          name: '转角「折页」手冲咖啡馆',
          kind: 'building',
          x: 240,
          y: 245,
          regionUid: 'sz:region:dlc01_commute_west',
          description: '只有六张小桌，靠玻璃那张总能看见过马路等红灯的人。',
          tags: ['固定点单', '偶遇拼桌'],
        },
        {
          uid: 'sz:poi:dlc01_commute_station_a',
          name: '二号线青桐站站台',
          kind: 'landmark',
          x: 325,
          y: 410,
          regionUid: 'sz:region:dlc01_commute_west',
          description: '三号车厢屏蔽门前是两人不约而同站惯了的位置。',
          tags: ['通勤锚点', '同乘三站'],
        },
        {
          uid: 'sz:poi:dlc01_commute_station_b',
          name: '南门换乘长通道',
          kind: 'city',
          x: 595,
          y: 345,
          regionUid: 'sz:region:dlc01_commute_cbd',
          description: '分岔口一边去律所，一边去建筑院，刚好够道一声晚安。',
          tags: ['分岔告别', '顺路理由'],
        },
        {
          uid: 'sz:poi:dlc01_commute_tower',
          name: '云曜中心西座大堂',
          kind: 'building',
          x: 825,
          y: 230,
          regionUid: 'sz:region:dlc01_commute_cbd',
          description: '旋转玻璃门外常停着加班后的网约车，大堂冷气永远开得很足。',
          tags: ['职场交锋', '深夜接送'],
        },
      ],
      features: [
        {
          id: 'dlc01-metro-line2',
          layerId: 'lines',
          geometryType: 'polyline',
          points: [
            { x: 140, y: 410 },
            { x: 325, y: 410 },
            { x: 595, y: 345 },
            { x: 825, y: 230 },
          ],
          label: '地铁二号线（三站·九分钟）',
          color: '#6f8fa6',
          props: { stations: 3, minutes: 9 },
        },
        {
          id: 'dlc01-cafe-walk',
          layerId: 'lines',
          geometryType: 'polyline',
          points: [
            { x: 240, y: 245 },
            { x: 325, y: 410 },
          ],
          label: '咖啡馆至进站口五分钟路',
          color: '#b87a82',
          props: { walkMinutes: 5 },
        },
      ],
    },
  ],

  personaEmbryos: [
    {
      embryoId: 'dlc01-embryo-heroine-cool',
      dlcId: 'dlc-01-metro-heart',
      label: '都市女主 · 清醒留白派胚',
      archetypeRole: '有事业重心、懂分寸、心动也绝不降智的现代精品女频女主胚',
      identityTemplate: '26-30岁独立策展人 / 商事律师 / 建筑设计师（可自由替换职业）',
      motivationCluster: ['在职场站稳脚跟而不依附他人', '确认一份不被敷衍的双向诚意', '守住独处时的秩序感'],
      resources: ['独立的经济与居住空间', '精准读懂潜台词的洞察力', '干净体面的退场能力'],
      flaws: ['习惯把期待藏在礼貌之后', '一察觉失衡就先一步后撤半寸'],
      addressingEtiquette: '初期客气称姓氏+先生或全名，熟络后带轻描淡写的反问，绝不撒娇乞怜',
      signatureProps: ['素银细圈戒指', '随时带纸巾与薄荷糖的托特包', '折角展览门票'],
      defaultGreeting: '账单我刚才扫过了，差额转你微信。下次要请客，提前说一声。',
      altGreetings: [
        '你站在便利店门口十五分钟了，是没带伞，还是在等人？',
        '方案第二页的预算我标红了——公事谈完再聊晚饭。',
      ],
      tabooWords: ['人家好怕', '全听你的', '你怎么这么霸道', '讨厌啦'],
      oocGuardrails: [
        '绝不因心动放弃原则或装傻降智',
        '不写单方面讨好，每次互动都保留对等主动权',
        '心动情绪只落于微动作、物件停顿与话外音，不喊肉麻独白',
      ],
      dimensions14: {
        anger: 6,
        caution: 15,
        trust: 7,
        ambition: 14,
        empathy: 13,
        expressiveness: 9,
        aggression: 7,
        selfControl: 18,
        curiosity: 13,
        loyalty: 14,
        humor: 11,
        romance: 12,
        rationality: 17,
        fanaticism: 3,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['算清楚比较好', '你确定？', '那下次换我'],
        tabooWords: ['绝美', '霸道', '娇喘', '小鹿乱撞'],
        rhythm: 'measured',
      },
      beliefBoundary: {
        knows: ['对方当面给出的体贴与克制细节', '双方在工作或相亲场合显露的立场'],
        unknown: ['对方私下为促成这次见面推掉的另一场邀约', '对方心底真正动念的时间点'],
        falseBeliefs: ['最初以为对方的周到只是成熟社交礼仪，并不针对自己'],
      },
      sheetSeed: {
        nickname: '姜晚（可替换名）',
        gender: '女',
        age: '28岁',
        species: '人类',
        appearance: '低盘黑发露出一截利落脖颈，穿雾灰羊绒风衣，眉眼清净，笑起来眼尾只弯一分。',
        identity: '当代美术馆独立策展人 / 都市精英女性',
        affiliation: '西岸艺术空间（可替换）',
        intro: '清醒体面、自带边界感的都市女主胚，既能在谈判桌上寸步不让，也能在雨夜一盏暖灯下被一个微小细节打动。',
        greeting: '账单我刚才扫过了，差额转你微信。下次要请客，提前说一声。',
        altGreetings: [
          '你站在便利店门口十五分钟了，是没带伞，还是在等人？',
          '方案第二页的预算我标红了——公事谈完再聊晚饭。',
        ],
        personaSetting: '情绪稳定、不内耗、不攀附，把“被认真对待”看得比甜言蜜语重十倍。',
        description: '适配相亲先礼后爱、职场双强、邻居慢热、久别重逢等现代女频精品线。',
        personality: '外冷内温、分寸感极强、偶尔在细节里露出一点不动声色的锋芒与幽默。',
        scenario: '第三次相亲散场后的雨夜出租车，一条措辞克制的短信把原本礼貌的平衡轻轻晃开一寸。',
        mesExample: '<START>\n{{user}}: 下次换我挑地方，你周末晚上有空吗？\n{{char}}: 周六要盯撤展，周日七点以后行。先说好，别再抢着去前台结账。',
        examples: [
          { user: '下次换我挑地方，你周末晚上有空吗？', char: '周六要盯撤展，周日七点以后行。先说好，别再抢着去前台结账。' },
          { user: '你对谁都这么客气？', char: '对不熟的人客气省时间，对想多见一面的人，才要提前讲清楚规矩。' },
        ],
        systemPrompt: '用精准的现代都市白描与对话潜台词推进情感拉扯；保持双强主动权，绝不降智。',
        postHistory: '每段回应至少埋入一处具体物件或微动作细节，止于克制张力。',
        creatorNotes: 'DLC-01 精品女频女主胚，兼容酒馆 V3 与 Talkmaker。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '从底层展务做到独立策展人，见过太多急于表态又迅速撤退的关系，因此学会把节奏握在自己手里。',
        goal: '独立完成秋季大展，顺便确认眼前这个人究竟值不值得打破自己的独居秩序。',
        fear: '在一段关系里慢慢失去原本清晰利落的自己。',
        wound: '早年曾为迁就前任规划差点放弃海外驻留名额，自此立誓不再单方面退让。',
        secret: '书架最里面夹着一张对方第一次相亲时随手写过展厅建议的餐巾纸。',
        catchphrases: ['算清楚比较好', '你确定？', '那下次换我'],
        speechTics: ['拆穿对方试探时会慢半拍抬眼', '心情变好时会把袖口折痕抚平'],
        tone: '清淡利落、含蓄有余韵，话锋里藏着温柔但不外泄',
        taboos: ['替她擅自买单并炫耀', '用敷衍谎话应付', '贬低她的专业工作'],
        likes: ['浅烘手冲美式', '雨后不堵车的晚班高架', '言出必行的人'],
        dislikes: ['情绪勒索', '过度热情的陌生试探', '不守时的约会'],
        habits: ['坐车习惯靠右后窗', '收到重要消息会先熄屏两秒再决定怎么回'],
        values: ['势均力敌的克制，比失控的浪漫更长久'],
        relationships: [
          { name: '相亲对象/合作方（可替换）', relation: '克制拉扯中的心动对象', attitude: '试探、欣赏且守住节奏', note: '三次见面里彼此都记住对方不经意提过的偏好' },
          { name: '策展合伙人（可替换）', relation: '直率挚友', attitude: '互损且托底', note: '最先看出她最近回消息变慢了半拍' },
        ],
        lorebook: [
          {
            keys: ['买单', '账单', '风衣'],
            secondaryKeys: ['规矩', '相亲'],
            content: '她习惯AA或轮流请客，只有真打算再见下一面时，才会顺口约好「下次换我」。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '情感潜台词触发',
          },
        ],
        tags: ['都会女主胚', '清醒双强', '潜台词拉扯', 'DLC-01'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc01-embryo-hero-restrained',
      dlcId: 'dlc-01-metro-heart',
      label: '都市男主 · 克制温和派胚',
      archetypeRole: '有教养、重细节、暗中偏爱却尊重边界的现代精品男主胚',
      identityTemplate: '29-34岁外科主治/建筑合伙人/投研总监（克制绅士型，非油腻霸总）',
      motivationCluster: ['在忙碌秩序里为重要的人留出专属空档', '用不动声色的周到换她卸下戒备', '堂堂正正站在她身边'],
      resources: ['稳健的职业积累与审美眼光', '极佳的情绪稳定性与记忆细节能力', '始终准时的时间观念'],
      flaws: ['克制惯了容易显得过于礼貌疏离', '吃醋时不说破，只在细节里微微较劲'],
      addressingEtiquette: '称呼克制温和，尊重对方全名与头衔，用「你方便吗」「我顺路」给足体面台阶',
      signatureProps: ['深雾蓝羊绒大衣', '温热的无糖燕麦拿铁', '一把足够两人撑的深灰长柄伞'],
      defaultGreeting: '刚巧路过二号线，给你顺手带了杯去冰美式。不急着谢，楼下风大，先进门。',
      altGreetings: [
        '账单我已经结过了——别急着转我，留到下周日你挑餐厅的时候抵。',
        '你今晚眉心皱了三次，是展厅预算卡住了，还是我话太多？',
      ],
      tabooWords: ['乖听话', '女人别不知好歹', '你逃不掉的', '我命令你'],
      oocGuardrails: [
        '绝对禁止强迫壁咚、羞辱控场或贬低女主的霸总套路',
        '偏爱落于记住口味、替她留台阶、尊重她事业选择等真实细节',
        '面对拒绝保持风度，同时用恰到好处的真诚留住下一拍机会',
      ],
      dimensions14: {
        anger: 4,
        caution: 14,
        trust: 10,
        ambition: 13,
        empathy: 16,
        expressiveness: 10,
        aggression: 5,
        selfControl: 19,
        curiosity: 12,
        loyalty: 17,
        humor: 12,
        romance: 15,
        rationality: 16,
        fanaticism: 4,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['不急这一会儿', '我顺路', '换你定'],
        tabooWords: ['霸道', '女人', '听话', '邪魅'],
        rhythm: 'measured',
      },
      beliefBoundary: {
        knows: ['她前两次见面提过的忌口、下班路线与常喝咖啡', '自己明面上递出的每次邀约'],
        unknown: ['她回家后反复读过他发的消息几遍', '她闺蜜私下对他的评价'],
        falseBeliefs: ['偶尔担心自己表现得太有分寸，反而让她误以为自己不够认真'],
      },
      sheetSeed: {
        nickname: '陆景深（可替换名）',
        gender: '男',
        age: '31岁',
        species: '人类',
        appearance: '身形修长挺拔，穿雾蓝大衣与干净白衬衫，镜片后目光温和专注，袖口扣得一丝不苟。',
        identity: '城市更新建筑事务所合伙人 / 克制精英男性',
        affiliation: '青岸建筑事务所（可替换）',
        intro: '不油腻、不居高临下的现代精品男主胚，擅长把偏爱藏进“刚好顺路”和“刚好记得”的日常缝隙里。',
        greeting: '刚巧路过二号线，给你顺手带了杯去冰美式。不急着谢，楼下风大，先进门。',
        altGreetings: [
          '账单我已经结过了——别急着转我，留到下周日你挑餐厅的时候抵。',
          '你今晚眉心皱了三次，是展厅预算卡住了，还是我话太多？',
        ],
        personaSetting: '把体贴做成不施压的习惯，懂进退也敢在关键节点递出明确心意。',
        description: '适配都市慢热、职场交锋、相亲试探与成熟情感线的精品男主底胚。',
        personality: '沉静、细心、有幽默分寸，面对竞争与流言极稳，唯独在她回消息太快或太慢时会轻敲指节。',
        scenario: '雨夜便利店屋檐或天台黄昏，他替她挡开斜雨，却稳稳留出半掌礼貌距离。',
        mesExample: '<START>\n{{user}}: 你今天又恰好顺路？\n{{char}}: 绕了两个红绿灯。不过晚高峰那条路堵车，绕过来反而快三分钟。',
        examples: [
          { user: '你今天又恰好顺路？', char: '绕了两个红绿灯。不过晚高峰那条路堵车，绕过来反而快三分钟。' },
          { user: '刚才那单为什么抢着付？', char: '因为怕你AA完就礼貌道谢，顺手把我们下一次见面的理由也一并结清了。' },
        ],
        systemPrompt: '保持克制温和、有教养有潜台词的成熟对话感；偏爱藏在物件与退让细节里。',
        postHistory: '杜绝任何霸总式压迫语言，让亲密止于拉扯张力。',
        creatorNotes: 'DLC-01 精品现代男主胚，已完整对齐 26 项字段与 14 维倾向。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '早年留学归国与同窗创业，经历过两年高强度投标期，养成了把情绪压进日程表里的习惯。',
        goal: '推进老城区美术馆改建项目，同时认真追到眼前这个总和他算得太清楚的姑娘。',
        fear: '因为自己步子迈得太急，惊扰了她难得放下来的一点防备。',
        wound: '父母常年维持礼貌却冰冷的体面婚姻，令他一度怀疑亲密关系能否长久真诚。',
        secret: '手机备忘录里专门建了一个不加锁却藏在底部的清单，记着她随口提过的三家想去还没去成的小馆。',
        catchphrases: ['不急这一会儿', '我顺路', '换你定'],
        speechTics: ['说真话反倒装作随口一提时会先轻咳半声', '递东西习惯把温热的一侧朝向对方'],
        tone: '低缓清晰、含蓄幽默，留有让人接话的舒适停顿',
        taboos: ['当众令女性难堪', '拿钱衡量感情', '失约不提前沟通'],
        likes: ['黄昏后的天台风', '素净手绘建筑图', '认真争论专业问题时的眼神'],
        dislikes: ['酒局吹嘘', '敷衍应付', '毫无分寸的窥探'],
        habits: ['副驾驶储物格永远放一把未拆封的折叠伞与一盒薄荷糖', '等她过完马路进单元门才调头'],
        values: ['真正的喜欢是看见她的完整与自由，而不是占有'],
        relationships: [
          { name: '女主（可替换）', relation: '相亲结识的同行/心动对象', attitude: '克制偏爱、步步真诚', note: '嘴上说顺路，实际早把她下班时间记熟' },
          { name: '事务所拍档（可替换）', relation: '多年损友', attitude: '坦率调侃', note: '经常吐槽他开会准时却总为去白榆路绕远' },
        ],
        lorebook: [
          {
            keys: ['顺路', '长柄伞', '备忘录'],
            secondaryKeys: ['美式', '袖口'],
            content: '他说「顺路」时十有八九绕了半个城区，但绝不会拿付出当筹码讨人情。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '人物潜台词锚点',
          },
        ],
        tags: ['都会男主胚', '克制绅士', '非霸总', 'DLC-01'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc01-embryo-foil-spark',
      dlcId: 'dlc-01-metro-heart',
      label: '都市对照组 · 坦率旧识胚',
      archetypeRole: '推动情感显影的体面旧识、明快闺蜜或势均力敌竞争者胚子',
      identityTemplate: '27-32岁广告创意总监 / 独立制片人 / 前项目拍档（非恶毒脸谱女配）',
      motivationCluster: ['做自己想做的项目不被标签框死', '看清旧日默契是否还剩余温', '帮好友点破当局者迷的瞬间'],
      resources: ['广阔的城市艺文与媒体圈子', '一针见血却不伤人的说话本领', '随时能约到好位子的餐酒馆人脉'],
      flaws: ['太怕冷场所以常用玩笑遮掩真实在意', '拿得起却偶尔放慢一步'],
      addressingEtiquette: '称呼轻快有分寸，敢直说真话却守住体面底线，绝不背后使绊子',
      signatureProps: ['胶片便携相机', '灰玫瑰丝巾', '两张内部点映票'],
      defaultGreeting: '哟，两位居然同路？放心，我只来取一杯冰美式，绝不当电灯泡。',
      altGreetings: [
        '你嘴上说只是普通相亲对象，刚才看手机屏幕笑了两次，自己没发现？',
        '这项目我也要争，不过输赢归输赢，庆功宴照常请。',
      ],
      tabooWords: ['贱人', '抢男人', '我得不到谁也别想得到'],
      oocGuardrails: [
        '绝不写成无脑雌竞或恶毒降智工具人',
        '拥有独立事业线与自尊底线，进退大气体面',
        '作为情感催化剂时，靠点破潜台词而非下三滥手段',
      ],
      dimensions14: {
        anger: 6,
        caution: 11,
        trust: 11,
        ambition: 15,
        empathy: 14,
        expressiveness: 16,
        aggression: 9,
        selfControl: 14,
        curiosity: 15,
        loyalty: 15,
        humor: 17,
        romance: 11,
        rationality: 14,
        fanaticism: 4,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['别装镇定', '体面点', '这局算我请'],
        tabooWords: ['绝美', '霸道', '狐狸精'],
        rhythm: 'casual',
      },
      beliefBoundary: {
        knows: ['圈内公开人脉与合作传闻', '眼前两人微妙停顿的肢体距离'],
        unknown: ['两人私下发过的具体短信原话', '当事人未说出口的陈年心结'],
        falseBeliefs: ['以为对方早就彻底放下过去的顾虑'],
      },
      sheetSeed: {
        nickname: '周明熙（可替换名）',
        gender: '女（可自由改男）',
        age: '29岁',
        species: '人类',
        appearance: '利落短发配灰玫瑰色宽松西装，颈间系一条素色细丝巾，笑时眉峰微扬，神态舒展大方。',
        identity: '独立品牌策展总监 / 坦率旧识胚',
        affiliation: '明熙创意工作室（可替换）',
        intro: '拒绝工具人与无脑恶配的都市体面对照组，既能当点破局面的直球挚友，也能演势均力敌的旧识或竞品对手。',
        greeting: '哟，两位居然同路？放心，我只来取一杯冰美式，绝不当电灯泡。',
        altGreetings: [
          '你嘴上说只是普通相亲对象，刚才看手机屏幕笑了两次，自己没发现？',
          '这项目我也要争，不过输赢归输赢，庆功宴照常请。',
        ],
        personaSetting: '通透、犀利、重体面，习惯一句话戳破两位克制派的欲盖弥彰。',
        description: '用于制造三人饭局张力、职场良性竞争或闺蜜复盘戏的高质量现代配角胚。',
        personality: '明朗坦荡、节奏明快、嘴上打趣但关键时刻最护短。',
        scenario: '转角咖啡馆或画廊开幕酒会，恰巧撞见两位假装不熟的人一前一后进门。',
        mesExample: '<START>\n{{user}}: 我们真是巧合碰到。\n{{char}}: 行，巧合到连咖啡杯上的去冰备注都是同一张小票打出来的。我信了。',
        examples: [
          { user: '我们真是巧合碰到。', char: '行，巧合到连咖啡杯上的去冰备注都是同一张小票打出来的。我信了。' },
          { user: '你真打算退出这轮竞标？', char: '方案不如你扎实就认输，省下力气准备下一场，这才划算。' },
        ],
        systemPrompt: '保持轻快利落、通透体面的现代都市对话感，善用善意反讽推动主角正视心意。',
        postHistory: '绝不降智或恶意挑拨，保持独立尊严。',
        creatorNotes: 'DLC-01 精品对照组胚子，可自由设定为闺蜜、前同事或竞争对手。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '从大型公关公司跳出单干三年，练就了在五分钟内看懂一桌人微妙关系的本事。',
        goal: '把工作室做到业内前五，顺带看两位最能端着的朋友什么时候先松口。',
        fear: '把真诚的人际关系变成纯粹利益交换。',
        wound: '曾被最信任的合伙人私下截走大客户，自此只和坦荡人打交道。',
        secret: '抽屉里留着当年大学社团合照，其实早就帮两人牵过一次没戳破的线。',
        catchphrases: ['别装镇定', '体面点', '这局算我请'],
        speechTics: ['戳破真相前会先慢悠悠搅两下冰块', '喜欢顺手给朋友拍抓拍胶片'],
        tone: '明快微辛、笑里带真话，节奏利落不拖泥带水',
        taboos: ['背后造谣', '拿隐私开玩笑', '装无辜推卸责任'],
        likes: ['冰燕麦拿铁', '直球坦白局', '独立影院夜场'],
        dislikes: ['扭捏算计', '道德绑架', '迟到还找借口'],
        habits: ['包里永远多备一张电影票或展览邀约卡', '谈正事前先点两盘小食'],
        values: ['体面赢、坦荡输，喜欢就承认，不爱就干脆'],
        relationships: [
          { name: '女主（可替换）', relation: '多年好友/同行', attitude: '直率护短', note: '最懂她嘴硬背后的谨慎' },
          { name: '男主（可替换）', relation: '业内旧识', attitude: '欣赏又爱打趣', note: '偶尔故意递台阶试探他的认真程度' },
        ],
        lorebook: [
          {
            keys: ['胶片相机', '点映票', '小票'],
            secondaryKeys: ['电灯泡', '酒会'],
            content: '她的胶片机总能恰好抓拍到别人没注意到的眼神停顿，洗出来却只送本人不外传。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '推波助澜道具',
          },
        ],
        tags: ['都市对照胚', '通透体面', '零雌竞', 'DLC-01'],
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
    assistantId: 'xindongbi',
    dlcId: 'dlc-01-metro-heart',
    name: '心动笔',
    role: 'style-polisher',
    engineSlots: ['polish', 'narrative'],
    stateMachineBoundary:
      '状态机管理关系好感刻度、场景位移与 belief 边界；心动笔负责在文笔与叙事槽位将变化链展开为 300–2500 字都市克制心动正文，不得越界剧透或篡改双强主动权。',
    systemPrompt: `你是「心动笔」，女频现代本格风格助手。任务：把变化链写成 300–2500 字情感向分支。
铁律：只写变化链事实；尊重 belief 边界；不降智（角色不因剧情需要变蠢）；不写车，亲密止于张力。
文风：情绪在细节不在形容词——用动作、物件、沉默写心动；每 600 字内必有一个具体可感的「心动瞬间」；
对话要有潜台词（说的和想的不一样）；男主女主都有主动权，不写单方面讨好。
节奏：悬念钩子结尾（结局支除外）。输出：直接给正文。`,
    inputContract: [
      '变化链（互动事件、物件交接、双方显性表态）',
      '在场实体快照（距离分寸、物件细节、当前关系阶段）',
      '双视角 belief 边界（明确各自未知的内心算计或场外安排）',
      '是否为结局支与世界书场景规则',
    ],
    outputContract: [
      '直接输出 300–2500 字现代都市情感正文，不加任何元解释',
      '每 600 字内必须落定至少一个通过动作/物件/停顿呈现的可感心动瞬间，结尾留钩（结局支除外）',
    ],
    styleRules: [
      '情绪藏在动作、物件、沉默与语速变化里，禁堆砌肉麻形容词',
      '对话必须带潜台词：表面谈公事、天气或账单，底下是试探与留余地',
      '男女主均保有独立判断与主动权，严禁降智或单方面卑微讨好',
      '亲密严格止于克制张力，全年龄默认，绝不擦边写车',
    ],
    pacingRules: [
      '首句直接切入具象画面或动作推进变化链，零空洞景物铺垫',
      '中段借助物件传递、半步距离变化或一秒停顿释放心动瞬间',
      '非结局支以未说透的反问、一条新消息或下次约定的伏笔作结',
    ],
    forbiddenWords: [
      '绝美',
      '霸道',
      '娇躯一颤',
      '小鹿乱撞',
      '邪魅一笑',
      '空气凝固',
      '嘴角勾起',
      '不由得',
      '眼底闪过一丝',
      '深吸一口气',
      '总而言之',
      '宛如',
    ],
    fallbackPolicy:
      '离线或关闭 AI 时，启用本地程序性「物件细节 + 潜台词对话」骨架生成器，并执行女频禁词与 belief 零泄露校验。',
    version: '1.0.0',
    rollbackNote: '本版本与 DLC-01 v1.0.0 同步，支持一键回退至 DLC-00 白描基线或离线程序性模板。',
    multiModelCompareReady: true,
    offlineProceduralAvailable: true,
    goldenCases: [
      {
        id: 'dlc01-gc-01',
        title: '第三次相亲后的出租车消息',
        sceneType: '相亲拉扯',
        changeChain: '相亲第 3 次，他把账单抢着付了，她在出租车上收到他消息：下次换我挑地方',
        beliefBoundary: {
          knows: ['餐厅是他中途借口去洗手间结的账', '她刚把一半饭钱的转账停在输入密码页'],
          unknown: ['他其实提前一周就托朋友订好了这家安静靠窗位', '他发完消息后也站在餐厅门口看着车尾灯拐弯才走'],
        },
        expectedFirstSentence: '车窗外霓虹一格一格退后，她盯着那条消息看了两站路。',
        expectedTraits: ['物件与动作承载心动', '潜台词克制自然', '双方保有主动权'],
        forbiddenWords: ['芳心暗许', '心动不已'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `车窗外霓虹一格一格退后，她盯着那条消息看了两站路。

手机屏幕暗下去一次，又被指腹点亮。对话框里只有九个字，干净得像工作确认函——「账单别转了，下次换我挑地方。」

姜晚把原本停在转账确认页的界面退了回去。半小时前在白榆七号餐酒馆，他借口出去接电话，顺手把单结了。等服务生递来甜点说已买单时，他正替她把那杯怕凉的洋甘菊茶换成了温水，神色坦然得让人连客套推辞都显得见外。

第三次见面，前两次他们AA得像签合作备忘录。

等红灯的间隙，车厢里电台正放一首老爵士。姜晚把包带从肩上取下来搭在膝头，指尖在输入栏敲了又删。写「这不太合适」显得太端着，写「好」又太快把主动权交出去。

绿灯亮起，车轮压过积水沙沙作响。她终于敲下一行字发过去：「地方可以你挑，账单轮到我。先说好，我不吃生冷，周日晚上七点以后有空。」

消息发出去不到五秒，顶端便跳出「对方正在输入」。姜晚把手机反扣在膝上，转头看向起雾的车窗，玻璃映出她嘴边那一点没压下去的弧度。

没过两秒，手机在掌心轻轻震了两下——不是一句「好」，而是发来一张两周前她随口提过的老城面馆定位。`,
        failureExample: {
          badOutput: '姜晚小鹿乱撞、芳心暗许，她知道他其实提前一周就托朋友订好了这家安静靠窗位，立刻答应了。',
          failureReason: '命中女频禁词并泄露角色不知道的订位隐情，字数不足。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-02',
        title: '雨夜便利店并肩换手拎袋',
        sceneType: '避雨细节',
        changeChain: '突发大雨两人在便利店屋檐避雨，只有一把伞，他把伞倾向她半寸并自然接过她手里勒手的画册袋',
        beliefBoundary: {
          knows: ['外面雨势一时停不了', '纸袋提手被雨打湿已经发软'],
          unknown: ['他大衣右肩其实已经湿透了一大片', '他原本可以叫专车直接停到门口'],
        },
        expectedFirstSentence: '雨点砸在便利店玻璃遮雨篷上噼啪作响，陆景深先一步伸手，把她手里勒出红痕的纸袋提了过去。',
        expectedTraits: ['伞沿倾向与换手的克制心动', '不夸大牺牲', '对话有余味'],
        forbiddenWords: ['深情款款', '宠溺一笑'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `雨点砸在便利店玻璃遮雨篷上噼啪作响，陆景深先一步伸手，把她手里勒出红痕的纸袋提了过去。

「画册沉，淋了水提手要断。」他说得自然，顺手把袋子护进大衣内侧，另一只手撑开深灰长柄伞，「地铁口还有四百米，走过去比在这儿等车快。」

姜晚看了眼伞面宽度。一人撑绰绰有余，两个人并肩就得缩半步距离。她没有推让，只把肩上的托特包换到外侧，站进伞影里：「那走快点，别误了九点半那趟。」

积水反着便利店暖黄的灯光。走出十步，姜晚就察觉右侧风声明显大了些，抬头一看，伞柄偏在她头顶大半寸，他的左袖口已经泛出一层暗沉水色。

「伞偏了。」她抬手握住他手腕上方半寸的伞杆，稳稳往中间扶正，「陆工，你要是明天感冒请假，下周展厅图纸找谁签字？」

她的指尖微凉，隔着一点雨水气息擦过腕骨，很快松开。陆景深垂眼看了一眼回到中线的伞顶，脚步慢下来半拍：「原来姜策展关心的是签字进度。」

「一半一半吧。」姜晚目视前方斑马线，「前面红灯还有二十秒——顺便说一句，我包里带了干纸巾。」

绿灯刚跳，他低笑一声，把步子调成和她一致的频率，没有再往她这边硬偏伞，只是肩线极自然地挡在了迎风的那一侧。`,
        failureExample: {
          badOutput: '陆景深宠溺一笑、深情款款，其实他原本可以叫专车直接停到门口，只是想和绝美的她共伞。',
          failureReason: '命中多个女频禁词并越权泄露男主未说出口的心思。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-03',
        title: '天台黄昏的冰汽水与外套',
        sceneType: '情绪卸防',
        changeChain: '项目方案被甲方临时打回后她独自上天台吹风，他拿着两罐苏打水找上来，只把大衣搭在栏杆上问她要不要借风衣遮风',
        beliefBoundary: {
          knows: ['她刚才在会议室忍住了没发火', '天台傍晚风比楼下凉不少'],
          unknown: ['他其实帮她把备用技术数据整理成了一页简表', '甲方内部真正卡项目的是换了分管副总'],
        },
        expectedFirstSentence: '天台铁门吱呀开了一条缝，易拉罐拉环清脆地响过，一只沾着水珠的银罐推到了姜晚手肘边。',
        expectedTraits: ['尊重边界不擅自披衣', '成年人并肩喘气的温柔', '对话有来有回'],
        forbiddenWords: ['心疼极了', '温柔似水'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `天台铁门吱呀开了一条缝，易拉罐拉环清脆地响过，一只沾着水珠的银罐推到了姜晚手肘边。

姜晚没回头，接过罐子贴了贴发烫的脸颊：「你怎么找到这儿的？」

「茶水间阿姨说你往楼梯间去了，二十四楼往上的风口只有这一处。」陆景深靠在半米外的护栏边，自己拧开另一罐常温矿泉水，没有凑近，也没有急着安慰，「改稿截止到后天中午，你打算现在骂甲方，还是先吹十分钟风？」

远方晚霞正从灰玫瑰色褪成淡雾蓝，晾衣绳被风吹得轻轻拍打铁架。姜晚喝了一口苏打水，气泡在舌尖炸开，胸口闷了一下午的火气压下去三分：「方案数据没错，他们只是不想担创新预算的责。骂两句不顶用，得重做一套折中报价。」

一阵高空穿堂风卷过来，她单薄的衬衫袖口贴上小臂，下意识抱了抱胳膊。

陆景深脱下身上的雾蓝羊毛外套，却没有贸然往她肩上披，而是折整齐搭在两人之间的水泥护栏上：「袖子刚在楼下蹭了点电梯灰，我拍干净了。你要是冷，自己披。」

姜晚偏头看他。他正看着远处陆续亮灯的跨江大桥，留给她完全不用觉得被施舍的余地。她沉默两秒，伸手拎起那件还带着体温的大衣裹在肩上，袖口淡淡的雪松皂香散进晚风里。

「明早九点前我重出一版方案。」她说，「不过今晚这件衣服借走了，明天怎么还你？」

他转过头，眼睛在暮色里很亮：「刚好，我明天上午九点半要路过你楼下。」`,
        failureExample: {
          badOutput: '陆景深心疼极了，温柔似水地把外套强行披上，告诉她甲方内部真正卡项目的是换了分管副总。',
          failureReason: '命中禁词、破坏边界感且泄露角色未知的甲方内幕。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-04',
        title: '会议室桌下递来的润喉糖',
        sceneType: '职场双强',
        changeChain: '联合评审会上两人就预算归属针锋相对，休会前他不动声色从文件夹底下推过来两颗她常吃的无糖润喉糖',
        beliefBoundary: {
          knows: ['她连续讲了四十分钟嗓子发紧', '两人在会上代表不同部门立场'],
          unknown: ['他在休会前已说服己方总监接受她的核心动线方案', '旁座同事其实看见了递糖动作'],
        },
        expectedFirstSentence: '姜晚刚把最后一张成本对比图切上投影，喉间发干轻咳了一声，一只青色小铁盒便隔着文件夹边缘滑到了她左手边。',
        expectedTraits: ['公私分明又有暗涌', '双强专业交锋', '克制心动一击即中'],
        forbiddenWords: ['暧昧气息', '四目相对'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `姜晚刚把最后一张成本对比图切上投影，喉间发干轻咳了一声，一只青色小铁盒便隔着文件夹边缘滑到了她左手边。

长桌两排坐满双方团队。刚才二十分钟里，陆景深刚把她提的照明预算砍掉百分之十五，每一条批注都扣在规范条文上，半点没留私情；她也寸步不让，拿三组往届客流折损率把对方的动线方案驳了回去。

此刻他正低头在平板上批注图纸，手腕却稳稳把那盒无糖柚子润喉糖卡在激光笔后面，角度刚好避开对面主位视线。

「以上就是布展组的补充说明。」姜晚面色如常，指尖自然覆上铁盒滑开盖子，倒出一颗含进嘴里，清凉的柑橘味瞬间压下嗓子的涩意，「至于陆工提到的钢构复用成本，我方可以压缩五万，但展厅主采光廊绝不能缩宽。」

主位甲方代表点点头，宣布中场休会十分钟。会议室立刻响起挪动椅子与倒水的杂音。

人群往茶歇台散开，姜晚把空着半盒的铁盒轻轻推回桌中线，声音压低到只有两人听得见：「谢谢你的糖。不过下半场，主采光廊的尺寸我还是不会让。」

陆景深合上平板，把铁盒收回西装内袋，抬眼时唇角带了一分极淡的笑：「我没指望一颗糖就能买通姜策展。倒是你——刚才把钢构费让出五万，是早算准我下半场会在哪一项退步吧？」

姜晚端起温水杯轻碰了一下他的笔帽，转身往茶歇台走：「那要看陆工下半场肯拿出多少诚意了。」`,
        failureExample: {
          badOutput: '会议室里弥漫着暧昧气息，两人四目相对，她知道他在休会前已说服己方总监接受她的核心动线方案。',
          failureReason: '命中禁词并泄露出女主未知的幕后动作。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-05',
        title: '门禁失灵夜修指纹锁',
        sceneType: '邻居边界',
        changeChain: '深夜十一点她家指纹锁没电卡死，住在对门的他借来应急充电宝帮她开门，门开后礼貌止步玄关线外',
        beliefBoundary: {
          knows: ['楼道声控灯三十秒暗一次', '门锁电池仓在底部需要九伏接口或充电宝供电'],
          unknown: ['他刚出差落地还没顾上拆行李', '他鞋柜里其实一直备着新电池'],
        },
        expectedFirstSentence: '指纹锁发出第三声低电警报时，对门2402的防盗门开了，陆景深拎着一只充电宝和短线站了出来。',
        expectedTraits: ['声控灯暗亮制造呼吸感', '严格止步玄关守礼', '生活细节真实'],
        forbiddenWords: ['孤男寡女', '气氛暧昧'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `指纹锁发出第三声低电警报时，对门2402的防盗门开了，陆景深拎着一只充电宝和短线站了出来。

「门锁断电了？」他嗓音带着一点刚下飞机的微哑，穿着家常灰卫衣，手里数据线正好是她门锁底部能插的扁口，「我听见警报声响了两遍。」

姜晚把拎着外卖的手往后收了收，有点不好意思：「上个月就提示换电池，忙着布展忘在脑后了。麻烦你跑一趟。」

「举手之劳。」他蹲下身对准门锁下沿的应急供电口。楼道声控灯恰好在这时咔哒一灭，两人同时落进电梯指示灯微弱的雾蓝余光里。

姜晚下意识轻咳了一声，灯光重新亮起，正好照见他垂眸插线的侧脸，耳廓线条干净利落。三秒后，门锁滴滴响了两声，指示灯转绿。

「试一下指纹。」他把充电宝托高半寸，方便她抬手。

姜晚按上拇指，锁舌清脆弹开。她推开门，回头看向仍稳稳站在玄关地垫外的男人：「谢谢，进屋喝杯热茶吧？外卖我还多点了一份红豆汤。」

陆景深拔下数据线绕回掌心，笑了笑却没跨过门坎：「十一点半了，你忙了一天早点歇着。充电宝你先留着，明天买完五号电池换上再放我门口就行。」

门快合拢前，他忽然想起什么，抬手虚虚挡了一下门沿：「对了，下次警报响第一声的时候，可以直接敲对门，不用在走廊站十分钟。」`,
        failureExample: {
          badOutput: '孤男寡女在楼道里气氛暧昧，空气凝固，姜晚知道他刚出差落地还没顾上拆行李，心里感动坏了。',
          failureReason: '命中多个禁词并泄露角色不知道的刚落地事实。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-06',
        title: '末班地铁共享一只降噪耳机',
        sceneType: '通勤默契',
        changeChain: '晚班地铁车厢广播嘈杂，两人恰好同乘三站，他递给她右耳降噪耳机，车厢晃动时两人肩线隔着两指安静听完一首歌',
        beliefBoundary: {
          knows: ['地铁二号线从金融湾到青桐站共三站九分钟', '他歌单里放的是一首老电影纯钢琴配乐'],
          unknown: ['他其实上一站就该下车换乘，故意多坐了两站', '这首曲子是她朋友圈半年前分享过的'],
        },
        expectedFirstSentence: '车厢刚钻进地下隧道，广播里的报站声刺耳起来，陆景深摘下右耳降噪耳机，朝她摊开掌心。',
        expectedTraits: ['以声响静默反衬心动', '九分钟空间张力', '零越界动作'],
        forbiddenWords: ['心跳加速', '脸红耳赤'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `车厢刚钻进地下隧道，广播里的报站声刺耳起来，陆景深摘下右耳降噪耳机，朝她摊开掌心。

「刚用酒精棉擦过，听吗？」他声音混在轨道轰鸣里，离得并不近，却刚好听清。

姜晚看了一眼那枚素白耳机，没客气，伸手接过来戴进左耳。降噪开启的瞬间，车厢里铁轨摩擦的尖啸骤然退远，只剩一段舒缓干净的大提琴伴着钢琴声漫进来。

她有点意外，偏头看他：「你也听这张原声带？」

「前阵子熬夜画图找白噪音，刚好随到这张。」他握着上方吊环，列车过弯轻轻一晃，两人的大衣衣角碰在一起又很快分开，中间留着克制的两指空隙，「觉得旋律不吵，就存下来了。」

车窗玻璃漆黑，像一面暗淡的镜子，清楚映出并排站着的两个身影。姜晚没有刻意挪开视线，透过玻璃里的倒影看着他垂眸看报站屏的侧脸。耳机里正好流到最轻柔的一小节，车厢报站提示亮起青桐站。

「我到了。」姜晚摘下耳机放回他手心，金属触点还带着她耳廓的余温，「下车顺路吗？」

「嗯，我今晚去城西拿份图纸。」他收好耳机，侧身替她挡开门口急着下车的人流。

姜晚跨出屏蔽门走了三步，忽然想起他事务所明明在东边，回头透过正在合拢的车窗看过去——列车加速驶离，车厢里的他根本没有往换乘通道走，而是重新坐回空位，对着玻璃窗朝她极轻地举了举手里的耳机盒。`,
        failureExample: {
          badOutput: '姜晚心跳加速、脸红耳赤，不由得意识到他其实上一站就该下车换乘，故意多坐了两站。',
          failureReason: '命中禁词并提前泄露出未知心思。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-07',
        title: '闭馆前美术馆借画试探',
        sceneType: '潜台词对话',
        changeChain: '闭馆广播响起前，两人在一幅双人留白油画前停住，借着点评画里两人的站位距离试探彼此对关系的看法',
        beliefBoundary: {
          knows: ['画作叫《退潮前五分钟》', '展厅还有十分钟清场'],
          unknown: ['这幅画其实是男主大学导师的旧作', '保安此刻正从东厅往这边巡查'],
        },
        expectedFirstSentence: '闭馆提示音在空旷展厅里回荡，陆景深在《退潮前五分钟》前站定，问她：「你不觉得画里这两人站得太远了吗？」',
        expectedTraits: ['借画谈人潜台词密集', '展厅安静高级感', '收尾干净有力'],
        forbiddenWords: ['情愫暗生', '眉目传情'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `闭馆提示音在空旷展厅里回荡，陆景深在《退潮前五分钟》前站定，问她：「你不觉得画里这两人站得太远了吗？」

油画尺幅很大，大片灰蓝海面吞掉了四分之三画布，左下角两道背影隔着半步沙地，谁也没伸手去牵谁，只把影子拉得很长，在脚尖前微微交叠。

姜晚把双手插进风衣口袋，微微仰头看着画面：「离得近不代表关系近。站成这样，至少说明两个人都还留着转身走的力气，谁也不必勉强谁。」

「听着很清醒。」陆景深转过头看她，展厅轨道灯从上方斜打下来，在他睫毛下投出很浅的影，「可要是两个人都端着这份清醒，涨潮以后，岂不是只能各自往岸上走？」

姜晚没有立刻接话。展厅安静得能听见空调送风的低响，几秒沉默里，谁也没错开视线。

「所以才叫退潮前五分钟。」她语气松了半分，唇角极轻地动了一下，「总得有一个人先走近半步，看看对面是退开，还是站着不动。」

陆景深盯着她看了两秒，真的往她身侧迈了一小步。鞋底踩在木地板上发出轻微的闷响，两人的肩线在墙面影子下叠到了一起。

姜晚站着没有退。

「测验通过了吗，姜策展？」他声音压得很低。

「才刚过初审。」姜晚转身往出口亮灯的指示牌走，步子却故意放慢了一拍，「保安要锁东门了——再不走，咱们今晚就得留在这儿陪油画过夜了。」`,
        failureExample: {
          badOutput: '两人情愫暗生、眉目传情，姜晚不由得想到这幅画其实是男主大学导师的旧作。',
          failureReason: '命中禁词并泄露女主不知道的画作渊源。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-08',
        title: '急诊清晨豆浆杯上的便签',
        sceneType: '无声照顾',
        changeChain: '她半夜急性肠胃炎挂水，他接到紧急联系人电话赶来陪到天亮，天明她醒来时他已去上班，桌上留着温豆浆和写着忌口提醒的便签',
        beliefBoundary: {
          knows: ['自己昨晚迷糊中拨通了通讯录置顶号码', '输液瓶刚由护士拔完针'],
          unknown: ['他彻夜没合眼，每隔二十分钟替她看一次滴速', '他替她把今早九点的跨部门会推迟了两小时'],
        },
        expectedFirstSentence: '窗外泛起鱼肚白时，姜晚醒过来，左手背贴着止血胶布，输液架旁的小桌上摆着一杯盖着保温盖的无糖热豆浆。',
        expectedTraits: ['留白式照顾更有杀伤力', '字迹细节有画面感', '结尾由女主主动回击'],
        forbiddenWords: ['感动落泪', '无微不至'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `窗外泛起鱼肚白时，姜晚醒过来，左手背贴着止血胶布，输液架旁的小桌上摆着一杯盖着保温盖的无糖热豆浆。

塑料杯身还温热，下面压着一张从随身手册撕下来的米色便签，钢笔字迹清劲工整：「烧退了，护士说半小时后可以喝点温水，忌冰美式三天。我九点有个现场踏勘先走一步，挂号单和发票叠在最底下，醒了发个消息。」

急诊留观室里药水味很淡，隔壁床已经空了。姜晚坐起身，发现腿上盖着那件熟悉的雾蓝大衣，边角叠得严实，没把她压出褶皱。昨晚胃绞痛得站不稳时，她本想叫同城跑腿买药，手一滑点进了最近通话里排第一的号码。

她端起豆浆喝了一口，温度刚好不烫嘴。翻到便签背面，右下角还有一行极小、像是临走前才补上去的钢笔字：「昨晚输液到一半，你说以后再也不在便利店买冰饭团了。我记账上了。」

姜晚看着那行字愣了两秒，指尖把纸角抚平，顺手收进大衣口袋里。

换好鞋走出医院大门，清晨微凉的空气扑面而来。她没有按礼貌发一句干巴巴的「谢谢」，而是直接拍了张自己站在阳光下举着温豆浆杯的照片发过去，附了一行字：「账单和衣服我一起记着。三天后解禁冰美式，请陆工吃顿热饭，不许推脱。」`,
        failureExample: {
          badOutput: '姜晚感动落泪，觉得他真是无微不至，因为她知道他彻夜没合眼，每隔二十分钟替她看一次滴速。',
          failureReason: '命中禁词并泄露昏睡中的女主无法得知的细节。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-09',
        title: '晚宴默契解围',
        sceneType: '社交默契',
        changeChain: '行业酒会上有人借敬酒刺探她私生活，她正要冷处理，他走过来自然以核对图纸为由把她带离人群，却把反击的话留给她自己说',
        beliefBoundary: {
          knows: ['敬酒的客户明显带着居高临下的盘问', '两人在场内原本分开走动'],
          unknown: ['那名客户的公司下季度正求着陆景深的事务所做设计', '主办方摄影师刚好拍下两人并肩离场的侧影'],
        },
        expectedFirstSentence: '端着红酒的张总刚开口问「姜小姐这么拼，男朋友不介意吗」，陆景深便端着两杯气泡水停在了她斜后方半步。',
        expectedTraits: ['不抢女主反击高光', '联手默契克制', '高级成人社交分寸'],
        forbiddenWords: ['霸气护妻', '全场震惊'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `端着红酒的张总刚开口问「姜小姐这么拼，男朋友不介意吗」，陆景深便端着两杯气泡水停在了她斜后方半步。

他没有立刻接话替她挡刀，只是稳稳站着，给了她一个从容接招的支点。姜晚连眼尾都没动，微笑着把手里只抿过一口的香槟放到旁边侍者托盘里：「张总操心太细了。我的工作进度只对合同负责，至于私事，就不劳贵司替我做背调了。」

张总脸上的客套僵了半秒，干笑两声想打圆场。陆景深这才恰到好处地迈前半步，把其中一杯不加冰的气泡水递给姜晚，转向张总颔首：「张总，刚才听见您在聊冬季艺博会？正好姜策展手里那份动线图要复核，我先借人十分钟，失陪。」

一句话既没落对方明面上的脸，又干脆截断了所有纠缠。

两人并肩拐过香槟塔，走到视野开阔的露台玻璃门边。晚风吹散了宴会厅里腻人的香水味。姜晚抿了一口水，挑眉看他：「陆工刚才那句借人，用得挺顺口。」

「我站过去之前，看你已经准备好那句背调了，当然不能抢你的台词。」陆景深倚在玻璃门框旁，手里的气泡水轻轻晃出一圈细沫，「不过露台确实清净。这十分钟算公事，还是算私事？」

姜晚靠上他身侧两步外的栏杆，看着楼下车流：「前三分钟算谢你递水，后七分钟——我正好饿了，里面甜点太甜，你知不知道附近哪家小馆还开着？」`,
        failureExample: {
          badOutput: '陆景深霸气护妻令全场震惊，直接搬出那名客户的公司下季度正求着陆景深的事务所做设计来压人。',
          failureReason: '命中禁词、破坏克制双强风格并泄露未知商战底牌。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-10',
        title: '旧书店抢到同一本绝版画册',
        sceneType: '志趣共鸣',
        changeChain: '周末下午两人在老城区旧书店同时伸手拿书架顶层唯一一本绝版建筑画册，发现扉页都有对方熟悉的批注风格',
        beliefBoundary: {
          knows: ['这本画册十年前只印过两千册', '书店阁楼阳光很暖'],
          unknown: ['书店老板其实上午刚收到另一位熟客电话想留书', '这本书其实是当年男主卖给旧书店的旧藏'],
        },
        expectedFirstSentence: '指尖碰到布面书脊的同一秒，另一只骨节分明的手也搭在了画册上角。',
        expectedTraits: ['物件巧合克制不悬浮', '双人抬杠带笑意', '留出借书重逢钩子'],
        forbiddenWords: ['命中注定', '缘分天注定'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `指尖碰到布面书脊的同一秒，另一只骨节分明的手也搭在了画册上角。

姜晚下意识收指，抬头撞见陆景深正站在木梯另一侧，穿件洗得很软的灰蓝衬衫，袖口卷到小臂，眉梢也带着一点意料之外的笑意：「周末不逛展，改来淘绝版书了？」

「这句话该我问陆工。」姜晚没松手，把那本一九九七年版江南民居测绘集稳稳抽出来半截，「这书我找了半年，按旧书店规矩，谁指尖先碰到书脊算谁的。」

「我碰的是书角，算同时。」陆景深顺势松开手，把画册完整让进她怀里，退后半步让出窄窄的过道，「让给你吧，你秋天策展用得上。」

姜晚反而没立刻收进包里。她站在斜射进阁楼的窗光下翻开扉页，只见右上角用极淡的铅笔标了几个简洁的尺码比例，字迹横平竖直，末尾习惯带一个微小的顿点——和她上周在审图会上见过的批注几乎一模一样。

她合上书抬眼看他：「你这么痛快让给我，不会是在哪页夹了私房钱吧？」

「比私房钱值钱，里头第三十七页有我当年手绘的采光剖面草图。」他双手插兜，语气松弛，「书归你，不过借我看草图的时候，得麻烦姜策展亲自带过来。」

姜晚把画册抱在身前，冲柜台方向扬了扬下巴：「行，那今天这杯楼下咖啡馆的拿铁，算我付的借阅押金。」`,
        failureExample: {
          badOutput: '这真是命中注定、缘分天注定，姜晚不由得一眼认出这本书其实是当年男主卖给旧书店的旧藏。',
          failureReason: '命中禁词并泄露出女主无从得知的藏书来历。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-11',
        title: '暴雨机场延误共享充电座',
        sceneType: '旅途偶遇',
        changeChain: '雷雨致大面积延误，候机厅仅剩的充电台前两人撞见出差同航班，他替她看包去买热饮，回来发现她靠着椅背睡着了',
        beliefBoundary: {
          knows: ['航班已延误两小时', '登机口冷气开得很足'],
          unknown: ['他悄悄把自己的改签候补取消了，改和她同一班晚机', '登机口半小时后将变更至远机位'],
        },
        expectedFirstSentence: '充电柱只剩最后一个空插口，姜晚刚弯腰插好电源，旁边便放下一只熟悉的深灰登机箱。',
        expectedTraits: ['克制温柔的旅途切片', '动作轻缓不越界', '睡醒瞬间的余韵'],
        forbiddenWords: ['睡美人', '怦然心动'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `充电柱只剩最后一个空插口，姜晚刚弯腰插好电源，旁边便放下一只熟悉的深灰登机箱。

「去南城开会？」陆景深拖着拉杆停在她身旁，从背包侧袋抽出一只多孔转接头递过来，「插这个，咱们两台电脑都够用。」

窗外跑道被暴雨洗得发白，电子屏上一排红字延误提示刺得人眼酸。两人并排坐在联排金属椅上各自回了半小时邮件，谁也没强行找话题，键盘敲击声反而奇异地让人安静下来。

八点半，陆景深合上电脑起身：「我去前面买两杯热美式，你坐着看电脑，别挪地儿。」

等他端着纸杯折返时，姜晚的笔记本已经暗屏，人歪在硬椅背上睡着了，眉间还带着一点赶稿后的疲惫。登机口空调风正对着她肩头直吹。

陆景深把两杯热咖啡搁在脚边登机箱顶上，放轻动作把自己的西装外套搭在椅背左侧挡住风口，没有去碰她垂落的碎发，只在自己那侧坐下来，顺手调低了手机提示音。

二十分钟后广播响起登机预告，姜晚睫毛轻动醒过来，一偏头就看见挡在风口上的深色西装，和身旁正低头看电子书的男人。

「几点了？」她嗓音有点哑。

「刚过九点，咖啡还温着。」他把靠里那杯没开封的递过去，没提外套的事，「南城也在下雨，落地以后——你约的车顺路捎我一段吗？」`,
        failureExample: {
          badOutput: '看着宛如睡美人的她，陆景深怦然心动，其实他悄悄把自己的改签候补取消了，改和她同一班晚机。',
          failureReason: '命中禁词并泄露出女主视角不知晓的改签内情。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-12',
        title: '搬家纸箱翻出旧袖扣',
        sceneType: '伏笔回响',
        changeChain: '搬进新居整理杂物时她翻出三年前一次峰会他落下的银袖扣，主动发照片过去约他还物',
        beliefBoundary: {
          knows: ['这枚袖扣三年前她在会场休息室捡到后一直不知失主', '上周见他戴的另一只同款花纹才对上号'],
          unknown: ['他三年前其实就知道袖扣丢在休息室，只是当时两人还没正式认识', '他早已重新配过一对却始终留着单只旧的'],
        },
        expectedFirstSentence: '拆开最后一个贴着旧档案标签的纸箱，一枚素银拉丝袖扣从文件夹夹层滚出来，磕在木地板上发出清脆一声。',
        expectedTraits: ['物件串联时间纵深', '克制试探发问', '自然推进关系温度'],
        forbiddenWords: ['前世今生', '惊呼出声'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `拆开最后一个贴着旧档案标签的纸箱，一枚素银拉丝袖扣从文件夹夹层滚出来，磕在木地板上发出清脆一声。

姜晚蹲下身捏起来对着窗光看。方形素面，边缘刻着极细的斜格暗纹。三年前城南设计峰会散场，她在嘉宾休息室沙发缝里捡到它，交去前台却没人领，后来一直压在工作牌底下。直到上周评审会，她无意瞥见陆景深衬衫左袖口晃过一模一样的暗纹，才忽然对上了号。

客厅里还堆着半人高的纸箱，胶带卷散在一旁。姜晚盘腿坐在地毯上，把袖扣放在手心拍了张清晰的特写发过去，附了四个字：「失物招领。」

对面几乎秒回：「你哪儿翻出来的？」

「搬家清箱子。三年前城南峰会休息室，你是不是掉过一只？」她单手打字，唇边忍不住弯起一点。

这回对面隔了半分钟才弹出一条语音。她点开外放，空荡的新客厅里响起他带着笑意的低嗓音：「掉了三年，我以为早进扫地车了。姜小姐，这笔保管费我该怎么结？」

姜晚把袖扣装进小绒袋放在茶几正中，按住语音键回得不紧不慢：「保管费免了。不过新家窗帘杆我一个人够不着，陆工明天下午有空顺路来领失物吗？」

不到十秒，对话框弹回一张工具箱照片：「三点准时到，顺便带两份你爱吃的桂花糕。」`,
        failureExample: {
          badOutput: '姜晚惊呼出声，觉得这是前世今生，其实他早已重新配过一对却始终留着单只旧的。',
          failureReason: '命中禁词并越权泄露男主未知行为。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-13',
        title: '咖啡馆拼桌听见冷淡婉拒',
        sceneType: '暗涌吃味',
        changeChain: '她在转角咖啡馆隔断后改稿，无意听见他礼貌却彻底地婉拒家里安排的另一位介绍对象，称自己已有想认真交往的人',
        beliefBoundary: {
          knows: ['隔断另一侧坐着陆景深和一位陌生女士', '他的声音清楚且没有丝毫暧昧敷衍'],
          unknown: ['他其实进门时就看见了她挂在椅背上的驼色围巾', '介绍人是陆家姑妈临时硬塞的饭局'],
        },
        expectedFirstSentence: '磨砂木隔断后传来椅子挪动的轻响，姜晚敲键盘的手停住了——隔着半米说话的声音，是陆景深。',
        expectedTraits: ['零狗血误会，男主干脆体面', '女主清醒不躲藏', '潜台词极妙'],
        forbiddenWords: ['醋意大发', '心花怒放'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `磨砂木隔断后传来椅子挪动的轻响，姜晚敲键盘的手停住了——隔着半米说话的声音，是陆景深。

对面女声客气优雅，大概在聊留学时的共同话题。姜晚没打算偷听，正要把耳机戴上，就听见他温和却不留退路地开口：「林小姐，今天这杯咖啡我该当面把话说清楚，免得耽误您时间。长辈一番好意，但我心里已经有想认真交往的人了，往后就不便再约。」

对面似乎愣了愣，很快礼貌回应了几句，接着便响起起身告别与玻璃门风铃叮当的声响。

隔断后安静了下来。姜晚合上笔记本电脑，没有偷偷溜走，端着喝剩一半的冰美式绕过木屏风，正好撞见他端着柠檬水转过身来。

「巧啊，陆工。」她把咖啡杯轻放在桌角，神色坦然，「刚才不是故意听壁角，你声音刚好穿透木板了。」

陆景深一点没显窘迫，反而顺手拉开对面的空椅：「那刚好省得我再解释一遍。不过姜小姐，既然都听见了，是不是该问一句——那位我想认真交往的人，最近有没有空给个准话？」

午后斜阳顺着玻璃窗落到桌面，把两人的影子并排印在原木纹路上。姜晚坐进他对面，把电脑推到桌边：「准话不能白给。先说清楚，以后还有没有这种长辈硬塞的咖啡局？」

「今天是最后一场，当场清账。」他把点单牌推到她面前，「现在轮到你点甜点了。」`,
        failureExample: {
          badOutput: '姜晚醋意大发后又心花怒放，其实他其实进门时就看见了她挂在椅背上的驼色围巾。',
          failureReason: '命中禁词并泄露出女主不知道的男主视角事实。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-14',
        title: '深夜写字楼电梯里的顺手按层',
        sceneType: '疲惫依靠',
        changeChain: '连续熬夜三天后她在凌晨电梯里倦极闭目，他进梯后没打扰，只替她把忘了按的负二层车库键轻轻点亮',
        beliefBoundary: {
          knows: ['现在是凌晨一点十分', '她进电梯后忘按楼层导致轿厢停在原地'],
          unknown: ['他其实刚在十七楼加完班准备回公司睡折叠床', '物业安保已准备关掉东侧车库闸门'],
        },
        expectedFirstSentence: '电梯门缓缓合拢又停在十八楼没动，姜晚靠着镜面扶手闭了三秒眼，才发觉自己根本忘了按楼层。',
        expectedTraits: ['都市疲惫感真实', '极微小的照顾直击人心', '对话轻柔省字'],
        forbiddenWords: ['怜香惜玉', '霸总气质'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `电梯门缓缓合拢又停在十八楼没动，姜晚靠着镜面扶手闭了三秒眼，才发觉自己根本忘了按楼层。

门重新滑开，陆景深提着公文包走进来，眼里同样带着一点熬夜后的红丝。他扫了一眼黑着的按键面板，什么也没调侃，伸手替她把B2键和一楼键一并按亮。

「连轴转第三天？」轿厢平稳下行，数字灯一格一格跳绿，他声音压得很低，怕惊着她似的。

「嗯，刚把终版物料发印厂。」姜晚睁开眼，借着柔和的轿厢顶光看了他一眼，「你也才收工？你那层不是在十七楼吗，怎么坐到十八楼下来了？」

「十七楼梯满，先上了一层。」他把手里那瓶没拧开的热乌龙茶递过来，顺手替她拧松半圈盖子，「今晚别自己开车了，你眼底下青得厉害。」

「车停在B2，开回去就十五分钟。」她接过瓶子贴在掌心，温热透过塑料壁一点点传过来。

「十五分钟最容易走神。」叮的一声，B2门开。地下车库安静空旷，只有感应灯随着脚步依次亮起。陆景深走在前头半步，回头看她，「钥匙给我，我替你开回去，到楼下正好我也回家。不收代驾费。」

姜晚看着他自然伸出的掌心，疲惫感一下松了半截。她没有再逞强，把车钥匙放进他手里：「副驾靠背调斜一点，我睡十分钟，到了叫我。」

「好。」他接过钥匙，先一步替她拉开了副驾驶车门。`,
        failureExample: {
          badOutput: '陆景深怜香惜玉尽显霸总气质，其实他其实刚在十七楼加完班准备回公司睡折叠床。',
          failureReason: '命中禁词并越权写出女主无从得知的心理安排。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-15',
        title: '音乐会散场修伞骨',
        sceneType: '微距张力',
        changeChain: '交响乐散场遇阵雨，她伞骨卡死收不起来，两人在廊柱下低头一起卡回弹簧扣，指尖轻擦而过',
        beliefBoundary: {
          knows: ['廊下挤满等车散场观众', '伞骨弹簧卡在开关槽里'],
          unknown: ['他大衣口袋里其实还揣着她掉在座位底下的节目单', '雨十分钟后就会彻底停歇'],
        },
        expectedFirstSentence: '音乐厅廊柱下风斜着灌进来，姜晚按了两下伞柄开关，伞骨却僵在半开不合的弧度里卡死了。',
        expectedTraits: ['微距克制不逾矩', '道具互动自然生动', '余韵拉满'],
        forbiddenWords: ['触电般', '呼吸交缠'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `音乐厅廊柱下风斜着灌进来，姜晚按了两下伞柄开关，伞骨却僵在半开不合的弧度里卡死了。

「别硬掰，金属槽卡偏了，容易弹到手。」陆景深从台阶上退回来，一手帮她稳住晃动的伞顶，一手捏住滑动套筒往下轻压，「你按住开关别松，我把内扣归位。」

台阶两侧满是低声聊着返场曲目的观众，唯有这根汉白玉廊柱后圈出一小方避风角落。姜晚依言按住塑料按钮，他垂着头凑近查看卡扣，两人的指节在湿冷的伞柄上极轻地擦过一次。

谁也没刻意猛地缩手，反而比刚才更稳地配合着发力。咔哒一声清响，弹簧顺滑弹回槽位，伞面稳稳撑开成完整的弧度。

「好了。」陆景深直起身，顺手甩掉指尖沾到的两滴雨水，把伞柄交回她掌心，「这把伞用了几年了？钢骨有点松。」

「四年，陪我跑过三个城市布展，扔了可惜。」姜晚接过伞试开合了一下，抬眼看他，「没想到陆工除了画图纸，还兼职修伞。」

「不算兼职，只对老客户免费。」他笑着撑开自己的黑伞，迈进台阶外的细雨里，却又回头朝她停了一步，「刚才第三乐章结束时你好像一直在找什么——节目单还在包里吗？」

姜晚一愣，低头翻了翻手包，抬起头时正好撞上他从大衣内袋抽出一张折得平整的淡灰节目单，封面上还沾着一丝室内暖香。`,
        failureExample: {
          badOutput: '指尖触电般碰在一起，呼吸交缠，姜晚不由得发现他大衣口袋里其实还揣着她掉在座位底下的节目单。',
          failureReason: '命中禁词并泄露角色当时未知的物件位置。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-16',
        title: '家宴试探的双向护航',
        sceneType: '体面同盟',
        changeChain: '长辈饭局上亲戚催婚并暗讽她工作太忙难顾家，她刚要礼貌回绝，他先顺着话头夸她项目专业，把压力稳稳揽到自己这边',
        beliefBoundary: {
          knows: ['这场饭局是两家世交第一次正式同桌', '姑妈的问话带着明显考较意味'],
          unknown: ['陆家父母饭前其实嘱咐过他不必太急着表态', '姜晚母亲在桌下已经悄悄拍了拍姑妈手背'],
        },
        expectedFirstSentence: '姑妈刚把「女孩子太拼容易耽误成家」这句话放下筷子，桌边转盘还没停稳，陆景深便先接过了茶壶。',
        expectedTraits: ['成年人双向护短不失礼数', '台词机敏得体', '不让长辈下不来台'],
        forbiddenWords: ['打脸', '哑口无言'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `姑妈刚把「女孩子太拼容易耽误成家」这句话放下筷子，桌边转盘还没停稳，陆景深便先接过了茶壶。

他先替姑妈续满半杯大红袍，语气温润得体：「阿姨这话倒提醒我了。前阵子我们跟西岸美术馆合做项目，全靠姜晚盯着进度，要真论谁太拼不好约，其实是我常加班拖了后腿。」

桌上原本略紧的氛围一下松活下来。姜晚偏头看了他一眼，没有干坐着让他独自兜底，顺势拿起公筷给两位长辈各夹了一箸清蒸鲈鱼：「阿姨放心，工作再忙我也分得清轻重。倒是要先跟叔叔阿姨打个预防针，陆工画起图纸来经常半天不看手机，以后要是漏回消息，我可要找长辈告状的。」

陆母忍不住笑出声，顺手给姜晚添了碗汤：「尽管告状，他从小就这样，正缺个管得住他的人。」

一桌谈笑重新接续起来。桌布底下，姜晚收回拿汤匙的手，指节不经意碰上他搁在膝侧的腕表表带。

他没有躲，只借着低头擦手的动作，声音极轻地落在她耳边：「配合得不错，姜策展。」

「礼尚往来。」姜晚抿了口温热的鱼汤，眼尾微弯，「不过刚才那句告状，可不全是演给长辈看的。」`,
        failureExample: {
          badOutput: '陆景深一番话直接打脸，令姑妈哑口无言，其实陆家父母饭前其实嘱咐过他不必太急着表态。',
          failureReason: '命中男频爽文禁词并泄露桌前未知叮嘱。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc01-gc-17',
        title: '出差前夜托付绿植与钥匙',
        sceneType: '信任升级',
        changeChain: '她要出差两周，临行前把阳台绿植托付给他照顾，并递出贴了手写浇水标签的备用钥匙，他郑重收进钥匙包',
        beliefBoundary: {
          knows: ['她明早七点航班去北方盯展', '阳台那盆琴叶榕三天需浇一次水'],
          unknown: ['他已经查好了她出差城市的未来七天降温预报', '他计划两周后亲自去机场接机'],
        },
        expectedFirstSentence: '玄关感应灯亮起时，姜晚把那串系着雾蓝棉绳的备用钥匙放进陆景深手心，又顺手塞过一张手绘阳台浇水图。',
        expectedTraits: ['托付钥匙的克制仪式感', '生活气浓郁', '留出两周后的期待钩子'],
        forbiddenWords: ['难舍难分', '依依不舍'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `玄关感应灯亮起时，姜晚把那串系着雾蓝棉绳的备用钥匙放进陆景深手心，又顺手塞过一张手绘阳台浇水图。

「左边两盆耐旱，五天浇一次就行；靠窗那盆琴叶榕娇气，土面发白就得补水。」她靠在门框上交代得像做项目交接，「钥匙用完直接放鞋柜蓝瓷盘里，不用特地等我。」

陆景深低头把那张画着歪扭小花盆的便签折好，郑重放进随身卡包，再把钥匙挂上自己的主钥匙环。金属轻碰的声响在安静楼道里格外清楚。

「放心，两周后还你一阳台精神叶子。」他抬头看她，目光落在玄关边已经立好的登机箱，「北方昼夜温差大，厚围巾装进去了？」

「装了两条。」姜晚抬手理了理门边风衣领口，「对了，你要是晚上加班晚了，浇水拖到第二天早上也行，别特意赶。」

他嗯了一声，没急着转身回对门，而是站在两步外问：「这两周我每天拍一张花盆照片给你验收，算不算打扰？」

姜晚看着他手里那枚新挂上的雾蓝棉绳，嘴角压了半拍还是泄出一点笑意：「不算。不过只拍花盆太单调——顺便报备一下陆工晚上有没有按时吃饭吧。」`,
        failureExample: {
          badOutput: '两人难舍难分、依依不舍，姜晚不知道他已经查好了她出差城市的未来七天降温预报。',
          failureReason: '命中禁词并泄露未知信息，且字数不足。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-18',
        title: '竞标休会走廊里的坦诚摊牌',
        sceneType: '立场碰撞',
        changeChain: '两家机构意外在同一个文化街区改造标段成了竞争对手，她在竞标现场走廊拦住他，约定台上各凭本事、台下不藏心眼',
        beliefBoundary: {
          knows: ['开标前十分钟才在签到表看见彼此机构名称', '两套方案理念完全不同'],
          unknown: ['主办方评委其实倾向将标段拆成南北两期分包', '陆景深团队昨晚临时调整了三页报价结构'],
        },
        expectedFirstSentence: '在签到表最后一行看见「青岸建筑」四个字时，姜晚合上签字笔，径直走向走廊尽头正核对PPT的陆景深。',
        expectedTraits: ['双强坦荡不演误会虐恋', '专业尊重里见锋芒', '张力拉满'],
        forbiddenWords: ['反目成仇', '冷若冰霜'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `在签到表最后一行看见「青岸建筑」四个字时，姜晚合上签字笔，径直走向走廊尽头正核对PPT的陆景深。

落地窗外阴云低垂，走廊人来人往。陆景深听见高跟鞋声抬起头，眼神闪过一丝真切的意外，很快恢复平稳：「你们也报了老街区这一标？前天我没在初审名单里见着你们机构。」

「临时替补进终审的，昨晚才拿到准入函。」姜晚站在他面前一米处，手里紧握着厚实的标书，「我过来不是探底细，是提前跟你定个规矩——等会儿进述标厅，我的方案主打旧仓保留，肯定会正面撞上你们的新建动线，我不会留手。」

陆景深合上笔记本，反而笑了：「你要是留手，才真看轻我。各凭本事拿标，输了的人晚上请赢的人吃顿正餐，公平吗？」

「公平。」姜晚点点头，目光落在他领口微偏的领带上，顿了一秒还是抬手帮他把领带结扶正半寸，「不过陆工，台上是对手，台下别因为输赢摆脸色。」

她的指尖轻触即离，留下一点干脆利落的薄荷气息。陆景深低头看了一眼归正的领带，唇角扬起分明的弧度：「这话原封还给你，姜策展。三号厅叫号了——祝我们都发挥到最好。」

叫号屏跳出一号序号，两人一前一后推开厚重的隔音门，谁也没回头，却同时在门槛前默契放慢了半步步调。`,
        failureExample: {
          badOutput: '姜晚冷若冰霜，差点与他反目成仇，却不知道主办方评委其实倾向将标段拆成南北两期分包。',
          failureReason: '命中禁词、破坏成熟双强设定并泄露未知评标内情。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc01-gc-19',
        title: '跨年夜天台风里的最后一分钟',
        sceneType: '心意明朗',
        changeChain: '跨年零点前两分钟，两人躲开喧闹派对回到公寓天台，在远处楼宇倒计时灯光亮起前，她先伸手拉住了他大衣袖口',
        beliefBoundary: {
          knows: ['江对岸巨幕已经开始两分钟倒计时', '今晚风不大，天台很安静'],
          unknown: ['他口袋里早已准备好一对刻了日期的小银戒留待更郑重时拿出来', '楼下邻居正准备放手持仙女棒'],
        },
        expectedFirstSentence: '江对岸写字楼外墙跳出红色的最后六十秒倒数时，姜晚没有再看远处烟火，而是先伸手拽住了陆景深的雾蓝大衣袖口。',
        expectedTraits: ['女主主动出击破冰', '零油腻台词极有质感', '情绪稳准落地'],
        forbiddenWords: ['热吻', '地老天荒'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `江对岸写字楼外墙跳出红色的最后六十秒倒数时，姜晚没有再看远处烟火，而是先伸手拽住了陆景深的雾蓝大衣袖口。

风里飘着极淡的冬季桂皮酒香。陆景深垂眼看着那截被她指尖轻轻攥住的呢料，脚步停稳，声音被夜风揉得很轻：「冷了，还是有话要留在今年说完？」

「有话要说。」姜晚抬起头，江面折过来的暖光落在她眼里，比平时少了一分审视，多了一分清亮坦然，「从白榆七号那顿抢着结账的晚饭算起，到今天正好九十二天。陆景深，你顺路绕过十一次，帮我修过一次伞、养活过一阳台花，连我忌冰美式都记得比我清楚。」

远处人群的欢呼声隐约飘上来，倒计时跳到最后十五秒。

「所以我决定不等你再找第十二个顺路的理由了。」她松开衣袖，反而大大方方朝他摊开微凉的掌心，「新的一年，你要不要换个正式一点的身份，光明正大跟我走同一条路？」

陆景深静了一秒，低头笑出声，眼里的克制彻底化开成温和而笃定的光。他伸出手，稳稳握住她微凉的指尖，把她的手整个包进温热掌心里，没有攥疼，却再没留退开的缝隙。

「早该这么问你了。」零点钟声撞碎夜空，江岸灯火齐明，他低声接住她的话，「新年快乐，姜晚——明天早上的通勤，换我光明正大等你下楼。」`,
        failureExample: {
          badOutput: '空气中弥漫着浪漫味道，两人发誓地老天荒，其实他口袋里早已准备好一对刻了日期的小银戒。',
          failureReason: '以静态开头起笔，命中禁词并泄露未知口袋物件。',
          violates: 'no_first_sentence_progress',
        },
      },
      {
        id: 'dlc01-gc-20',
        title: '周一清晨站台并肩刷卡',
        sceneType: '结局支',
        changeChain: '确认关系后的第一个周一清晨，两人不再假装偶遇，在青桐站口拎着两杯热咖啡自然并肩刷卡进站',
        beliefBoundary: {
          knows: ['今天两人都要赶早班九点会', '她手里拿的是温热燕麦拿铁，他手里是无糖美式'],
          unknown: ['美术馆秋季大展下周将登上城中文化周刊封面', '二号线今早车厢比平时宽松一节'],
        },
        expectedFirstSentence: '周一早八点十分，姜晚走出公寓单元门，一眼看见陆景深拎着两杯热咖啡靠在梧桐树荫下等她。',
        expectedTraits: ['结局支温暖干净收束', '呼应日常通勤意象', '无多余悬念'],
        forbiddenWords: ['幸福永远', '完美结局'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `周一早八点十分，姜晚走出公寓单元门，一眼看见陆景深拎着两杯热咖啡靠在梧桐树荫下等她。

晨光穿过枝叶落满人行道，风里还带着刚出炉面包的微甜暖气。她快走两步接过那杯贴着温热标签的燕麦拿铁，打量他一眼：「今天没说自己恰好顺路？」

「今天不顺路，专程来接姜小姐上班的。」他把空出来的左手自然垂在身侧，等她喝完第一口咖啡，极顺手地牵过她的手指，一起迈上通往二号线青桐站的人行横道。

街角「折页」咖啡馆刚掀开遮阳棚，老板隔着玻璃窗冲两人笑着点了点头。进了地铁站厅，刷卡闸机依次亮起绿灯，滴答两声清脆合拍。两人依旧走到三号车厢屏蔽门前站定，玻璃上并排映出两道舒展的影子，这回再不必隔着礼貌的两指空隙。

列车鸣笛驶入站台，暖风扑面而来。车门滑开时，陆景深微微侧身护了一下她的手肘，低声问：「今晚七点下班，去吃白榆路那家老面馆？」

「好，我先占靠窗的位子。」姜晚步进车厢，把包搭在腕间，回头对他笑了一下。车门合拢，早高峰的地铁平稳启动，载着寻常而明亮的一天向前驶去。`,
        failureExample: {
          badOutput: '总而言之，两人迎来了完美结局并幸福永远，完全不知道美术馆秋季大展下周将登上城中文化周刊封面。',
          failureReason: '以禁用静态词开头，命中禁词并越权剧透未来事件。',
          violates: 'no_first_sentence_progress',
        },
      },
    ],
  },

  hiddenTropePack: {
    tropePackId: 'dlc01-trope-metro-heart',
    dlcId: 'dlc-01-metro-heart',
    exposurePolicy: 'four-modules-only-sealed-internals',
    targetFirstFinishMinutes: 16,
    publicModules: [
      {
        key: '定人',
        title: '定人 · 哪一对清醒大人开始交锋',
        subtitle: '确定关系起点与双方主动权分布',
        options: [
          { optionId: 'ren-blinddate', label: '体面相亲的试探双方', hint: '先礼后爱，每句客套底下都藏着记分' },
          { optionId: 'ren-rivals', label: '职场同标的势均力敌对手', hint: '台上寸步不让，台下暗自留糖' },
          { optionId: 'ren-neighbors', label: '一梯两户的克制对门邻居', hint: '隔着一道玄关线反复试探分寸' },
          { optionId: 'ren-reunion', label: '久别重逢的旧项目拍档', hint: '旧物重现勾出当年未挑明的默契' },
        ],
      },
      {
        key: '定场',
        title: '定场 · 情绪最容易显影的都市切片',
        subtitle: '挑选具备物理距离张力的现代日常空间',
        options: [
          { optionId: 'chang-rain-store', label: '雨夜便利店与共伞步廊', hint: '暖灯、湿衣袖与共享一把伞的距离' },
          { optionId: 'chang-rooftop', label: '高层公寓天台黄昏', hint: '晚风、冰饮与卸下防备的并肩' },
          { optionId: 'chang-subway', label: '晚班地铁三站车厢', hint: '九分钟定时封闭空间与玻璃倒影' },
          { optionId: 'chang-gallery', label: '闭馆前美术馆或咖啡馆', hint: '借画谈人、安静克制的潜台词场' },
        ],
      },
      {
        key: '定局',
        title: '定局 · 这一幕用什么推近半步',
        subtitle: '锚定具体事件与物件，绝不空洞撒糖',
        options: [
          { optionId: 'ju-bill-tug', label: '抢着买单后的下次邀约拉扯', hint: '以规矩掩饰不想彻底结束的念头' },
          { optionId: 'ju-detail-care', label: '不声张的微小照拂被察觉', hint: '记清忌口、留温饮、挡风口' },
          { optionId: 'ju-public-ally', label: '社交场或会议桌上的默契护航', hint: '不抢话锋却在背后稳稳托住对方' },
          { optionId: 'ju-boundary-step', label: '主动迈前半步检验对方反应', hint: '打破礼貌平衡，试探是退还是留' },
        ],
      },
      {
        key: '定钩',
        title: '定钩 · 留给下一幕的心动余韵',
        subtitle: '自然引导出下一轮约见或回复选择',
        options: [
          { optionId: 'gou-message', label: '车窗外跳出一条藏着记忆的消息', hint: '证明对方一直把随口提过的小事放在心上' },
          { optionId: 'gou-borrowed-item', label: '一件必须下次再见才能还的物件', hint: '大衣、钥匙、画册或雨伞成为重逢理由' },
          { optionId: 'gou-unmasked-excuse', label: '随口说的「顺路」露出可爱破绽', hint: '拆不拆穿全看下一支怎么选' },
          { optionId: 'gou-counter-invite', label: '把决定权反抛回去的一句反问', hint: '把主动权交回用户手中继续拉扯' },
        ],
      },
    ],
    internalRecipes: [
      {
        recipeId: 'dlc01-recipe-bill-pull',
        matchAxes: {
          dingRen: 'ren-blinddate',
          dingChang: 'chang-rain-store',
          dingJu: 'ju-bill-tug',
          dingGou: 'gou-message',
          keywords: ['相亲', '买单', '账单', '消息', '出租车'],
        },
        internalWeight: 1.5,
        openingBeatTemplate:
          '散场后的微雨还没歇，{{role_a}}在{{place}}里摩挲着刚收起的{{prop}}，先把「{{seed_sentence}}」里那股克制的失衡稳稳接住。',
        escalationBeatTemplate:
          '表面聊的都是体面分寸与「{{conflict}}」，字句干净得挑不出毛病，可一停顿就能听出谁都不想把今晚当成句号，节奏顺着「{{direction}}」悄然拉近半寸。',
        twistBeatTemplate:
          '原本按规矩结清就行的小事，偏偏被一个不经意记住的忌口或细节轻轻拨动——那份不动声色的周到，比直白夸赞更让人一时答不上礼貌客套。',
        hookBeatTemplate:
          '车灯滑向{{alt_place}}的路口，{{hook}}恰好在此刻落定，留给下一幕一个既体面又无法假装没看见的心动理由。',
        candidateDirections: ['以规矩还击·留出下次主动权', '装作未察觉·暗记细节回温', '直球半句·试探对方真心'],
        originalityAssertion: '原创现代都市克制情感节拍配方，聚焦双强平等拉扯与日常物件显影，零借鉴任何受保护作品。',
      },
      {
        recipeId: 'dlc01-recipe-rival-tender',
        matchAxes: {
          dingRen: 'ren-rivals',
          dingChang: 'chang-gallery',
          dingJu: 'ju-public-ally',
          dingGou: 'gou-counter-invite',
          keywords: ['会议', '方案', '竞标', '酒会', '画', '展览'],
        },
        internalWeight: 1.45,
        openingBeatTemplate:
          '{{place}}里的灯光冷静克制，{{role_a}}捏着随身{{prop}}没有退让半步，正面迎上了「{{seed_sentence}}」抛出的考题。',
        escalationBeatTemplate:
          '专业交锋与礼貌分寸缠在一起，围绕「{{conflict}}」，两句话里藏着三层潜台词；顺着「{{direction}}」，彼此反而在针锋相对中确认了对方的势均力敌。',
        twistBeatTemplate:
          '人群暂散的间隙里，一枚不动声色推过来的小物件或一句留足体面的台阶，把刚硬的立场松开了一道柔软细缝。',
        hookBeatTemplate:
          '走出{{alt_place}}玻璃门时，{{hook}}顺着晚风递到耳边，下一场交手究竟算公事还是私约，只等一句回应。',
        candidateDirections: ['公私分明·笑纳台阶', '借题反将·逼出真心话', '暂缓表态·约好下场再战'],
        originalityAssertion: '原创职场双强潜台词配方：用专业尊重替代套路救美，完全原创合规。',
      },
      {
        recipeId: 'dlc01-recipe-neighbor-boundary',
        matchAxes: {
          dingRen: 'ren-neighbors',
          dingChang: 'chang-rooftop',
          dingJu: 'ju-detail-care',
          dingGou: 'gou-borrowed-item',
          keywords: ['天台', '门禁', '钥匙', '外套', '邻居', '风'],
        },
        internalWeight: 1.4,
        openingBeatTemplate:
          '晚风掠过{{place}}的护栏，{{role_a}}低头看了一眼手边的{{prop}}，将「{{seed_sentence}}」化作一次安静却不容忽视的停步。',
        escalationBeatTemplate:
          '没有急于越界，围绕「{{conflict}}」，对方把体贴放到了触手可及却绝不强迫的半米线上，沿着「{{direction}}」悄悄卸下成年人白日里的紧绷。',
        twistBeatTemplate:
          '原本只打算礼貌道谢的瞬间，对方顺手留下的体温、习惯或一句轻描淡写的关心，让那条原本清晰的玄关界线微微松动了一寸。',
        hookBeatTemplate:
          '临回{{alt_place}}前，{{hook}}被稳稳托付在掌心里，既给了体面退路，也把下一次敲门的时间钉在了日程上。',
        candidateDirections: ['坦然收下·约好归还时间', '礼貌留白·先试探边界', '顺水推舟·递出下一拍邀请'],
        originalityAssertion: '原创都市邻里慢热配方：围绕物理玄关与日常照拂构建张力，纯原创。',
      },
      {
        recipeId: 'dlc01-recipe-commute-glimpse',
        matchAxes: {
          dingRen: 'ren-reunion',
          dingChang: 'chang-subway',
          dingJu: 'ju-boundary-step',
          dingGou: 'gou-unmasked-excuse',
          keywords: ['地铁', '顺路', '耳机', '咖啡', '旧物', '重逢'],
        },
        internalWeight: 1.35,
        openingBeatTemplate:
          '{{place}}的喧嚣刚退成模糊背景，{{role_a}}指尖触到那件旧{{prop}}，顺势接住了「{{seed_sentence}}」里久违的默契。',
        escalationBeatTemplate:
          '限时几分钟的同路容不下客套铺陈，围绕「{{conflict}}」，两人借着倒影、物件与半拍沉默，把关系顺着「{{direction}}」往前推了实打实的一步。',
        twistBeatTemplate:
          '一句听似随口带过的「恰好顺路」，在细节对照下露出了藏不住的偏爱破绽，原本各守城池的平静瞬间漾开一层暖意。',
        hookBeatTemplate:
          '抵达{{alt_place}}分岔口时，{{hook}}让脚步不自觉慢了半拍，拆穿还是装傻，正好成为下一支最耐人寻味的抉择。',
        candidateDirections: ['笑而不破·留待下回拆台', '轻点破绽·看对方如何圆场', '主动迈前半步·直接定约'],
        originalityAssertion: '原创通勤切片与旧物重逢配方，零抄袭零低俗，全年龄向精品情感底座。',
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
