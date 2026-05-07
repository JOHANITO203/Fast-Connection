/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  User, ProfileSpace, Membership, TrustedDevice, BFFSession, 
  UserStatus, SpaceStatus, MembershipStatus, DeviceStatus 
} from '../core/contracts.ts';

/**
 * Minimal Database Interface as specified in the prompt.
 * In a real production environment, this would be replaced by 
 * a SQL client (PostgreSQL, SQLite, etc.) or Firebase.
 */
class InMemoryDB {
  public users = new Map<string, User>();
  public profileSpaces = new Map<string, ProfileSpace>();
  public memberships = new Map<string, Membership>();
  public trustedDevices = new Map<string, TrustedDevice>();
  public bffSessions = new Map<string, BFFSession>();
  public challenges = new Map<string, DeviceChallenge>();

  // Methods to interact with tables
  async createUser(user: User): Promise<User> {
    this.users.set(user.id, user);
    return user;
  }

  async findUserById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createSpace(space: ProfileSpace): Promise<ProfileSpace> {
    this.profileSpaces.set(space.id, space);
    return space;
  }

  async createMembership(membership: Membership): Promise<Membership> {
    this.memberships.set(membership.id, membership);
    return membership;
  }

  async createDevice(device: TrustedDevice): Promise<TrustedDevice> {
    this.trustedDevices.set(device.id, device);
    return device;
  }

  async createSession(session: BFFSession): Promise<BFFSession> {
    this.bffSessions.set(session.id, session);
    return session;
  }

  async findSessionById(id: string): Promise<BFFSession | undefined> {
    return this.bffSessions.get(id);
  }

  async findDeviceByPublicKey(publicKey: string): Promise<TrustedDevice | undefined> {
    return Array.from(this.trustedDevices.values()).find(d => d.device_public_key === publicKey);
  }

  async findDeviceById(id: string): Promise<TrustedDevice | undefined> {
    return this.trustedDevices.get(id);
  }

  async createChallenge(challenge: DeviceChallenge): Promise<DeviceChallenge> {
    this.challenges.set(challenge.device_id, challenge);
    return challenge;
  }

  async findChallengeByDeviceId(deviceId: string): Promise<DeviceChallenge | undefined> {
    return this.challenges.get(deviceId);
  }

  async deleteChallenge(deviceId: string): Promise<void> {
    this.challenges.delete(deviceId);
  }
}

export const db = new InMemoryDB();
