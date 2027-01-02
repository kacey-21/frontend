
import { test, expect, type Page } from '@playwright/test';

const pokemon = {
  charmander: {
    id: 4,
    name: 'charmander',
    sprites: {
      front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
    },
    types: [{ type: { name: 'fire' } }],
  },
  squirtle: {
    id: 7,
    name: 'squirtle',
    sprites: {
      front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png',
    },
    types: [{ type: { name: 'water' } }],
  },
  bulbasaur: {
    id: 1,
    name: 'bulbasaur',
    sprites: {
      front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    },
    types: [{ type: { name: 'grass' } }],
  },
  pikachu: {
    id: 25,
    name: 'pikachu',
    sprites: {
      front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
    },
    types: [{ type: { name: 'electric' } }],
  },
};

type PokemonName = keyof typeof pokemon;

const pokemonByType: Record<string, PokemonName[]> = {
  fire: ['charmander'],
  water: ['squirtle'],
  grass: ['bulbasaur'],
  electric: ['pikachu'],
  normal: [],
  psychic: [],
};

async function mockPokemonApi(
  page: Page,
  options: { failFirstRequests?: number } = {},
) {
  let failedRequests = options.failFirstRequests ?? 0;

  await page.route('https://pokeapi.co/api/v2/type/**', async (route) => {
    const url = new URL(route.request().url());
    const type = url.pathname.split('/').filter(Boolean).at(-1) ?? '';

    if (failedRequests > 0) {
      failedRequests -= 1;

      await route.fulfill({
        status: 500,
        json: { message: 'Test server error' },
      });

      return;
    }

    const delay =
      type === 'water' ? 1000 :
      type === 'grass' ? 300 :
      type === 'electric' ? 50 :
      0;

    if (delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    const names = pokemonByType[type] ?? [];

    await route.fulfill({
      json: {
        pokemon: names.map((name) => ({
          pokemon: {
            name,
            url: `https://pokeapi.co/api/v2/pokemon/${pokemon[name].id}/`,
          },
        })),
      },
    });
  });

  await page.route('https://pokeapi.co/api/v2/pokemon/**', async (route) => {
    const url = new URL(route.request().url());
    const id = Number(
      url.pathname.split('/').filter(Boolean).at(-1),
    );

    const selectedPokemon = Object.values(pokemon).find(
      (item) => item.id === id,
    );

    if (!selectedPokemon) {
      await route.fulfill({
        status: 404,
        json: { message: 'Not found' },
      });

      return;
    }

    await route.fulfill({
      json: selectedPokemon,
    });
  });
}

test('покемоны загружаются и фильтруются по типу', async ({ page }) => {
  await mockPokemonApi(page);

  await page.goto('/frontend/pokemon');

  await expect(page.getByText('charmander')).toBeVisible();

  await page.getByLabel('Тип покемонов:').selectOption('electric');

  await expect(page.getByText('pikachu')).toBeVisible();
});

test('показывает ошибку и позволяет повторить загрузку', async ({ page }) => {
  await mockPokemonApi(page, { failFirstRequests: 2 });

  await page.goto('/frontend/pokemon');

  await expect(
    page.getByText('Ошибка: Ошибка API: 500'),
  ).toBeVisible();

  await page.getByRole('button', {
    name: 'Повторить загрузку',
  }).click();

  await expect(page.getByText('charmander')).toBeVisible();
});

test('при быстрых переключениях старые результаты не заменяют новые', async ({
  page,
}) => {
  await mockPokemonApi(page);

  await page.goto('/frontend/pokemon');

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
  await mockPokemonApi(page);

  await page.goto('/frontend/pokemon?type=electric');

  await expect(page.getByText('pikachu')).toBeVisible();

  await page.getByText('pikachu').click();

  await expect(
    page.getByRole('heading', { name: 'pikachu' }),
  ).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL(/\/frontend\/pokemon\?type=electric/);
  await expect(page.getByLabel('Тип покемонов:')).toHaveValue('electric');
  await expect(page.getByText('pikachu')).toBeVisible();
});

test('прямая ссылка открывается в чистой сессии и переживает перезагрузку', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await mockPokemonApi(page);

  await page.goto('/frontend/pokemon/25');

  await expect(
    page.getByRole('heading', { name: 'pikachu' }),
  ).toBeVisible();

  await page.reload();

  await expect(
    page.getByRole('heading', { name: 'pikachu' }),
  ).toBeVisible();

  await context.close();
});
