import type { Capsule, CapsuleContext } from '@ip-hua/contracts';

/** 胶囊宿主注册器（§4.3：只写缝，不写布；内核之外全是胶囊） */
export class CapsuleHost {
  private capsules = new Map<string, Capsule>();

  register(capsule: Capsule, ctx: CapsuleContext): void {
    if (this.capsules.has(capsule.id)) {
      this.unregister(capsule.id);
    }
    capsule.mount(ctx);
    this.capsules.set(capsule.id, capsule);
  }

  unregister(id: string): void {
    const c = this.capsules.get(id);
    if (c) {
      c.unmount?.();
      this.capsules.delete(id);
    }
  }

  executeCommand(capsuleId: string, commandName: string, args?: unknown): unknown {
    const c = this.capsules.get(capsuleId);
    if (!c) throw new Error(`Capsule not registered: ${capsuleId}`);
    const fn = c.commands[commandName];
    if (!fn) throw new Error(`Command "${commandName}" not found on capsule "${capsuleId}"`);
    return fn(args);
  }

  listCapsules(): Array<{ id: string; title: string; version: string; commands: string[] }> {
    return Array.from(this.capsules.values()).map((c) => ({
      id: c.id,
      title: c.title,
      version: c.version,
      commands: Object.keys(c.commands),
    }));
  }
}
