import type { LoreEntry, PersonaCard, UID } from '@ip-hua/contracts';
import { createUid } from '@ip-hua/core';

/**
 * SillyTavern 原生世界书（Lorebook JSON）双向互通（§5 / §6.1 / §15 验收：导入导出回读一致）
 * 仅遵循公开 JSON 数据格式规范，零 AGPL 代码引入。
 */
export interface TavernLorebookJson {
  name?: string;
  description?: string;
  entries: Record<
    string,
    {
      uid: number;
      key: string[];
      keysecondary: string[];
      comment: string;
      content: string;
      constant: boolean;
      selective: boolean;
      order: number;
      position: number;
      disable: boolean;
      extensions?: {
        ipHuaUid?: string;
        canonLevel?: string;
        category?: string;
      };
    }
  >;
}

export function exportLorebookToTavernJson(workTitle: string, entries: LoreEntry[]): TavernLorebookJson {
  const mapped: TavernLorebookJson['entries'] = {};
  entries.forEach((e, idx) => {
    mapped[String(idx)] = {
      uid: idx,
      key: [...e.keys],
      keysecondary: [...e.secondaryKeys],
      comment: e.title,
      content: e.content,
      constant: e.keys.length === 0,
      selective: e.secondaryKeys.length > 0,
      order: e.priority,
      position: e.position === 'tail' ? 1 : 0,
      disable: !e.enabled,
      extensions: {
        ipHuaUid: e.uid,
        canonLevel: e.canonLevel,
        category: e.category,
      },
    };
  });
  return {
    name: `${workTitle} · 世界书`,
    description: '由创世新作（IP化）导出，兼容酒馆 Lorebook JSON',
    entries: mapped,
  };
}

export function importTavernJsonToLorebook(workUid: UID, raw: TavernLorebookJson | string): LoreEntry[] {
  const parsed: TavernLorebookJson = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const list = Array.isArray(parsed.entries)
    ? parsed.entries
    : Object.values(parsed.entries ?? {});

  return list.map((item, idx) => {
    const ext = item.extensions ?? {};
    const validUid = ext.ipHuaUid && /^sz:lore:[a-zA-Z0-9_-]{4,64}$/.test(ext.ipHuaUid)
      ? (ext.ipHuaUid as UID)
      : createUid('lore');
    return {
      uid: validUid,
      work: workUid,
      title: item.comment || `导入词条 #${idx + 1}`,
      category: (ext.category as LoreEntry['category']) || 'worldview',
      keys: Array.isArray(item.key) ? item.key : [],
      secondaryKeys: Array.isArray(item.keysecondary) ? item.keysecondary : [],
      content: item.content ?? '',
      priority: typeof item.order === 'number' ? item.order : 100,
      position: item.position === 1 ? 'tail' : 'head',
      canonLevel: (ext.canonLevel as LoreEntry['canonLevel']) || 'canonical',
      enabled: !item.disable,
      linkedUids: [],
      constraints: [],
    };
  });
}

/**
 * 酒馆角色卡（Chara Card V2 JSON / PNG tEXt `chara` chunk）互通（纯 PNG 二进制规范实现）
 */
export interface TavernCharaCardV2 {
  spec: 'chara_card_v2';
  spec_version: '2.0';
  data: {
    name: string;
    description: string;
    personality: string;
    scenario: string;
    first_mes: string;
    mes_example: string;
    tags: string[];
    creator_notes?: string;
    extensions?: { ipHuaUid?: string; mbti?: string; zodiac?: string };
  };
}

export function exportPersonaToTavernCard(persona: PersonaCard): TavernCharaCardV2 {
  return {
    spec: 'chara_card_v2',
    spec_version: '2.0',
    data: {
      name: persona.deep.identity.name,
      description: [
        persona.expressive.freeformBio,
        persona.deep.trauma ? `创伤：${persona.deep.trauma}` : '',
        persona.deep.motivation ? `动机：${persona.deep.motivation}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      personality: [
        persona.deep.temperamentBase,
        ...persona.expressive.archetypeTags,
        ...persona.deep.traits,
      ]
        .filter(Boolean)
        .join('、'),
      scenario: persona.deep.situation,
      first_mes: persona.deep.samples[0] ?? `你好，我是${persona.deep.identity.name}。`,
      mes_example: persona.deep.samples.join('\n'),
      tags: [...persona.tags, ...persona.expressive.archetypeTags],
      creator_notes: 'Exported from 创世新作 (IP化)',
      extensions: {
        ipHuaUid: persona.uid,
        mbti: persona.expressive.mbti,
        zodiac: persona.expressive.zodiac,
      },
    },
  };
}

export function importTavernCardToPersona(workUid: UID, card: TavernCharaCardV2): PersonaCard {
  const d = card.data;
  return {
    uid: createUid('persona'),
    work: workUid,
    depthMode: 'deep',
    expressive: {
      archetypeTags: d.tags ?? [],
      mbti: d.extensions?.mbti,
      zodiac: d.extensions?.zodiac,
      sliders: { anger: 5, trust: 10, ambition: 10, caution: 10, empathy: 10 },
      freeformBio: d.description ?? '',
    },
    deep: {
      identity: {
        name: d.name || '酒馆导入角色',
        aliases: [],
        role: '导入角色',
        age: '未知',
        occupation: '',
      },
      bigFive: { O: 65, C: 60, E: 55, A: 55, N: 45 },
      temperamentBase: d.personality ?? '',
      traits: (d.tags ?? []).slice(0, 5),
      trauma: '',
      motivation: '',
      resources: [],
      abilities: [],
      situation: d.scenario ?? '',
      emotion: { initial: 'calm', current: 'calm', intensity: 5, triggers: [] },
      language: '',
      speechStyle: '',
      samples: [d.first_mes, ...(d.mes_example ? d.mes_example.split('\n') : [])].filter(Boolean),
    },
    aiControlledInPlay: true,
    tags: ['酒馆导入', ...(d.tags ?? [])],
  };
}

const PNG_SIG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

/** 从 PNG 二进制块中提取 tEXt `chara` base64 角色卡数据（兼容 SillyTavern PNG 卡） */
export function parseTavernPngCharaChunk(pngBytes: Uint8Array): TavernCharaCardV2 | null {
  if (pngBytes.length < 24) return null;
  for (let i = 0; i < 8; i++) {
    if (pngBytes[i] !== PNG_SIG[i]) return null;
  }
  const view = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  let offset = 8;
  const decoder = new TextDecoder('latin1');
  while (offset + 12 <= pngBytes.length) {
    const length = view.getUint32(offset);
    const type = decoder.decode(pngBytes.subarray(offset + 4, offset + 8));
    if (type === 'tEXt') {
      const dataStart = offset + 8;
      const chunkBytes = pngBytes.subarray(dataStart, dataStart + length);
      const nulIdx = chunkBytes.indexOf(0);
      if (nulIdx > 0) {
        const keyword = decoder.decode(chunkBytes.subarray(0, nulIdx));
        if (keyword === 'chara') {
          const b64 = decoder.decode(chunkBytes.subarray(nulIdx + 1));
          const jsonStr = decodeBase64Utf8(b64);
          const parsed = JSON.parse(jsonStr);
          if (parsed.spec === 'chara_card_v2') return parsed as TavernCharaCardV2;
          // Upgrade v1 card automatically
          return {
            spec: 'chara_card_v2',
            spec_version: '2.0',
            data: {
              name: parsed.name ?? '未命名',
              description: parsed.description ?? '',
              personality: parsed.personality ?? '',
              scenario: parsed.scenario ?? '',
              first_mes: parsed.first_mes ?? '',
              mes_example: parsed.mes_example ?? '',
              tags: parsed.tags ?? [],
            },
          };
        }
      }
    }
    offset += 12 + length;
  }
  return null;
}

/** 构造含 tEXt `chara` 块的最小合法 PNG（供角色卡 PNG 导出与回读测试） */
export function encodePersonaToTavernPng(persona: PersonaCard): Uint8Array {
  const card = exportPersonaToTavernCard(persona);
  const b64 = encodeBase64Utf8(JSON.stringify(card));
  const keyBytes = new TextEncoder().encode('chara');
  const valBytes = new TextEncoder().encode(b64);
  const textPayload = new Uint8Array(keyBytes.length + 1 + valBytes.length);
  textPayload.set(keyBytes, 0);
  textPayload[keyBytes.length] = 0;
  textPayload.set(valBytes, keyBytes.length + 1);

  // 1x1 warm-paper pixel IHDR + IDAT + tEXt + IEND
  const ihdr = makePngChunk('IHDR', new Uint8Array([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0]));
  const textChunk = makePngChunk('tEXt', textPayload);
  const iend = makePngChunk('IEND', new Uint8Array(0));

  const out = new Uint8Array(PNG_SIG.length + ihdr.length + textChunk.length + iend.length);
  let pos = 0;
  for (const part of [PNG_SIG, ihdr, textChunk, iend]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) chunk[4 + i] = type.charCodeAt(i);
  chunk.set(data, 8);
  view.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));
  return chunk;
}

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function encodeBase64Utf8(str: string): string {
  if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function decodeBase64Utf8(b64: string): string {
  if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf8').decode(bytes);
}
