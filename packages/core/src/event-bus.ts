import type { EventBusContract, EventHandler } from '@ip-hua/contracts';

export interface BusEventRecord {
  id: number;
  topic: string;
  payload: unknown;
  at: string;
}

/** 唯一事件总线（§4.3 / §15 反 Frankenstein：全平台一条事件总线） */
export class EventBus implements EventBusContract {
  private listeners = new Map<string, Set<EventHandler>>();
  private history: BusEventRecord[] = [];
  private counter = 0;

  emit<T = unknown>(topic: string, payload: T): void {
    this.counter += 1;
    this.history.push({
      id: this.counter,
      topic,
      payload,
      at: new Date().toISOString(),
    });
    if (this.history.length > 500) {
      this.history.shift();
    }

    const direct = this.listeners.get(topic);
    if (direct) {
      for (const fn of direct) fn(payload);
    }
    const wild = this.listeners.get('*');
    if (wild) {
      for (const fn of wild) fn({ topic, payload });
    }
  }

  on<T = unknown>(topic: string, handler: EventHandler<T>): () => void {
    let set = this.listeners.get(topic);
    if (!set) {
      set = new Set();
      this.listeners.set(topic, set);
    }
    set.add(handler as EventHandler);
    return () => {
      set?.delete(handler as EventHandler);
    };
  }

  once<T = unknown>(topic: string, handler: EventHandler<T>): () => void {
    const off = this.on<T>(topic, (payload) => {
      off();
      handler(payload);
    });
    return off;
  }

  getHistory(limit = 50): BusEventRecord[] {
    return this.history.slice(-limit);
  }
}
