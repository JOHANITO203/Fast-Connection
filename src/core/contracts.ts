/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// --- IDENTITY & USERS ---

export type UserStatus = 'active' | 'suspended' | 'pending_upgrade';
export type IdentityType = 'fast' | 'google' | 'email';

export interface User {
  id: string; // usr_...
  fast_identity_id: string; // fid_...
  fast_alias: string; // User-XXXX
  identity_type: IdentityType;
  google_sub?: string;
  email?: string;
  name?: string;
  avatar_url?: string;
  status: UserStatus;
  created_at: Date;
  updated_at: Date;
  last_login_at?: Date;
}

// --- SPACES & MEMBERSHIPS ---

export type SpaceStatus = 'active' | 'archived' | 'pending';
export type SpaceType = 'workspace' | 'merchant' | 'organization' | 'personal';

export interface ProfileSpace {
  id: string; // space_...
  type: SpaceType;
  display_name: string;
  owner_user_id: string;
  status: SpaceStatus;
  created_at: Date;
  updated_at: Date;
}

export type MembershipStatus = 'active' | 'revoked' | 'invited';

export interface Membership {
  id: string; // mb_...
  user_id: string;
  profile_space_id: string;
  role: string;
  permissions: string[];
  status: MembershipStatus;
  created_at: Date;
  updated_at: Date;
}

// --- DEVICES ---

export type DeviceStatus = 'trusted' | 'pending' | 'revoked' | 'lost';

export interface TrustedDevice {
  id: string; // dev_...
  user_id: string;
  profile_space_id: string;
  device_public_key: string;
  device_fingerprint_hash: string;
  platform: 'web' | 'ios' | 'android' | 'desktop';
  device_label?: string;
  status: DeviceStatus;
  last_seen_at: Date;
  revoked_at?: Date;
  created_at: Date;
  updated_at: Date;
}

// --- SESSIONS & AUTH ---

export interface BFFSession {
  id: string; // sess_...
  user_id: string;
  active_profile_space_id: string;
  session_hash: string;
  csrf_secret_hash: string;
  expires_at: Date;
  revoked_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface FastConnectionStartInput {
  platform: 'web' | 'ios' | 'android' | 'desktop';
  device_public_key: string;
  device_fingerprint_hash: string;
  app_version: string;
  locale: string;
  host_app: string;
  requested_profile_type: SpaceType;
}

export interface DeviceChallenge {
  device_id: string;
  nonce: string;
  expires_at: Date;
}

export interface DeviceReconnectInput {
  device_id: string;
  nonce: string;
  signature: string; // Base64 signature of the nonce
}

export interface FastConnectionOutput {
  user: Pick<User, 'id' | 'fast_identity_id' | 'fast_alias' | 'identity_type'>;
  profile_space: Pick<ProfileSpace, 'id' | 'type' | 'status'>;
  membership: Pick<Membership, 'role' | 'permissions'>;
  device: {
    id: string;
    status: DeviceStatus;
  };
  next_state: 'enter_app' | 'upgrade_required' | 'error';
}
