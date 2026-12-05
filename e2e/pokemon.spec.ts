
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

test('показывает ошибку и позволяет повторить загрузку', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('mock-api-error', 'true');
  });

  await page.goto('/');

  await expect(
    page.getByText('Тестовая ошибка сервера')
  ).toBeVisible();

  await page.evaluate(() => {
    localStorage.setItem('mock-api-error', 'false');
  });

  await page.getByRole('button', {
    name: 'Повторить загрузку',
  }).click();

  await expect(
    page.getByRole('button', { name: 'charmander' })
  ).toBeVisible();
});
