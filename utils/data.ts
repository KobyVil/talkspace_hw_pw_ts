import { randomBytes } from 'crypto';

export const VALID_PASSWORD = 'Tmp-Probe-7391!xq';

export interface SignupData {
  email: string;
  password: string;
  nickname: string;
  state: string;
}

/** Unique, lowercase token safe for an email local part. */
export function uniqueId(prefix = 'pw'): string {
  return `${prefix}${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
}

/** Nickname must be <= 10 characters (observed rule). */
export function uniqueNickname(): string {
  return `u${randomBytes(4).toString('hex')}`; // 9 chars
}

export function buildSignupData(email: string, overrides: Partial<SignupData> = {}): SignupData {
  return {
    email,
    password: VALID_PASSWORD,
    nickname: uniqueNickname(),
    state: 'New York',
    ...overrides,
  };
}

/** Address for tests whose form never submits successfully (no mail is sent, so no inbox needed). */
export function syntheticEmail(): string {
  return `${uniqueId('pwhw')}@example.com`;
}
