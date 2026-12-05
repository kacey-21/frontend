
import { test, expect } from '@playwright/test';

test('покемоны загружаются и фильтруются по типу', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('button', { name: 'charmander' })
  ).toBeVisible();

  await page.getByLabel('Тип покемонов:').selectOption('electric');

  await expect(
    page.getByRole('button', { name: 'pikachu' })
  ).toBeVisible();
});
