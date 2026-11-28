import { randomUUID } from 'node:crypto';
import type { User } from '@org/models';

export interface SessionStore {
  /** Creates a session for the user and returns its token. */
  create(user: User): string;
  get(token: string): User | undefined;
  delete(token: string): void;
}

export class InMemorySessionStore implements SessionStore {
  private readonly sessions = new Map<string, User>();

  create(user: User): string {
    const token = randomUUID();
    this.sessions.set(token, user);
    return token;
  }

  get(token: string): User | undefined {
    return this.sessions.get(token);
  }

  delete(token: string): void {
    this.sessions.delete(token);
  }
}
