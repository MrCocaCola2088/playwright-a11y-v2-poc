import { Page, Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly welcomeMarker: Locator;
  readonly settingsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeMarker = page.getByTestId('dashboard-welcome');
    this.settingsLink = page.getByTestId('settings-link');
  }

  async waitForLoad() {
    await this.welcomeMarker.waitFor({ state: 'visible' });
  }
}
