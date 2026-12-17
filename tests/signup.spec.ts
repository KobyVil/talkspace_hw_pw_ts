import { test, expect } from './fixtures';
import { invalidEmails, MAX_NICKNAME_LENGTH, SIGNUP_PATH, VALIDATION } from '../consts';
import { buildSignupData, syntheticEmail, uniqueNickname, VALID_PASSWORD } from '../utils/data';

test.describe('Signup - registration', () => {
  test('should register a new user and land on the OTP page when all data is valid', async ({
    page,
    signupPage,
    otpPage,
    inbox,
  }) => {
    await signupPage.signUp(buildSignupData(inbox.address));

    await otpPage.expectLoaded(inbox.address);
    await expect(page).toHaveURL(/\/email-verification\/otp/);
  });

  test('should show required-field errors when the form is submitted empty', async ({ page, signupPage }) => {
    await signupPage.submit.click();

    await expect(signupPage.error(VALIDATION.emailRequired)).toBeVisible();
    await expect(signupPage.error(VALIDATION.passwordRequired)).toBeVisible();
    await expect(signupPage.error(VALIDATION.nicknameRequired)).toBeVisible();
    await expect(signupPage.error(VALIDATION.stateRequired)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${SIGNUP_PATH}$`));
  });

  test('should show a length error when the password is shorter than 8 characters', async ({ page, signupPage }) => {
    // Client-side validation blocks submit, so no account/email is ever created: no inbox needed.
    await signupPage.signUp(buildSignupData(syntheticEmail(), { password: 'abc' }));

    await expect(signupPage.error(VALIDATION.passwordTooShort)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${SIGNUP_PATH}$`));
  });

  test('should update the password strength indicator from Weak to Very strong', async ({ signupPage }) => {
    await signupPage.password.fill('abc');
    await expect(signupPage.passwordStrength).toContainText('Weak');

    await signupPage.password.fill(VALID_PASSWORD);
    await expect(signupPage.passwordStrength).toContainText('Very strong');
  });

  test('should not submit the form when the email format is invalid', async ({ page, signupPage }) => {
    // One test, several inputs (keeps the suite at exactly 11 tests).
    for (const badEmail of invalidEmails) {
      await test.step(`invalid email: "${badEmail}"`, async () => {
        await signupPage.fill(buildSignupData(badEmail));
        await signupPage.submit.click();

        // The email input is type=email, so the browser blocks submission natively.
        await expect(signupPage.email).toHaveJSProperty('validity.valid', false);
        await expect(page).toHaveURL(new RegExp(`${SIGNUP_PATH}$`));
      });
    }
  });

  test('should reject a nickname longer than 10 characters', async ({ page, signupPage }) => {
    const tooLong = 'a'.repeat(MAX_NICKNAME_LENGTH + 1);
    await signupPage.signUp(buildSignupData(syntheticEmail(), { nickname: tooLong }));

    await expect(signupPage.error(VALIDATION.nicknameTooLong)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${SIGNUP_PATH}$`));
  });

  test('should require a state before creating an account', async ({ page, signupPage }) => {
    await signupPage.fill({ email: syntheticEmail(), password: VALID_PASSWORD, nickname: uniqueNickname() });
    await signupPage.submit.click();

    await expect(signupPage.error(VALIDATION.stateRequired)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${SIGNUP_PATH}$`));
  });
});
