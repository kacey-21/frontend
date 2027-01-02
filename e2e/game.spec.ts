
import { test, expect } from '@playwright/test';

test('игрок может сыграть партию в крестики-нолики', async ({ page }) => {
  await page.goto('/frontend/');

  await expect(
    page.getByRole('heading', { name: 'Крестики-нолики' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'charmander' }).click();
  await page.getByRole('button', { name: 'Выбрать для O' }).click();
  await page.getByLabel('Тип покемонов:').selectOption('electric');
  await page.getByRole('button', { name: 'pikachu' }).click();

  await expect(page.getByText('X: charmander')).toBeVisible();
  await expect(page.getByText('O: pikachu')).toBeVisible();

  await page.getByRole('button', { name: 'Клетка 1: пустая' }).click();

  await expect(
    page.getByRole('heading', { name: 'Ходит: pikachu' }),
  ).toBeVisible();
});
