import { test, expect } from './fixtures';
import { EMAILS, POST_VERIFY_URL, SIGNUP_PATH, VALIDATION } from '../consts';
import { buildSignupData } from '../utils/data';
import { extractOtp, waitForMessage } from '../utils/mail';
import { SignupPage } from '../pages/SignupPage';

test.describe('Signup - email verification (OTP)', () => {
  test('should send a verification email with a 6-digit code after signup', async ({
    signupPage,
    otpPage,
    inbox,
  }) => {
    await signupPage.signUp(buildSignupData(inbox.address));
    await otpPage.expectLoaded(inbox.address);

    const message = await waitForMessage(inbox, EMAILS.verifySubject);

    expect(message.from.address).toBe(EMAILS.sender);
    expect(message.subject).toBe(EMAILS.verifySubject);
    expect(extractOtp(message)).toMatch(/^\d{6}$/);
    expect(message.text).toContain('expire after 10 minutes');
  });

  test('should verify the account and leave the OTP page when the correct code is entered', async ({
    page,
    signupPage,
    otpPage,
    inbox,
  }) => {
    await signupPage.signUp(buildSignupData(inbox.address));
    await otpPage.expectLoaded(inbox.address);

    const code = extractOtp(await waitForMessage(inbox, EMAILS.verifySubject));
    await otpPage.enterCode(code);

    await expect(page).toHaveURL(POST_VERIFY_URL, { timeout: 30_000 });
    await expect(page).not.toHaveURL(/\/email-verification/);
    await expect(page.getByText(VALIDATION.otpInvalid)).toHaveCount(0);
  });

  test('should show an error and stay on the OTP page when the code is wrong', async ({
    page,
    signupPage,
    otpPage,
    inbox,
  }) => {
    await signupPage.signUp(buildSignupData(inbox.address));
    await otpPage.expectLoaded(inbox.address);

    // Make sure the "wrong" code really differs from the real one.
    const realCode = extractOtp(await waitForMessage(inbox, EMAILS.verifySubject));
    const wrongCode = realCode === '000000' ? '111111' : '000000';
    await otpPage.enterCode(wrongCode);

    await expect(page.getByText(VALIDATION.otpInvalid)).toBeVisible();
    await expect(page).toHaveURL(/\/email-verification\/otp/);
  });

  test('should not reveal an existing account and should send a sign-in email when the email is already registered', async ({
    page,
    browser,
    signupPage,
    otpPage,
    inbox,
  }) => {
    // Arrange: register and fully verify an account.
    await signupPage.signUp(buildSignupData(inbox.address));
    await otpPage.expectLoaded(inbox.address);
    const first = await waitForMessage(inbox, EMAILS.verifySubject);
    await otpPage.enterCode(extractOtp(first));
    await expect(page).toHaveURL(POST_VERIFY_URL, { timeout: 30_000 });

    // Act: sign up again with the same email in a clean, logged-out context
    // (a logged-in browser is redirected away from the signup page).
    const context = await browser.newContext();
    try {
      const page2 = await context.newPage();
      const signup2 = new SignupPage(page2);
      await page2.goto(new URL(SIGNUP_PATH, page.url()).toString());
      await expect(signup2.heading).toBeVisible();
      await signup2.signUp(buildSignupData(inbox.address));

      // Assert: no "already in use" error (account-enumeration protection) ...
      await expect(page2).toHaveURL(/\/email-verification\/sent/);
      await expect(page2.getByText(`verification link to ${inbox.address}`)).toBeVisible();
      await expect(page2.getByRole('button', { name: 'Resend email' })).toBeVisible();

      // ... and the owner receives a sign-in email instead of a new OTP.
      const signIn = await waitForMessage(inbox, EMAILS.signInSubject);
      expect(signIn.from.address).toBe(EMAILS.sender);
    } finally {
      await context.close();
    }
  });
});
