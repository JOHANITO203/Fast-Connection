/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const DEFAULT_PERMISSIONS = {
  PROFILE_READ: 'profile.read',
  PROFILE_WRITE: 'profile.write',
  SETTINGS_READ: 'settings.read',
  SETTINGS_WRITE: 'settings.write',
  MEMBERS_READ: 'members.read',
  MEMBERS_INVITE: 'members.invite',
  INTEGRATION_READ: 'integration.read',
  INTEGRATION_WRITE: 'integration.write',
  BILLING_READ: 'billing.read',
  BILLING_WRITE: 'billing.write',
  ADMIN_READ: 'admin.read',
  ADMIN_WRITE: 'admin.write',
} as const;

export const MERCHANT_PERMISSIONS = {
  PAYMENTS_READ: 'payments.review.read',
  PAYMENTS_CONFIRM: 'payments.review.confirm',
  PAYMENTS_REJECT: 'payments.review.reject',
  WEBHOOK_CONFIGURE: 'webhook.configure',
  API_KEYS_ROTATE: 'api_keys.rotate',
  RECEIVER_CONFIGURE: 'receiver.configure',
} as const;

export type Permission = 
  | typeof DEFAULT_PERMISSIONS[keyof typeof DEFAULT_PERMISSIONS]
  | typeof MERCHANT_PERMISSIONS[keyof typeof MERCHANT_PERMISSIONS];

export interface RoleConfig {
  name: string;
  permissions: Permission[];
}

export const ROLE_DEFINITIONS: Record<string, RoleConfig> = {
  owner: {
    name: 'Owner',
    permissions: [
      ...Object.values(DEFAULT_PERMISSIONS),
      ...Object.values(MERCHANT_PERMISSIONS),
    ] as Permission[],
  },
  admin: {
    name: 'Administrator',
    permissions: [
      DEFAULT_PERMISSIONS.PROFILE_READ,
      DEFAULT_PERMISSIONS.SETTINGS_READ,
      DEFAULT_PERMISSIONS.SETTINGS_WRITE,
      DEFAULT_PERMISSIONS.MEMBERS_READ,
      MERCHANT_PERMISSIONS.PAYMENTS_READ,
    ] as Permission[],
  },
  operator: {
    name: 'Operator',
    permissions: [
      DEFAULT_PERMISSIONS.PROFILE_READ,
      MERCHANT_PERMISSIONS.PAYMENTS_READ,
      MERCHANT_PERMISSIONS.PAYMENTS_CONFIRM,
    ] as Permission[],
  },
  viewer: {
    name: 'Viewer',
    permissions: [
      DEFAULT_PERMISSIONS.PROFILE_READ,
      MERCHANT_PERMISSIONS.PAYMENTS_READ,
    ] as Permission[],
  },
};
