
import { getMockPokemon } from './mockApi';
import type { Pokemon } from '../types/game';

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://pokeapi.co/api/v2';

interface PokemonResponse {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
      };
    };
  };
  types: {
    type: {
      name: string;
    };
  }[];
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

  if (
    typeof data !== 'object' ||
    data === null ||
    !('pokemon' in data) ||
    !Array.isArray(data.pokemon)
  ) {
    throw new Error('Некорректный ответ API');
  }

  const entries = data.pokemon as {
    pokemon: { name: string; url: string };
  }[];

  const selected = entries.slice(0, 20);

  const pokemon = await Promise.all(
    selected.map(async (entry): Promise<Pokemon> => {
      const pokemonResponse = await fetch(entry.pokemon.url, {
        signal,
      });

      if (!pokemonResponse.ok) {
        throw new Error('Не удалось загрузить покемона');
      }

      const item: PokemonResponse = await pokemonResponse.json();

      return {
        id: item.id,
        name: item.name,
        image:
          item.sprites.other?.['official-artwork']?.front_default ??
          item.sprites.front_default ??
          '',
        types: item.types.map((item) => item.type.name),
      };
    }),
  );

  return pokemon;
}
