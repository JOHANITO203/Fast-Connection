/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { crypto } from './security.ts';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Exclude ambiguous chars like 1, I, 0, O
const ALIAS_PREFIX = 'User-';

export class IdentityGenerator {
  /**
   * Generates a random ID with a prefix.
   * Format: {prefix}_{8-12 characters}
   */
  static generateId(prefix: string, length: number = 8): string {
    let result = `${prefix}_`;
    const bytes = new Uint8Array(length);
    globalThis.crypto.getRandomValues(bytes);
    
    for (let i = 0; i < length; i++) {
      result += ALPHABET.charAt(bytes[i] % ALPHABET.length);
    }
    
    return result;
  }

  static generateUserId(): string {
    return this.generateId('usr', 10);
  }

  static generateIdentityId(): string {
    return this.generateId('fid', 10);
  }

  static generateSpaceId(): string {
    return this.generateId('space', 10);
  }

  static generateDeviceId(): string {
    return this.generateId('dev', 10);
  }

  static generateSessionId(): string {
    return this.generateId('sess', 12);
  }

  /**
   * Generates a pseudonymous alias like User-X9K7
   */
  static generateAlias(): string {
    const bytes = new Uint8Array(4);
    globalThis.crypto.getRandomValues(bytes);
    let suffix = '';
    for (let i = 0; i < 4; i++) {
        suffix += ALPHABET.charAt(bytes[i] % ALPHABET.length);
    }
    return `${ALIAS_PREFIX}${suffix}`;
  }
}
