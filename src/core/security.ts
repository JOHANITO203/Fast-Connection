/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Security utilities using Web Crypto API.
 */
export const crypto = {
  /**
   * Generates a SHA-256 hash of a string.
   */
  async hash(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Generates a random secure token.
   */
  generateToken(length: number = 32): string {
    const bytes = new Uint8Array(length);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Verifies a signature using a public key.
   * Expects RSASSA-PKCS1-v1_5.
   */
  async verifySignature(publicKeyBase64: string, signatureBase64: string, data: string): Promise<boolean> {
    try {
      const binaryPub = Uint8Array.from(atob(publicKeyBase64), c => c.charCodeAt(0));
      const binarySig = Uint8Array.from(atob(signatureBase64), c => c.charCodeAt(0));
      const encoder = new TextEncoder();
      const binaryData = encoder.encode(data);

      const key = await globalThis.crypto.subtle.importKey(
        'spki',
        binaryPub,
        {
          name: "RSASSA-PKCS1-v1_5",
          hash: "SHA-256",
        },
        false,
        ['verify']
      );

      return await globalThis.crypto.subtle.verify(
        "RSASSA-PKCS1-v1_5",
        key,
        binarySig,
        binaryData
      );
    } catch (e) {
      console.error("Signature verification error:", e);
      return false;
    }
  }
};
