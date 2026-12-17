import { test as base } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { OtpPage } from '../pages/OtpPage';
import { uniqueId } from '../utils/data';
import { createInbox, type Inbox } from '../utils/mail';

type Fixtures = {
  signupPage: SignupPage;
  otpPage: OtpPage;
  /** A fresh disposable mail.tm inbox, unique per test. */
  inbox: Inbox;
};

export const test = base.extend<Fixtures>({
  signupPage: async ({ page }, use) => {
    const signupPage = new SignupPage(page);
    await signupPage.goto();
    await use(signupPage);
  },
  otpPage: async ({ page }, use) => {
    await use(new OtpPage(page));
  },
  inbox: async ({}, use) => {
    await use(await createInbox(uniqueId('pwhw')));
  },
});

export { expect } from '@playwright/test';
