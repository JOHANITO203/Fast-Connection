/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { IdentityGenerator } from '../core/identity.ts';
import { 
  FastConnectionStartInput, FastConnectionOutput, User, ProfileSpace, 
  Membership, TrustedDevice, BFFSession 
} from '../core/contracts.ts';
import { ROLE_DEFINITIONS } from '../core/permissions.ts';
import { db } from './db.ts';
import { crypto } from '../core/security.ts';

export class AuthService {
  /**
   * Main entry point for Fast Connection bootstrap.
   */
  static async startFastConnection(input: FastConnectionStartInput): Promise<FastConnectionOutput> {
    const now = new Date();

    // 1. Check if device already bound
    const existingDevice = await db.findDeviceByPublicKey(input.device_public_key);
    if (existingDevice && existingDevice.status === 'trusted') {
      const user = await db.findUserById(existingDevice.user_id);
      if (user) {
        // Find existing membership and space
        const space = Array.from(db.profileSpaces.values()).find(s => s.id === existingDevice.profile_space_id);
        const membership = Array.from(db.memberships.values()).find(m => m.user_id === user.id && m.profile_space_id === space?.id);

        if (space && membership) {
          return {
            user: { id: user.id, fast_identity_id: user.fast_identity_id, fast_alias: user.fast_alias, identity_type: user.identity_type },
            profile_space: { id: space.id, type: space.type, status: space.status },
            membership: { role: membership.role, permissions: membership.permissions },
            device: { id: existingDevice.id, status: existingDevice.status },
            next_state: 'enter_app'
          };
        }
      }
    }

    // 2. Identity Generation
    const userId = IdentityGenerator.generateUserId();
    const identityId = IdentityGenerator.generateIdentityId();
    const alias = IdentityGenerator.generateAlias();

    const user: User = {
      id: userId,
      fast_identity_id: identityId,
      fast_alias: alias,
      identity_type: 'fast',
      status: 'active',
      created_at: now,
      updated_at: now,
    };

    // 3. Profile Space Bootstrap
    const spaceId = IdentityGenerator.generateSpaceId();
    const space: ProfileSpace = {
      id: spaceId,
      type: input.requested_profile_type,
      display_name: `${alias}'s Space`,
      owner_user_id: userId,
      status: 'active',
      created_at: now,
      updated_at: now,
    };

    // 4. Membership & Permissions (Server-side decision)
    const roleId = 'owner'; // Default for creator
    const roleConfig = ROLE_DEFINITIONS[roleId];
    
    const membership: Membership = {
      id: IdentityGenerator.generateId('mb', 10),
      user_id: userId,
      profile_space_id: spaceId,
      role: roleId,
      permissions: roleConfig.permissions,
      status: 'active',
      created_at: now,
      updated_at: now,
    };

    // 5. Device Binding
    const deviceId = IdentityGenerator.generateDeviceId();
    const device: TrustedDevice = {
      id: deviceId,
      user_id: userId,
      profile_space_id: spaceId,
      device_public_key: input.device_public_key,
      device_fingerprint_hash: input.device_fingerprint_hash,
      platform: input.platform,
      status: 'trusted',
      last_seen_at: now,
      created_at: now,
      updated_at: now,
    };

    // Save to DB
    await db.createUser(user);
    await db.createSpace(space);
    await db.createMembership(membership);
    await db.createDevice(device);

    return {
      user: { id: user.id, fast_identity_id: user.fast_identity_id, fast_alias: user.fast_alias, identity_type: user.identity_type },
      profile_space: { id: space.id, type: space.type, status: space.status },
      membership: { role: membership.role, permissions: membership.permissions },
      device: { id: device.id, status: device.status },
      next_state: 'enter_app'
    };
  }

  /**
   * Creates a BFF Session and sets cookies.
   */
  static async createSession(userId: string, spaceId: string): Promise<BFFSession> {
    const sessionId = IdentityGenerator.generateSessionId();
    const sessionHash = await crypto.hash(IdentityGenerator.generateId('hash', 16));
    const csrfSecret = crypto.generateToken(16);
    const csrfHash = await crypto.hash(csrfSecret);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours

    const session: BFFSession = {
      id: sessionId,
      user_id: userId,
      active_profile_space_id: spaceId,
      session_hash: sessionHash,
      csrf_secret_hash: csrfHash,
      expires_at: expiresAt,
      created_at: now,
      updated_at: now,
    };

    await db.createSession(session);
    return session;
  }

  /**
   * Generates a unique nonce for a device to sign.
   */
  static async generateChallenge(deviceId: string): Promise<string> {
    const nonce = crypto.generateToken(16);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await db.createChallenge({
      device_id: deviceId,
      nonce: nonce,
      expires_at: expiresAt
    });

    return nonce;
  }

  /**
   * Verifies the signature from a device and returns a session if valid.
   */
  static async reconnectDevice(input: DeviceReconnectInput): Promise<FastConnectionOutput> {
    const device = await db.findDeviceById(input.device_id);
    if (!device || device.status !== 'trusted') {
      throw new Error("Device not found or not trusted");
    }

    const challenge = await db.findChallengeByDeviceId(input.device_id);
    if (!challenge || challenge.nonce !== input.nonce || challenge.expires_at < new Date()) {
      throw new Error("Invalid or expired challenge");
    }

    // Verify signature
    const isValid = await crypto.verifySignature(
      device.device_public_key,
      input.signature,
      input.nonce
    );

    if (!isValid) {
      throw new Error("Invalid signature");
    }

    // Consume challenge
    await db.deleteChallenge(input.device_id);

    const user = await db.findUserById(device.user_id);
    if (!user) throw new Error("User not found");

    const space = Array.from(db.profileSpaces.values()).find(s => s.id === device.profile_space_id);
    const membership = Array.from(db.memberships.values()).find(m => m.user_id === user.id && m.profile_space_id === space?.id);

    if (!space || !membership) {
        throw new Error("Incomplete profile data for reconnection");
    }

    return {
      user: { id: user.id, fast_identity_id: user.fast_identity_id, fast_alias: user.fast_alias, identity_type: user.identity_type },
      profile_space: { id: space.id, type: space.type, status: space.status },
      membership: { role: membership.role, permissions: membership.permissions },
      device: { id: device.id, status: device.status },
      next_state: 'enter_app'
    };
  }
}
