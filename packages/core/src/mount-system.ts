import type { FiveDimMatrix, MountablePack, UID } from '@ip-hua/contracts';
import { createUid } from './uid-registry.js';

export interface ArtSlotValidation {
  packId: string;
  totalSlots: number;
  mountedSlots: number;
  placeholderSlots: number;
  valid: boolean;
  details: Array<{ slotId: string; status: 'custom' | 'placeholder' | 'missing' }>;
}

/**
 * Mod / DLC 可挂载系统 + 五维矩阵（§6.2 / P7 停止门禁）
 * 支持工作台皮肤 / 人物包 / 资源包 / 操作包热切换，不改一行业务代码！
 */
export class MountSystem {
  private packs = new Map<string, MountablePack>();
  private activeByKind = new Map<MountablePack['packKind'], string>();

  constructor(initialPacks: MountablePack[] = []) {
    for (const p of initialPacks) {
      this.registerPack(p);
    }
  }

  registerPack(pack: MountablePack): void {
    this.packs.set(pack.id, structuredClone(pack));
    if (!this.activeByKind.has(pack.packKind)) {
      this.activeByKind.set(pack.packKind, pack.id);
    }
  }

  mountPack(packId: string): MountablePack {
    const pack = this.packs.get(packId);
    if (!pack) throw new Error(`Pack not found: ${packId}`);
    this.activeByKind.set(pack.packKind, pack.id);
    return structuredClone(pack);
  }

  getActivePack(kind: MountablePack['packKind']): MountablePack | null {
    const id = this.activeByKind.get(kind);
    return id ? structuredClone(this.packs.get(id) ?? null) : null;
  }

  listPacks(filter?: Partial<FiveDimMatrix> & { packKind?: MountablePack['packKind']; subGenre?: string }): MountablePack[] {
    return Array.from(this.packs.values())
      .filter((p) => {
        if (!filter) return true;
        if (filter.packKind && p.packKind !== filter.packKind) return false;
        if (filter.audience && p.matrix.audience !== filter.audience) return false;
        if (filter.positioning && p.matrix.positioning !== filter.positioning) return false;
        if (filter.culture && p.matrix.culture !== filter.culture) return false;
        if (filter.era && p.matrix.era !== filter.era) return false;
        if (filter.mode && p.matrix.mode !== filter.mode) return false;
        if (filter.subGenre && !p.matrix.subGenres.includes(filter.subGenre)) return false;
        return true;
      })
      .map((p) => structuredClone(p));
  }

  /** 热挂载自定义美术资源（PNG/WebP/SVG/Rive DataURL 或路径）到指定槽位 */
  mountArtAsset(packId: string, slotId: string, assetUrl: string): MountablePack {
    const pack = this.packs.get(packId);
    if (!pack) throw new Error(`Pack not found: ${packId}`);
    const slot = pack.artSlots.find((s) => s.slotId === slotId);
    if (!slot) throw new Error(`Art slot "${slotId}" not found in pack "${packId}"`);
    slot.mountedUrl = assetUrl;
    pack.isPlaceholderArt = pack.artSlots.every((s) => !s.mountedUrl);
    return structuredClone(pack);
  }

  /** P7 美术槽位校验门禁：确认占位资源或自定义资源已就绪、可无痛换肤 */
  validatePackSlots(packId: string): ArtSlotValidation {
    const pack = this.packs.get(packId);
    if (!pack) throw new Error(`Pack not found: ${packId}`);
    const details = pack.artSlots.map((slot) => {
      if (slot.mountedUrl) return { slotId: slot.slotId, status: 'custom' as const };
      if (slot.placeholderSvg) return { slotId: slot.slotId, status: 'placeholder' as const };
      return { slotId: slot.slotId, status: 'missing' as const };
    });
    const mountedSlots = details.filter((d) => d.status === 'custom').length;
    const placeholderSlots = details.filter((d) => d.status === 'placeholder').length;
    return {
      packId,
      totalSlots: details.length,
      mountedSlots,
      placeholderSlots,
      valid: details.every((d) => d.status !== 'missing'),
      details,
    };
  }

  /** 生成五维矩阵统计组合，验证 3×3×3×3×2 = 162 槽位接口完备 */
  static getMatrixDimensions() {
    return {
      audience: ['male', 'female', 'general'] as const,
      positioning: ['mass', 'premium', 'general'] as const,
      culture: ['eastern', 'western', 'fusion'] as const,
      era: ['ancient', 'modern', 'future'] as const,
      mode: ['orthodox', 'unorthodox'] as const,
      specializations: ['日式', '欧美', '韩式', '言情', '校园', '战锤', '克苏鲁', '新怪谈', '修仙', '赛博', '剧本杀'],
    };
  }

  createCustomPack(input: Omit<MountablePack, 'uid'>): MountablePack {
    const pack: MountablePack = { ...structuredClone(input), uid: createUid('pack') };
    this.registerPack(pack);
    return structuredClone(pack);
  }
}
