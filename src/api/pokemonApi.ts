import { getMockPokemon, getMockPokemonById } from './mockApi';
import type { Pokemon } from '../types/game';

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://pokeapi.co/api/v2';

export class PokemonNotFoundError extends Error {
  constructor() {
    super('Покемон не найден');
    this.name = 'PokemonNotFoundError';
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPokemonEntry(
  value: unknown,
): value is { pokemon: { name: string; url: string } } {
  if (!isObject(value) || !isObject(value.pokemon)) {
    return false;
  }

  return (
    typeof value.pokemon.name === 'string' &&
    typeof value.pokemon.url === 'string'
  );
}

function parsePokemon(value: unknown): Pokemon | null {
  if (!isObject(value)) return null;

  if (
    typeof value.id !== 'number' ||
    typeof value.name !== 'string' ||
    !isObject(value.sprites) ||
    !Array.isArray(value.types)
  ) {
    return null;
  }

  const types = value.types
    .filter(
      (item) =>
        isObject(item) &&
        isObject(item.type) &&
        typeof item.type.name === 'string',
    )
    .map((item) => {
      if (!isObject(item) || !isObject(item.type)) {
        return '';
      }

      return item.type.name as string;
    });

  if (types.length !== value.types.length) {
    return null;
  }

  const sprites = value.sprites;

  const frontDefault =
    typeof sprites.front_default === 'string'
      ? sprites.front_default
      : '';

  let artwork = '';

  if (isObject(sprites.other)) {
    const official = sprites.other['official-artwork'];

    if (
      isObject(official) &&
      typeof official.front_default === 'string'
    ) {
      artwork = official.front_default;
    }
  }

  return {
    id: value.id,
    name: value.name,
    image: artwork || frontDefault,
    types,
  };
}

export async function getPokemonByType(
  type: string,
  signal?: AbortSignal,
): Promise<Pokemon[]> {
  if (import.meta.env.VITE_USE_MOCK_API === 'true') {
    return getMockPokemon(type, signal);
  }

  const response = await fetch(
    `${API_URL}/type/${encodeURIComponent(type)}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Ошибка API: ${response.status}`);
  }

  const data: unknown = await response.json();

  if (!isObject(data) || !Array.isArray(data.pokemon)) {
    throw new Error('Некорректный ответ API');
  }

  const selected = data.pokemon
    .filter(isPokemonEntry)
    .slice(0, 20);

  const results = await Promise.allSettled(
    selected.map(async (entry) => {
      const pokemonResponse = await fetch(entry.pokemon.url, {
        signal,
      });

      if (!pokemonResponse.ok) {
        throw new Error('Не удалось загрузить покемона');
      }

      const item: unknown = await pokemonResponse.json();
      const pokemon = parsePokemon(item);

      if (!pokemon) {
        throw new Error('Некорректные данные покемона');
      }

      return pokemon;
    }),
  );

  if (signal?.aborted) {
    throw new DOMException('Запрос отменён', 'AbortError');
  }

  const pokemon = results
    .filter(
      (result): result is PromiseFulfilledResult<Pokemon> =>
        result.status === 'fulfilled',
    )
    .map((result) => result.value);

  if (selected.length > 0 && pokemon.length === 0) {
    throw new Error('Не удалось загрузить покемонов');
  }

  return pokemon;
}

export async function getPokemonById(
  id: number,
  signal?: AbortSignal,
): Promise<Pokemon> {
  if (import.meta.env.VITE_USE_MOCK_API === 'true') {
    const pokemon = await getMockPokemonById(id, signal);

    if (!pokemon) {
      throw new PokemonNotFoundError();
    }

    return pokemon;
  }

  const response = await fetch(
    `${API_URL}/pokemon/${id}`,
    { signal },
  );

  if (response.status === 404) {
    throw new PokemonNotFoundError();
  }

  if (!response.ok) {
    throw new Error(`Ошибка API: ${response.status}`);
  }

  const data: unknown = await response.json();
  const pokemon = parsePokemon(data);

  if (!pokemon) {
    throw new Error('Некорректные данные покемона');
  }

  return pokemon;
}
