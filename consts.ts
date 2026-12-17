export const baseUrl: string = 'https://app.canary.talkspace.com/signup/autoswitchpt';

export const SIGNUP_PATH = '/signup/autoswitchpt';

export const MAIL_TM_URL = 'https://api.mail.tm'

/** Values observed on the canary signup form / emails. */
export const VALIDATION = {
  emailRequired: 'Please enter an email.',
  passwordRequired: 'Please enter a password.',
  passwordTooShort: 'Password must be at least 8 characters.',
  nicknameRequired: 'Please enter a nickname.',
  nicknameTooLong: 'Must be shorter than 11 characters.',
  stateRequired: 'Please select a state.',
  otpInvalid: 'Error validating OTP',
} as const;

export const MAX_NICKNAME_LENGTH = 10;

/**
 * Where a verified user lands. Observed both onboarding ("meet your provider") and /home after a
 * correct code; the deciding factor is not known, so we accept either authenticated landing page.
 */
export const POST_VERIFY_URL = /\/(room\/\d+\/onboarding\/meet-your-provider|home)(\?|#|$)/;

export const  BASE_URL = 'https://app.canary.talkspace.com'

export const EMAILS = {
  sender: 'team@talkspace.com',
  verifySubject: 'Verify your email address',
  signInSubject: 'Sign in to your account',
} as const;

export const invalidEmails = ['plainaddress', 'missing-at.example.com', 'user@', '@example.com', 'with space@example.com'];
