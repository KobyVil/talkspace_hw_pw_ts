import { expect, type Locator, type Page } from '@playwright/test';

export class OtpPage {
  readonly heading: Locator;
  readonly firstDigit: Locator;
  readonly resendCode: Locator;

  constructor(readonly page: Page) {
    // Rendered as a <p>, not an <h*>, so getByRole('heading') cannot find it.
    this.heading = page.getByText('Before matching with a provider, verify your email');
    this.firstDigit = page.getByLabel('Input verification code 1');
    this.resendCode = page.getByRole('button', { name: 'Resend code' });
  }

  async expectLoaded(email: string) {
    await expect(this.page).toHaveURL(/\/email-verification\/otp/);
    await expect(this.heading).toBeVisible();
    await expect(this.page.getByText(email, { exact: false })).toBeVisible();
    await expect(this.firstDigit).toBeVisible();
  }

  /**
   * Types the code one digit at a time, waiting for the app to move focus to the next box before
   * typing the next digit (mirrors a real user; the app submits after the 6th digit).
   * NOTE: the app shows "Error validating OTP" for ANY failure, including the browser blocking the
   * request (Cloudflare 429 on the CORS preflight to clientapi.../email-verification/otp), so that
   * message alone does not prove the server rejected the code.
   */
  async enterCode(code: string) {
    await this.firstDigit.click();
    for (const [i, digit] of code.split('').entries()) {
      await expect(this.page.getByLabel(`Input verification code ${i + 1}`)).toBeFocused();
      await this.page.keyboard.press(digit);
    }
  }
}
