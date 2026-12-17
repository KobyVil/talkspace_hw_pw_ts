import { expect, type Locator, type Page } from '@playwright/test';
import { SIGNUP_PATH } from '../consts';
import type { SignupData } from '../utils/data';

export class SignupPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly nickname: Locator;
  readonly country: Locator;
  readonly state: Locator;
  readonly submit: Locator;
  readonly passwordStrength: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Create your account' });
    // Accessible names come from the <label>s (placeholders are only hints).
    this.email = page.getByRole('textbox', { name: 'Email', exact: true });
    this.password = page.getByRole('textbox', { name: 'Password', exact: true });
    this.nickname = page.getByRole('textbox', { name: 'Nickname', exact: true });
    this.country = page.getByRole('textbox', { name: 'Country', exact: true });
    this.state = page.getByRole('textbox', { name: 'State', exact: true });
    this.submit = page.getByRole('button', { name: 'Create account' });
    this.passwordStrength = page.getByText(/^Strength:/);
  }

  async goto() {
    await this.page.goto(SIGNUP_PATH);
    await expect(this.heading).toBeVisible();
  }

  async selectState(name: string) {
    await this.state.click();
    await this.state.fill(name);
    await this.state.press('Enter');
  }

  async fill(data: Partial<SignupData>) {
    if (data.email !== undefined) await this.email.fill(data.email);
    if (data.password !== undefined) await this.password.fill(data.password);
    if (data.nickname !== undefined) await this.nickname.fill(data.nickname);
    if (data.state !== undefined) await this.selectState(data.state);
  }

  async signUp(data: SignupData) {
    await this.fill(data);
    await this.submit.click();
  }

  error(message: string): Locator {
    return this.page.getByText(message, { exact: true });
  }
}
