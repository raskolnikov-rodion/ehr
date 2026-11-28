import { InMemoryIdempotencyStore } from './idempotency-store';

const created = { status: 201, body: { id: 'ord-1' } };

describe('InMemoryIdempotencyStore', () => {
  it('claims a new key, storing it as pending', () => {
    const store = new InMemoryIdempotencyStore();

    expect(store.start('key-1', 'hash-1')).toBeUndefined();
    expect(store.start('key-1', 'hash-1')).toEqual({
      status: 'pending',
      requestHash: 'hash-1',
    });
  });

  it('keeps the response once the key is complete', () => {
    const store = new InMemoryIdempotencyStore();
    store.start('key-1', 'hash-1');

    store.complete('key-1', created);

    expect(store.start('key-1', 'hash-2')).toEqual({
      status: 'done',
      requestHash: 'hash-1',
      response: created,
    });
  });

  it('forgets a released pending key, so it can be claimed again', () => {
    const store = new InMemoryIdempotencyStore();
    store.start('key-1', 'hash-1');

    store.release('key-1');

    expect(store.start('key-1', 'hash-1')).toBeUndefined();
  });

  it("doesn't release a completed key", () => {
    const store = new InMemoryIdempotencyStore();
    store.start('key-1', 'hash-1');
    store.complete('key-1', created);

    store.release('key-1');

    expect(store.start('key-1', 'hash-1')).toMatchObject({ status: 'done' });
  });

  it("refuses to complete a key that isn't pending", () => {
    const store = new InMemoryIdempotencyStore();

    expect(() => store.complete('key-1', created)).toThrow();
  });

  it('keeps copies of responses', () => {
    const store = new InMemoryIdempotencyStore();
    const response = { status: 201, body: { id: 'ord-1' } };
    store.start('key-1', 'hash-1');
    store.complete('key-1', response);

    response.body.id = 'changed';
    const read = store.start('key-1', 'hash-1');
    if (read?.status === 'done') read.response.status = 500;

    expect(store.start('key-1', 'hash-1')).toMatchObject({
      response: created,
    });
  });
});
