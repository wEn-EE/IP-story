import { z } from 'zod';

export const SzObjectTypes = [
  'work',
  'persona',
  'lore',
  'world',
  'faction',
  'map',
  'poi',
  'region',
  'node',
  'edge',
  'snapshot',
  'dice',
  'pool',
  'candidate',
  'archive',
  'token',
  'relation',
  'timeline',
  'summary',
  'prompt',
  'assistant',
  'eval',
  'pack',
  'skin',
  'post',
  'listing',
  'order',
  'settlement',
  'save',
  'branch',
  'chain',
  'screenplay',
  'room',
] as const;

export type SzObjectType = (typeof SzObjectTypes)[number];

export type UID<T extends SzObjectType = SzObjectType> = `sz:${T}:${string}`;

export const UID_REGEX = /^sz:([a-z]+):([a-zA-Z0-9_-]{4,64})$/;

export const UidSchema = z
  .string()
  .regex(UID_REGEX, 'UID must follow format sz:<type>:<id>') as unknown as z.ZodType<UID>;

export function isValidUid(value: string): value is UID {
  return UID_REGEX.test(value);
}

export function parseUid(uid: UID): { type: SzObjectType; id: string } {
  const m = UID_REGEX.exec(uid);
  if (!m) {
    throw new Error(`Invalid UID: ${uid}`);
  }
  return { type: m[1] as SzObjectType, id: m[2] };
}

export type Namespace = 'author://' | 'play://' | 'fork://';

export const NamespaceSchema = z.enum(['author://', 'play://', 'fork://']);
