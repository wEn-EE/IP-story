import type {
  CandidatePool,
  DualTimelineEvent,
  FactionPoliticalEconomy,
  LoreEntry,
  MapDocument,
  NarrativeGraph,
  PersonaCard,
  ProcessArchive,
  RelationEdge,
  UID,
  WorkMeta,
  WorkTemplateKind,
} from '@ip-hua/contracts';
import { createUid } from './uid-registry.js';

export interface ProjectWorkspaceData {
  work: WorkMeta;
  personas: PersonaCard[];
  loreEntries: LoreEntry[];
  factions: FactionPoliticalEconomy[];
  mapDoc: MapDocument;
  narrativeGraph: NarrativeGraph;
  relations: RelationEdge[];
  timeline: DualTimelineEvent[];
  candidatePools: CandidatePool[];
  processArchive: ProcessArchive;
}

export interface TreeTemplateMeta {
  id: string;
  name: string;
  kind: WorkTemplateKind;
  subtitle: string;
  tags: string[];
  stylePackId: string;
}

export const TREE_TEMPLATES: TreeTemplateMeta[] = [
  {
    id: 'tpl-female-modern-orthodox',
    name: '纸上迷城 · 梅雨季的第九封信（精品首发样例）',
    kind: 'trope',
    subtitle: '女频 · 现代 · 本格 · 精品｜都市悬疑与情感博弈，含完整人设/世界书/地图/三节点分支/过程档案',
    tags: ['女频', '现代', '本格', '精品', '悬疑推理', '互动剧本'],
    stylePackId: 'pack-female-modern-orthodox-premium',
  },
  {
    id: 'tpl-male-antitrope-system',
    name: '天降废柴：我把金手指典当给了反派',
    kind: 'anti-trope',
    subtitle: '男频 · 东方 · 反套路 · 强节奏｜反套路开局，主角拒绝按套路走，把系统反向变现',
    tags: ['男频', '反套路', '爽文', '东方玄幻', '天降猛男'],
    stylePackId: 'pack-male-eastern-xuanhuan',
  },
  {
    id: 'tpl-murder-mystery-tavern',
    name: '雾港钟楼 · 六人密室剧本杀 / 酒馆舞台',
    kind: 'trope',
    subtitle: '通用 · 变格 · 剧本杀/酒馆 AI｜双时序倒叙、高密度线索与角色状态机博弈',
    tags: ['剧本杀', '酒馆AI', '变格', '双时序', '关系网'],
    stylePackId: 'pack-dark-ink-theater',
  },
  {
    id: 'tpl-blank-worldtree',
    name: '空白世界树 · 从零种树',
    kind: 'blank',
    subtitle: '自由空白画布｜仅初始化种子节点与基础图层，不预设任何叙事风格',
    tags: ['自由创作', '纯写模式'],
    stylePackId: 'pack-female-modern-orthodox-premium',
  },
];

/** 种树（一步开档，可撤销）：返回结构完整的项目工作区 */
export function plantWorldTree(params: {
  templateId: string;
  title?: string;
  logline?: string;
  stylePackId?: string;
}): ProjectWorkspaceData {
  const now = new Date().toISOString();
  const workUid = createUid('work');

  if (params.templateId === 'tpl-male-antitrope-system') {
    return buildMaleAntiTropeProject(workUid, params.title, params.logline, params.stylePackId ?? 'pack-male-eastern-xuanhuan', now);
  }
  if (params.templateId === 'tpl-blank-worldtree') {
    return buildBlankProject(workUid, params.title || '未命名世界树', params.logline || '', params.stylePackId ?? 'pack-female-modern-orthodox-premium', now);
  }
  // Default flagship showcase project: 女频·现代·本格·精品（D24）
  return buildFlagshipPaperCityProject(workUid, params.title, params.logline, params.stylePackId ?? 'pack-female-modern-orthodox-premium', now);
}

function buildFlagshipPaperCityProject(
  workUid: UID,
  customTitle: string | undefined,
  customLogline: string | undefined,
  stylePackId: string,
  now: string,
): ProjectWorkspaceData {
  const pShen = createUid('persona', `${workUid}:shen`);
  const pGu = createUid('persona', `${workUid}:gu`);
  const pLin = createUid('persona', `${workUid}:lin`);

  const fPress = createUid('faction', `${workUid}:press`);
  const fArchive = createUid('faction', `${workUid}:archive`);

  const poiBookstore = createUid('poi', `${workUid}:bookstore`);
  const poiDock = createUid('poi', `${workUid}:dock`);
  const poiTower = createUid('poi', `${workUid}:tower`);
  const poiCafe = createUid('poi', `${workUid}:cafe`);

  const regOldTown = createUid('region', `${workUid}:oldtown`);
  const regHarbor = createUid('region', `${workUid}:harbor`);

  const nStart = createUid('node', `${workUid}:n1`);
  const nConfront = createUid('node', `${workUid}:n2`);
  const nVirtualDream = createUid('node', `${workUid}:n3`);
  const nSnapshotFork = createUid('node', `${workUid}:n4`);
  const nEnding = createUid('node', `${workUid}:n5`);

  const lore1 = createUid('lore', `${workUid}:l1`);
  const lore2 = createUid('lore', `${workUid}:l2`);
  const lore3 = createUid('lore', `${workUid}:l3`);

  const work: WorkMeta = {
    uid: workUid,
    title: customTitle?.trim() || '纸上迷城：梅雨季的第九封信',
    logline:
      customLogline?.trim() ||
      '古籍修复师沈知微在连续九年的梅雨季收到同一枚火漆封缄的缺页手稿，每一页都精确改写着临江旧城的现实记忆。',
    genreTags: ['女频', '现代', '本格', '精品', '都市悬疑'],
    templateKind: 'trope',
    templateId: 'tpl-female-modern-orthodox',
    stylePackId,
    aiEnabledByModule: { persona: true, lore: true, map: false, narrative: true, polish: true },
    depthByModule: { persona: 'deep', world: 'deep', map: 'deep', narrative: 'normal' },
    publicDisclosure: {
      modelNames: ['procedural-zero-token', 'qwen4-max', 'deepseek-v4.1-flash'],
      registrationCode: 'DEMO-LOCAL-RESERVE-001',
      aiDisclaimer: '本作品支持程序性状态机与生成式 AI 协同创作，最终文本均由创作者从平行候选池中挑选审定。',
    },
    createdAt: now,
    updatedAt: now,
  };

  const personas: PersonaCard[] = [
    {
      uid: pShen,
      work: workUid,
      depthMode: 'deep',
      expressive: {
        archetypeTags: ['清冷', '理智派', '大女主', '外柔内刚'],
        mbti: 'INTJ',
        zodiac: '天蝎座',
        tarot: '女祭司',
        sliders: { anger: 6, trust: 7, ambition: 14, caution: 17, empathy: 11 },
        freeformBio: '表面是温安静气、指尖总沾着浆糊味的古籍修复师，实则对任何撒谎时的气息停顿都极其敏锐。',
      },
      deep: {
        identity: {
          name: '沈知微',
          aliases: ['沈修复', '九号收信人'],
          role: '主角',
          age: '27岁',
          occupation: '旧城古籍修复师',
          factionUid: fArchive,
          avatarSlot: 'slot-avatar-protagonist',
        },
        bigFive: { O: 84, C: 91, E: 32, A: 48, N: 54 },
        temperamentBase: '高度克制的秩序感之下藏着绝不妥协的执念',
        traits: ['过目不忘纸张纤维', '情绪越怒越平静', '讨厌模糊承诺'],
        trauma: '九年前暴雨夜，师父在旧书楼火场留下半页被刻意撕去的账目后音讯全无。',
        motivation: '拼齐九封火漆信里缺失的目录，查清旧书楼失火与旧城改建案之间的真实交易。',
        resources: ['旧城档案馆夜班钥匙', '民国活字印刷比对图谱', '顾砚舟欠下的一次绝对人情'],
        abilities: ['纸张年代鉴定', '笔迹微痕辨伪', '高压下冷静拆解对话漏洞'],
        situation: '第九封信刚送到店里，邮戳日期竟然是明天清晨；门外已经停了辆陌生的黑色轿车。',
        emotion: {
          initial: 'guarded',
          current: 'guarded',
          intensity: 7,
          triggers: [
            { event: 'PROVOKE', from: 'guarded', to: 'angry', intensityDelta: 5 },
            { event: 'DISCOVER', from: '*', to: 'determined', intensityDelta: 3 },
          ],
        },
        language: '现代书面语略带旧派分寸感',
        speechStyle: '句短、留白、反问锋利，从不提高音量',
        samples: ['这张宣纸的帘纹不对，撒谎的人连浆糊都没熬透。', '你可以不回答，但别拿敷衍当体面。'],
      },
      aiControlledInPlay: false,
      tags: ['主角', '女频精品', 'INTJ'],
    },
    {
      uid: pGu,
      work: workUid,
      depthMode: 'deep',
      expressive: {
        archetypeTags: ['白切黑', '钓系', '温柔刀', '腹黑谋士'],
        mbti: 'ENTP',
        zodiac: '天秤座',
        tarot: '魔术师',
        sliders: { anger: 5, trust: 9, ambition: 16, caution: 15, empathy: 13 },
        freeformBio: '总是带着一把黑柄长伞出现在雨里的律所合伙人，笑得最体面的时候往往已经在桌上换好了筹码。',
      },
      deep: {
        identity: {
          name: '顾砚舟',
          aliases: ['顾律', '雨夜持伞人'],
          role: '核心对手 / 潜在同盟',
          age: '30岁',
          occupation: '并购律师 / 旧城更新顾问',
          factionUid: fPress,
          avatarSlot: 'slot-avatar-foil',
        },
        bigFive: { O: 88, C: 74, E: 76, A: 58, N: 36 },
        temperamentBase: '游刃有余的博弈者，用礼貌掩饰锋利的底牌',
        traits: ['滴水不漏', '擅长逆向设局', '对沈知微有难以言说的愧疚'],
        trauma: '当年刚入行时曾亲手签下旧书楼地块的免责补充协议，事后才知其中藏着命案。',
        motivation: '借旧城改建审计之机把当年真正的幕后签字人拖出水面，同时不让沈知微陷入危险。',
        resources: ['青岚资本内部法务通道', '城南码头旧仓产权卷宗', '黑白两道信息网'],
        abilities: ['合同漏洞拆解', '心理预期操控', '危机谈判'],
        situation: '受委托前来“买断”第九封信，却私下准备了另一份足以扳倒委托方的反诉证据。',
        emotion: {
          initial: 'calm',
          current: 'curious',
          intensity: 6,
          triggers: [
            { event: 'SUSPECT', from: '*', to: 'guarded', intensityDelta: 2 },
            { event: 'COMFORT', from: '*', to: 'warm', intensityDelta: 2 },
          ],
        },
        language: '从容精准、带律师特有的条件句',
        speechStyle: '看似让步实则设圈套，偶尔漏出一两句真心话',
        samples: ['沈小姐，与其怀疑我站在哪一边，不如先看清谁最怕这封信见光。'],
      },
      aiControlledInPlay: true,
      tags: ['核心角色', 'ENTP', '白切黑'],
    },
    {
      uid: pLin,
      work: workUid,
      depthMode: 'normal',
      expressive: {
        archetypeTags: ['忠犬', '热血记者', '天降猛男'],
        mbti: 'ENFP',
        zodiac: '射手座',
        tarot: '战车',
        sliders: { anger: 11, trust: 16, ambition: 12, caution: 6, empathy: 17 },
        freeformBio: '旧城晚报最后一位跑深度的调查记者，扛着老胶片机能从码头追到市政厅。',
      },
      deep: {
        identity: {
          name: '林野',
          aliases: ['林记者'],
          role: '关键协作者',
          age: '25岁',
          occupation: '调查记者',
          avatarSlot: 'slot-avatar-ally',
        },
        bigFive: { O: 79, C: 52, E: 88, A: 82, N: 45 },
        temperamentBase: '直球赤诚，遇到不公就会冲在最前线',
        traits: ['行动力拉满', '街坊人脉广', '藏不住表情'],
        trauma: '报社深度部被撤并后，一直想写出一篇真正改写旧城命运的报道。',
        motivation: '揭开旧城改建背后的黑箱，证明真话还有分量。',
        resources: ['旧报馆微缩胶卷库', '码头船工线人'],
        abilities: ['暗访跟拍', '公开工商数据溯源'],
        situation: '刚在码头拍到青岚资本连夜转移纸箱的底片，正冒雨赶来修书铺。',
        emotion: { initial: 'determined', current: 'determined', intensity: 11, triggers: [] },
        language: '爽快口语化、节奏急',
        speechStyle: '开门见山，爱举具体证据',
        samples: ['别管那位大律师怎么绕圈子，我相机里的底片可不会撒谎！'],
      },
      aiControlledInPlay: true,
      tags: ['协作者', 'ENFP'],
    },
  ];

  const factions: FactionPoliticalEconomy[] = [
    {
      uid: fPress,
      work: workUid,
      name: '青岚资本与旧城更新联盟',
      depthMode: 'deep',
      summary: '主导临江老城区土地收储与文旅商业化改造的资本联合体。',
      regimeType: '多层嵌套离岸股权 + 本地政商顾问委员会',
      fiscalSystem: '以土地溢价抵押融资与专项债撬动现金流，靠拆迁容积率差额套利',
      economicBase: '商业地产、滨江高端物业、艺术园区特许经营',
      classStructure: '顶层金融操盘手、中层法务/评估外包团队、基层拆迁清场中介存在显著利益错位',
      legitimacySource: '“城市焕新”“文脉活化”公共叙事与媒体公关',
      militaryDoctrine: '法务诉讼震慑 + 舆论降温 + 安保清场三层治理半径',
      externalRelations: [{ targetUid: fArchive, stance: '表面资助修缮，暗中收购敏感档案' }],
    },
    {
      uid: fArchive,
      work: workUid,
      name: '临江旧书行与民间档案同盟',
      depthMode: 'deep',
      summary: '由老字号书铺、古籍修复师与退休地方志学者组成的松散互助网络。',
      regimeType: '师徒信誉网络与行会口头契约',
      fiscalSystem: '微薄修缮费、私人藏家委托与公益基金维系，现金流脆弱',
      economicBase: '古籍装帧修复、旧纸笺交易、地方文史鉴证',
      classStructure: '老一辈守成派主张息事宁人，年轻修复师倾向公开透明',
      legitimacySource: '“纸寿千年，信史不灭”的地方文化公信力',
      militaryDoctrine: '无武装，以真实原始契约与舆论曝光作为唯一筹码',
      externalRelations: [{ targetUid: fPress, stance: '警惕抵制，内部出现分化' }],
    },
  ];

  const loreEntries: LoreEntry[] = [
    {
      uid: lore1,
      work: workUid,
      title: '九封火漆信与缺页契约',
      category: 'item',
      keys: ['火漆信', '第九封信', '手稿', '宣纸', '契约'],
      secondaryKeys: ['邮戳', '修书铺'],
      content:
        '每年梅雨入梅日寄抵沈知微修书铺的无署名火漆信，用纸均为民国二十七年停产的徽州净皮宣，背面在紫外或水浸下显露旧城地块真实权属编号。',
      priority: 950,
      position: 'head',
      canonLevel: 'canonical',
      enabled: true,
      linkedUids: [pShen, poiBookstore],
      constraints: [
        {
          id: 'c-no-magic',
          kind: 'forbid_keyword',
          value: '魔法',
          message: '本格现代悬疑设定，严禁出现超自然“魔法”词汇',
        },
      ],
    },
    {
      uid: lore2,
      work: workUid,
      title: '临江梅雨季地理与潮汐规律',
      category: 'worldview',
      keys: ['梅雨', '江雾', '码头', '雨', '潮汐'],
      secondaryKeys: ['旧城'],
      content: '六月中旬副热带高压北抬，临江口连续十八天阴雨连绵，夜间江雾能见度不足二十米，旧码头退潮时段会露出当年沉船栈桥石阶。',
      priority: 800,
      position: 'head',
      canonLevel: 'canonical',
      enabled: true,
      linkedUids: [poiDock, regHarbor],
      constraints: [],
    },
    {
      uid: lore3,
      work: workUid,
      title: '旧书楼九年前失火案（保密卷宗）',
      category: 'history',
      keys: ['失火', '九年前', '师父', '账目', '免责协议'],
      secondaryKeys: ['顾砚舟'],
      content: '九年前暴雨夜临江旧书楼突发蹊跷火情，消防鉴定为电路老化，但真正烧毁的是三箱涉及码头地契的原始红契；顾砚舟当时曾受律所指派起草免责条款。',
      priority: 900,
      position: 'tail',
      canonLevel: 'canonical',
      enabled: true,
      linkedUids: [pShen, pGu, fPress],
      constraints: [],
    },
  ];

  const mapDoc: MapDocument = {
    uid: createUid('map', `${workUid}:linjiang`),
    work: workUid,
    title: '临江旧城 · 梅雨季分域图',
    seed: 202606,
    width: 1000,
    height: 620,
    depthMode: 'deep',
    layers: [
      { id: 'terrain', name: '水系与地形', kind: 'terrain', visible: true, opacity: 1 },
      { id: 'climate', name: '季风与江雾带（深度地理）', kind: 'climate', visible: true, opacity: 0.7 },
      { id: 'political', name: '势力与产权分域', kind: 'political', visible: true, opacity: 0.85 },
      { id: 'routes', name: '雨夜行动路线', kind: 'routes', visible: true, opacity: 1 },
      { id: 'poi', name: '关键地点 POI', kind: 'poi', visible: true, opacity: 1 },
    ],
    regions: [
      {
        uid: regOldTown,
        name: '青石老城片区',
        color: '#d9c5a0',
        polygon: [
          { x: 110, y: 120 },
          { x: 480, y: 100 },
          { x: 520, y: 370 },
          { x: 160, y: 400 },
        ],
        factionUid: fArchive,
        biome: '亚热带季风河谷老城',
        climateZone: '湿润梅雨微气候',
        monsoonPattern: '东南暖湿季风沿江倒灌，青石巷道易积湿生苔',
        oceanCurrent: '东海沿岸暖流间接抬升梅雨期水汽饱和度',
        urbanRuralMix: '高密度民国里弄与待拆旧书肆交错',
        architectureNotes: '砖木骑楼、马头墙与窄天井，极利于声响回荡与隐蔽观察',
      },
      {
        uid: regHarbor,
        name: '滨江码头与新城金融岸',
        color: '#b7cad4',
        polygon: [
          { x: 530, y: 120 },
          { x: 890, y: 140 },
          { x: 870, y: 490 },
          { x: 510, y: 440 },
        ],
        factionUid: fPress,
        biome: '感潮河口冲积港区',
        climateZone: '多雾江风带',
        monsoonPattern: '夜风裹挟江雾直扑旧仓库群，夜间能见度骤降',
        oceanCurrent: '半日潮汐倒灌影响老栈桥水位露头窗口',
        urbanRuralMix: '废弃红砖货仓与玻璃幕墙摩天楼形成强烈阶级切面',
        architectureNotes: '钢架仓储与现代幕墙写字楼并立',
      },
    ],
    pois: [
      {
        uid: poiBookstore,
        name: '知微古籍修书铺',
        kind: 'building',
        x: 280,
        y: 240,
        regionUid: regOldTown,
        description: '青石巷深处的木门小铺，第九封火漆信的送达地，也是主线起点。',
        architectureStyle: '两层民国木构骑楼',
      },
      {
        uid: poiCafe,
        name: '青岚法务会客厅',
        kind: 'building',
        x: 640,
        y: 210,
        regionUid: regHarbor,
        description: '俯瞰整条临江的高空玻璃会议室，顾砚舟的主场。',
        architectureStyle: '极简钢玻幕墙',
      },
      {
        uid: poiDock,
        name: '七号退潮旧码头',
        kind: 'port',
        x: 780,
        y: 390,
        regionUid: regHarbor,
        description: '林野拍到秘密转移档案箱的地点，子夜退潮露出旧栈桥。',
        architectureStyle: '百年红砖货仓与铁制吊臂',
      },
      {
        uid: poiTower,
        name: '旧书楼火灾遗址',
        kind: 'landmark',
        x: 360,
        y: 350,
        regionUid: regOldTown,
        description: '九年前大火留下的残墙与地下防潮室入口。',
        architectureStyle: '焦黑砖石拱券残垣',
      },
    ],
    features: [
      {
        id: 'route-rain-night',
        layerId: 'routes',
        geometryType: 'polyline',
        points: [
          { x: 280, y: 240 },
          { x: 460, y: 230 },
          { x: 640, y: 210 },
          { x: 780, y: 390 },
        ],
        label: '梅雨夜追查路线',
        color: '#9c3d2c',
        props: { dashed: true },
      },
    ],
    bindings: [
      { locationUid: poiBookstore, target: nStart, kind: 'node', label: '第一幕：第九封火漆信' },
      { locationUid: poiCafe, target: nConfront, kind: 'node', label: '第二幕：雨伞下的交易' },
      { locationUid: poiTower, target: nVirtualDream, kind: 'node', label: '虚构/梦境回溯：九年前火场' },
      { locationUid: poiDock, target: nEnding, kind: 'node', label: '终幕：退潮后的红契真相' },
    ],
    style: { palette: 'parchment', seaColor: '#cfdbe0', landColor: '#f1e9d8', gridVisible: true },
    source: { kind: 'procedural' },
  };

  const narrativeGraph: NarrativeGraph = {
    uid: createUid('node', `${workUid}:graph`),
    work: workUid,
    depthMode: 'normal',
    entryNodeUid: nStart,
    nodes: [
      {
        uid: nStart,
        work: workUid,
        title: '第一幕 · 邮戳在明天的第九封信',
        kind: 'real',
        format: 'interactive-choices',
        canonLevel: 'canonical',
        summary: '梅雨入梅夜，沈知微拆开第九封火漆信，顾砚舟撑着黑柄长伞推开修书铺木门，林野也发来急电。',
        body: '木门铜铃轻响，潮湿的水汽跟着黑柄长伞一同涌进铺子。\n沈知微指腹还停在第九封信的徽宣毛边上——邮戳分明盖着明日清晨六点。\n“沈小姐，”顾砚舟把伞尖沥在门廊外的青石板上，目光极有分寸地掠过桌案，“青岚资本愿意出三倍市价，买你手里这半页废纸。”',
        locationUid: poiBookstore,
        participantUids: [pShen, pGu],
        loreUids: [lore1, lore2],
        storyTimeLabel: '2026年6月14日 · 21:10',
        storyTimestamp: 202606142110,
        discourseOrder: 0,
        position: { x: 80, y: 180 },
        tags: ['开篇', '主线'],
      },
      {
        uid: nConfront,
        work: workUid,
        title: '第二幕 · 高空会客厅的筹码交换',
        kind: 'real',
        format: 'interactive-choices',
        canonLevel: 'canonical',
        summary: '沈知微携伪造副本赴约，在青岚法务会客厅试探顾砚舟是否就是当年协议的起草人。',
        body: '落地窗外整座临江城泡在灰青色雨幕里。沈知微将复刻宣纸平推过长桌：“顾律，真迹不在我袖子里，但九年前签字的钢笔墨水成分，我已经对出来了。”',
        locationUid: poiCafe,
        participantUids: [pShen, pGu],
        loreUids: [lore1, lore3],
        storyTimeLabel: '2026年6月14日 · 23:00',
        storyTimestamp: 202606142300,
        discourseOrder: 1,
        position: { x: 400, y: 90 },
        tags: ['交锋', '主线'],
      },
      {
        uid: nVirtualDream,
        work: workUid,
        title: '梦境/假想节点 · 九年前旧书楼火场回溯',
        kind: 'virtual',
        format: 'prose',
        canonLevel: 'dream',
        summary: '非正史梦境插叙：沈知微在微醺中拼凑出师父当年塞进砖缝的最后半句话。',
        body: '火舌沿着紫檀书架爬升，师父把一枚尚未冷却的黄铜印章塞进她掌心，只留下一句几乎被雷声吞没的叮嘱：“别信穿黑雨衣的签字人，去七号栈桥退潮后的石阶下。”',
        locationUid: poiTower,
        participantUids: [pShen],
        loreUids: [lore3],
        storyTimeLabel: '2017年6月18日 · 02:15（倒叙）',
        storyTimestamp: 201706180215,
        discourseOrder: 2,
        position: { x: 400, y: 300 },
        tags: ['倒叙', '梦境', '虚拟节点'],
      },
      {
        uid: nSnapshotFork,
        work: workUid,
        title: '快照分岔点 · 信任顾砚舟还是独赴码头？',
        kind: 'snapshot',
        format: 'interactive-choices',
        canonLevel: 'canonical',
        summary: '关键状态机快照节点：存档状态锁定，允许玩家/作者在此反复试玩不同骰子分支并回溯。',
        body: '手机屏幕亮起，林野发来七号码头模糊的胶片翻拍——青岚的车队正在装运贴着旧书楼编号的铁箱。而顾砚舟的车钥匙正安静地躺在桌上。',
        locationUid: poiBookstore,
        participantUids: [pShen, pGu, pLin],
        loreUids: [lore1, lore2, lore3],
        storyTimeLabel: '2026年6月15日 · 00:40',
        storyTimestamp: 202606150040,
        discourseOrder: 3,
        position: { x: 730, y: 180 },
        tags: ['快照点', '状态机骰子'],
      },
      {
        uid: nEnding,
        work: workUid,
        title: '终幕 · 退潮后的第七块青石与真相',
        kind: 'ending',
        format: 'interactive-choices',
        canonLevel: 'canonical',
        summary: '凌晨退潮，江雾散开一角，原版红契与免责协议的反证在七号栈桥浮出水面。',
        body: '江水退至最低刻度，焦黑的铁匣在湿润石阶下泛着冷光。林野按下快门，顾砚舟递出亲笔签署的举报附件——九年梅雨，终于在这一刻停了。',
        locationUid: poiDock,
        participantUids: [pShen, pGu, pLin],
        loreUids: [lore1, lore2, lore3],
        storyTimeLabel: '2026年6月15日 · 04:20',
        storyTimestamp: 202606150420,
        discourseOrder: 4,
        position: { x: 1050, y: 180 },
        tags: ['结局', '真相'],
      },
    ],
    edges: [
      { uid: createUid('edge'), from: nStart, to: nConfront, label: '携副本直面顾砚舟', weight: 1.5, canonLevel: 'canonical' },
      { uid: createUid('edge'), from: nStart, to: nVirtualDream, label: '浸水验纸触发旧梦回溯', weight: 1.0, canonLevel: 'dream' },
      { uid: createUid('edge'), from: nConfront, to: nSnapshotFork, label: '拿到会客厅暗门线索', weight: 1.2, canonLevel: 'canonical' },
      { uid: createUid('edge'), from: nVirtualDream, to: nSnapshotFork, label: '惊醒后收到林野急电', weight: 1.0, canonLevel: 'canonical' },
      { uid: createUid('edge'), from: nSnapshotFork, to: nEnding, label: '冒雨共赴七号退潮码头', weight: 1.8, canonLevel: 'canonical' },
    ],
  };

  const relations: RelationEdge[] = [
    {
      uid: createUid('relation'),
      work: workUid,
      fromUid: pShen,
      toUid: pGu,
      relationType: '棋逢对手 · 隐秘亏欠',
      intensity: 7,
      secret: true,
      notes: '顾砚舟隐瞒了九年前免责协议签字真相，沈知微已起疑心',
      evidenceNodeUids: [nStart, nConfront],
    },
    {
      uid: createUid('relation'),
      work: workUid,
      fromUid: pShen,
      toUid: pLin,
      relationType: '旧城调查搭档',
      intensity: 8,
      secret: false,
      notes: '互相交付过旧报馆档案钥匙，彼此信任度高',
      evidenceNodeUids: [nSnapshotFork],
    },
    {
      uid: createUid('relation'),
      work: workUid,
      fromUid: pGu,
      toUid: pLin,
      relationType: '律师与记者的互相戒备',
      intensity: -3,
      secret: false,
      notes: '林野一度把顾砚舟当成青岚资本的纯粹走狗',
      evidenceNodeUids: [nSnapshotFork, nEnding],
    },
  ];

  const timeline: DualTimelineEvent[] = [
    {
      uid: createUid('timeline'),
      work: workUid,
      title: '旧书楼暴雨夜失火（正史源头）',
      description: '师父失踪，原始红契下落不明，顾砚舟起草免责补充条款',
      storyTime: '2017-06-18 02:15',
      storySortKey: 201706180215,
      discourseIndex: 2, // 叙事上第三顺位以倒叙呈现！
      canonLevel: 'dream',
      linkedNodeUid: nVirtualDream,
      linkedLocationUid: poiTower,
      participantUids: [pShen, pGu],
    },
    {
      uid: createUid('timeline'),
      work: workUid,
      title: '第九封火漆信送达修书铺',
      description: '邮戳日期指向明天，顾砚舟雨夜登门',
      storyTime: '2026-06-14 21:10',
      storySortKey: 202606142110,
      discourseIndex: 0,
      canonLevel: 'canonical',
      linkedNodeUid: nStart,
      linkedLocationUid: poiBookstore,
      participantUids: [pShen, pGu],
    },
    {
      uid: createUid('timeline'),
      work: workUid,
      title: '青岚会客厅筹码交锋',
      description: '沈知微用伪副本套出笔迹漏洞',
      storyTime: '2026-06-14 23:00',
      storySortKey: 202606142300,
      discourseIndex: 1,
      canonLevel: 'canonical',
      linkedNodeUid: nConfront,
      linkedLocationUid: poiCafe,
      participantUids: [pShen, pGu],
    },
    {
      uid: createUid('timeline'),
      work: workUid,
      title: '七号退潮码头真相揭晓',
      description: '江水退潮，红契铁匣重见天日',
      storyTime: '2026-06-15 04:20',
      storySortKey: 202606150420,
      discourseIndex: 3,
      canonLevel: 'canonical',
      linkedNodeUid: nEnding,
      linkedLocationUid: poiDock,
      participantUids: [pShen, pGu, pLin],
    },
  ];

  const processArchive: ProcessArchive = {
    uid: createUid('archive', `${workUid}:proc`),
    work: workUid,
    picks: [],
    humanEdits: [],
    aiDisclosure: {
      models: [],
      aiGeneratedRatio: 0,
      humanContributionRatio: 1,
      note: '过程档案忠实记录平行 N 稿挑选路径与人工修订 diff（仅作透明披露与版权复盘，非审查指标）',
    },
    updatedAt: now,
  };

  return {
    work,
    personas,
    loreEntries,
    factions,
    mapDoc,
    narrativeGraph,
    relations,
    timeline,
    candidatePools: [],
    processArchive,
  };
}

function buildMaleAntiTropeProject(
  workUid: UID,
  customTitle: string | undefined,
  customLogline: string | undefined,
  stylePackId: string,
  now: string,
): ProjectWorkspaceData {
  const pHero = createUid('persona', `${workUid}:hero`);
  const pVillain = createUid('persona', `${workUid}:villain`);
  const poiPawn = createUid('poi', `${workUid}:pawn`);
  const n1 = createUid('node', `${workUid}:n1`);
  const n2 = createUid('node', `${workUid}:n2`);
  const n3 = createUid('node', `${workUid}:n3`);

  return {
    work: {
      uid: workUid,
      title: customTitle?.trim() || '天降废柴：我把金手指典当给了反派',
      logline: customLogline?.trim() || '别人觉醒系统疯狂内卷，陆沉反手写份合同把高风险任务系统高价质押给大反派，躺收利息顺便反杀幕后黑手。',
      genreTags: ['男频', '反套路', '爽文', '东方玄幻'],
      templateKind: 'anti-trope',
      templateId: 'tpl-male-antitrope-system',
      stylePackId,
      aiEnabledByModule: { persona: true, lore: true, map: false, narrative: true, polish: true },
      depthByModule: { persona: 'normal', world: 'normal', map: 'normal', narrative: 'normal' },
      publicDisclosure: {
        modelNames: ['procedural-zero-token'],
        registrationCode: 'DEMO-LOCAL-RESERVE-002',
        aiDisclaimer: '本作品使用创世新作反套路模板开档',
      },
      createdAt: now,
      updatedAt: now,
    },
    personas: [
      {
        uid: pHero,
        work: workUid,
        depthMode: 'normal',
        expressive: {
          archetypeTags: ['屌丝', '天降猛男', '稳健流', '反套路算盘精'],
          sliders: { anger: 8, trust: 5, ambition: 17, caution: 18, empathy: 9 },
          freeformBio: '穿成宗门杂役还绑定了“完不成任务就抹杀”的坑爹系统，第一反应是找大反派当接盘侠。',
        },
        deep: {
          identity: { name: '陆沉', aliases: ['陆掌柜'], role: '主角', age: '21岁', occupation: '杂役/典当行幕后老板' },
          bigFive: { O: 85, C: 72, E: 68, A: 40, N: 30 },
          temperamentBase: '嘴上喊稳健，出刀最狠',
          traits: ['精于利益拆解', '专治装逼打脸'],
          trauma: '前世当乙方被甲方画大饼累死，今生绝不再给系统打白工。',
          motivation: '靠金融杠杆把修仙界最强反派变成自己的免费打手。',
          resources: ['一纸可转让的系统绑定契约'],
          abilities: ['风险转嫁', '反套路破局'],
          situation: '系统刚发布必死任务，魔宗少主正堵在门口冷笑。',
          emotion: { initial: 'calm', current: 'calm', intensity: 6, triggers: [] },
          language: '接地气男频节奏，带冷幽默',
          speechStyle: '先算账，再动手',
          samples: ['这系统送你了，年化灵石三成，逾期不还你自己扛天劫。'],
        },
        aiControlledInPlay: false,
        tags: ['男频', '主角', '反套路'],
      },
      {
        uid: pVillain,
        work: workUid,
        depthMode: 'normal',
        expressive: {
          archetypeTags: ['天降猛男', '幕后黑手', '霸道反派'],
          sliders: { anger: 15, trust: 4, ambition: 19, caution: 12, empathy: 3 },
          freeformBio: '本以为捡了大便宜的魔宗少主，签完字才发现自己接了个烫手山芋。',
        },
        deep: {
          identity: { name: '玄冥', aliases: ['魔宗少主'], role: '反派兼甲方', age: '26岁', occupation: '魔宗继承人' },
          bigFive: { O: 62, C: 80, E: 74, A: 20, N: 65 },
          temperamentBase: '傲慢多疑，但极重力量',
          traits: ['压迫感强', '吃软不吃硬'],
          trauma: '宗门夺嫡被长老架空，急需破局底牌。',
          motivation: '借未知奇宝一步登天，反杀宗内政敌。',
          resources: ['魔宗私库三万灵石'],
          abilities: ['天魔煞气', '强行镇压'],
          situation: '盯着陆沉递过来的金手指分期协议陷入沉思。',
          emotion: { initial: 'guarded', current: 'guarded', intensity: 12, triggers: [] },
          language: '森冷霸气',
          speechStyle: '简短威压',
          samples: ['区区外门杂役，也敢跟我谈对赌条款？'],
        },
        aiControlledInPlay: true,
        tags: ['反派', '男频'],
      },
    ],
    loreEntries: [
      {
        uid: createUid('lore'),
        work: workUid,
        title: '灵石典当律与天道违约惩罚',
        category: 'rule',
        keys: ['系统', '典当', '契约', '灵石'],
        secondaryKeys: [],
        content: '凡以神魂画押之转让契约受天道公证，系统惩罚自动转移至当前持有人名下。',
        priority: 900,
        position: 'head',
        canonLevel: 'canonical',
        enabled: true,
        linkedUids: [],
        constraints: [],
      },
    ],
    factions: [],
    mapDoc: {
      uid: createUid('map'),
      work: workUid,
      title: '青云界 · 外门黑市图',
      seed: 777,
      width: 1000,
      height: 620,
      depthMode: 'normal',
      layers: [
        { id: 'terrain', name: '地貌', kind: 'terrain', visible: true, opacity: 1 },
        { id: 'poi', name: '地点', kind: 'poi', visible: true, opacity: 1 },
      ],
      regions: [],
      pois: [
        { uid: poiPawn, name: '黑市第一典当行', kind: 'building', x: 460, y: 310, description: '陆沉签下历史第一份系统转让合同的地方' },
      ],
      features: [],
      bindings: [{ locationUid: poiPawn, target: n1, kind: 'node', label: '第一回：典当金手指' }],
      style: { palette: 'parchment', seaColor: '#d0d9d4', landColor: '#f2ead9', gridVisible: true },
      source: { kind: 'procedural' },
    },
    narrativeGraph: {
      uid: createUid('node'),
      work: workUid,
      depthMode: 'normal',
      entryNodeUid: n1,
      nodes: [
        {
          uid: n1,
          work: workUid,
          title: '第一回 · 我把必死系统挂上了拍卖台',
          kind: 'real',
          format: 'interactive-choices',
          canonLevel: 'canonical',
          summary: '系统发布三天内扇宗主耳光的必死任务，陆沉反手约见魔宗少主玄冥。',
          body: '“宿主，拒绝任务将在三秒后抹杀。”\n陆沉连眼皮都没抬，在黑市典当行推过去一叠灵契：“少主，只要两千灵石首付，这套上古气运之子系统归你了。”',
          locationUid: poiPawn,
          participantUids: [pHero, pVillain],
          loreUids: [],
          storyTimeLabel: '天元历302年 · 戌时',
          storyTimestamp: 1,
          discourseOrder: 0,
          position: { x: 120, y: 180 },
          tags: ['反套路'],
        },
        {
          uid: n2,
          work: workUid,
          title: '第二回 · 玄冥接盘后的第一道天雷',
          kind: 'snapshot',
          format: 'interactive-choices',
          canonLevel: 'canonical',
          summary: '快照分岔：少主发现任务内容后暴怒，陆沉拿出违约免责条款。',
          body: '玄冥看着脑海里弹出的“一柱香内当众背诵正道清心咒”任务，黑脸铁青。',
          locationUid: poiPawn,
          participantUids: [pHero, pVillain],
          loreUids: [],
          storyTimeLabel: '天元历302年 · 亥时',
          storyTimestamp: 2,
          discourseOrder: 1,
          position: { x: 460, y: 180 },
          tags: ['爽点'],
        },
        {
          uid: n3,
          work: workUid,
          title: '第三回 · 债转股，魔宗少主成了我保镖',
          kind: 'ending',
          format: 'interactive-choices',
          canonLevel: 'canonical',
          summary: '玄冥被迫签下补充协议，替陆沉清扫所有追兵。',
          body: '从那晚起，修仙界多了一条铁律：宁惹化神老怪，莫签陆掌柜的分期。',
          locationUid: poiPawn,
          participantUids: [pHero, pVillain],
          loreUids: [],
          storyTimeLabel: '天元历302年 · 子时',
          storyTimestamp: 3,
          discourseOrder: 2,
          position: { x: 800, y: 180 },
          tags: ['结局'],
        },
      ],
      edges: [
        { uid: createUid('edge'), from: n1, to: n2, label: '高价成交系统契约', weight: 1, canonLevel: 'canonical' },
        { uid: createUid('edge'), from: n2, to: n3, label: '祭出免责条款债转股', weight: 1, canonLevel: 'canonical' },
      ],
    },
    relations: [
      {
        uid: createUid('relation'),
        work: workUid,
        fromUid: pHero,
        toUid: pVillain,
        relationType: '债权人与冤大头甲方',
        intensity: 6,
        secret: false,
        notes: '用系统契约绑定的离谱合作关系',
        evidenceNodeUids: [n1],
      },
    ],
    timeline: [
      {
        uid: createUid('timeline'),
        work: workUid,
        title: '黑市典当系统',
        description: '陆沉反向变现金手指',
        storyTime: '天元历302年 戌时',
        storySortKey: 1,
        discourseIndex: 0,
        canonLevel: 'canonical',
        linkedNodeUid: n1,
        linkedLocationUid: poiPawn,
        participantUids: [pHero, pVillain],
      },
    ],
    candidatePools: [],
    processArchive: {
      uid: createUid('archive'),
      work: workUid,
      picks: [],
      humanEdits: [],
      aiDisclosure: { models: [], aiGeneratedRatio: 0, humanContributionRatio: 1, note: '过程档案' },
      updatedAt: now,
    },
  };
}

function buildBlankProject(
  workUid: UID,
  title: string,
  logline: string,
  stylePackId: string,
  now: string,
): ProjectWorkspaceData {
  const n1 = createUid('node');
  return {
    work: {
      uid: workUid,
      title,
      logline,
      genreTags: ['自由创作'],
      templateKind: 'blank',
      templateId: 'tpl-blank-worldtree',
      stylePackId,
      aiEnabledByModule: { persona: false, lore: false, map: false, narrative: false, polish: false },
      depthByModule: { persona: 'normal', world: 'normal', map: 'normal', narrative: 'normal' },
      publicDisclosure: { modelNames: [], registrationCode: 'LOCAL-PURE-WRITE', aiDisclaimer: '纯人工创作模式' },
      createdAt: now,
      updatedAt: now,
    },
    personas: [],
    loreEntries: [],
    factions: [],
    mapDoc: {
      uid: createUid('map'),
      work: workUid,
      title: `${title} · 世界地图`,
      seed: 101,
      width: 1000,
      height: 620,
      depthMode: 'normal',
      layers: [
        { id: 'terrain', name: '地形', kind: 'terrain', visible: true, opacity: 1 },
        { id: 'poi', name: '地点', kind: 'poi', visible: true, opacity: 1 },
      ],
      regions: [],
      pois: [],
      features: [],
      bindings: [],
      style: { palette: 'parchment', seaColor: '#cfdbe0', landColor: '#f1e9d8', gridVisible: true },
      source: { kind: 'procedural' },
    },
    narrativeGraph: {
      uid: createUid('node'),
      work: workUid,
      depthMode: 'normal',
      entryNodeUid: n1,
      nodes: [
        {
          uid: n1,
          work: workUid,
          title: '种子节点 · 故事的起点',
          kind: 'real',
          format: 'interactive-choices',
          canonLevel: 'canonical',
          summary: '写下你的第一行灵感',
          body: '',
          participantUids: [],
          loreUids: [],
          storyTimeLabel: '第1日',
          storyTimestamp: 1,
          discourseOrder: 0,
          position: { x: 160, y: 180 },
          tags: ['起点'],
        },
      ],
      edges: [],
    },
    relations: [],
    timeline: [],
    candidatePools: [],
    processArchive: {
      uid: createUid('archive'),
      work: workUid,
      picks: [],
      humanEdits: [],
      aiDisclosure: { models: [], aiGeneratedRatio: 0, humanContributionRatio: 1, note: '纯写模式过程档案' },
      updatedAt: now,
    },
  };
}
