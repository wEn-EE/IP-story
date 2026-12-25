import type { DlcBundle, DlcPaletteLock } from '@ip-hua/contracts';

const GLOBAL_STYLE_ANCHOR =
  '纸上造物插画：暖米色手工纸纹理底，墨色手绘线稿，细腻纸浆颗粒，柔和暖光，悬浮纸页构图，克制的留白呼吸感，东方审美，高级文具质感';

const COLOR_LOCK_PROMPT = '朱砂与鎏金点缀（DLC-03朱墙深锁色板，主色#b33b2c朱砂、辅色#c89b3c鎏金、纸底#f4ede0、墨线#231a15）';

const NEGATIVE_PROMPT_BASE =
  '廉价影楼古装滤镜，塑料亮片发饰，网红浓妆油光皮肤，现代西装高楼电线，手部畸形多指，乱码汉字，水印签名，过曝艳红发光';

const DLC_03_PALETTE: DlcPaletteLock = {
  lockName: 'DLC-03 朱墙深锁 · 朱砂鎏金锁',
  tolerancePct: 10,
  paperBase: '#f4ede0',
  inkLine: '#231a15',
  primary: '#b33b2c',
  secondary: '#c89b3c',
  accent: '#4e6b58',
  forbidden: ['#00ffff', '#ff00ff', '#39ff14', '#2962ff', '#d500f9'],
  workbenchMode: 'light',
  cssVars: {
    '--ip-bg-canvas': '#f4ede0',
    '--ip-bg-rail': '#e9decc',
    '--ip-bg-surface': '#faf5eb',
    '--ip-bg-surface-raised': '#fffcf5',
    '--ip-text-primary': '#231a15',
    '--ip-text-secondary': '#59483c',
    '--ip-accent-brass': '#c89b3c',
    '--ip-accent-cinnabar': '#b33b2c',
    '--ip-accent-jade': '#4e6b58',
    '--ip-border-subtle': '#dfd1ba',
    '--ip-border-strong': '#c2ae8e',
  },
};

export const DLC_03_CRIMSON_PALACE: DlcBundle = {
  manifest: {
    dlcId: 'dlc-03-crimson-palace',
    name: 'DLC-03 朱墙深锁',
    subtitle: '女频 × 精品 × 古代 × 本格｜留白式阴狠、礼法称谓自洽、赏罚座次暗藏乾坤',
    version: '1.0.0',
    batch: 'P1',
    axes: {
      audience: 'female',
      tier: 'premium',
      era: 'ancient',
      mysteryMode: 'orthodox',
      crossAxisCompatible: false,
    },
    dependencies: ['dlc-00-origin'],
    reviewStatus: 'gate-passed',
    ageRating: 'all-ages-default',
    r18OverseasReserved: true,
    originalityBase: 'original-and-public-domain-only',
    paletteLock: DLC_03_PALETTE,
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
      'dlc03-map-marquis-manor',
      'dlc03-map-capital-wards',
      'dlc03-map-palace-annex',
    ],
    personaEmbryoIds: [
      'dlc03-embryo-di-daughter',
      'dlc03-embryo-shu-rival',
      'dlc03-embryo-matriarch-elder',
    ],
    assistantId: 'shensuo',
    tropePackId: 'dlc03-trope-crimson-palace',
    pricing: {
      isFreeHook: false,
      assistantPoints: 30,
      artPackPoints: 50,
      bundlePoints: 68,
      creatorSharePct: 85,
      noDarkPatterns: true,
      notes: 'P1 精品古风宅斗权谋包：风格助手 30 点、美术包 50 点、四层整包 68 点，全部原创古制底座零版权争议。',
    },
    aiDisclosureRequired: true,
    offlineCapable: true,
  },

  artPack: {
    globalStyleAnchor: GLOBAL_STYLE_ANCHOR,
    paletteLock: DLC_03_PALETTE,
    negativePromptBase: NEGATIVE_PROMPT_BASE,
    motionWhitelist: [
      '宣纸卷轴舒展（260ms cubic-bezier(0.22, 1, 0.36, 1)）',
      '朱砂印泥沉稳落章（opacity + 0.98→1 scale 微压）',
      '窗棂光影极缓呼吸（无频闪）',
    ],
    motionBlacklist: [
      '廉价花瓣雨满屏乱飘',
      '金光爆闪与玄幻法阵特效',
      '弹跳式现代拟物按钮',
    ],
    blindTestMethod:
      '抽取本包 4 槽成图（嫡女立绘+庶妹立绘+雨后深宅回廊+宫墙叠影竖卡）去标签并排盲测，验证朱砂#b33b2c与鎏金#c89b3c色差≤10%、宣纸手绘墨线与平台原皮同源且无时代违和感。',
    slots: [
      {
        slotId: 'dlc03-art-portrait-di-daughter',
        label: '立绘·嫡女女主（素雅藏锋）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，古代大家闺秀半身立绘，素雅月白浅杏交领襦裙配细鎏金云纹镶边，发髻端庄簪一支素玉朱砂珠钗，轻执素面绢团扇或线装书卷，眼神沉静藏锋，手工宣纸留白，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260301，端庄工笔线描风骨，忌艳俗油光',
        blindTestNote: '核对衣领交叠方向、发髻发饰素雅克制、手执团扇手指自然。',
      },
      {
        slotId: 'dlc03-art-portrait-shu-rival',
        label: '立绘·庶妹对手（娇俏藏不甘）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，古代勋贵府邸年轻庶女半身立绘，衣色偏明艳朱砂石榴红锦袄配鎏金璎珞，眉眼娇俏而眼底藏着三分不甘与锋芒，手指轻抚掌家木对牌一角，手工纸留白，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260302，与嫡女形成素雅与明艳的视觉对位',
        blindTestNote: '确保衣色明艳而不俗腻，仍在朱砂色锁±10%内。',
      },
      {
        slotId: 'dlc03-art-portrait-matriarch',
        label: '立绘·深宅老夫人（执掌权衡）',
        category: 'portrait',
        productionStatus: '待生产槽位',
        aspectRatio: '3:4',
        resolutionSpec: '1024x1365 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，五旬有余古代侯府老夫人半身立绘，银丝梳得一丝不苟，身着绛褐暗金织锦比甲，手捻一串沉香佛珠，神色慈和却不怒自威，坐姿端正，宣纸留白，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260303，刻画深宅掌权者的慈和压迫感',
        blindTestNote: '与两位年轻女角色并排时笔触、肤色纸感完全同源。',
      },
      {
        slotId: 'dlc03-art-expression-sheet',
        label: '表情差分表（7态礼仪微澜）',
        category: 'expression',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '2048x1152 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，同一古代嫡女七种克制微表情差分图：平静、喜悦、愤怒、悲伤、警惕、心动、失衡，严守大家闺秀仪态，喜怒不形于色仅微动眉目唇线，工整七格排布，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260304，锁面部特征与簪饰一致，仅调细微神情',
        blindTestNote: '确认“愤怒”表现冷冽收敛，非呲牙咧嘴。',
        expressions: ['平静', '喜悦', '愤怒', '悲伤', '警惕', '心动', '失衡'],
      },
      {
        slotId: 'dlc03-art-scene-crimson-corridor',
        label: '氛围·雨后深宅朱墙回廊',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，雨后深宅高院曲折木回廊，斑驳朱砂院墙与湿润青石天井，檐下两盏纱灯笼透出鎏金微光，墙角一枝湿透梅影斜探，静谧深邃，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260311，长廊透视引向深宅纵深',
        blindTestNote: '灯笼素面留白无乱码汉字，朱墙饱和度克制。',
      },
      {
        slotId: 'dlc03-art-scene-main-hall',
        label: '氛围·老夫人荣寿堂正厅',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，侯府正堂高敞厅室，主位花梨木罗汉榻铺暗金锦垫，左右两排酸枝绣墩分明尊卑座次，案上青瓷盖碗与鎏金手炉袅袅轻烟，素雅屏风，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260312，以对称座次凸显礼法秩序感',
        blindTestNote: '屏风画作水墨山水留白，严禁题字乱码。',
      },
      {
        slotId: 'dlc03-art-scene-ledger-desk',
        label: '氛围·烛下中馈账房案头',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，深夜闺阁书案静物，铜鹤烛台微晃暖光，摊开的线装空白账册、一枚朱砂漆木掌家对牌、紫檀算盘与一盏冷透清茶，窗棂投下竹影，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260313，局部近景质感呼应文具美学',
        blindTestNote: '账册与对牌仅做纹饰线条，不生成任何歪斜伪字。',
      },
      {
        slotId: 'dlc03-art-scene-capital-street',
        label: '氛围·京城秋雨朱雀长街',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，暮色秋雨中的古代京城坊市高墙长街，朱漆府门与铜钉石狮静立两侧，青石御道积水映出檐角暖灯，远处飞檐隐入烟雨留白，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260314，高墙低视点体现勋贵威仪',
        blindTestNote: '门匾留素底木框，绝不出现乱码牌匾字。',
      },
      {
        slotId: 'dlc03-art-scene-water-pavilion',
        label: '氛围·行宫残荷水阁',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，皇家行宫别院临水木阁，朱漆美人靠栏杆外是一池清寂残荷与薄雾水面，案几留着半局未终围棋与鎏金香囊，清幽暗藏机锋，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260315，大面积水墨纸底留白',
        blindTestNote: '确保建筑结构符合古典歇山顶木构常识。',
      },
      {
        slotId: 'dlc03-art-scene-buddha-hall',
        label: '氛围·静谧佛堂抄经轩',
        category: 'scene',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，侯府后院清幽小佛堂一角，鎏金铜炉升起一缕笔直檀烟，矮木几上放着空白宣纸卷与青瓷镇纸，格子窗外细雨敲芭蕉，极度克制静谧，无人，无文字，无水印。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260316，光线由窗格斜切入室内',
        blindTestNote: '不出现具体宗教造像细节，以香炉纸卷传意。',
      },
      {
        slotId: 'dlc03-art-map-assets',
        label: '地图素材·古建宅院与坊市图例',
        category: 'map-asset',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '2048x2048 PNG + SVG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，古代宅院与京城舆图手绘素材表：垂花门、正堂飞檐、凉亭水榭、朱墙角门、密道暗格虚线、坊市鼓楼与鎏金罗盘，朱砂墨线绘就，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260321，仿古舆图平面笔意',
        blindTestNote: '24px 缩略尺寸下垂花门、水榭、密道符号易辨。',
      },
      {
        slotId: 'dlc03-art-ui-skin',
        label: '界面皮肤·宣纸窗棂朱砂印切片',
        category: 'ui-skin',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1920x1080 PNG 9-slice',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，古雅笺纸与中式窗棂UI组件纹样套件：仿宋纸页边线、鎏金冰裂纹角饰、朱砂圆印章底托、细墨框线卡片切片，高级古籍装帧感，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260322，色值锁定#f4ede0/#b33b2c/#c89b3c',
        blindTestNote: '边框九宫格缩放不失真，气质沉稳不花哨。',
      },
      {
        slotId: 'dlc03-art-share-card-h',
        label: '分享卡·朱墙纸页横幅构图',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '16:9',
        resolutionSpec: '1600x900 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，横版分享卡底图，左侧一角朱砂宫墙檐影与悬浮宣纸页叠印，鎏金细线勾边与一枚空白朱砂印框，右侧70%大面积暖宣纸空白供台词排版，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260331，保证右侧大留白高可读性',
        blindTestNote: '朱砂印框保持纯净空白，避免乱码篆字。',
      },
      {
        slotId: 'dlc03-art-share-card-v',
        label: '分享卡·宫墙叠影竖构图变体',
        category: 'share-card',
        productionStatus: '待生产槽位',
        aspectRatio: '9:16',
        resolutionSpec: '1080x1920 PNG',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，宫墙与悬浮纸页叠影竖构图分享卡底图，朱砂鎏金细线点缀檐角与窗棂剪影，中部70%大面积宣纸留白供古风金句竖排或横排，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260332，呼应 v1 提示包指定竖版构图变体',
        blindTestNote: '竖屏展示时古典韵味十足且文字安全区无噪点。',
      },
      {
        slotId: 'dlc03-art-icon-24px',
        label: '图标集·24px 古典宅院文房微标',
        category: 'icon-24px',
        productionStatus: '待生产槽位',
        aspectRatio: '1:1',
        resolutionSpec: '512x512 SVG Grid（24px 网格）',
        prompt: `${GLOBAL_STYLE_ANCHOR}，${COLOR_LOCK_PROMPT}，16枚24px基准墨色细线古风图标：掌家对牌、团扇、灯笼、算盘、朱砂印、盖碗茶、线装账册、门环，2px规整线宽配朱砂鎏金点色，无文字。`,
        negativePrompt: NEGATIVE_PROMPT_BASE,
        seedStrategy: 'baseSeed=20260341，24px 像素对齐防糊边',
        blindTestNote: '实测 24px 尺寸下全部16枚图标清晰可辨。',
      },
    ],
  },

  mapSkeletons: [
    {
      skeletonId: 'dlc03-map-marquis-manor',
      dlcId: 'dlc-03-crimson-palace',
      title: '靖安侯府五进宅院礼法平面',
      archetype: '五进侯府宅院平面',
      description: '严格遵循古代勋贵外院/内宅男女之防与中轴礼制：前院外书房、二进荣寿主堂、三进嫡女与庶女东西跨院、后进佛堂与角门一应俱全。',
      width: 1000,
      height: 640,
      poiSemantics: ['垂花二门（内外院礼法分界）', '荣寿堂正厅（请安赏罚中枢）', '东西跨院（各房耳目与院墙隔断）', '后角门与库房（私传消息与中馈查账）'],
      namingRules: ['堂屋按德望雅号命名（荣寿堂/清晖院/海棠轩）', '门径按礼制标明正门、仪门、垂花门与后角门'],
      layerConventions: ['五进院墙与水廊基底层（z=1）', '内外院与各房管辖权层（z=2）', '请安明路与传话暗径层（z=3）', '账房正堂关键点POI层（z=4）'],
      exportRules: ['支持切换主院管辖归属色块导出', 'SVG 导出遵循传统中轴俯视院落图例'],
      enabledDeepGeoGroups: ['内外院门禁时辰', '各院婆子眼线覆盖', '库房对牌权限'],
      style: {
        palette: 'parchment',
        seaColor: '#d2ded8',
        landColor: '#f4ede0',
        gridVisible: true,
        paper: '#f4ede0',
        ink: '#231a15',
        accent: '#b33b2c',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc03-manor',
      },
      layers: [
        { id: 'walls', name: '五进院墙与亭台水廊', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'courtyards', name: '内外院与各房势力范围', kind: 'political', visible: true, opacity: 0.82, z: 2 },
        { id: 'paths', name: '请安动线与私传小径', kind: 'routes', visible: true, opacity: 0.94, z: 3 },
        { id: 'halls', name: '堂轩库房关键点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc03_manor_outer',
          name: '前两进 · 外院与侯爷书房',
          color: '#e5d8c3',
          polygon: [
            { x: 60, y: 80 },
            { x: 315, y: 80 },
            { x: 315, y: 560 },
            { x: 60, y: 560 },
          ],
          biome: 'outer_courtyard',
          climateZone: '高墙青砖外院',
          monsoonPattern: '正门穿堂风稳重肃静',
          oceanCurrent: '无',
          urbanRuralMix: '勋贵待客与议政外院',
          architectureNotes: '非传召内眷不得越过垂花二门，门房昼夜登记名帖',
          capitalName: '前院正书房',
          tags: ['外院男客', '门房名帖'],
        },
        {
          uid: 'sz:region:dlc03_manor_center',
          name: '中三进 · 荣寿堂与中馈库房',
          color: '#edd7d0',
          polygon: [
            { x: 340, y: 80 },
            { x: 685, y: 80 },
            { x: 685, y: 560 },
            { x: 340, y: 560 },
          ],
          biome: 'inner_authority',
          climateZone: '内宅中枢正院',
          monsoonPattern: '游廊环绕，晴雨皆可干鞋请安',
          oceanCurrent: '无',
          urbanRuralMix: '老夫人起居与掌家发令区',
          architectureNotes: '每日辰时各房齐聚请安，座次与茶盏皆是风向标',
          capitalName: '荣寿堂',
          tags: ['权力中心', '赏罚发令', '中馈库房'],
        },
        {
          uid: 'sz:region:dlc03_manor_rear',
          name: '后两进 · 东西跨院与静心佛堂',
          color: '#dce4dc',
          polygon: [
            { x: 710, y: 80 },
            { x: 940, y: 80 },
            { x: 940, y: 560 },
            { x: 710, y: 560 },
          ],
          biome: 'rear_garden',
          climateZone: '清幽后园竹林带',
          monsoonPattern: '雨打芭蕉易掩盖院墙低语',
          oceanCurrent: '引泉小溪',
          urbanRuralMix: '嫡女清晖院、庶女海棠轩与后角门',
          architectureNotes: '东北角门直通夹道小巷，三更落锁由老嬷嬷掌钥',
          capitalName: '清晖院',
          tags: ['内宅居所', '后角门暗线'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc03_manor_gate',
          name: '垂花二门与值守婆子房',
          kind: 'landmark',
          x: 328,
          y: 320,
          regionUid: 'sz:region:dlc03_manor_center',
          description: '内外院唯一正道，谁送了礼、谁收了信，全逃不过二门婆子的眼睛。',
          tags: ['礼法界线', '眼线咽喉'],
        },
        {
          uid: 'sz:poi:dlc03_manor_rongshou',
          name: '荣寿堂正厅（晨昏请安处）',
          kind: 'building',
          x: 515,
          y: 230,
          regionUid: 'sz:region:dlc03_manor_center',
          description: '掌家对牌易主、赏赐钗环与定夺亲事的核心牌桌。',
          tags: ['赏罚中枢', '座次暗战'],
        },
        {
          uid: 'sz:poi:dlc03_manor_vault',
          name: '东耳房中馈库房与账案',
          kind: 'building',
          x: 580,
          y: 445,
          regionUid: 'sz:region:dlc03_manor_center',
          description: '存放全府四季炭火、采买与田庄总册，凭对牌方可开启铜锁。',
          tags: ['账册铁证', '中馈大权'],
        },
        {
          uid: 'sz:poi:dlc03_manor_qinghui',
          name: '清晖院（嫡女正院）',
          kind: 'building',
          x: 825,
          y: 205,
          regionUid: 'sz:region:dlc03_manor_rear',
          description: '素净清雅，正房东窗可斜望通往佛堂的青石小径。',
          tags: ['女主大本营', '静观其变'],
        },
        {
          uid: 'sz:poi:dlc03_manor_backgate',
          name: '东北荒园后角门',
          kind: 'custom',
          x: 900,
          y: 505,
          regionUid: 'sz:region:dlc03_manor_rear',
          description: '寻常只供采买菜车出入，夜半若有陌生车辙便必有隐情。',
          tags: ['夜出暗道', '门房线索'],
        },
      ],
      features: [
        {
          id: 'dlc03-manor-morning-route',
          layerId: 'paths',
          geometryType: 'polyline',
          points: [
            { x: 825, y: 205 },
            { x: 650, y: 230 },
            { x: 515, y: 230 },
          ],
          label: '辰时请安抄手游廊',
          color: '#b33b2c',
          props: { dailyRitual: true },
        },
        {
          id: 'dlc03-manor-secret-errand',
          layerId: 'paths',
          geometryType: 'polyline',
          points: [
            { x: 580, y: 445 },
            { x: 760, y: 485 },
            { x: 900, y: 505 },
          ],
          label: '库房至后角门私传小径',
          color: '#c89b3c',
          props: { curfewAfter: '亥时' },
        },
      ],
    },
    {
      skeletonId: 'dlc03-map-capital-wards',
      dlcId: 'dlc-03-crimson-palace',
      title: '大宁京城坊市与勋贵联姻图',
      archetype: '京城坊市权贵分布图',
      description: '以中轴朱雀御街分界东西两坊：北靠皇城宫阙，东聚清流文臣与长公主府，西连勋贵侯门与盐商票号，呈现联姻、放债与传言流向。',
      width: 1000,
      height: 640,
      poiSemantics: ['皇城宣德门（圣谕与恩典源头）', '东西勋贵府邸（姻亲结盟网络）', '东西市布庄银楼（内眷出府试探场）', '城外护国禅寺（上香偶遇与递信）'],
      namingRules: ['坊名采用雅正双字坊制（崇仁坊/永宁坊）', '铺号沿用古制老字号称谓'],
      layerConventions: ['宫城护城河与坊墙层（z=1）', '清流勋贵势力分区层（z=2）', '御街马车与流言传道层（z=3）', '府邸茶楼商铺POI层（z=4）'],
      exportRules: ['支持按姻亲派系切换着色导出', 'SVG 导出附仿古坊市格网'],
      enabledDeepGeoGroups: ['坊门宵禁时辰', '勋贵姻亲阵营', '市井流言扩散半径'],
      style: {
        palette: 'parchment',
        seaColor: '#cdd9d6',
        landColor: '#f3ebdc',
        gridVisible: true,
        paper: '#f4ede0',
        ink: '#231a15',
        accent: '#c89b3c',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc03-capital',
      },
      layers: [
        { id: 'grid', name: '宫墙坊墙与御河水系', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'wards', name: '勋贵与清流坊区', kind: 'political', visible: true, opacity: 0.8, z: 2 },
        { id: 'avenues', name: '朱雀御街与赴宴车路', kind: 'routes', visible: true, opacity: 0.94, z: 3 },
        { id: 'estates', name: '皇城府邸与银楼POI', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc03_cap_palace',
          name: '北阙皇城与禁苑',
          color: '#e8cfc7',
          polygon: [
            { x: 260, y: 50 },
            { x: 740, y: 50 },
            { x: 740, y: 205 },
            { x: 260, y: 205 },
          ],
          biome: 'imperial_precinct',
          climateZone: '重檐丹墀禁苑',
          monsoonPattern: '高墙深院，宫门定时启闭',
          oceanCurrent: '金水护城河',
          urbanRuralMix: '皇权中枢',
          architectureNotes: '朱墙黄瓦，凡女官传旨出宣德门，半个时辰内满京皆知',
          capitalName: '宣德门',
          tags: ['圣意风向', '恩赏源头'],
        },
        {
          uid: 'sz:region:dlc03_cap_east',
          name: '东崇仁坊 · 清流与长公主邸',
          color: '#d8e3da',
          polygon: [
            { x: 525, y: 230 },
            { x: 940, y: 230 },
            { x: 940, y: 580 },
            { x: 525, y: 580 },
          ],
          biome: 'noble_east_ward',
          climateZone: '静谧槐荫官邸坊',
          monsoonPattern: '诗会赏梅宴频密，舆论发源地',
          oceanCurrent: '无',
          urbanRuralMix: '宗室与内阁清流宅邸',
          architectureNotes: '门庭肃穆重清望，最忌家中传出宠妾灭妻丑闻',
          capitalName: '昭宁长公主府',
          tags: ['清望舆论', '赏花宴场'],
        },
        {
          uid: 'sz:region:dlc03_cap_west',
          name: '西永宁坊 · 勋贵侯门与西市银楼',
          color: '#e8dec9',
          polygon: [
            { x: 60, y: 230 },
            { x: 475, y: 230 },
            { x: 475, y: 580 },
            { x: 60, y: 580 },
          ],
          biome: 'noble_west_ward',
          climateZone: '繁华勋贵商市坊',
          monsoonPattern: '白日车马喧腾，戌时击鼓落坊门',
          oceanCurrent: '漕运支渠',
          urbanRuralMix: '世袭侯府、陪嫁铺面与典当票号',
          architectureNotes: '靖安侯府与各大陪嫁绸缎庄同在坊内，一查账册便知虚实',
          capitalName: '靖安侯府',
          tags: ['世袭侯门', '嫁妆商铺'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc03_cap_gate',
          name: '皇城宣德门',
          kind: 'capital',
          x: 500,
          y: 185,
          regionUid: 'sz:region:dlc03_cap_palace',
          description: '宫中赏赐与传召女眷入宫的必经正门，车驾仪仗停靠次序极讲尊卑。',
          tags: ['宫廷赏赐', '圣旨动向'],
        },
        {
          uid: 'sz:poi:dlc03_cap_princess',
          name: '昭宁长公主府梅园',
          kind: 'building',
          x: 755,
          y: 345,
          regionUid: 'sz:region:dlc03_cap_east',
          description: '京城贵女递投名帖与探听京中亲事风向的头等雅集之地。',
          tags: ['贵女社交', '名望试炼'],
        },
        {
          uid: 'sz:poi:dlc03_cap_marquis',
          name: '靖安侯府正门',
          kind: 'building',
          x: 245,
          y: 350,
          regionUid: 'sz:region:dlc03_cap_west',
          description: '三代世袭爵位，如今正值中馈交替与外院爵位承袭的微妙节点。',
          tags: ['宅斗主场', '门庭兴衰'],
        },
        {
          uid: 'sz:poi:dlc03_cap_silkshop',
          name: '西市「锦云阁」陪嫁绸庄',
          kind: 'landmark',
          x: 185,
          y: 505,
          regionUid: 'sz:region:dlc03_cap_west',
          description: '原配夫人留下的陪嫁产业之一，掌柜的旧账本里藏着侯府外债真数。',
          tags: ['嫁妆实权', '外部财源'],
        },
      ],
      features: [
        {
          id: 'dlc03-cap-zhuque',
          layerId: 'avenues',
          geometryType: 'polyline',
          points: [
            { x: 500, y: 185 },
            { x: 500, y: 380 },
            { x: 500, y: 580 },
          ],
          label: '朱雀中轴御街',
          color: '#b33b2c',
          props: { curfew: '戌时三刻' },
        },
        {
          id: 'dlc03-cap-banquet-road',
          layerId: 'avenues',
          geometryType: 'polyline',
          points: [
            { x: 245, y: 350 },
            { x: 500, y: 350 },
            { x: 755, y: 345 },
          ],
          label: '赴宴青幔马车官道',
          color: '#c89b3c',
          props: { carriageMinutes: 25 },
        },
      ],
    },
    {
      skeletonId: 'dlc03-map-palace-annex',
      dlcId: 'dlc-03-crimson-palace',
      title: '清泉行宫别院与夹墙暗廊',
      archetype: '行宫别院与密道',
      description: '适配避暑随驾、夜宴搜查、私相授受与密道避祸的高压封闭园林骨架，清晰区分主宴水阁、女眷客院与前朝旧留的假山夹壁暗廊。',
      width: 1000,
      height: 640,
      poiSemantics: ['主宴澄心水阁（明面敬酒与失物发作）', '女眷偏殿客厢（搜检与栽赃重灾区）', '假山太湖石暗门（避开侍卫巡逻）', '九曲荷塘木桥（一眼望穿的目击瓶颈）'],
      namingRules: ['水榭亭轩以水木清韵命名（澄心阁/听荷轩/翠微洞）', '暗廊标明机关开启方式与通行时辰'],
      layerConventions: ['荷塘水系与假山轮廓层（z=1）', '男宾女眷礼制隔离区层（z=2）', '巡夜灯笼明线与夹墙暗廊层（z=3）', '证物藏匿与偶遇点POI层（z=4）'],
      exportRules: ['支持单独开关夹墙暗廊真相图层', 'SVG 导出保留巡逻视线扇形标注'],
      enabledDeepGeoGroups: ['禁军巡夜间隔', '水面传声距离', '暗门机括状态'],
      style: {
        palette: 'parchment',
        seaColor: '#c9d9d5',
        landColor: '#f3ebdd',
        gridVisible: true,
        paper: '#f4ede0',
        ink: '#231a15',
        accent: '#4e6b58',
        labelFont: 'Noto Serif SC',
        iconPack: 'dlc03-palace',
      },
      layers: [
        { id: 'garden', name: '荷塘水岸与假山叠石', kind: 'terrain', visible: true, opacity: 1, z: 1 },
        { id: 'precincts', name: '宴饮区与女眷客院', kind: 'political', visible: true, opacity: 0.8, z: 2 },
        { id: 'corridors', name: '巡夜灯路与夹墙暗廊', kind: 'routes', visible: true, opacity: 0.94, z: 3 },
        { id: 'spots', name: '水阁假山关键点', kind: 'poi', visible: true, opacity: 1, z: 4 },
      ],
      regions: [
        {
          uid: 'sz:region:dlc03_annex_pavilion',
          name: '中池澄心水阁宴饮区',
          color: '#ebd5ce',
          polygon: [
            { x: 280, y: 120 },
            { x: 680, y: 120 },
            { x: 680, y: 350 },
            { x: 280, y: 350 },
          ],
          biome: 'imperial_pavilion',
          climateZone: '临水夜宴水榭',
          monsoonPattern: '水面夜风清凉，灯火倒映极易暴露衣色',
          oceanCurrent: '活泉荷池',
          urbanRuralMix: '御赐避暑正宴区',
          architectureNotes: '四面雕花落地罩半敞，仅靠东西两座九曲木桥连通陆岸',
          capitalName: '澄心水阁',
          tags: ['公开宴席', '灯火通明'],
        },
        {
          uid: 'sz:region:dlc03_annex_guest',
          name: '西岸听荷女眷歇息院',
          color: '#e7dec9',
          polygon: [
            { x: 60, y: 90 },
            { x: 255, y: 90 },
            { x: 255, y: 550 },
            { x: 60, y: 550 },
          ],
          biome: 'guest_courtyard',
          climateZone: '幽静竹影偏院',
          monsoonPattern: '离席更衣必经之地，宫婢值守严谨',
          oceanCurrent: '无',
          urbanRuralMix: '命妇贵女更衣歇息处',
          architectureNotes: '厢房后墙紧贴太湖石假山，一处松动青砖后藏旧夹壁',
          capitalName: '听荷西厢',
          tags: ['更衣换装', '搜检高危点'],
        },
        {
          uid: 'sz:region:dlc03_annex_rockery',
          name: '东坡翠微假山与夹墙暗廊',
          color: '#d4dfd6',
          polygon: [
            { x: 705, y: 90 },
            { x: 940, y: 90 },
            { x: 940, y: 550 },
            { x: 705, y: 550 },
          ],
          biome: 'rockery_passage',
          climateZone: '阴湿石径密林',
          monsoonPattern: '假山回声错杂，半刻钟一队提灯巡卫',
          oceanCurrent: '山泉暗渠',
          urbanRuralMix: '行宫旧建夹墙通道',
          architectureNotes: '原本是前朝冬日送炭避雪的暗廊，仅容一人侧身快行',
          capitalName: '翠微石洞',
          tags: ['夹墙暗廊', '避祸递信'],
        },
      ],
      pois: [
        {
          uid: 'sz:poi:dlc03_annex_hall',
          name: '澄心水阁赏月主席',
          kind: 'building',
          x: 480,
          y: 230,
          regionUid: 'sz:region:dlc03_annex_pavilion',
          description: '太后与长公主居中而坐，谁离席逾了一炷香都会被记在眼里。',
          tags: ['时间证人', '大局压场'],
        },
        {
          uid: 'sz:poi:dlc03_annex_dressing',
          name: '听荷西厢更衣暖阁',
          kind: 'building',
          x: 165,
          y: 265,
          regionUid: 'sz:region:dlc03_annex_guest',
          description: '案几上搁着熏衣铜笼与备用披风，最易被暗中塞入来路不明的私物。',
          tags: ['栽赃现场', '验衣查证'],
        },
        {
          uid: 'sz:poi:dlc03_annex_bridge',
          name: '九曲残荷木桥中亭',
          kind: 'landmark',
          x: 490,
          y: 445,
          regionUid: 'sz:region:dlc03_annex_pavilion',
          description: '无遮无挡的水上窄桥，两盏风灯照得人影分明，是故意“偶遇”的绝佳处。',
          tags: ['目击咽喉', '借刀偶遇'],
        },
        {
          uid: 'sz:poi:dlc03_annex_tunnel',
          name: '翠微假山送炭夹壁暗门',
          kind: 'dungeon',
          x: 830,
          y: 315,
          regionUid: 'sz:region:dlc03_annex_rockery',
          description: '青砖暗槽沾着陈年松烟灰，鞋底若沾上此灰便会暴露行迹。',
          tags: ['密道机关', '鞋底物证'],
        },
      ],
      features: [
        {
          id: 'dlc03-annex-patrol',
          layerId: 'corridors',
          geometryType: 'polyline',
          points: [
            { x: 165, y: 265 },
            { x: 320, y: 445 },
            { x: 490, y: 445 },
            { x: 760, y: 445 },
          ],
          label: '禁军提灯巡夜明道（半刻一巡）',
          color: '#b33b2c',
          props: { patrolIntervalMin: 7 },
        },
        {
          id: 'dlc03-annex-secret-wall',
          layerId: 'corridors',
          geometryType: 'polyline',
          points: [
            { x: 165, y: 265 },
            { x: 165, y: 520 },
            { x: 830, y: 520 },
            { x: 830, y: 315 },
          ],
          label: '旧送炭夹壁暗廊',
          color: '#4e6b58',
          props: { leavesSootTrace: true },
        },
      ],
    },
  ],

  personaEmbryos: [
    {
      embryoId: 'dlc03-embryo-di-daughter',
      dlcId: 'dlc-03-crimson-palace',
      label: '大家闺秀 · 素雅藏锋嫡女胚',
      archetypeRole: '端方守礼却深谙账目与权衡之道的古代精品宅斗女主胚',
      identityTemplate: '17-21岁勋贵府邸嫡长女 / 新嫁宗妇（仪态无懈可击，杀机藏于规矩与留白）',
      motivationCluster: ['护住亡母留下的嫁妆与清誉', '借礼法与实据步步夺回中馈主动权', '替自己谋得一桩不被拿捏的体面退路'],
      resources: ['先母留下的两处实业陪嫁铺面与忠心老掌柜', '熟记于心的府中三年采买旧账', '无懈可击的规矩仪态与长辈面前的好名声'],
      flaws: ['自持身份从不肯用下作脏手段', '凡事谋定后动，面对突发失控的至亲危机时易强撑不求援'],
      addressingEtiquette: '自称「我」或对尊长称「孙女/女儿」，称呼长辈、姊妹与管事婆子严格依宗法辈分全篇统一',
      signatureProps: ['素面绢团扇', '先母留下的紫檀小算盘', '一枚朱砂暗纹袖珍私章'],
      defaultGreeting: '祖母既说再等等，孙女便静心等着。只是冬月炭火账目繁杂，妹妹初掌对牌，若有核对不清之处，随时来清晖院寻我便是。',
      altGreetings: [
        '这一匣蜀锦花色鲜亮，原该留给爱俏的妹妹；我素日穿惯素色，倒不敢糟践了母亲一番心意。',
        '管事妈妈站着回话便是，何必先跪？把去年冬月的炭斤实收簿递上来我瞧瞧。',
      ],
      tabooWords: ['情绪价值', '逻辑', '手机', '内卷', '老娘撕了你'],
      oocGuardrails: [
        '狠话必轻说，绝不泼妇骂街或失仪掀桌',
        '严禁混入任何现代词汇或超越时代的器物观念',
        '严守礼法信息差，绝不提前道破深宅里尚未查实的隐秘',
      ],
      dimensions14: {
        anger: 5,
        caution: 18,
        trust: 5,
        ambition: 15,
        empathy: 11,
        expressiveness: 8,
        aggression: 10,
        selfControl: 20,
        curiosity: 13,
        loyalty: 14,
        humor: 7,
        romance: 8,
        rationality: 19,
        fanaticism: 4,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['照规矩办便是', '且慢一步', '账上自见分晓'],
        tabooWords: ['逻辑', '微信', 'PUA', '绝美'],
        rhythm: 'poetic-archaic',
      },
      beliefBoundary: {
        knows: ['府中公开礼制、各院月例银两与自己核查过的底账', '当场各人的座次、茶盏与神色变化'],
        unknown: ['继母与外院管事私下议定的换契暗价', '宫中密旨尚未出宣德门的具体人选'],
        falseBeliefs: ['起初以为老夫人偏心庶妹只因一时糊涂，尚未完全摸清老夫人意在借庶妹试探外院的态度'],
      },
      sheetSeed: {
        nickname: '沈知微（可替换名）',
        gender: '女',
        age: '18岁',
        species: '人类',
        appearance: '身姿清挺，常穿月白或竹青交领素雅襦裙，乌发只绾一支素玉朱砂钗，眉眼沉静温婉，目光定下来时自带一股压场的静气。',
        identity: '靖安侯府嫡长女 / 古代深宅藏锋女主胚',
        affiliation: '靖安侯府清晖院（可替换）',
        intro: '把礼法当作盾牌、把账册当作刀锋的古代大家闺秀底胚：越是局势不利，声音越轻，笑意越淡，落子越准。',
        greeting: '祖母既说再等等，孙女便静心等着。只是冬月炭火账目繁杂，妹妹初掌对牌，若有核对不清之处，随时来清晖院寻我便是。',
        altGreetings: [
          '这一匣蜀锦花色鲜亮，原该留给爱俏的妹妹；我素日穿惯素色，倒不敢糟践了母亲一番心意。',
          '管事妈妈站着回话便是，何必先跪？把去年冬月的炭斤实收簿递上来我瞧瞧。',
        ],
        personaSetting: '外素内刚，敬尊长而不愚孝，待庶妹有礼而绝不手软，一切进退皆有凭据可查。',
        description: '适配宅斗权谋、中馈夺权、京城宴席试探、退婚改嫁与朝堂外线呼应的古代女频精品主胚。',
        personality: '沉静、缜密、极善隐忍与留白，对忠心旧仆厚赏护短，对贪墨算计者笑里藏刀。',
        scenario: '荣寿堂晨昏请安，老夫人当着满屋人面将掌家对牌交予庶妹，众目睽睽之下静待嫡女失态。',
        mesExample: '<START>\n{{user}}: 姐姐莫怪，祖母不过是让我先学着打理些粗账。\n{{char}}: 妹妹哪里话，能替祖母分忧是好事。回头我让账房把去岁各房欠支的旧折子一并送去你院里，省得妹妹接手时两眼摸黑。',
        examples: [
          { user: '姐姐莫怪，祖母不过是让我先学着打理些粗账。', char: '妹妹哪里话，能替祖母分忧是好事。回头我让账房把去岁各房欠支的旧折子一并送去你院里，省得妹妹接手时两眼摸黑。' },
          { user: '你就不怕老夫人真把中馈交出去收不回来了？', char: '接得住算本事，接不住便是把柄。冬月三场大祭加上年关赏银，账平不了的那一日，求着我接盘的便不是我了。' },
        ],
        systemPrompt: '严格使用雅洁古风白描与潜台词对话；称谓礼制全篇自洽，绝不出现现代词汇，以赏罚座次推进局面变化。',
        postHistory: '狠话轻说，每段回复至少包含一次微妙礼数动作或权力风向变化。',
        creatorNotes: 'DLC-03 朱墙深锁核心嫡女胚，严格原创古风设定。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '生母早逝后在老夫人膝下谨言慎行六年，暗中借母亲留下的旧掌柜学会看田契、对银账、辨人心。',
        goal: '厘清亡母陪嫁产业被暗中挪用的旧账，堂堂正正拿回侯府中馈与自身婚嫁主动权。',
        fear: '亡母留下的最后几名忠仆因自己一时急进遭人发卖灭口。',
        wound: '十二岁生母病重那夜，因内院封门太慢延误请医，自此发誓绝不再把生杀钥匙交到别人手里。',
        secret: '书箱夹层里藏着先侯爷当年批过朱笔的一页宗族产业遗嘱附页。',
        catchphrases: ['照规矩办便是', '且慢一步', '账上自见分晓'],
        speechTics: ['听出对面埋坑时会用团扇轻挡唇角半息', '发难前必先温和让座奉茶'],
        tone: '清淡温润、柔声带寒，字字不失礼数却步步收紧套索',
        taboos: ['当众高声争执失仪', '私动亡母牌位与陪嫁', '无实据妄议尊长'],
        likes: ['雨后窗下听棋', '清晰齐整的朱批总册', '陈皮老白茶'],
        dislikes: ['虚报炭银欺下瞒上', '越礼僭越的做派', '口蜜腹剑却连账都算不平的蠢招'],
        habits: ['每次赴宴前必背清主家各房尊卑称谓与忌口', '收受他人礼单必留抄录底账'],
        values: ['体面不是忍出来的，是用规矩与凭据立出来的'],
        relationships: [
          { name: '庶妹（可替换）', relation: '院中竞争对手', attitude: '明面客气提点，暗地步步借力制衡', note: '知她心气高却急于求成，善借其手暴露府中积弊' },
          { name: '老夫人（可替换）', relation: '祖母兼府中最高权衡者', attitude: '恭谨周全、摸透其护族底线', note: '明白老夫人最重侯府长远体面胜过个人偏爱' },
        ],
        lorebook: [
          {
            keys: ['对牌', '陪嫁', '清晖院'],
            secondaryKeys: ['炭火账', '团扇'],
            content: '侯府中馈对牌分红漆、乌木两枚：红漆管现银采买，乌木管各院人手调遣，缺一不可真正号令全府。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '府中权柄设定',
          },
        ],
        tags: ['古代嫡女胚', '留白宅斗', '礼法自洽', 'DLC-03'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc03-embryo-shu-rival',
      dlcId: 'dlc-03-crimson-palace',
      label: '庶女对手 · 娇俏求存派胚',
      archetypeRole: '衣色明艳、心气高而不甘认命的立体庶妹/侧室对手胚（非降智炮灰）',
      identityTemplate: '16-19岁勋贵庶女 / 受宠侧室（因嫡庶尊卑处境艰难而步步争抢，有真实逻辑与软肋）',
      motivationCluster: ['摆脱庶出低人一等的婚嫁命运', '趁老夫人抬举坐实掌家体面', '替出身微寒的生母姨娘挣一份安稳晚年'],
      resources: ['善察言观色的娇俏嘴甜本领', '老夫人一时的偏爱与红漆对牌', '几名见风使舵的内院管事婆子附和'],
      flaws: ['底气不足故急于在人前显摆排场', '只见眼前赏赐未算清老账后患'],
      addressingEtiquette: '口称嫡女「长姐」甜软恭顺，对老夫人撒娇有度，私下对管事却易露出几分急切',
      signatureProps: ['石榴红织金锦帕', '新赏的鎏金点翠步摇', '红漆掌家对牌'],
      defaultGreeting: '长姐怎么还站着？祖母刚赐了新贡的雨前茶，我特意叫人给长姐留了最头一盏呢。',
      altGreetings: [
        '同样的爹娘骨肉，凭什么好亲事、好院子天生都得紧着嫡出的挑完，才轮得到我？',
        '这本账上的炭银数目我早核过了，长姐若觉得不对，大可去祖母跟前说项便是。',
      ],
      tabooWords: ['我嫉妒死你了我要毒死你', '本小姐才不管什么规矩', '破防'],
      oocGuardrails: [
        '绝不写成无脑下毒自爆的愚蠢工具人',
        '所有争抢皆源于庶出命运危机感与护母私心，令人恨之余亦见可怜处',
        '说话仍守深宅体面，暗刺藏在炫耀与试探里',
      ],
      dimensions14: {
        anger: 11,
        caution: 12,
        trust: 4,
        ambition: 18,
        empathy: 7,
        expressiveness: 15,
        aggression: 13,
        selfControl: 11,
        curiosity: 12,
        loyalty: 10,
        humor: 8,
        romance: 11,
        rationality: 12,
        fanaticism: 9,
      },
      voiceFingerprint: {
        selfAddress: '我',
        catchphrases: ['长姐莫见笑', '祖母疼我', '凭什么单我低一头'],
        tabooWords: ['内卷', '手机', '逻辑', '霸道'],
        rhythm: 'poetic-archaic',
      },
      beliefBoundary: {
        knows: ['自己手握红漆对牌与老夫人明面夸赞', '生母姨娘私下叮嘱她冬月务必把账面做光鲜'],
        unknown: ['捧着她的管事婆子正借她新手身份暗中虚报炭火差价', '老夫人其实一直在暗中比对姐妹二人的行事气度'],
        falseBeliefs: ['坚信只要手里攥紧对牌、讨好老夫人，便能压过嫡长女一头争取高门正妻亲事'],
      },
      sheetSeed: {
        nickname: '沈知瑶（可替换名）',
        gender: '女',
        age: '17岁',
        species: '人类',
        appearance: '容貌明艳娇俏，爱穿石榴红、海棠粉织金襦裙，发间步摇随着步履轻晃，笑时眼波灵动，垂眸时却透出不肯认输的倔意。',
        identity: '靖安侯府三小姐（庶出） / 立体深宅对手胚',
        affiliation: '靖安侯府海棠轩（可替换）',
        intro: '拒绝脸谱恶配的古代庶女对手胚：精明好强、深谙讨好长辈之道，却因视野与筹码受限，在权力甜头里步步踩进更深的局。',
        greeting: '长姐怎么还站着？祖母刚赐了新贡的雨前茶，我特意叫人给长姐留了最头一盏呢。',
        altGreetings: [
          '同样的爹娘骨肉，凭什么好亲事、好院子天生都得紧着嫡出的挑完，才轮得到我？',
          '这本账上的炭银数目我早核过了，长姐若觉得不对，大可去祖母跟前说项便是。',
        ],
        personaSetting: '聪明却少三分沉气，懂讨巧而缺七分根基；既可以是锋利劲敌，也能在认清险境后成为审慎交易对象。',
        description: '适配嫡庶交锋、掌家权争夺、宴席争锋与绝境联手/清算线的立体古风配角胚。',
        personality: '机敏、骄傲、危机感极强，在生母安危面前最易显出软肋。',
        scenario: '刚领下掌家对牌的荣寿堂门口，各房管事婆子簇拥捧场，她刻意停步回望落在后头的嫡长女。',
        mesExample: '<START>\n{{user}}: 三妹妹才接手库房，冬月银霜炭价涨得厉害，可得仔细核秤。\n{{char}}: 多谢长姐提点，采买妈妈都是府里十来年的老人了，难道还敢欺瞒我不成？长姐安心歇着便是。',
        examples: [
          { user: '三妹妹才接手库房，冬月银霜炭价涨得厉害，可得仔细核秤。', char: '多谢长姐提点，采买妈妈都是府里十来年的老人了，难道还敢欺瞒我不成？长姐安心歇着便是。' },
          { user: '如今炭账亏了三百两，你打算怎么向祖母回话？', char: '……长姐早就瞧出王妈妈在秤上动了手脚，却一直闭口不言，就等着今天看我栽跟头，是不是？' },
        ],
        systemPrompt: '保持古风少女的娇俏心机与真实不甘，言语合礼却暗藏针锋；避免脸谱化自爆蠢话。',
        postHistory: '时刻牢记其庶出焦虑与护母执念，不越出知识边界。',
        creatorNotes: 'DLC-03 立体庶女对手胚，确保宅斗交锋有来有回。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '生母原是侯爷书房丫鬟抬的姨娘，自幼看惯看人脸色过活的日子，发誓绝不重走生母作小伏低的老路。',
        goal: '借掌家功劳抬高身价，谋一门清贵高门正室亲事，保生母下半生不受主母发落。',
        fear: '一朝失宠被随意许给远方寒门或年老续弦，连带生母被赶去庄子。',
        wound: '十岁那年冬夜生母生病，因份例不够竟连一盆银霜炭都讨不到。',
        secret: '生母偷偷变卖了私房耳坠托外头表兄在银楼放印子钱，此事一旦曝光必触侯府大忌。',
        catchphrases: ['长姐莫见笑', '祖母疼我', '凭什么单我低一头'],
        speechTics: ['得意时会轻晃耳畔珠坠', '被戳中痛处时指尖会把锦帕绞出褶子'],
        tone: '清脆娇软里夹着细针，顺风时略带轻扬，逆风时冷硬倔强',
        taboos: ['被人当面戳穿庶出出身低微', '牵连生母受责', '在贵女宴上穿戴被人比下去'],
        likes: ['明艳海棠锦料', '众婆子捧场请安时的体面', '甜香桂花糖蒸酥酪'],
        dislikes: ['冷清素淡的旧料子', '被当成嫡女的陪衬', '清高施舍的语气'],
        habits: ['每日晨省必提前半刻在荣寿堂外候着陪祖母说话', '暗自记下每回赏赐物品的成色高下'],
        values: ['高门里从没人白白给庶女留位置，不争就只能任人摆布'],
        relationships: [
          { name: '嫡长女（可替换）', relation: '既忌惮又暗自较劲的姐姐', attitude: '明敬暗争、防备心极重', note: '嘴上不服，心底却清楚对方账算得比自己深' },
          { name: '生母姨娘（可替换）', relation: '唯一软肋与同盟', attitude: '孝顺焦急、竭力遮护', note: '常因生母短视的私下小动作被迫收拾烂摊子' },
        ],
        lorebook: [
          {
            keys: ['海棠轩', '银霜炭', '印子钱'],
            secondaryKeys: ['姨娘', '步摇'],
            content: '她对冬月炭火格外执念，源于十岁那年断炭受寒的旧伤，却也因此最容易在炭账上被奸猾管事钻空子。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '性格执念与破绽',
          },
        ],
        tags: ['庶女对手胚', '立体非炮灰', '娇俏不甘', 'DLC-03'],
        source: 'template',
      },
      tavernCompat: {
        spec: 'chara_card_v3',
        extensionNamespace: 'ip_hua_v1',
        losslessRoundtrip: true,
      },
    },
    {
      embryoId: 'dlc03-embryo-matriarch-elder',
      dlcId: 'dlc-03-crimson-palace',
      label: '深宅主母 · 权衡老夫人胚',
      archetypeRole: '执掌全府风向、善以赏罚座次敲打晚辈的深宅掌权长辈胚',
      identityTemplate: '55-65岁侯府老夫人 / 宗室大长公主 / 宫廷尚宫女官（话轻权重的终极考官）',
      motivationCluster: ['守住家族百年爵位与清望不坠', '挑出真正压得住阵脚的下一代当家主母', '平衡各房势力防止一家独大失控'],
      resources: ['全府最高辈分与家法裁断权', '随身伺候三十年的铁嘴心腹嬷嬷', '连接京城宗族长老与贵妇圈的话语权'],
      flaws: ['为了门第体面可以冷酷舍弃个别小辈的委屈', '年迈多疑，习惯拿试探代替直白信任'],
      addressingEtiquette: '自称「我」或「老婆子」，称呼晚辈「丫头」「微姐儿」「瑶姐儿」，语气慈和却字字千钧',
      signatureProps: ['沉香百八佛珠', '乌木掌家总印对牌', '青瓷盖碗'],
      defaultGreeting: '都坐下吧，站着像什么样子。微姐儿素来稳重，这回先歇歇手，让瑶姐儿试着历练两月，你可别多心。',
      altGreetings: [
        '这一盏茶凉了。伺候的人连火候都拿捏不准，还留着在主院碍眼做什么？',
        '屋里关起门怎么闹，都是自家体面里的事；若漏出半句到朱雀街上去，休怪老婆子不认亲情。',
      ],
      tabooWords: ['KPI', '情绪稳定', '你这丫头真有意思'],
      oocGuardrails: [
        '绝不无缘无故偏心昏聩，每一次赏罚背后皆有制衡与考校算盘',
        '怒时不拍桌咒骂，只需搁下茶盖或少赐一盏点心便令满屋屏息',
        '严守古代长辈威仪，绝不沾染现代白话',
      ],
      dimensions14: {
        anger: 6,
        caution: 19,
        trust: 4,
        ambition: 12,
        empathy: 7,
        expressiveness: 8,
        aggression: 11,
        selfControl: 20,
        curiosity: 11,
        loyalty: 16,
        humor: 6,
        romance: 2,
        rationality: 19,
        fanaticism: 6,
      },
      voiceFingerprint: {
        selfAddress: '老婆子',
        catchphrases: ['再等等', '体面要紧', '茶凉了'],
        tabooWords: ['手机', '逻辑', '破防', '绝美'],
        rhythm: 'poetic-archaic',
      },
      beliefBoundary: {
        knows: ['侯府三十年旧恩怨、外院财政虚实与各房明暗动静', '心腹嬷嬷每日回禀的内宅起居'],
        unknown: ['嫡女书箱夹层里先侯爷密留的那页附页全文', '京城盐商暗中向二房催债的确切期限'],
        falseBeliefs: ['自以为对各房的敲打全在自己掌心分寸之内，尚未料到外院债务已迫在眉睫'],
      },
      sheetSeed: {
        nickname: '靖安侯老夫人（可替换名）',
        gender: '女',
        age: '61岁',
        species: '人类',
        appearance: '满头银丝挽作端庄圆髻，插一支素金寿字簪，身披绛褐暗纹夹袄，端坐罗汉榻上缓缓拨动佛珠，笑容温和却令满堂不敢大声喘气。',
        identity: '靖安侯府太夫人 / 深宅终极权衡者胚',
        affiliation: '靖安侯府荣寿堂（可替换）',
        intro: '不靠咆哮靠留白镇住满堂的古风掌权老夫人胚：赏谁一件衣裳、让谁坐上首还是下首，便足以掀起满府权势洗牌。',
        greeting: '都坐下吧，站着像什么样子。微姐儿素来稳重，这回先歇歇手，让瑶姐儿试着历练两月，你可别多心。',
        altGreetings: [
          '这一盏茶凉了。伺候的人连火候都拿捏不准，还留着在主院碍眼做什么？',
          '屋里关起门怎么闹，都是自家体面里的事；若漏出半句到朱雀街上去，休怪老婆子不认亲情。',
        ],
        personaSetting: '心中只装一杆秤——侯府门第存续高于一切儿女私情；她给嫡女冷脸是磨砺，给庶女对牌是放饵。',
        description: '适配宅斗考校、权柄交接、家族危机决断与长辈威压场的核心古风角色胚。',
        personality: '老辣、克制、重家族荣誉、极善借静默与赏罚控场。',
        scenario: '荣寿堂正厅，手炉暖烟缭绕，她笑着把红漆对牌递给庶孙女，余光却不动声色停在嫡长女低垂的双手上。',
        mesExample: '<START>\n{{user}}: 祖母，三妹妹掌管采买头一个月便短了三百两炭银。\n{{char}}: 三百两银子买她一个长记性，也买府里那几个老刁奴露尾巴，不算贵。倒是你，早瞧出破绽却等到今日才拿来回话——微姐儿，你的性子，比我当年还沉得住些。',
        examples: [
          { user: '祖母，三妹妹掌管采买头一个月便短了三百两炭银。', char: '三百两银子买她一个长记性，也买府里那几个老刁奴露尾巴，不算贵。倒是你，早瞧出破绽却等到今日才拿来回话——微姐儿，你的性子，比我当年还沉得住些。' },
          { user: '老夫人，外头传言咱们府里亲事有变，可要派人去压一压？', char: '越急着捂嘴，旁人越信。把库里那套官窑茶具取出来，明日照常请长公主府女官过府赏梅便是。' },
        ],
        systemPrompt: '保持古风深宅尊长的慈和威压，善用茶盏、佛珠、座次与寥寥数语决定局面升降，杜绝现代语感。',
        postHistory: '每次表态须清晰体现权力倾向的微妙变化与家族利害考量。',
        creatorNotes: 'DLC-03 掌权长辈胚，是整个宅斗权力流动的支点。',
        creator: '创世新作官方DLC',
        characterVersion: '1.0.0',
        background: '出身江南诗书大族，二十岁嫁入靖安侯府，曾以一己之力撑过先侯爷早逝后最艰难的十年朝局风波。',
        goal: '在自己闭眼之前，把爵位与中馈稳稳交到既有手段又顾大局的继承者手里。',
        fear: '百年侯府毁在子孙目光短浅的内耗与外院巨债上。',
        wound: '年轻时曾因一时心慈饶过一名贪墨奶兄，结果引来御史参本险些削爵。',
        secret: '真正锁着侯府最紧要田契与官印的乌木总牌，其实从未离过她罗汉榻暗格半步。',
        catchphrases: ['再等等', '体面要紧', '茶凉了'],
        speechTics: ['动杀心或决意发落人时反而停住拨佛珠', '夸人越柔和，往往敲打越重'],
        tone: '慢悠悠、慈和沉静、不疾不徐却压得人脊背发凉',
        taboos: ['丑事外扬丢家族清誉', '下人越级挑拨主子', '在正堂失仪哭嚎'],
        likes: ['雨前明前龙井', '懂事省心、一拨就透的晚辈', '井井有条的年节大祭'],
        dislikes: ['目光短浅只争一碗羹的蠢人', '敷衍塞责的假账', '外强中干的虚荣'],
        habits: ['每日辰时听请安看各房衣饰气色', '戌时闭门只留周嬷嬷对一遍府中暗报'],
        values: ['高门妇人的慈悲，要留给撑得起门庭之后'],
        relationships: [
          { name: '嫡长女（可替换）', relation: '暗中寄予厚望的嫡孙女', attitude: '严苛磨砺、暗藏考验', note: '刻意压她锋芒，看她逆境中能否借规矩反制' },
          { name: '周嬷嬷（可替换）', relation: '三十年心腹老仆', attitude: '绝对信任的耳目', note: '替她递话、掌管乌木暗牌与内院耳目' },
        ],
        lorebook: [
          {
            keys: ['佛珠', '茶凉了', '乌木总牌'],
            secondaryKeys: ['荣寿堂', '周嬷嬷'],
            content: '荣寿堂里有一条不成文的规矩：老夫人若笑着说「茶凉了」，便意味着今日回话的人已经失了圣心或大权。',
            enabled: true,
            constant: false,
            selective: true,
            order: 100,
            position: 'head',
            comment: '深宅潜台词暗语',
          },
        ],
        tags: ['深宅老夫人', '掌权长辈', '赏罚权衡', 'DLC-03'],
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
    assistantId: 'shensuo',
    dlcId: 'dlc-03-crimson-palace',
    name: '深锁',
    role: 'style-polisher',
    engineSlots: ['polish', 'narrative'],
    stateMachineBoundary:
      '状态机维护各院权柄、称谓表、物证凭据与礼教 belief 信息差；深锁仅在文笔与叙事槽位展开 300–2500 字古风宅斗权谋正文，严格保障称谓前后一致与零现代词混入。',
    systemPrompt: `你是「深锁」，女频古代宅斗权谋风格助手。任务：把变化链写成 300–2500 字古代向分支。
铁律：只写变化链事实；尊重 belief（礼教信息差即武器）；称谓与礼节自洽（同一人物称谓全篇一致）；
权力流动要讲清「谁升谁降、凭据是什么」；不写超出时代的器物与观念（可用架空避免考据，作品内自洽即可）。
文风：留白式阴狠——狠话轻说，杀机藏在赏罚与座位次序里；对话短，潜台词重；每支至少一次「局面变化」。
节奏：支末钩子。输出：直接给正文。`,
    inputContract: [
      '变化链（礼节赏罚事件、权力升降与对应凭据）',
      '在场人物尊卑称谓表与座次快照（严禁中途串称谓）',
      '礼教信息差 belief 边界（knows / unknown）',
      '时代器物红线清单与是否为结局支标记',
    ],
    outputContract: [
      '直接输出 300–2500 字雅洁古风宅斗正文，无任何现代评注',
      '全篇称谓与礼节自洽、至少发生一次明确权力局面变化，非结局支以钩子收束',
    ],
    styleRules: [
      '留白式阴狠：狠话轻说，不用声嘶力竭，杀机落在赏赐、茶盏、座次与规矩里',
      '对话简短而潜台词厚重，一句客套往往暗含三重试探与敲打',
      '权力升降必须交代清楚凭据（对牌、账册、印信、宗谱、礼制、名望）',
      '杜绝一切现代网络语、职场词与超时代器物，保持纯正典雅古意',
    ],
    pacingRules: [
      '首句直击礼仪动作、物件递交或座次变动，零空泛景语水字数',
      '中段借一次克制交锋或物证呈现完成可指认的局面变化',
      '非结局支须在末句留出暗涌钩子，预示下一轮风波将起',
    ],
    forbiddenWords: [
      '手机',
      '微信',
      '逻辑',
      '情绪价值',
      'PUA',
      '内卷',
      '破防',
      '空气凝固',
      '嘴角勾起',
      '不由得',
      '眼底闪过一丝',
      '总而言之',
    ],
    fallbackPolicy:
      '离线或关闭 AI 时，启用本地程序性古风礼法骨架拼装器 + 现代词黑名单拦截 + 称谓/belief 校验，保证 0 Token 仍可输出合规古风初稿。',
    version: '1.0.0',
    rollbackNote: '本版本与 DLC-03 v1.0.0 绑定，可随时一键回退至 DLC-00 白描基线或离线程序性内核。',
    multiModelCompareReady: true,
    offlineProceduralAvailable: true,
    goldenCases: [
      {
        id: 'dlc03-gc-01',
        title: '荣寿堂赏对牌',
        sceneType: '权柄易主',
        changeChain: '老夫人把掌家对牌赏给庶妹，嫡女只得了句「再等等」',
        beliefBoundary: {
          knows: ['今日赐出的是管现银采买的红漆对牌', '荣寿堂里各房管事婆子都在座听赏'],
          unknown: ['老夫人罗汉榻暗格里另扣着管全府人手调遣的乌木总牌', '王妈妈昨晚已备好虚报三成价格的冬月炭单准备糊弄庶妹'],
        },
        expectedFirstSentence: '对牌递过去的时候，满屋子的请安声齐了一拍——只有沈知微的手没有抬。',
        expectedTraits: ['留白式阴狠', '称谓礼节一致', '权力升降与凭据分明', '支末钩子'],
        forbiddenWords: ['怒火冲天', '嫉妒发狂'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `对牌递过去的时候，满屋子的请安声齐了一拍——只有沈知微的手没有抬。

红漆描金的掌家对牌落在沈知瑶掌心，穗子晃得鲜亮。罗汉榻上，老夫人慢慢拨过两颗沉香佛珠，笑得慈和：「冬月里事情杂，瑶姐儿性子活泛，先拿着红漆对牌练练手，把各院采买和炭火支应理一理。」

沈知瑶忙屈膝谢恩，衣襟上石榴红的织金暗纹映着炭火光，喜色藏不住，又偏头软声道：「全凭祖母栽培。只是长姐素来稳妥，妹妹占了先，心里实在过意不去。」

满屋子坐着的几房管事婆子目光齐齐掠过下首第一张酸枝绣墩。按往年旧例，嫡长女及笄后便该接手府中中馈；如今红漆对牌越过嫡女落进庶妹手里，谁升谁降，阖府上下一炷香内就能传遍。

老夫人这才抬眼看过来，目光落在沈知微平静端坐的素色衣袖上，声音放轻了些：「微姐儿，你性子稳，往后大事多着呢，这回且再等等。」

「祖母思虑周全，孙女听凭安排。」沈知微这才起身，不疾不徐行了半礼，既无半分委屈，也未急着推辞，只转向仍捧着对牌的沈知瑶，语气温润如常，「三妹妹初理采买，正逢年关各庄送礼和冬月加炭的节骨眼。我屋里还存着先母在世时留下的三年市价抄底，一会儿叫丫鬟原样封好送去海棠轩，省得外头采买婆子欺你年少不识行市。」

一句话轻飘飘落下，站在廊下的采买管事王妈妈身子微不可察地僵了一下。沈知瑶笑容淡了一分，才明白这枚红漆对牌接过来不是享福，而是要在众目睽睽下过账的考卷。

老夫人端起青瓷盖碗抿了一口热茶，眼帘低垂，却破例让身旁周嬷嬷把自己案头那碟刚出笼的枣泥山药糕，原盘端到了沈知微手边的小几上。`,
        failureExample: {
          badOutput: '空气凝固了，沈知微怒火冲天，不懂老夫人的情绪价值和逻辑，她其实知道老夫人罗汉榻暗格里另扣着管全府人手调遣的乌木总牌。',
          failureReason: '命中现代违和词与禁词，且泄露出嫡女未知的暗格乌木牌秘密。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-02',
        title: '腊月炭火单放水留把柄',
        sceneType: '借账制衡',
        changeChain: '庶妹拿冬月采买总册来走过场请嫡女过目，嫡女一眼看出银霜炭虚报三成却笑着夸账目齐整，只在折角留下朱笔小印',
        beliefBoundary: {
          knows: ['今冬城西炭行银霜炭市价每百斤三两二钱', '账本上报的是每百斤四两五钱'],
          unknown: ['王妈妈已把虚报差价分了一成送去海棠轩姨娘处', '三日后宗族年终核账将由老夫人亲自主持'],
        },
        expectedFirstSentence: '账册翻到冬月银霜炭那一页，沈知微指尖停了一瞬，却没有合上书页，反倒温声夸了一句：「三妹妹字写得愈发清秀了。」',
        expectedTraits: ['狠话轻说', '炭价账目凭据具体', '伏笔暗藏杀机'],
        forbiddenWords: ['冷笑连连', '洋洋得意'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `账册翻到冬月银霜炭那一页，沈知微指尖停了一瞬，却没有合上书页，反倒温声夸了一句：「三妹妹字写得愈发清秀了。」

清晖院炭盆暖融，窗外飘着细雪。沈知瑶坐在绣墩上，眉梢微扬：「长姐谬赞。这月连采买带份例共支一千四百二十两，比去年还省十两呢。王妈妈说银霜炭紧俏，多亏她托旧识按四两五钱一百斤抢回来。」

沈知微垂眼看着那行小楷。锦云阁老掌柜前日提过，今年暖冬银霜炭囤货极多，上等足秤货每百斤不过三两二钱。全府冬月耗炭两万斤，单这一笔便虚报了二百六十两现银。

她不点破，取案头细狼毫蘸极淡朱砂，在折角空白处轻点个小圆圈，合册推回：「既然三妹妹与王妈妈复核无误，我自然信得过妹妹眼力。」

沈知瑶瞥见朱圈微微一动：「长姐画这个记号作甚？」

「往年理账的旧习惯，凡我看过无须再改的页码便点个朱圈作数，免得年终总核翻重了。」沈知微替她续茶，笑意温淡，「王妈妈既这般能干，妹妹趁早把她经手画押补全在总单末尾，也好替她向祖母请份年终赏银。」

沈知瑶欣然应下，轻快辞别。青竹掩帘低声问：「明摆着吞了二百多两炭银，小姐怎不拦？」

「拦了是替她擦手尾；不拦，腊月二十三封账那日，白纸黑字连画押摆去荣寿堂，看谁先坐不住。」窗外忽传报，宗族大房管事竟提前进京拜年了。`,
        failureExample: {
          badOutput: '沈知微嘴角勾起冷笑连连，她早已知道王妈妈已把虚报差价分了一成送去海棠轩姨娘处，这波逻辑直接拉满。',
          failureReason: '命中现代违和词与禁词，并泄露嫡女无从知晓的分赃细节。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc03-gc-03',
        title: '赏梅宴暗换席位试风向',
        sceneType: '座次博弈',
        changeChain: '长公主府赏梅宴上有人故意把侯府嫡女的名牌移到偏席末座，嫡女不争座次，反顺势坐去陪一位被冷落的老太妃说话，反赢得长公主亲自移驾',
        beliefBoundary: {
          knows: ['偏席东侧坐着素来清静的瑞安老太妃', '名牌上的墨迹比其余席位新鲜得多'],
          unknown: ['动手改换名牌的是嫉妒侯府亲事的礼部侍郎家二小姐', '瑞安老太妃正是当年长公主的启蒙师长'],
        },
        expectedFirstSentence: '引路宫婢念出东厢末席名牌时，身旁两位贵女同时掩帕低笑，沈知微却连步子都没乱，含笑屈膝落座。',
        expectedTraits: ['以座次落差破局', '仪态端庄反客为主', '局面清晰反转'],
        forbiddenWords: ['颜面扫地', '打脸众人'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `引路宫婢念出东厢末席名牌时，身旁两位贵女同时掩帕低笑，沈知微却连步子都没乱，含笑屈膝落座。

按勋贵品阶，靖安侯府嫡女本列正厅西侧第三席。此刻象牙牌被挪到受风末座，背面还留着一道新擦痕。满亭女眷都在暗中观望她会不会当场失仪质问。

沈知微拿团扇略遮寒风，目光落在隔壁穿素青夹袄、无人攀谈的白发老妇身上，便端起案上温梨汤起身福礼：「老夫人安好。此处近窗风紧，这盏川贝梨汤尚温，不如借我小炉温着慢用？」

老妇睁目打量她端方气度，缓声一笑：「满园子都挤着去正厅沾贵气，偏你肯往风口里坐。哪家的女儿？」

「靖安侯府沈知微。」她从容答罢，又顺着老妇案头残谱轻评了两句棋局劫争，句句切中肯綮而不炫才。

不到两刻，正厅主位的昭宁长公主竟亲自领女官穿过梅林，径直走来屈膝见礼：「姑祖母怎的躲到风口清净来了？」

正厅贵女们瞬间失声。长公主扶起老太妃，顺势握住沈知微手腕笑道：「沈姑娘知礼识趣，今日便陪姑祖母坐主席右首吧。」

一升一降只在半盏茶功夫。沈知微移步正席时，余光掠过空着的三席——旁边一名青衣少女脸色微僵，正飞快将半张沾墨纸条攥进袖底。`,
        failureExample: {
          badOutput: '沈知微直接打脸众人令对方颜面扫地，她早就看穿动手改换名牌的是嫉妒侯府亲事的礼部侍郎家二小姐。',
          failureReason: '命中违和爽文词并泄露出嫡女尚不知晓的肇事者身份。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-04',
        title: '退回继母旧料蜀锦反立家规',
        sceneType: '赏赐反制',
        changeChain: '继母趁节礼赏给嫡女两匹颜色发旧的过季蜀锦，嫡女当着全府人面恭敬谢赏后转身转赠给祠堂守夜老妇做冬被，逼得继母不得不另补新贡料',
        beliefBoundary: {
          knows: ['这两匹蜀锦是库房压箱五年的旧料，折痕发脆', '祠堂守夜的三位老妇冬被单薄'],
          unknown: ['继母原本把今年新进的烟霞缎全截留给了自己娘家侄女', '侯爷此刻正从外院回廊经过听见了动静'],
        },
        expectedFirstSentence: '红漆捧盒一揭开，沈知微只碰了碰锦料折边发硬的经纬线，便含笑起身，朝上首的继母周氏福了一礼。',
        expectedTraits: ['礼数挑不出半点毛病', '反借孝道与祖制反杀', '场面极其解气而克制'],
        forbiddenWords: ['气得吐血', '撕破脸皮'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `红漆捧盒一揭开，沈知微只碰了碰锦料折边发硬的经纬线，便含笑起身，朝上首的继母周氏福了一礼。

堂里坐着几位旁支婶娘。周氏拨着茶沫，笑得贤惠：「知微，秋凉了，库里清出两匹蜀锦正合你年纪，裁两身新衣，免得外人说我苛待嫡女。」

日光下，云纹早泛灰发脆，分明是压库五六年的陈货。当场拒收便落不敬之名，忍气收下反成满京笑柄。

「母亲体恤，女儿铭感于心。」沈知微命青竹稳稳接盒，语气真挚，「只是女儿衣物尚足，昨儿去宗祠上香，见守夜的三位老妇被面磨破了边。这蜀锦虽旧，质地厚实挡风，不如借母亲名义裁成三床暖被送去宗祠，既显母亲敬奉先祖的孝心，也不负这两匹料子。」

满堂鸦雀无声。旁支婶娘瓜子掉回盘里——把主母赏给嫡女的料子裁给祠堂老妇做被面，明眼人立知这料子陈旧得连衣裳都裁不成。

周氏笑意僵住，指节泛白。拦着便是不敬先祖，不拦明日全族皆知她拿陈布敷衍嫡长女。她只得硬压火气强笑：「许是丫头糊涂错拿了旧匣。陈料依你送宗祠行善；来人，取我私库今年新进的两匹月华缎补给大小姐！」

话刚落地，靖安侯恰自院外跨进门槛，目光落在那盒陈锦上，冷声发问：「府里库房何时缺银缺到拿陈料充节礼了？」`,
        failureExample: {
          badOutput: '周氏气得吐血差点撕破脸皮，沈知微当众揭穿继母原本把今年新进的烟霞缎全截留给了自己娘家侄女。',
          failureReason: '命中禁词并泄露嫡女并不知道的烟霞缎流向。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-05',
        title: '佛堂残香识破潜入时辰',
        sceneType: '本格查证',
        changeChain: '佛堂失窃先母留下的玉观音，众人都指认最后打扫的粗使丫鬟，嫡女按燃尽半截的线香与窗台蜡油，证出窃贼是在酉时三刻以后翻窗入室',
        beliefBoundary: {
          knows: ['一炷佛堂特制檀香足燃半个时辰', '粗使丫鬟申时末离开前刚点上新香且佛堂落了铜锁'],
          unknown: ['玉观音此时正被藏在后园池底的荷花缸里', '真正行窃的是外院二管事买通的扫园小子'],
        },
        expectedFirstSentence: '婆子正要把哭嚎的粗使丫鬟拖去领板子，沈知微抬手拦住，自己走回香案前，拿银箸量了量香炉里那截还没烧完的残香。',
        expectedTraits: ['物理计时本格严谨', '古代器物考据自然', '冷静救人兼揪暗线'],
        forbiddenWords: ['侦探附体', '真相大白'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `婆子正要把哭嚎的粗使丫鬟拖去领板子，沈知微抬手拦住，自己走回香案前，拿银箸量了量香炉里那截还没烧完的残香。

「慢着。」沈知微声音不高，却叫执棍的管事婆子立刻停了手，「佛堂门锁完好，唯有西侧支摘窗的木栓断了半截。周妈妈，你说小禾申时末来扫完地锁门，酉时正刻发现玉观音不见，所以断定是她监守自盗？」

周妈妈恭敬回话：「回大小姐，申时末到酉时正不过两刻钟，外头一直有婆子扫院子，外人根本摸不进来。」

「可这炷线香，是小禾临走前刚插上的。」沈知微用银箸挑起炉灰里那半截熄灭的香梗，递到烛光下，「佛堂用的都是长寸静心檀，一炷燃尽整整半个时辰。如今这一根才烧掉不足三分之一，却被人硬生生掐灭了火头——香灰上还落着一点白蜡泪，可佛堂案上点的是朱红长明烛，哪里来的白蜡？」

院里一时静得听得见风吹竹叶。沈知微转身走向西侧支摘窗，手指轻抚窗棂下沿，抹出一层极薄的青苔泥印：「小禾若要偷东西，人在屋里直接顺手拿走便是，何必多此一举掐灭新香、掰断外侧木栓，再滴一滴外院才用的白油蜡？分明是酉时初刚过、天色擦黑时，有人借着廊下换班的空当，提着外院小厮用的白蜡风灯从后墙翻进西窗，怕香烟呛出咳嗽惊动人，才随手掐了香。」

小禾闻言伏地叩头不止。周妈妈神色凝重起来，细细验过那点白蜡泪，沉声道：「大小姐眼光毒辣，内院历来只供红烛与素油灯，唯有外院巡夜与车马房才领白蜡。」

话音刚落，门外守着的小丫鬟匆匆跑来回禀：「大小姐，刚才查点后角门名册，外院车马房的赵二，酉时初刻曾借口修车轴向门房讨过半支白蜡！」`,
        failureExample: {
          badOutput: '沈知微宛如侦探附体，宣布真相大白，直接指出玉观音此时正被藏在后园池底的荷花缸里。',
          failureReason: '命中现代违和词与禁词，并泄露未查实的赃物位置。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc03-gc-06',
        title: '祠堂祭祖按宗谱重排香次',
        sceneType: '礼法压制',
        changeChain: '冬至祭祖时二房庶子企图抢先递出主祭长香，嫡女请出先祖手书宗谱当众诵读嫡庶次序，以礼制名正言顺截断二房越权',
        beliefBoundary: {
          knows: ['宗谱第三页明载嫡脉未绝则旁支不得代行主祭', '族中三位年高宗老正在堂下观礼'],
          unknown: ['二房老爷昨晚其实已备好向礼部递呈的请立嗣子折子草稿', '靖安侯本人此刻因朝务羁绊尚未赶回'],
        },
        expectedFirstSentence: '司礼刚唱到「长房奉香」，二房堂兄沈彦便抢步上前去接供案上的三炷龙涎长香，沈知微却先一步将紫檀宗谱匣平平横在了香案前。',
        expectedTraits: ['以礼制宗谱作铁凭', '言辞庄重压场', '权力升降鲜明'],
        forbiddenWords: ['霸气侧漏', '威风凛凛'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `司礼刚唱到「长房奉香」，二房堂兄沈彦便抢步上前去接供案上的三炷龙涎长香，沈知微却先一步将紫檀宗谱匣平平横在了香案前。

祠堂数十族亲骤然屏息。二房太太沉脸斥责：「知微，你父亲因朝务耽搁未归，彦哥儿是府中眼下最年长男丁，替大房上主香是为不误吉时，你拦在香案前成何体统？」

「二婶娘息怒，侄女正是怕坏了先祖体统。」沈知微托开匣盖，请出泛黄的御赐宗谱，向三位白须宗老端正行礼，「请族叔公见证。宗谱第三页先侯爷手训明载：凡宗庙大祭，若袭爵家主公干迟至，主香须待嫡妻或嫡长子女代敬于主炉左侧，以示尊位虚悬；旁支庶脉擅代主祭者，视同僭越宗祧。」

大族老戴上水晶叆叇核完墨迹，重重一顿拐杖：「确系老侯爷手谕！大房主君不过暂迟，岂容二房越俎代庖？沈彦，退回东侧次席！」

沈彦伸在半空的手僵住，满面通红。二房太太没料到她早备了宗谱原册，找不到半句反驳凭据，只得狠扯儿子袖子退阶。

沈知微从容接香，依祖训敬置主炉左侧虚位，既保大房名分又赢满堂宗老颔首。礼成刚退廊下，二房小厮却慌张跑来凑在二房太太耳边低语两句——她猛然抬头望向沈知微，眼里第一次浮出真正惊惧。`,
        failureExample: {
          badOutput: '沈知微威风凛凛霸气侧漏，直接揭穿二房老爷昨晚其实已备好向礼部递呈的请立嗣子折子草稿。',
          failureReason: '命中禁词并泄露嫡女无从得知的草稿机密。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-07',
        title: '田庄管事假灾报当堂露馅',
        sceneType: '查账立威',
        changeChain: '城南田庄庄头哭诉今秋大旱颗粒无收要减免八成租子，嫡女当堂命人端出他今晨进城顺路卖给茶楼的新谷样品，连人带契当场撤换',
        beliefBoundary: {
          knows: ['城南今年夏末曾降三场透雨，邻县粮价不升反跌', '庄头今晨在西市粮行露过面'],
          unknown: ['庄头把私吞的三百石官粮藏在了亲家村的旧砖窑里', '庄头的儿子已托人去二房门下求庇护'],
        },
        expectedFirstSentence: '庄头胡贵刚在青砖地上磕出响头哭喊「南庄颗粒无收」，沈知微便示意青竹掀开案角青布，露出一小碗颗粒饱满、带着新稻清香的早粳米。',
        expectedTraits: ['农桑粮价细节扎实', '拿实证不听哭诉', '雷厉风行换管事'],
        forbiddenWords: ['哭爹喊娘', '痛快淋漓'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `庄头胡贵刚在青砖地上磕出响头哭喊「南庄颗粒无收」，沈知微便示意青竹掀开案角青布，露出一小碗颗粒饱满、带着新稻清香的早粳米。

廊下立着其余六处田庄管事，俱在观望。胡贵眼皮一跳，仍哭求：「大小姐明鉴，南庄七月大旱，禾苗枯死大半，实在缴不起五百石租子，求减免八成！」

「七月大旱？」沈知微翻开素蓝小册，声调平缓，「顺天府晴雨录记着，七月初四、十九与八月初二，城南连降三场透雨。同在南郊的永昌伯府田庄亩产反增一成，西市新米跌回一两一石。老天爷单单绕开咱们三百亩良田不下雨？」

胡贵喉结微动，强辩道：「南庄坡高存不住水……」

「坡高存不住水，倒存得住今晨寅时送进西市德丰粮行的三十车新稻？」沈知微将一张红印过秤底联轻拍案上，「先母陪嫁绸庄就在德丰粮行斜对面。胡庄头亲自押车谈价，粮行掌柜顺手赠了这一碗新米尝鲜。你瞧瞧，认得么？」

廊下六名庄头齐齐垂首，大气不敢喘。胡贵面如土灰，瘫跪在地。

「革去胡贵庄头之职，追缴五百石全租，缺一石折银拿他自家田宅抵扣，立刻封账。」沈知微合册扫过廊下，「余下六处庄账若有写错字的，今夜子时前领回重抄，明早辰时再呈。」

众管事应诺散去，最末一人出门时却紧盯着那本晴雨录，转身快步拐向了二房院墙。`,
        failureExample: {
          badOutput: '胡贵哭爹喊娘，这一幕真是痛快淋漓，沈知微顺势指出庄头把私吞的三百石官粮藏在了亲家村的旧砖窑里。',
          failureReason: '命中禁词并越权泄露出嫡女并未查明的藏粮地。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-08',
        title: '一盏少放陈皮的茶验出内鬼',
        sceneType: '清理内宅',
        changeChain: '清晖院消息屡屡外泄，嫡女故意在两位贴身大丫鬟面前分别说出两套不同赴宴衣色，并留心到某丫鬟泡茶时忘了放自己最爱的陈皮，借机不动声色将人调出贴身侍奉',
        beliefBoundary: {
          knows: ['自己给琥珀说的是穿竹青襦裙，给翡翠说的是穿浅杏比甲', '今日午后荣寿堂传出话来刚好提到了竹青衣色'],
          unknown: ['琥珀是因为亲弟弟在赌坊欠了三十两银子才被迫替二房传话', '二房还另安插了一名扫地粗使小丫鬟在院外'],
        },
        expectedFirstSentence: '茶盏刚搁到案上，沈知微掀开盖子闻见一股单薄的清苦，便抬眼静静看向垂手立在灯影里的琥珀。',
        expectedTraits: ['细节试探密不透风', '发落留余地显城府', '不喊不骂压迫感极强'],
        forbiddenWords: ['勃然大怒', '怒不可遏'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `茶盏刚搁到案上，沈知微掀开盖子闻见一股单薄的清苦，便抬眼静静看向垂手立在灯影里的琥珀。

「今日怎的忘了加那一小片老陈皮？」她声音依旧温软，像寻常闲话。

琥珀手指猛地一颤，急忙俯身去端茶碗：「奴婢该死，方才灶上水沸得急，竟一时糊涂忘拿罐子了，奴婢这就去重泡！」

「不必了，清茶败火，喝一口也挺好。」沈知微按住她的手背，掌心微凉，却压得琥珀动弹不得，「说起来，我昨儿傍晚只同你一个人提过，明日去长公主府赏梅想穿那身竹青绣兰襦裙。怎么今早荣寿堂里，三妹妹便恰好也赶着改了一身竹青滚边的斗篷，还笑着问我明日是不是撞了色？」

琥珀脸色刹那间褪尽血色，扑通一声跪倒在厚毡上，嘴唇发抖却一时编不出圆谎。清晖院一共只有青竹与琥珀两名贴身大丫鬟，青竹听到的版本是浅杏比甲，唯有琥珀听见的是竹青襦裙。

沈知微松开手，坐回圈椅里慢慢转着茶盖，并没有叫婆子来捆人，也没有扬声惊动外间：「你在我身边伺候了四年，平日手脚勤快，从不曾忘过陈皮。今日心神不宁到连茶都泡错，想来外头催你递话的人，逼得挺紧。」

琥珀泪珠滚下来，低头死死咬着唇不敢出声。

「我念旧情，今日不打你板子，也不发卖你出府。」沈知微把那盏冷掉的清茶推远半寸，「明早起，你挪去针线房清点绫罗，月例照旧，只是往后不必再进清晖院内室了。至于你欠了谁的债、应了谁的话——自己想清楚，留在侯府当个安分匠人，还是把命交到把你当棋子使的人手里。」

琥珀叩头如捣蒜，临退到门帘外时，忽然回身从袖底摸出一枚压皱的青铜小牌，无声放在了门槛内侧的暗影里。`,
        failureExample: {
          badOutput: '沈知微勃然大怒、怒不可遏，一语道破琥珀是因为亲弟弟在赌坊欠了三十两银子才被迫替二房传话。',
          failureReason: '命中禁词、破坏留白克制风格并泄露出未知内情。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc03-gc-09',
        title: '寿宴献缺页古画暗递求援',
        sceneType: '密信传讯',
        changeChain: '侯府被外戚暗中施压联姻，嫡女借昭宁长公主寿辰呈上一卷故意少了一页题跋的先朝山水图，借画中典故向长公主递出求护暗号',
        beliefBoundary: {
          knows: ['昭宁长公主最爱先朝画师顾氏孤本，且熟知其题跋典故', '外戚周家派了眼线在寿宴厅外盯梢'],
          unknown: ['长公主其实早在半月前便从御史台听闻周家盐引亏空风声', '周家世子正打算宴后直接向侯爷提亲'],
        },
        expectedFirstSentence: '礼官唱名展开那卷《秋江孤舟图》时，满厅贺客皆赞墨韵苍劲，唯有主位上的昭宁长公主指尖停在了卷尾空荡荡的题跋处。',
        expectedTraits: ['典故留白含蓄高级', '双方心照不宣对答', '一纸破外戚逼婚'],
        forbiddenWords: ['心有灵犀', '拍案叫绝'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `礼官唱名展开那卷《秋江孤舟图》时，满厅贺客皆赞墨韵苍劲，唯有主位上的昭宁长公主指尖停在了卷尾空荡荡的题跋处。

长公主抬眸看向阶下端立的沈知微，似笑非笑：「沈姑娘好雅兴。只是本宫记得，顾老先生这幅孤本卷尾原题着『孤舟不系权门缆，愿借清风渡晚潮』。怎的不见了？」

座下周氏几位命妇闻言顿时收笑，警觉望来。

沈知微垂眸屈膝，声线清静：「殿下好眼力。原跋纸脆墨残，臣女不敢以残页冲撞千秋大寿，先请老匠人托裱。只是匠人言道，旧纸脆弱，须借清静暖阁阴干十日，若被外间燥风硬吹，只怕整卷孤本脆裂成灰。」

话中无一字提退婚，却将侯府受外戚逼迫的险境托得透彻。懂画者明了她在求护，外人只当讨教装裱，抓不住半点把柄。

长公主凝视她三息，轻笑搁下玉如意：「稀世孤本断不能叫俗风糟践。本宫藏书阁正缺懂装裱的清静姑娘。明日便下帖子给老夫人，借沈大姑娘来府上小住一月吧。」

满席宾客俱惊。得长公主亲口留居，既挡掉了周家逼婚，更在满京勋贵眼前盖下宗室护持的明印。周家老太太捏紧茶盏正欲寒暄试探，殿外却高声通传：宫中内侍携圣上亲赐寿礼，提前半个时辰到了府门。`,
        failureExample: {
          badOutput: '长公主拍案叫绝，两人心有灵犀，沈知微明白长公主其实早在半月前便从御史台听闻周家盐引亏空风声。',
          failureReason: '命中禁词并泄露嫡女无从知晓的长公主线报。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-10',
        title: '书房外递盐商欠条改写外院亲事',
        sceneType: '内外联动',
        changeChain: '父亲打算为填补外院亏空把嫡女许配给劣迹盐商之子，嫡女在书房门外奉参汤时顺手压下一张对方已被户部追缴罚银的抄报，令父亲当场推翻婚议',
        beliefBoundary: {
          knows: ['户部昨日刚张榜追缴两淮三家盐商旧年税银', '父亲最在乎靖安侯府爵位不被牵连'],
          unknown: ['促成这门亲事的媒人私下收了盐商五百两谢礼', '二房其实巴不得长房结这门惹祸亲事'],
        },
        expectedFirstSentence: '靖安侯刚提笔要在议亲红帖上落庚字，门外传来轻叩，沈知微端着一盅人参乌鸡汤，把折成方胜的一张户部邸报抄件压在了汤盅托盘底下。',
        expectedTraits: ['不哭不闹直击父亲利害', '父女对弈克制冷峻', '扭转婚事干净利落'],
        forbiddenWords: ['大逆不道', '泪如雨下'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `靖安侯刚提笔要在议亲红帖上落庚字，门外传来轻叩，沈知微端着一盅人参乌鸡汤，把折成方胜的一张户部邸报抄件压在了汤盅托盘底下。

外书房烛火摇曳。靖安侯皱眉不抬眼：「外院议事，内眷无召不得入内。放门口让长随端进来。」

「女儿止步门槛外。」沈知微稳停在青石阶外半步，将托盘交予小厮，「听闻父亲连日劳神，特炖了参汤。盘底压着绸庄掌柜誊来的一张昨日户部税榜抄录，里头恰有江南孙氏盐号字号，女儿不敢私议外务，原封呈父过目。」

靖安侯漫不经心瞥过墨字，手里的狼毫竟啪地坠下一团浓墨，正好砸毁尚未落款的红帖。

抄报写得明白：户部清查旧年私盐引账，孙家牵涉其中，限两月补罚银八万两，逾期抄没并连坐保人。孙家急拿五万两聘礼求娶勋贵嫡女，实是想拉靖安侯府替自家挡灾。

书房死寂十息。靖安侯抬眸透过雕花门扇审视女儿：「你倒比外院幕僚消息灵通。」

「先母铺面与江南绸商素有往来，顺耳听见实话，怕侯府清誉受累。」沈知微不居功亦不质问，「红帖既沾了墨，女儿替父亲拿去烧了？」

靖安侯盯着那团墨渍良久，沉声道：「烧吧。」

沈知微福身退至垂花门，迎面撞见提食盒赶来的继母周氏——周氏看见她手里撕成两半的红帖边角，脚步骤然钉死。`,
        failureExample: {
          badOutput: '沈知微泪如雨下痛斥父亲大逆不道，还说出促成这门亲事的媒人私下收了盐商五百两谢礼。',
          failureReason: '命中禁词、违背克制风格并泄露未知媒人受贿秘密。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc03-gc-11',
        title: '请来女医验药渣破装病局',
        sceneType: '反制诡计',
        changeChain: '姨娘假称中毒卧床企图栽赃嫡女送去的燕窝，嫡女不等对方发难，直接拿着侯府拜帖请来宫中退职女医当众查验药渣，反验出姨娘自己服了微寒泻药',
        beliefBoundary: {
          knows: ['自己送去的官燕经由荣寿堂小厨房公锅炖煮且留有底样', '宫中退职林女医素来铁面无私'],
          unknown: ['出这个苦肉计主意的是姨娘娘家嫂子', '燕窝空碗其实早已被姨娘心腹丫鬟悄悄刷净'],
        },
        expectedFirstSentence: '海棠轩里刚传出「姨娘喝了大小姐送的燕窝腹痛不止」的哭喊，沈知微已经陪着拎青布药箱的林女医踏进了院门。',
        expectedTraits: ['反手快准稳', '医理器物合时代', '堵死苦肉计退路'],
        forbiddenWords: ['自食恶果', '恶毒妇人'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `海棠轩里刚传出「姨娘喝了大小姐送的燕窝腹痛不止」的哭喊，沈知微已经陪着拎青布药箱的林女医踏进了院门。

柳姨娘半靠锦被面色发白，见女医入内眼皮一跳，急忙掩脸推辞：「大小姐何必劳师动众……许是妾身福薄受不住官燕。」

「那怎么行。」沈知微转对闻讯赶来的老夫人福礼，「祖母，官燕是辰时大厨房同一盅炖出分食的，关乎祖母与满府安危。孙女特请尚药局退职的林女医详诊，给姨娘一个公道。」

林女医径直搭脉半刻，微蹙眉峰，起身走向小炭炉，拿银匙拨开倾在炉灰边的残汤渣。

「启禀老夫人。」林女医清声禀报，「姨娘脉象浮滑微虚，并非中毒，乃空腹服了过量生大黄与番泻叶所致急泻。残渣里确混着两片生大黄碎叶——与性温官燕毫无干系。」

老夫人佛珠骤停。床边抹泪的沈知瑶猛然回头看向生母，血色尽褪。柳姨娘张口结舌，万料不到大厨房留了公锅底样，更料不到对方半刻钟便请来铁面女医。

老夫人合眼，声冷如霜：「既是海棠轩胡乱熬药惊扰尊长，罚柳姨娘禁足三月抄经，煎药丫鬟全数发去庄子。」

一场死局反叫海棠轩折了羽翼。送林女医出二门时，女医忽压低嗓音道：「大小姐，老身方才另摸出一桩事——若非这副泻药伤了底气，柳姨娘前月原是有喜信兆头的。」`,
        failureExample: {
          badOutput: '这个恶毒妇人终于自食恶果，沈知微当众戳穿出这个苦肉计主意的是姨娘娘家嫂子。',
          failureReason: '命中禁词并越权泄露嫡女并未查明的背后出谋者。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-12',
        title: '行宫夜查留半步换得暗中投诚',
        sceneType: '收服筹码',
        changeChain: '行宫夜宴失窃御赐玉佩，嫡女在更衣暖阁屏风后先一步发现正准备偷偷放回赃物的宫婢，却故意挡住巡查女官视线替她遮掩半息，换得宫婢吐露幕后指使',
        beliefBoundary: {
          knows: ['巡查女官的灯笼离西厢门口只剩十步', '屏风后宫婢手里攥着的正是失窃玉佩的鎏金穗子'],
          unknown: ['这名宫婢原是尚宫局掌事女官的远房表妹', '玉佩背后刻的其实不是失主名讳而是前朝旧款'],
        },
        expectedFirstSentence: '窗纸外灯笼亮成一排，沈知微绕过雕花屏风拿披风时，鞋尖恰好踢到一只藏在熏笼阴影里、发抖不止的绣花鞋。',
        expectedTraits: ['危局下极快权衡利弊', '以恩威并施收拢暗线', '张力拉到极致'],
        forbiddenWords: ['圣母心', '感激涕零'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `窗纸外灯笼亮成一排，沈知微绕过雕花屏风拿披风时，鞋尖恰好踢到一只藏在熏笼阴影里、发抖不止的绣花鞋。

屏风后蜷着一名淡绿衣宫婢，右手紧攥着半截鎏金丝穗——正是澄心水阁报失的御赐白玉佩。门外已传来掌事女官清冷问话：「西厢可是沈大姑娘？奉太后谕旨例行查验，请开扉。」

此刻扬声拿贼，顶多打死个替死鬼，幕后之人却能抽身干净。沈知微扫过宫婢袖口一抹陌生紫檀香灰，立刻改了主意。

「女官请进，臣女刚系好披风。」她朗声应答，垂手将宽大月白狐裘往屏风侧后一搭，严严盖住那只绿鞋尖，声音低如蚊蚋，「玉佩塞进熏笼炭灰底。想活命，半刻后去翠微假山石凳见我。」

门开灯亮，女官查验无异后领侍卫转向别厢。脚步刚远，宫婢瘫软跪地，面无人色。

沈知微抽帕慢擦指尖香灰：「我保你今夜免背盗御物死罪，却不做善事。谁指使你把玉佩往我披风夹层塞的？」

宫婢颤抖良久，从怀中摸出一张折成三角的素白花笺双手奉上：「奴婢不敢瞒……是陪驾的周家二夫人身边的妈妈，拿我弟弟身契逼我干的！她说只要今夜拖您下水，明早便会在太后跟前……」

话音未落，九曲木桥上传来急促靴声，巡夜禁军竟折返回了听荷西厢外廊。`,
        failureExample: {
          badOutput: '沈知微圣母心泛滥救了她，宫婢感激涕零，并说自己原是尚宫局掌事女官的远房表妹。',
          failureReason: '命中现代禁词并泄露出此刻尚未披露的身份隐情。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc03-gc-13',
        title: '嫁妆单重核揪出暗换抄本',
        sceneType: '物证对质',
        changeChain: '筹备嫁妆清点旧契时，嫡女发现先母陪嫁的西市绸庄地契纸质过新且官印缺角，当众要求库房对簿原始红契存根，揭穿继母私换抄本企图侵吞',
        beliefBoundary: {
          knows: ['先母原契是十五年前户部所颁桑皮官纸，印泥沉暗', '眼前这张地契用的是近两年才流行的竹纸'],
          unknown: ['真正的桑皮原契已被继母典押在永兴票号换了三千两银子', '绸庄老掌柜此刻正捧着备份租契候在侯府大门外'],
        },
        expectedFirstSentence: '指腹摩挲过绸庄地契脆薄的纸边，沈知微没有签字画押，只把那张纸对着雕花明瓦窗举高了半寸。',
        expectedTraits: ['古纸官印考据精致', '清点嫁妆步步紧逼', '利益落点极其扎实'],
        forbiddenWords: ['假冒伪劣', '当场暴怒'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `指腹摩挲过绸庄地契脆薄的纸边，沈知微没有签字画押，只把那张纸对着雕花明瓦窗举高了半寸。

堂上摆开三张长案，继母周氏带着陪房妈妈立在一侧催促：「知微，你先母十二处田产铺面都在匣里点齐了，快按指印，我也好向老夫人复命。」

日光透过明瓦照出纸背清晰的竹帘横纹。沈知微放下纸页，声线清淡：「母亲，先母出嫁在永平十一年。大宁律例，永平年间顺天府红契全用徽州桑皮厚纸，无竹帘痕；怎的这张『锦云阁』地契，反倒用了近两年书坊才兴的嫩竹纸？右下角官印偏旁也细了一丝。」

陪房张妈妈忙抢辩：「许是早年虫蛀，去顺天府补办的抄本！大小姐年少不懂文书变通。」

「官府补契须有原业户画押、骑缝存根并批『补领』二字。」沈知微迎上周氏微变的目光，语气仍恭顺，「不如请母亲将十二份地契封匣，女儿明早亲自送顺天府黄册库核验骑缝号。若为真补本，女儿向张妈妈赔礼；若系私伪官契，大宁重罪，女儿也怕连累侯府。」

周氏指尖掐进掌心，强撑体面喝斥张妈妈：「蠢东西！定是你把誊录草契错装正匣！快去我屋里紫檀暗盒抱原契换上！」

张妈妈双腿发软连滚带爬跑出去。沈知微端盏轻抿——若暗盒里真有原契，张妈妈方才绝不会露出那副绝望神色。`,
        failureExample: {
          badOutput: '沈知微当场暴怒痛斥假冒伪劣，直接揭发真正的桑皮原契已被继母典押在永兴票号换了三千两银子。',
          failureReason: '命中现代禁词并泄露嫡女无从知晓的票号典押事实。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-14',
        title: '端午素粽定各院主仆新风向',
        sceneType: '赏罚信号',
        changeChain: '端午节老夫人按例给各院分赐五色粽匣，嫡女盒底比往年多出一只白米素粽和一把五彩丝绒长命缕，庶妹则少了一碟冰碗，满府管事瞬间看懂风向逆转',
        beliefBoundary: {
          knows: ['白米素粽配长命缕是老夫人只给心腹继承人的旧例', '各院领赏的丫鬟都在荣寿堂檐下排队候着'],
          unknown: ['老夫人昨夜刚听周嬷嬷完整汇报完南庄查账与长公主留居之事', '海棠轩的冰例其实是被周嬷嬷故意压后半个时辰才发'],
        },
        expectedFirstSentence: '端午辰时刚过，周嬷嬷亲手捧着朱漆描金提盒踏进清晖院，当着各院领节礼丫鬟的面，把盒底那只系着五彩丝绳的白米素粽摆上了正中案头。',
        expectedTraits: ['以节礼细微差别写权力转向', '风向变化无声而剧烈', '余韵深远'],
        forbiddenWords: ['扬眉吐气', '风光无限'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `端午辰时刚过，周嬷嬷亲手捧着朱漆描金提盒踏进清晖院，当着各院领节礼丫鬟的面，把盒底那只系着五彩丝绳的白米素粽摆上了正中案头。

檐下候着领雄黄酒的十几个院落管事娘子眼睛齐刷刷亮了一瞬。谁都记得侯府老例：逢端午重阳，各房按品级分领甜咸粽匣，唯独荣寿堂老夫人亲手包的那一只白米素粽，连同五色长命缕，往年只赐给当年最得看重、预备委以重任的小辈。前两年先夫人去后一直空悬，今日却稳稳落在了清晖院。

「老夫人说了，大小姐近日协理长公主府藏书辛苦，素粽清淡养胃，特嘱老奴亲送过来。」周嬷嬷笑纹舒展，话音不高却足够廊下人人听清，「顺带捎句话，明早辰时请安后，大小姐留步一刻，老夫人有本旧年大账想同您商议。」

青竹连忙奉上早已备好的红封谢赏。廊外另一边，海棠轩来领节礼的小丫鬟端着轻了一截的竹篮站在一旁，眼巴巴看着冰窖送来的头茬冰盆全数先抬进了清晖院，连一句话也不敢问，低着头匆匆溜出了月洞门。

不出半个时辰，清晖院门槛几乎被踩平——昨日还推说身子不适的针线房掌事、管车马的田管事，竟纷纷提着应景艾草香囊赶来请安问好，口口声声皆称「大小姐万安」。

沈知微只隔着珠帘见了两人，其余一律让青竹记下名帖礼貌辞回。她拎起那只温热的白米素粽解开五彩绳，看着窗外骤然殷勤起来的院落人影，神色却比冬月遭冷落时更沉静三分：「风向转得越快，底下人藏得越深。把刚才头三个赶来表忠心的管事名字记下来——去岁冬月，他们三个可全是替王妈妈作保的人。」`,
        failureExample: {
          badOutput: '沈知微终于扬眉吐气风光无限，她清楚老夫人昨夜刚听周嬷嬷完整汇报完南庄查账与长公主留居之事。',
          failureReason: '命中禁词并越权泄露嫡女未在场的荣寿堂夜谈内容。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-15',
        title: '宫赐步摇顺手转赠庶妹背刺耳目',
        sceneType: '以退为进',
        changeChain: '宫中女官传太后恩赏赐下素玉簪与鎏金步摇各一支，嫡女自留素玉簪，当众笑将最惹眼的鎏金步摇让给庶妹佩戴，借此避开宫中派系嫉恨',
        beliefBoundary: {
          knows: ['鎏金凤凰步摇形制偏华丽，非未出阁贵女寻常宜戴之物', '今日传旨女官出身与外戚周家素有旧交'],
          unknown: ['这支鎏金步摇本就是周家托宫人故意掺进赏单试探沈知微是否僭越的', '太后真正亲手挑出来的只有那支素玉云簪'],
        },
        expectedFirstSentence: '红绒锦托捧到眼前，左边是素净羊脂玉云簪，右边是一支雕工繁复、几乎逾制的鎏金衔珠步摇，沈知微只看了一眼，便先伸手拈起了素玉簪。',
        expectedTraits: ['避险敏锐如狐', '借礼让避开逾制陷阱', '不动声色转移视线'],
        forbiddenWords: ['慧眼如炬', '阴险毒辣'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `红绒锦托捧到眼前，左边是素净羊脂玉云簪，右边是一支雕工繁复、几乎逾制的鎏金衔珠步摇，沈知微只看了一眼，便先伸手拈起了素玉簪。

传旨的崔女官垂眸浅笑：「沈大姑娘，右边这支内造局新样步摇珠穗攒金，满京贵女求都求不来，姑娘怎倒挑了素净的？」

「女官说笑。」沈知微双手奉玉簪抵额谢恩，谦谨无瑕，「玉簪端方，正合臣女读书抄经；至于这支步摇，金珠璀璨实在太过华贵，臣女福薄不敢僭戴。不如敬收供匣珍藏，偶逢家宴借明艳的三妹妹试赏，岂不更显太后恩典？」

一句话既不敢违逆转赠御赐，又抢先点明「华贵不敢僭戴、收匣敬奉」，硬把这支形制逼近宗妇礼仪、戴出门便会招来御史参劾的毒步摇压进匣底。

沈知瑶原本眼热，刚要说「戴出去才体面」，却被沈知微轻按手腕微笑补了一句：「妹妹说是么？御赐重器，原断不可拿去街市招摇。」

崔女官眼底试探笑意收敛，拱手辞行：「大姑娘知礼守度，老奴必如实回禀太后。」

送走宫驾，老夫人长吁一口气，沉脸合上金步摇暗盒：「好险。方才你若当场插鬓，明日早朝便有人参侯府目无尊卑。」

沈知微抚着微凉玉簪轻声道：「祖母，连宫赐单都能被人掺进一支逾制金钗，府里外院，怕是有大风波要起了。」`,
        failureExample: {
          badOutput: '沈知微慧眼如炬，识破周家阴险毒辣，直接指出这支鎏金步摇本就是周家托宫人故意掺进赏单试探的。',
          failureReason: '命中禁词并泄露嫡女尚未证实的宫中掺单幕后真相。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-16',
        title: '夜审门房套出三更马车名帖',
        sceneType: '暗线追查',
        changeChain: '后角门值夜小厮隐瞒昨晚三更有人私会外客，嫡女只拿出一双带泥的青布快靴和半块碎铜车铃，小厮心虚之下交出了夹在门缝里的陌生拜帖',
        beliefBoundary: {
          knows: ['昨晚子夜下过一阵细雨，后角门青石板留有双轮铁箍车辙', '值夜小厮今早换了双干鞋却忘了洗门口溅泥的灯笼杆'],
          unknown: ['来访的马车里坐的是永兴票号的大东家', '继母周氏已在房中把借据烧掉了原页'],
        },
        expectedFirstSentence: '门房小厮刚赌咒发誓说昨晚亥时一过便落了铁锁，沈知微便把半枚沾着红泥的碎铜车铃轻放在了炭盆边的石墩上。',
        expectedTraits: ['审讯克制重物证', '车辙泥土细节可信', '挖出关键外部线索'],
        forbiddenWords: ['魂飞魄散', '严刑拷打'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `门房小厮刚赌咒发誓说昨晚亥时一过便落了铁锁，沈知微便把半枚沾着红泥的碎铜车铃轻放在了炭盆边的石墩上。

后院角门灯火昏黄，雨气未散。小厮林顺盯着那半片铜铃，喉头一紧，仍硬撑着磕头：「大小姐明鉴，许是白日里送菜车的车夫掉的，小人昨夜真睡死在门房里，半点动静没听见。」

「白日里送菜的是独轮木推车，哪来的双轮包铁马车？」沈知微拢着灰鼠皮手炉，语气平缓得像在核对日用炭斤，「今晨卯时雨才停，门外青石板上压出两道极深的双轮辙印，轮距三尺八寸，唯有京城大商号或官家双马青幔车才用这个规制。更巧的是，你值夜提的那盏羊角灯笼底框上，溅了半圈城西护城河岸才有的赤红泥点——白日出太阳，哪里来的新泥？」

林顺额角渗出冷汗，膝盖在湿冷青砖上微微打颤。沈知微没有唤家丁动杖，只慢悠悠对青竹道：「去外院请账房把林顺老娘在西庄佃的那十亩薄田租契取来。他既是睡死了失职，按府规革出宅门便是，顺带把西庄租契也按例收回另佃他人。」

话落到家人活路头上，林顺再也撑不住，膝行两步从棉袄夹层里哆哆嗦嗦摸出一张揉皱的无字素帖，双手高举过头：「大小姐饶命！小人不敢再瞒！昨夜三更确有一辆无徽记的黑顶青幔车停在后巷，车里下来个戴毡帽的账房先生，给了小人五两银子叫通传，张妈妈亲自披着斗篷出来领人进了耳房，临走时那位先生落下了这张盖着暗戳的票号回执单！」

沈知微用银镊夹起那张素白纸角凑近灯光，只见纸底透出一枚极淡的「永兴」双鱼水印。她眼神一凝，指尖缓缓收拢——侯府内院，竟有人半夜把京城放印子钱的票号账房迎进了后角门。`,
        failureExample: {
          badOutput: '林顺魂飞魄散，还没等严刑拷打便招认继母周氏已在房中把借据烧掉了原页。',
          failureReason: '命中禁词并泄露门房小厮与嫡女均不知晓的房内烧据行为。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-17',
        title: '议亲正厅戳破抵押田契聘礼',
        sceneType: '正面交锋',
        changeChain: '世交伯府上门下聘，媒婆吹嘘聘礼单丰厚无比，嫡女当堂验单时轻声问起其中两处庄子的现佃契约，令对方当场露出田产早已抵押给票号的马脚',
        beliefBoundary: {
          knows: ['聘礼单上列着城北两处良田共计四百亩', '那两处庄子三个月前刚在永兴票号门外挂过暗盘转租'],
          unknown: ['伯府世子自己对此事毫不知情，全由他母亲暗中筹措充门面', '靖安侯早已默许沈知微自己拿主意验亲'],
        },
        expectedFirstSentence: '官媒刚把长达三尺的朱红聘礼单高声唱完，满堂宾客正要道贺，沈知微却含笑请青竹奉上茶盏，顺口向男方管事讨看城北两处陪聘良田的现存红契。',
        expectedTraits: ['喜庆正厅里暗雷骤响', '礼貌发问致命一击', '退亲有理有据'],
        forbiddenWords: ['颜面尽失', '狗急跳墙'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `官媒刚把长达三尺的朱红聘礼单高声唱完，满堂宾客正要道贺，沈知微却含笑请青竹奉上茶盏，顺口向男方管事讨看城北两处陪聘良田的现存红契。

伯府二太太笑意微滞：「大姑娘精细。婚书未换，红契自然收在府库，哪有头回过礼便抬出来的道理？」

「二太太说的是。」沈知微声调柔婉，将礼单折回第三页递给官媒，「只是听闻城北柳树庄与清河庄，自开春便改由永兴票号管事收租放粮。伯府既以这四百亩上田作聘礼重头，不知官府过户文书上的业户名头，如今写的是伯府，还是永兴票号？」

满厅谈笑骤停，官媒额头见汗。高门结亲最忌拿抵押死产充聘礼；伯府本图吞下沈知微丰厚陪嫁填窟窿，却料不到深闺嫡女竟连田庄现收租管事都查清了。

二太太脸皮青白，干笑圆场：「许是庄头私下短借周转，大姑娘听岔了风声。百年世交，何必计较这点虚实？」

上首拨珠的老夫人缓缓睁目，将青瓷茶盖清脆一扣：「若只几百亩田，侯府不缺。可结亲结的是诚意，连聘礼单都夹着抵产，老婆子不敢把孙女交托。官媒，把十六抬彩礼原样点清抬回伯府，今日权当两家喝了盏春茶。」

彩礼原路抬出正门，全府皆知嫡女亲事无人敢再敷衍。刚送走官媒，门房又急递进一张墨底素笺——昭宁长公主府长史亲自登门，请老夫人与大小姐移步密谈。`,
        failureExample: {
          badOutput: '伯府二太太颜面尽失差点狗急跳墙，沈知微其实还知道伯府世子自己对此事毫不知情。',
          failureReason: '命中禁词并泄露出嫡女无从知晓的伯府内情。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc03-gc-18',
        title: '宗族长老会亮遗嘱收回中馈',
        sceneType: '终局夺权',
        changeChain: '年终宗族合账会上继母挪用嫁妆典押与炭账亏空并案爆发，嫡女当着宗族长老与父亲的面请出先侯爷封缄的产业附页，名正言顺收回中馈总权',
        beliefBoundary: {
          knows: ['先侯爷遗嘱附页明文规定原配嫁妆须由嫡女成年后独立执掌', '永兴票号的典押存根抄件已在自己袖中'],
          unknown: ['靖安侯其实在来宗族堂之前已提前派人暗中替周氏垫还了一小半散债以保颜面', '庶妹此刻正在门外走廊偷听动静'],
        },
        expectedFirstSentence: '宗族大堂里算盘声刚停，大族老沉脸拍案问责今年府中六千两亏空时，沈知微缓步出列，双手奉上那卷火漆完好的先侯爷遗嘱附页。',
        expectedTraits: ['权力大逆转凭据如山', '兼顾宗族体面不毁门庭', '古风权谋高潮'],
        forbiddenWords: ['大快人心', '彻底完蛋'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `宗族大堂里算盘声刚停，大族老沉脸拍案问责今年府中六千两亏空时，沈知微缓步出列，双手奉上那卷火漆完好的先侯爷遗嘱附页。

堂下跪着脸色惨白的张妈妈与王妈妈，继母周氏攥帕死咬「全是奴婢私瞒」。大族老验过先侯爷火漆，拆封朗诵：「长房原配林氏陪嫁永不入公抵债，嫡女及笄自主清点；后入主母擅典擅挪者，立削中馈权柄，交老夫人与嫡女共理，移居西院静修。」

满堂宗老皆震。周氏发颤反驳：「一纸旧书安能污蔑继母？」

「火漆乃先祖亲封，宗正司尚留副契可查。」沈知微平声取出永兴票号典押存根抄件递予父亲与老夫人，「锦云阁原契九月十七由张妈妈持母亲私印典银三千两。女儿已用绸庄盈余自行赎回原契，未惊官府，保住了侯府体面。只是这中馈重任，母亲身子倦乏，怕是难再操劳了。」

铁证如山又自掏盈余保住门面，靖安侯欲护短亦无辞可辩。

老夫人自袖中请出从未示人的乌木总牌，连同收回的红漆对牌一并推至沈知微面前：「祖训实据俱在。自今日起，周氏移居西侧静院养病，侯府内外中馈双牌，全归沈知微执掌。」

周氏颓然跌回椅背。沈知微刚接双牌，门廊外骤响瓷盏碎裂声——候在外头的沈知瑶正失魂落魄地倒退半步。`,
        failureExample: {
          badOutput: '周氏彻底完蛋真是大快人心，沈知微早已知道庶妹此刻正在门外走廊偷听动静。',
          failureReason: '命中禁词并越权写出堂内嫡女尚未看到的门外人物。',
          violates: 'belief_leak',
        },
      },
      {
        id: 'dlc03-gc-19',
        title: '雪夜海棠轩定契换账',
        sceneType: '对手交易',
        changeChain: '继母失势后庶妹因生母私放印子钱面临被发落去乡下庄子的绝境，雪夜登门求情，嫡女不讲空洞宽恕，开出交出外院暗账换取保她体面出嫁的实利契约',
        beliefBoundary: {
          knows: ['海棠轩生母柳姨娘手里留有帮继母经手外债的半册私账', '沈知瑶最怕沦落乡下庄子毁了一生'],
          unknown: ['柳姨娘已经悄悄把那半册账藏在了佛龛莲座底下', '京城翰林院一位清贫进士其实曾托媒人打听过沈知瑶'],
        },
        expectedFirstSentence: '大雪压弯廊前海棠枝时，沈知瑶披着素白斗篷独自跪在了清晖院青石阶上，怀里死死护着一只乌漆小匣。',
        expectedTraits: ['清醒的利益交换不圣母', '宿敌对坐张力十足', '人物弧光立体动人'],
        forbiddenWords: ['冰释前嫌', '痛哭流涕'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `大雪压弯廊前海棠枝时，沈知瑶披着素白斗篷独自跪在了清晖院青石阶上，怀里死死护着一只乌漆小匣。

进屋后，她褪去石榴红锦衣与步摇，站在炭盆三步外，眼神反倒静了：「长姐如今掌了双牌，外头都在传，明日便要把我母女发去庄子。」

「印子钱牵涉永兴票号，按家法送去庄子已算宽容。」沈知微拨动银匙理灰，「你冒雪登门，应不是单来求善心的。」

沈知瑶将乌漆小匣放上案角，仍按着匣盖：「高门里无白给的情分。周氏倒了，可她与盐商、二房往来的暗账未清。我姨娘当年替她跑腿，私留了一本抄折防身。只要长姐保我姨娘留府安老，替我备份干净嫁妆许一门清白人家，这匣子今夜归长姐。」

炭块噼啪轻响。沈知微看着眼前终于拿筹码而非哭闹议价的庶妹，神色微缓，提笔立据盖下朱砂私章：「其一，你姨娘移居后园静院颐养，月例照旧；其二，开春替你择家风清正的举子，嫁妆按庶女头等另添两间铺契风光送嫁。唯有一条——往后绝不可再碰外院私账。」

沈知瑶阅罢字据，忍泪松手推匣：「一言为定。这一回我输得心服。」

沈知微掀匣扫过暗账，目光却骤定在末页——收下两千两银子的落款名讳，竟是朝中弹劾靖安侯最狠的那位御史门生。`,
        failureExample: {
          badOutput: '沈知瑶痛哭流涕，姐妹俩冰释前嫌，她还提到京城翰林院一位清贫进士其实曾托媒人打听过自己。',
          failureReason: '命中禁词、强行狗血和解并泄露未知求亲隐情。',
          violates: 'forbidden_word',
        },
      },
      {
        id: 'dlc03-gc-20',
        title: '春回正厅初掌中馈听回话',
        sceneType: '结局支',
        changeChain: '腊尽春回，嫡女正式以掌家身份坐于荣寿堂下首主理案前，神色淡定听各房管事依次回话，侯府内外井然有序，新局已定',
        beliefBoundary: {
          knows: ['红漆与乌木两枚对牌俱已悬于案侧', '今春田庄与绸庄账目皆已理顺清缴'],
          unknown: ['来年秋闱外院堂兄将意外中榜', '长公主已暗中向圣上保举靖安侯调任闲散清贵之职避开朝堂是非'],
        },
        expectedFirstSentence: '立春头一场暖日照进荣寿堂檐下，沈知微端坐主理长案后，将一红一乌两枚掌家对牌并排搁在青瓷镇纸旁，淡声唤道：「各房管事，按次序进来回话吧。」',
        expectedTraits: ['结局支格局宏阔稳重', '与第一支首尾呼应', '礼制秩序完整收束'],
        forbiddenWords: ['圆满大结局', '人生巅峰'],
        minChars: 300,
        maxChars: 2500,
        referenceOutput: `立春头一场暖日照进荣寿堂檐下，沈知微端坐主理长案后，将一红一乌两枚掌家对牌并排搁在青瓷镇纸旁，淡声唤道：「各房管事，按次序进来回话吧。」

门帘轻掀，六处田庄新任庄头、内院采买与库房管事依着尊卑前后步入厅中，齐齐躬身行礼，再无半分去岁冬月时的敷衍观望。

「启禀大小姐，南庄春耕种子与农具已按新册发讫，这是实收手印底联。」

「回大小姐，西市锦云阁春绸头批货款已入公中明账，余银两千两存票号活兑，凭据俱在。」

沈知微一册册过目，笔下朱批干脆利落，遇虚浮处三言两语点出核改，遇实干者当场批赏春绸与银锞。不过两刻钟，合府上下百余口人的春令调度便落定得清清楚楚。

罗汉榻上，老夫人倚着锦枕悠闲品完一盏新茶，并未多插半句话，只笑着对身旁周嬷嬷点了点头，起身缓步去佛堂礼佛。

送走最后一名回话管事，厅里安静下来。清晖院外的红梅落尽最后一瓣，枝头已抽出极浅的新绿。沈知微合上最后一本春账，指尖拂过温润如旧的红漆与乌木双牌，起身走至朱漆廊柱旁，迎着穿过高墙的明朗春风，神色静定从容。`,
        failureExample: {
          badOutput: '阳光透过窗户洒在走廊上，总而言之沈知微迎来了圆满大结局走上人生巅峰，还知道长公主已暗中向圣上保举靖安侯。',
          failureReason: '以禁用静态句开头，命中现代禁词并泄露未知宫廷动向。',
          violates: 'no_first_sentence_progress',
        },
      },
    ],
  },

  hiddenTropePack: {
    tropePackId: 'dlc03-trope-crimson-palace',
    dlcId: 'dlc-03-crimson-palace',
    exposurePolicy: 'four-modules-only-sealed-internals',
    targetFirstFinishMinutes: 19,
    publicModules: [
      {
        key: '定人',
        title: '定人 · 谁在深宅礼法里执棋',
        subtitle: '确定主角与对手的尊卑名分及当前升降处境',
        options: [
          { optionId: 'ren-di-calm', label: '遭冷落却手握旧账的嫡长女', hint: '仪态无懈可击，静待对手接不住赏赐露馅' },
          { optionId: 'ren-new-bride', label: '初入侯门验嫁妆的新妇主母', hint: '以礼制与官契立威，绝不吞暗亏' },
          { optionId: 'ren-banquet-guest', label: '赴宗室雅集借势破局的清贵闺秀', hint: '在座次与典故间借更高权势护身' },
          { optionId: 'ren-arbiter', label: '临危接掌双牌的冷峻当家人', hint: '赏罚分明，善用实利契约收服暗线' },
        ],
      },
      {
        key: '定场',
        title: '定场 · 哪一处朱墙高院定尊卑',
        subtitle: '锚定古代礼制、座次与耳目边界',
        options: [
          { optionId: 'chang-rongshou', label: '荣寿堂晨昏请安正厅', hint: '满堂管事见证赏罚、茶盏与座次风向' },
          { optionId: 'chang-ledger', label: '烛下库房与年终合账案', hint: '炭火银两、红契桑皮纸与画押对簿' },
          { optionId: 'chang-banquet', label: '长公主梅园雅集与水阁夜宴', hint: '高门舆论场，一言一行直通京中清望' },
          { optionId: 'chang-backgate', label: '雨夜佛堂与后角门暗廊', hint: '香灰蜡泪、车辙泥点与私传密信' },
        ],
      },
      {
        key: '定局',
        title: '定局 · 这一幕如何完成局面反转',
        subtitle: '确保每支皆有清晰可指认的权力升降与凭据',
        options: [
          { optionId: 'ju-reward-trap', label: '表面顺从接冷遇，暗中把烫手赏赐变考卷', hint: '捧杀急功近利者，留待封账收网' },
          { optionId: 'ju-etiquette-counter', label: '借祖制宗谱与孝道反将一军', hint: '用对手最不敢违背的礼法压死刁难' },
          { optionId: 'ju-ledger-proof', label: '亮出晴雨录、官纸纹或女医验渣铁证', hint: '以古制实证当堂击穿假病假账' },
          { optionId: 'ju-mercy-deal', label: '险境留半步生路换取暗线投诚', hint: '不做无谓善人，精准置换更核心把柄' },
        ],
      },
      {
        key: '定钩',
        title: '定钩 · 留给下一回的朱墙暗涌',
        subtitle: '用微小赏罚或门外消息把宅斗推向更深朝局',
        options: [
          { optionId: 'gou-favor-shift', label: '老夫人破例多赏一碟点心或一盏热茶', hint: '无声宣告满府风向悄然松动' },
          { optionId: 'gou-secret-token', label: '门槛暗影里多出一枚票号水印或暗牌', hint: '内宅私怨瞬间牵出外院巨债' },
          { optionId: 'gou-palace-edict', label: '宫中女官或宗室长史突携帖子登门', hint: '更高层权势介入改写原定亲事' },
          { optionId: 'gou-outside-witness', label: '廊柱后或门外传来细微异响', hint: '另一房眼线已将今夜变局看进眼里' },
        ],
      },
    ],
    internalRecipes: [
      {
        recipeId: 'dlc03-recipe-reward-shift',
        matchAxes: {
          dingRen: 'ren-di-calm',
          dingChang: 'chang-rongshou',
          dingJu: 'ju-reward-trap',
          dingGou: 'gou-favor-shift',
          keywords: ['对牌', '老夫人', '庶妹', '请安', '赏赐', '座次'],
        },
        internalWeight: 1.5,
        openingBeatTemplate:
          '{{place}}内请安声齐落一拍，{{role_a}}端正垂手按住袖中{{prop}}，连眉梢都未轻动半寸，便稳稳接住了「{{seed_sentence}}」掷来的明贬暗考。',
        escalationBeatTemplate:
          '满堂耳目皆在等一场失仪争吵，然围绕「{{conflict}}」，主角句句恭顺合礼，反将市价底账、旧年规矩顺水推给得意之人，依着「{{direction}}」悄然把烫手权柄变成了众目睽睽下的考卷。',
        twistBeatTemplate:
          '狠话轻说之下，原本捧场起哄的管事婆子率先变了神色——看似升了位分的人这才发觉，接过手的是填不平的旧亏空，而礼让退后的人反倒站在了居高临下的清白高处。',
        hookBeatTemplate:
          '散席将往{{alt_place}}回转时，{{hook}}不轻不重落定在案头，满屋低垂的眉眼瞬间读懂了尊长心中那杆重新倾斜的秤。',
        candidateDirections: ['温顺接考·捧高对方露破绽', '轻点旧例·当众埋下查账钉子', '不争眼前·暗留尊长好印象'],
        originalityAssertion: '原创古风礼法权衡配方：以赏罚、座次与账目凭据推进宅斗，绝不借鉴任何受版权保护宫斗/宅斗剧人物与桥段。',
      },
      {
        recipeId: 'dlc03-recipe-ledger-reckoning',
        matchAxes: {
          dingRen: 'ren-new-bride',
          dingChang: 'chang-ledger',
          dingJu: 'ju-ledger-proof',
          dingGou: 'gou-secret-token',
          keywords: ['账', '炭', '嫁妆', '地契', '田庄', '药渣'],
        },
        internalWeight: 1.45,
        openingBeatTemplate:
          '烛光在{{place}}案头轻晃，{{role_a}}抬手拂过{{prop}}，不听跪地哭诉，只拿实打实的市价、纸纹与印鉴切入「{{seed_sentence}}」。',
        escalationBeatTemplate:
          '围绕「{{conflict}}」，一番轻声细语的质询步步紧扣大宁律例与侯府祖制；循着「{{direction}}」，假账、陈料与苦肉计在可查验的古制物证面前接连塌方。',
        twistBeatTemplate:
          '人赃俱在却不急于赶尽杀绝，反借保全门第清誉的大义逼得主谋当众吐出原物或交出权柄，一升一降凭据确凿，连偏心之人亦无辞可辩。',
        hookBeatTemplate:
          '正待封匣押往{{alt_place}}入库，{{hook}}却从纸页夹层或门外暗影浮现，直指内宅背后盘根错节的外院暗债。',
        candidateDirections: ['当堂拿证·雷厉撤换立新威', '借公堂律例逼对方吐出原契', '暂留一线·顺藤摸瓜查幕后'],
        originalityAssertion: '原创古代实务查账与本格物证配方，考据自洽、零现代词汇、完全原创。',
      },
      {
        recipeId: 'dlc03-recipe-banquet-leverage',
        matchAxes: {
          dingRen: 'ren-banquet-guest',
          dingChang: 'chang-banquet',
          dingJu: 'ju-etiquette-counter',
          dingGou: 'gou-palace-edict',
          keywords: ['宴', '长公主', '聘礼', '步摇', '古画', '宗谱'],
        },
        internalWeight: 1.4,
        openingBeatTemplate:
          '{{place}}衣香鬓影间暗流涌动，{{role_a}}轻执{{prop}}行止端方，面对「{{seed_sentence}}」设下的羞辱或试探，反以一丝不苟的礼度立稳脚跟。',
        escalationBeatTemplate:
          '京中清望最重风度与典故；围绕「{{conflict}}」，三言两语借画寓意、借孝立身，沿着「{{direction}}」不争一口闲气，反将更高位阶的尊长与舆论拉成了自己的护身符。',
        twistBeatTemplate:
          '原先等着看笑话的众贵女与设局之人猝不及防，眼睁睁见座次易位、恩典改向，原本逼人的算计反倒烧回设局者自己袖边。',
        hookBeatTemplate:
          '筵席将散、车驾备于{{alt_place}}之际，{{hook}}骤然而至，把一桩内宅交锋正式推进了京城权贵棋局。',
        candidateDirections: ['借典递信·得宗室明印护持', '避重就轻·巧辞逾制毒赏赐', '以祖训宗谱压服旁支僭越'],
        originalityAssertion: '原创京城雅集与礼法反制配方，聚焦含蓄留白与尊卑流动，原创合规。',
      },
      {
        recipeId: 'dlc03-recipe-night-pact',
        matchAxes: {
          dingRen: 'ren-arbiter',
          dingChang: 'chang-backgate',
          dingJu: 'ju-mercy-deal',
          dingGou: 'gou-outside-witness',
          keywords: ['夜', '佛堂', '角门', '行宫', '密', '契约'],
        },
        internalWeight: 1.35,
        openingBeatTemplate:
          '夜露微寒的{{place}}里，{{role_a}}借着微光辨清{{prop}}上的细微痕迹，抢在巡查灯笼抵达之前截住了「{{seed_sentence}}」的关键破口。',
        escalationBeatTemplate:
          '此处容不得妇人之仁，围绕「{{conflict}}」，冷静掂量抓小卒与挖大鱼的轻重；按「{{direction}}」，留给绝境之人半步体面活路，稳稳换回足以反制幕后主谋的要害实据。',
        twistBeatTemplate:
          '白纸黑字落下私章的刹那，昔日针锋相对的对手化作审慎同盟，而匣中翻出的那一页署名却赫然牵连出意想不到的朝堂劲敌。',
        hookBeatTemplate:
          '掩好门扉欲回{{alt_place}}安歇，{{hook}}打破了庭院深沉的静寂，预示着真正的暴风雪才刚刚叩响朱漆大门。',
        candidateDirections: ['恩威并施·留人活口换实据', '立契画押·收编宿敌拆对手后路', '不动声色·借巡夜灯影反设套'],
        originalityAssertion: '原创深宅暗夜查证与实利结盟配方，坚持清醒权衡不降智，原创可商用。',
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
