
import { afterEach, describe, expect, test, vi } from 'vitest';
import { getPokemonByType } from '../src/api/pokemonApi';

function response(data: unknown, ok = true) {
  return {
    ok,
    status: ok ? 200 : 500,
    json: async () => data,
  };
}

describe('Pokemon API', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  test('отклоняет некорректный ответ API', async () => {
    vi.stubEnv('VITE_USE_MOCK_API', 'false');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({
      unexpected: [],
    })));

    await expect(getPokemonByType('fire')).rejects.toThrow(
      'Некорректный ответ API',
    );
  });

  test('пропускает покемона с некорректными данными', async () => {
    vi.stubEnv('VITE_USE_MOCK_API', 'false');

    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(response({
        pokemon: [
          { pokemon: { name: 'charmander', url: '/pokemon/4' } },
          { pokemon: { name: 'invalid', url: '/pokemon/999' } },
        ],
      }))
      .mockResolvedValueOnce(response({
        id: 4,
        name: 'charmander',
        sprites: { front_default: 'charmander.png' },
        types: [{ type: { name: 'fire' } }],
      }))
      .mockResolvedValueOnce(response({
        invalid: true,
      })));

    const result = await getPokemonByType('fire');

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('charmander');
  });

  test('выбрасывает ошибку, если не удалось загрузить ни одного покемона', async () => {
    vi.stubEnv('VITE_USE_MOCK_API', 'false');

    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(response({
        pokemon: [
          { pokemon: { name: 'charmander', url: '/pokemon/4' } },
        ],
      }))
      .mockResolvedValueOnce(response({ invalid: true })));

    await expect(getPokemonByType('fire')).rejects.toThrow(
      'Не удалось загрузить покемонов',
    );
  });
});
