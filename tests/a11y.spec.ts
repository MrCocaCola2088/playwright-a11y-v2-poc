import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * @site Navigation Context
 * -----------------------------------------------
 * Application: Example Multi-tenant SaaS (HumanEvolution demo target)
 * Entry:       /login
 * Happy path:  /login → /dashboard → /settings/accessibility → /reports
 *
 * Key HTML elements & preferred selectors:
 *   - [data-testid="email-input"]               Login email field
 *   - [data-testid="password-input"]            Login password
 *   - [data-testid="submit-login"]              Login button
 *   - [data-testid="main-nav"]                  Main navigation landmark
 *   - [data-testid="dashboard-welcome"]         Dashboard heading marker
 *   - [data-testid="settings-link"]             Settings navigation item
 *   - [data-testid="a11y-preferences-panel"]    Accessibility settings panel
 *   - [data-testid="contrast-toggle"]           High-contrast mode toggle
 *   - [data-testid="reports-table"]             Reports data table
 *   - button[data-testid="export-report"]       Export action
 *
 * Known dynamic / flaky regions:
 *   - Toast notifications (role="status" or [data-testid="toast"])
 *   - Loading skeletons on dashboard and table ([data-testid="skeleton"])
 *   - Modal dialogs (role="dialog") that appear on first visit or preference change
 *   - Live regions for real-time report status updates
 *
 * Agent / MCP notes:
 *   Prefer data-testid over CSS/XPath or text.
 *   After login, wait for [data-testid="dashboard-welcome"] or network idle.
 *   Accessibility scans should exclude third-party widgets and documented allow-listed rules.
 *   Keyboard tests start from the first focusable element after page load.
 * -----------------------------------------------
 */

test.describe('Accessibility (a11y) capability', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('login and reach dashboard with no serious a11y violations', async ({ page }) => {
    await page.getByTestId('email-input').fill('demo@humanevolution.online');
    await page.getByTestId('password-input').fill('demo');
    await page.getByTestId('submit-login').click();

    await expect(page.getByTestId('dashboard-welcome')).toBeVisible();

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .exclude('[data-testid="third-party-widget"]')
      .analyze();

    expect(accessibilityScanResults.violations.filter(v => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  test('keyboard navigation through settings and ARIA snapshot', async ({ page }) => {
    // Assume already logged in via storage or repeat login for isolation
    await page.getByTestId('email-input').fill('demo@humanevolution.online');
    await page.getByTestId('password-input').fill('demo');
    await page.getByTestId('submit-login').click();
    await expect(page.getByTestId('dashboard-welcome')).toBeVisible();

    await page.getByTestId('settings-link').click();
    await expect(page.getByTestId('a11y-preferences-panel')).toBeVisible();

    // Keyboard tab order check
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('contrast-toggle')).toBeFocused();

    // ARIA snapshot for the panel
    await expect(page.getByTestId('a11y-preferences-panel')).toMatchAriaSnapshot(`
      - region "Accessibility preferences":
        - heading "Display options"
        - switch "High contrast"
        - button "Save preferences"
    `);
  });
});
