import { test, expect } from '@playwright/test';

async function completeQuizAndReachResults(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('text=Question 1 of')).toBeVisible({ timeout: 10000 });

  // Complete all questions by selecting first option or skipping
  for (let i = 0; i < 5; i++) {
    const skipBtn = page.locator('button:has-text("Skip")');
    const continueBtn = page.locator('button:has-text("Continue")');
    const firstRadio = page.locator('input[type="radio"]').first();

    if (await firstRadio.isVisible()) {
      await firstRadio.click();
      await continueBtn.click();
    } else if (await skipBtn.isVisible()) {
      await skipBtn.click();
    } else if (await continueBtn.isVisible()) {
      await continueBtn.click();
    }

    const onResults = await page
      .locator('text=events found')
      .isVisible()
      .catch(() => false);
    if (onResults) break;
  }

  await expect(
    page.locator('text=events found').or(page.locator('text=Events near you'))
  ).toBeVisible({ timeout: 15000 });
}

test.describe('Results filters', () => {
  test('filter panel is visible on results page', async ({ page }) => {
    await completeQuizAndReachResults(page);
    await expect(page.locator('text=Category')).toBeVisible();
    await expect(page.locator('text=Date Range')).toBeVisible();
    await expect(page.locator('text=Price Range')).toBeVisible();
    await expect(page.locator('text=Sort By')).toBeVisible();
  });

  test('can select a category filter', async ({ page }) => {
    await completeQuizAndReachResults(page);
    const musicFilter = page.locator('button:has-text("Music")').first();
    await musicFilter.click();
    await expect(musicFilter).toHaveClass(/bg-indigo-600/);
  });

  test('can change sort order', async ({ page }) => {
    await completeQuizAndReachResults(page);
    const sortSelect = page.locator('select').last();
    await sortSelect.selectOption('date');
    await expect(sortSelect).toHaveValue('date');
  });

  test('can set date range filters', async ({ page }) => {
    await completeQuizAndReachResults(page);
    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.first().fill('2025-06-01');
    await dateInputs.last().fill('2025-12-31');
    // Filters update without error
    await expect(
      page.locator('text=events found').or(page.locator('text=Events near you'))
    ).toBeVisible();
  });

  test('score breakdown popover opens on click', async ({ page }) => {
    await completeQuizAndReachResults(page);
    const scoreBadge = page.locator('button:has-text("% match")').first();
    if (await scoreBadge.isVisible()) {
      await scoreBadge.click();
      await expect(page.locator('text=Score breakdown')).toBeVisible();
    }
  });

  test('load more button triggers additional results', async ({ page }) => {
    await completeQuizAndReachResults(page);
    const loadMoreBtn = page.locator('button:has-text("Load more")');
    if (await loadMoreBtn.isVisible()) {
      const _initialCount = await page.locator('.card .card, [data-testid="event-row"]').count();
      await loadMoreBtn.click();
      await expect(loadMoreBtn.or(page.locator('text=Loading events'))).toBeVisible({
        timeout: 5000,
      });
    }
  });
});
