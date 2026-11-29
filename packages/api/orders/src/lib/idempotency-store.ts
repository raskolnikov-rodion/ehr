/** A response kept so a retried request can be answered with it again. */
export interface StoredResponse {
  status: number;
  body: unknown;
}

export type IdempotencyEntry =
  | { status: 'pending'; requestHash: string }
  | { status: 'done'; requestHash: string; response: StoredResponse };

/**
 * Remembers each `Idempotency-Key` with a hash of the request that used it,
 * so a retried request isn't carried out twice.
 *
 * Synchronous on purpose: `start` checks for a key and claims it in one step,
 * so two requests with the same key can't both see it as new. A database
 * would do the same with a unique constraint on the key.
 */
export interface IdempotencyStore {
  /**
   * The entry for `key`, if it has been used. If it hasn't, stores a pending
   * entry for it and returns `undefined`: the caller now owns the key.
   */
  start(key: string, requestHash: string): IdempotencyEntry | undefined;
  /** Stores the response for a pending key. */
  complete(key: string, response: StoredResponse): void;
  /** Forgets a pending key, so the request can be retried. */
  release(key: string): void;
}

export class InMemoryIdempotencyStore implements IdempotencyStore {
  private readonly entries = new Map<string, IdempotencyEntry>();

  start(key: string, requestHash: string): IdempotencyEntry | undefined {
    const entry = this.entries.get(key);
    if (entry) return structuredClone(entry);
    this.entries.set(key, { status: 'pending', requestHash });
    return undefined;
  }

  complete(key: string, response: StoredResponse): void {
    const entry = this.entries.get(key);
    if (entry?.status !== 'pending') {
      throw new Error(`Idempotency key ${key} is not pending`);
    }
    this.entries.set(key, {
      status: 'done',
      requestHash: entry.requestHash,
      // Copy in and copy out, so no caller holds a reference to it.
      response: structuredClone(response),
    });
  }

  release(key: string): void {
    // A completed key is kept: its response must be replayed, not redone.
    if (this.entries.get(key)?.status === 'pending') this.entries.delete(key);
  }
}
