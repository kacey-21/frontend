import { test, expect } from '@playwright/test';

test('покемоны загружаются и фильтруются по типу', async ({ page }) => {
  await page.goto('/pokemon');

  await expect(
    page.getByText('charmander'),
  ).toBeVisible();

  await page.getByLabel('Тип покемонов:').selectOption('electric');

  await expect(
    page.getByText('pikachu'),
  ).toBeVisible();
});

test('показывает ошибку и позволяет повторить загрузку', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('mock-api-error', 'true');
  });

  await page.goto('/pokemon');

  await expect(
    page.getByText('Тестовая ошибка сервера'),
  ).toBeVisible();

  await page.evaluate(() => {
    localStorage.setItem('mock-api-error', 'false');
  });

  await page.getByRole('button', {
    name: 'Повторить загрузку',
  }).click();

  await expect(
    page.getByText('charmander'),
  ).toBeVisible();
});

test('при быстрых переключениях старые результаты не заменяют новые', async ({ page }) => {
  await page.goto('/pokemon');

  const filter = page.getByLabel('Тип покемонов:');

  await filter.selectOption('water');
  await page.waitForTimeout(50);

  await filter.selectOption('grass');
  await page.waitForTimeout(20);

  await filter.selectOption('electric');

  await expect(page.getByText('pikachu')).toBeVisible();

  await page.waitForTimeout(1200);

  await expect(page.getByText('pikachu')).toBeVisible();
  await expect(page.getByText('squirtle')).not.toBeVisible();
  await expect(page.getByText('bulbasaur')).not.toBeVisible();
});

test('Back возвращает к отфильтрованному каталогу', async ({ page }) => {
  await page.goto('/pokemon?type=electric');

  await expect(page.getByText('pikachu')).toBeVisible();

  await page.getByText('pikachu').click();

  await expect(
    page.getByRole('heading', { name: 'pikachu' }),
  ).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL(/\/pokemon\?type=electric/);
  await expect(page.getByLabel('Тип покемонов:')).toHaveValue('electric');
  await expect(page.getByText('pikachu')).toBeVisible();
});

test('прямая ссылка открывается в чистой сессии и переживает перезагрузку', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/pokemon/25');

  await expect(
    page.getByRole('heading', { name: 'pikachu' }),
  ).toBeVisible();

  await page.reload();

  await expect(
    page.getByRole('heading', { name: 'pikachu' }),
  ).toBeVisible();

  await context.close();
});