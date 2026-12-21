import type { SzObject } from './object.js';
import type { UID } from './uid.js';

export type EventHandler<T = unknown> = (payload: T) => void;

export interface EventBusContract {
  emit<T = unknown>(topic: string, payload: T): void;
  on<T = unknown>(topic: string, handler: EventHandler<T>): () => void;
  once<T = unknown>(topic: string, handler: EventHandler<T>): () => void;
}

export interface CapsuleDataPort {
  read(uid: UID): SzObject | null;
  write(uid: UID, patch: Record<string, unknown>): SzObject;
  listByType(type: string): SzObject[];
}

export interface CapsuleContext {
  workUid: UID;
  events: EventBusContract;
  data: CapsuleDataPort;
  emitTokenUsage: (record: {
    module: string;
    model: string;
    tokensIn: number;
    tokensOut: number;
    purpose: string;
  }) => void;
}

export interface Capsule {
  id: string;
  version: string;
  title: string;
  mount(ctx: CapsuleContext): void;
  unmount?(): void;
  commands: Record<string, (args?: unknown) => unknown>;
}
