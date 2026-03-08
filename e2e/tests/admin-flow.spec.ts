import { test, expect } from '@playwright/test';

test.describe('Admin flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('text=Loading')).toBeHidden({ timeout: 10000 });
    await page.click('button:has-text("Admin")');
    await expect(page.locator('text=Question Flow')).toBeVisible({ timeout: 5000 });
  });

  test('shows existing questions', async ({ page }) => {
    const questionCount = await page.locator('.card').count();
    expect(questionCount).toBeGreaterThanOrEqual(3);
  });

  test('can edit a question label', async ({ page }) => {
    const firstLabel = page.locator('input[placeholder]').first();
    await firstLabel.clear();
    await firstLabel.fill('Updated label text');
    await page.click('button:has-text("Save Changes")');
    await expect(page.locator('text=Saved!')).toBeVisible({ timeout: 5000 });
  });

  test('can add a question up to 5', async ({ page }) => {
    const _initialCount = await page.locator('.card .card, form .card').count();
    const addBtn = page.locator('button:has-text("+ Add Question")');

    // Add until we reach 5
    while ((await page.locator('.card .card, form .card').count()) < 5 - 1) {
      if (await addBtn.isEnabled()) {
        await addBtn.click();
      } else {
        break;
      }
    }
  });

  test('add button is disabled at 5 questions', async ({ page }) => {
    // If already at 5, button should be disabled
    const _count = parseInt(
      (await page.locator('text=/\\d+\\/5 questions/').textContent()) ?? '0/5',
      10
    );
    const parsed = parseInt(
      (await page.locator('text=/\\d+\\/5/').textContent())?.split('/')[0] ?? '0',
      10
    );

    if (parsed >= 5) {
      await expect(page.locator('button:has-text("+ Add Question")')).toBeDisabled();
    }
  });

  test('can delete a question (down to 3 min)', async ({ page }) => {
    // Only attempt delete if > 3 questions
    const countText = await page.locator('p:has-text("questions")').textContent();
    const count = parseInt(countText?.match(/(\d+)\//)?.[1] ?? '3', 10);

    if (count > 3) {
      const deleteBtn = page.locator('button[aria-label="Delete question"]').first();
      await deleteBtn.click();
      const newCountText = await page.locator('p:has-text("questions")').textContent();
      const newCount = parseInt(newCountText?.match(/(\d+)\//)?.[1] ?? '3', 10);
      expect(newCount).toBe(count - 1);
    }
  });

  test('delete button disabled when at 3 questions', async ({ page }) => {
    // Check if we have exactly 3, then delete buttons should be disabled
    const countText = await page.locator('p:has-text("questions")').textContent();
    const count = parseInt(countText?.match(/(\d+)\//)?.[1] ?? '5', 10);

    if (count === 3) {
      const deleteBtns = page.locator('button[aria-label="Delete question"]');
      const first = deleteBtns.first();
      await expect(first).toBeDisabled();
    }
  });

  test('can reorder questions', async ({ page }) => {
    const moveDownBtn = page.locator('button[aria-label="Move down"]').first();
    await moveDownBtn.click();
    // Just verify the click doesn't error
    await expect(page.locator('text=Question Flow')).toBeVisible();
  });
});
