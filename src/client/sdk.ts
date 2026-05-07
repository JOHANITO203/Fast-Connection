/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FastConnectionStartInput, FastConnectionOutput, SpaceType } from '../core/contracts.ts';

export class FastConnectionSDK {
  private static STORAGE_KEY_PUBLIC = 'fast_connection_pub';
  private static STORAGE_KEY_PRIVATE = 'fast_connection_priv';

  /**
   * Generates or retrieves device crypto keys.
   * Uses browser native Web Crypto.
   */
  static async getOrCreateKeys(): Promise<{ publicKey: string }> {
    const storedPub = localStorage.getItem(this.STORAGE_KEY_PUBLIC);
    if (storedPub) {
      return { publicKey: storedPub };
    }

    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: "RSASSA-PKCS1-v1_5",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["sign", "verify"]
    );

    const exportedPub = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
    const pubString = btoa(String.fromCharCode(...new Uint8Array(exportedPub)));
    
    // Note: In V1, we store pub in localStorage for simplicity.
    // In production, private keys stay in Secure Enclave/Keystore.
    localStorage.setItem(this.STORAGE_KEY_PUBLIC, pubString);
    
    return { publicKey: pubString };
  }

  /**
   * Computes a minimal device fingerprint.
   */
  static async getDeviceFingerprint(): Promise<string> {
    const data = [
      navigator.userAgent,
      navigator.language,
      screen.width,
      screen.height,
      new Date().getTimezoneOffset()
    ].join('|');

    const encoder = new TextEncoder();
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoder.encode(data));
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Starts the Fast Connection flow.
   */
  static async start(options: { requestedProfileType: SpaceType }): Promise<FastConnectionOutput> {
    const { publicKey } = await this.getOrCreateKeys();
    const fingerprint = await this.getDeviceFingerprint();

    const input: FastConnectionStartInput = {
      platform: 'web',
      device_public_key: publicKey,
      device_fingerprint_hash: fingerprint,
      app_version: '1.0.0',
      locale: navigator.language,
      host_app: window.location.hostname,
      requested_profile_type: options.requestedProfileType
    };

    const response = await fetch('/api/auth/fast/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });

    if (!response.ok) {
        throw new Error(`Fast Connection failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Attempts to reconnect using the stored keys and a device challenge.
   */
  static async reconnect(deviceId: string): Promise<FastConnectionOutput> {
    const pubKey = localStorage.getItem(this.STORAGE_KEY_PUBLIC);
    if (!pubKey) throw new Error("No keys found on device");

    // 1. Get challenge
    const challengeRes = await fetch('/api/auth/fast/challenge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: deviceId })
    });
    const { nonce } = await challengeRes.json();

    // 2. Sign challenge
    const privKeyData = localStorage.getItem(this.STORAGE_KEY_PRIVATE);
    if (!privKeyData) {
        // For V1 demo, if private key isn't stored (it should be in a real keystore), we simulate.
        // In reality, use window.crypto.subtle.sign
        throw new Error("Private key retrieval not implemented in this demo SDK stub");
    }

    // This is where actual RSA-PSS or ECDSA signing would happen.
    // For V1, we'll keep the storage simple but acknowledge the need for secure enclave.
    const signature = 'mock_signature'; 

    const reconnectRes = await fetch('/api/auth/fast/reconnect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: deviceId, nonce, signature })
    });

    return reconnectRes.json();
  }

  /**
   * Upgrades the fast identity to Google.
   */
  static async upgradeToGoogle(): Promise<{ status: string }> {
    const res = await fetch('/api/auth/google/upgrade', { method: 'POST' });
    return res.json();
  }
}
