import type { PersonaBookEntry, PersonaCard, PersonaExample, PersonaRelation, PersonaSheet } from '@ip-hua/contracts';
import { PERSONA_DIMENSIONS, PersonaSheetSchema } from '@ip-hua/contracts';

export type PersonaSheetSeed = Partial<Omit<PersonaSheet, 'relationships' | 'lorebook' | 'examples'>> & {
  relationships?: Array<Partial<PersonaRelation>>;
  lorebook?: Array<Partial<PersonaBookEntry>>;
  examples?: Array<Partial<PersonaExample>>;
};

export function createEmptyPersonaSheet(seed?: PersonaSheetSeed): PersonaSheet {
  return PersonaSheetSchema.parse({ ...(seed ?? {}) });
}

export function ensurePersonaSheet(persona: PersonaCard): PersonaSheet {
  if (persona.sheet) {
    return PersonaSheetSchema.parse({
      ...persona.sheet,
      nickname: persona.sheet.nickname || persona.deep.identity.aliases[0] || '',
      gender: persona.sheet.gender || '',
      age: persona.sheet.age || (persona.deep.identity.age !== '未知' ? persona.deep.identity.age : ''),
      identity: persona.sheet.identity || persona.deep.identity.occupation || persona.deep.identity.role || '',
      description: persona.sheet.description || persona.expressive.freeformBio || '',
      personality: persona.sheet.personality || persona.deep.temperamentBase || '',
      scenario: persona.sheet.scenario || persona.deep.situation || '',
      personaSetting: persona.sheet.personaSetting || persona.deep.situation || persona.deep.temperamentBase || '',
      goal: persona.sheet.goal || persona.deep.motivation || '',
      wound: persona.sheet.wound || persona.deep.trauma || '',
      tone: persona.sheet.tone || persona.deep.speechStyle || '',
      catchphrases:
        persona.sheet.catchphrases.length > 0
          ? persona.sheet.catchphrases
          : (persona.deep.voiceFingerprint?.catchphrases ?? []),
      taboos:
        persona.sheet.taboos.length > 0
          ? persona.sheet.taboos
          : (persona.deep.voiceFingerprint?.tabooWords ?? []),
      intro: persona.sheet.intro || persona.expressive.freeformBio || '',
      greeting: persona.sheet.greeting || persona.deep.samples[0] || '',
      altGreetings: persona.sheet.altGreetings.length > 0 ? persona.sheet.altGreetings : persona.deep.samples.slice(1),
      tags: persona.sheet.tags.length > 0 ? persona.sheet.tags : persona.tags,
    });
  }
  const intro = persona.expressive.freeformBio || '';
  const greeting = persona.deep.samples[0] ?? '';
  return PersonaSheetSchema.parse({
    nickname: persona.deep.identity.aliases[0] ?? '',
    gender: '',
    age: persona.deep.identity.age && persona.deep.identity.age !== '未知' ? persona.deep.identity.age : '',
    species: '',
    appearance: '',
    identity: persona.deep.identity.occupation || persona.deep.identity.role || '',
    affiliation: '',
    intro,
    greeting,
    altGreetings: persona.deep.samples.slice(1),
    personaSetting: persona.deep.situation || persona.deep.temperamentBase || '',
    description: intro,
    personality: persona.deep.temperamentBase || '',
    scenario: persona.deep.situation || '',
    mesExample: formatMesExamples([]),
    examples: [],
    systemPrompt: '',
    postHistory: '',
    creatorNotes: '',
    creator: '',
    characterVersion: '',
    background: '',
    goal: persona.deep.motivation || '',
    fear: '',
    wound: persona.deep.trauma || '',
    secret: '',
    catchphrases: persona.deep.voiceFingerprint?.catchphrases ?? [],
    speechTics: [],
    tone: persona.deep.speechStyle || '',
    taboos: persona.deep.voiceFingerprint?.tabooWords ?? [],
    likes: [],
    dislikes: [],
    habits: [],
    values: [],
    relationships: [],
    lorebook: [],
    tags: [...persona.tags],
    source: 'manual',
  });
}

export function parseMesExamples(mesExample: string): PersonaExample[] {
  const raw = (mesExample || '').trim();
  if (!raw) return [];
  const blocks = raw
    .split(/<START>/gi)
    .map((b) => b.trim())
    .filter(Boolean);
  const out: PersonaExample[] = [];
  for (const block of blocks) {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let user = '';
    let char = '';
    for (const line of lines) {
      const um = /^\{\{user\}\}\s*[:：]?\s*(.*)$/i.exec(line) || /^(用户|玩家)\s*[:：]\s*(.*)$/.exec(line);
      if (um) {
        user = (um[2] ?? um[1] ?? '').trim();
        continue;
      }
      const cm = /^\{\{char\}\}\s*[:：]?\s*(.*)$/i.exec(line) || /^(角色|对方)\s*[:：]\s*(.*)$/.exec(line);
      if (cm) {
        char = [char, (cm[2] ?? cm[1] ?? '').trim()].filter(Boolean).join('\n');
        continue;
      }
      if (char) char = `${char}\n${line}`;
      else if (user) user = `${user}\n${line}`;
      else user = line;
    }
    if (user || char) out.push({ user, char });
  }
  return out;
}

export function formatMesExamples(examples: PersonaExample[]): string {
  if (!examples || examples.length === 0) return '';
  return examples.map((ex) => `<START>\n{{user}}: ${ex.user}\n{{char}}: ${ex.char}`).join('\n');
}

export function selectPersonaBookEntries(persona: PersonaCard, contextText: string): PersonaSheet['lorebook'] {
  const book = persona.sheet?.lorebook ?? [];
  if (book.length === 0) return [];
  const lower = contextText.toLowerCase();
  return book
    .filter((e) => {
      if (!e.enabled) return false;
      if (e.constant || e.keys.length === 0) return true;
      return e.keys.some((k) => k.trim() && lower.includes(k.trim().toLowerCase()));
    })
    .sort((a, b) => b.order - a.order);
}

export interface PersonaCompleteness {
  filled: number;
  total: number;
  ratio: number;
  missing: Array<{ key: string; label: string }>;
}

const COMPLETENESS_FIELDS: Array<{ key: keyof PersonaSheet; label: string }> = [
  { key: 'intro', label: '人物介绍' },
  { key: 'greeting', label: '开场白' },
  { key: 'personaSetting', label: '人物设定' },
  { key: 'appearance', label: '外貌' },
  { key: 'background', label: '背景经历' },
  { key: 'personality', label: '性格' },
  { key: 'goal', label: '核心目标' },
  { key: 'fear', label: '恐惧/软肋' },
  { key: 'wound', label: '创伤/心结' },
  { key: 'secret', label: '隐藏秘密' },
  { key: 'tone', label: '说话语气' },
  { key: 'catchphrases', label: '口头禅' },
  { key: 'speechTics', label: '口癖/语言习惯' },
  { key: 'taboos', label: '禁忌/雷区' },
  { key: 'likes', label: '喜好' },
  { key: 'dislikes', label: '厌恶' },
  { key: 'habits', label: '习惯动作' },
  { key: 'values', label: '价值观' },
  { key: 'relationships', label: '人物关系' },
  { key: 'examples', label: '对话示例' },
  { key: 'altGreetings', label: '备选开场白' },
  { key: 'lorebook', label: '随身世界书' },
  { key: 'systemPrompt', label: '角色系统提示' },
  { key: 'postHistory', label: '历史后指令' },
  { key: 'gender', label: '性别' },
  { key: 'age', label: '年龄' },
];

export function personaCardCompleteness(persona: PersonaCard): PersonaCompleteness {
  const sheet = ensurePersonaSheet(persona);
  const missing: Array<{ key: string; label: string }> = [];
  let filled = 0;
  for (const f of COMPLETENESS_FIELDS) {
    const v = sheet[f.key];
    const ok = Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim().length > 0 : Boolean(v);
    if (ok) filled += 1;
    else missing.push({ key: f.key, label: f.label });
  }
  return { filled, total: COMPLETENESS_FIELDS.length, ratio: filled / COMPLETENESS_FIELDS.length, missing };
}

export function personaDimensionScores(persona: PersonaCard): Record<string, number> {
  const s = persona.expressive.sliders ?? {};
  const anger = s.anger ?? 5;
  const out: Record<string, number> = {};
  for (const d of PERSONA_DIMENSIONS) {
    if (typeof s[d.key] === 'number') {
      out[d.key] = s[d.key]!;
      continue;
    }
    switch (d.key) {
      case 'aggression':
        out[d.key] = Math.round((anger + (s.ambition ?? 10)) / 2);
        break;
      case 'selfControl':
        out[d.key] = Math.max(0, Math.min(20, 20 - Math.round(anger * 0.5) + Math.round(((s.caution ?? 10) - 10) * 0.5)));
        break;
      case 'curiosity':
        out[d.key] = Math.round((persona.deep.bigFive.O / 100) * 20);
        break;
      case 'loyalty':
        out[d.key] = Math.round((persona.deep.bigFive.A / 100) * 20);
        break;
      case 'rationality':
        out[d.key] = Math.round((persona.deep.bigFive.C / 100) * 20);
        break;
      case 'expressiveness':
        out[d.key] = Math.round((persona.deep.bigFive.E / 100) * 20);
        break;
      case 'romance':
        out[d.key] = Math.round(((s.empathy ?? 10) + (100 - persona.deep.bigFive.N) / 10) / 2);
        break;
      case 'humor':
        out[d.key] = 10;
        break;
      case 'fanaticism':
        out[d.key] = Math.round(((s.ambition ?? 10) + anger) / 2);
        break;
      default:
        out[d.key] = 10;
    }
  }
  return out;
}

export function composePersonaCardPrompt(persona: PersonaCard): string {
  const sheet = ensurePersonaSheet(persona);
  const name = persona.deep.identity.name || sheet.nickname || '未命名角色';
  const lines: string[] = [];
  const push = (title: string, body: string | string[]) => {
    const text = Array.isArray(body) ? body.filter(Boolean).join('\n') : (body ?? '').trim();
    if (text) lines.push(`【${title}】\n${text}`);
  };
  const idLine = [
    sheet.nickname && sheet.nickname !== name ? `昵称：${sheet.nickname}` : '',
    sheet.gender ? `性别：${sheet.gender}` : '',
    sheet.age ? `年龄：${sheet.age}` : '',
    sheet.species ? `种族：${sheet.species}` : '',
    sheet.identity ? `身份：${sheet.identity}` : '',
    sheet.affiliation ? `所属：${sheet.affiliation}` : '',
  ]
    .filter(Boolean)
    .join(' ｜ ');
  push('角色档案', idLine);
  push('外貌', sheet.appearance);
  push('人物介绍', sheet.intro);
  push('性格', [sheet.personality, persona.deep.temperamentBase, persona.expressive.archetypeTags.join('、')].filter(Boolean));
  push('背景经历', [sheet.background, sheet.description].filter(Boolean));
  push('当前场景与设定', [sheet.scenario, sheet.personaSetting, persona.deep.situation].filter(Boolean));
  if (sheet.relationships.length > 0) {
    push(
      '人物关系',
      sheet.relationships.map(
        (r) => `${r.name}：${r.relation || '关系未明'}${r.attitude ? `（态度：${r.attitude}）` : ''}${r.note ? `｜${r.note}` : ''}`,
      ),
    );
  }
  push(
    '驱动与软肋',
    [
      sheet.goal ? `目标：${sheet.goal}` : '',
      sheet.fear ? `恐惧：${sheet.fear}` : '',
      sheet.wound ? `心结：${sheet.wound}` : '',
      sheet.secret ? `秘密（仅作者与主持可见）：${sheet.secret}` : '',
    ].filter(Boolean),
  );
  push(
    '语言风格',
    [
      sheet.tone || persona.deep.speechStyle,
      sheet.speechTics.length > 0 ? `口癖：${sheet.speechTics.join('、')}` : '',
      sheet.catchphrases.length > 0 ? `口头禅：${sheet.catchphrases.join('、')}` : '',
    ].filter(Boolean),
  );
  push(
    '禁忌与偏好',
    [
      sheet.taboos.length > 0 ? `雷区：${sheet.taboos.join('、')}` : '',
      sheet.likes.length > 0 ? `喜欢：${sheet.likes.join('、')}` : '',
      sheet.dislikes.length > 0 ? `厌恶：${sheet.dislikes.join('、')}` : '',
      sheet.habits.length > 0 ? `习惯：${sheet.habits.join('、')}` : '',
      sheet.values.length > 0 ? `看重：${sheet.values.join('、')}` : '',
    ].filter(Boolean),
  );
  push('开场白', sheet.greeting || persona.deep.samples[0] || '');
  push('备选开场白', sheet.altGreetings.map((g, i) => `[${i + 1}] ${g}`));
  const examples = sheet.examples.length > 0 ? sheet.examples : parseMesExamples(sheet.mesExample);
  push('对话示例', examples.map((ex) => `{{user}}: ${ex.user}\n{{char}}: ${ex.char}`));
  push('随身世界书', sheet.lorebook.filter((e) => e.enabled).map((e) => `〔${e.keys.join('/') || '常驻'}〕${e.content}`));
  push('角色系统提示', sheet.systemPrompt);
  push('历史后指令', sheet.postHistory);
  return `# 角色卡：${name}\n${lines.join('\n\n')}`;
}
