import type { Pokemon } from '../types/game';

const mockPokemon: Pokemon[] = [
  {
    id: 1,
    name: 'bulbasaur',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    types: ['grass', 'poison'],
  },
  {
    id: 4,
    name: 'charmander',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
    types: ['fire'],
  },
  {
    id: 7,
    name: 'squirtle',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png',
    types: ['water'],
  },
  {
    id: 25,
    name: 'pikachu',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
    types: ['electric'],
  },
];

async function mockRequest(
  signal?: AbortSignal,
  latency = Number(import.meta.env.VITE_MOCK_LATENCY ?? 500),
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Запрос отменён', 'AbortError'));
      return;
    }

    const timer = setTimeout(resolve, latency);

    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Запрос отменён', 'AbortError'));
      },
      { once: true },
    );
  });

  if (signal?.aborted) {
    throw new DOMException('Запрос отменён', 'AbortError');
  }

  if (
    import.meta.env.VITE_MOCK_ERROR === 'true' ||
    localStorage.getItem('mock-api-error') === 'true'
  ) {
    throw new Error('Тестовая ошибка сервера');
  }
}

export async function getMockPokemon(
  type: string,
  signal?: AbortSignal,
): Promise<Pokemon[]> {
  const delays: Record<string, number> = {
    water: 1000,
    grass: 100,
    electric: 50,
  };

  const latency =
    delays[type] ??
    Number(import.meta.env.VITE_MOCK_LATENCY ?? 500);

  await mockRequest(signal, latency);

  return mockPokemon.filter((pokemon) =>
    pokemon.types.includes(type),
  );
}

export async function getMockPokemonById(
  id: number,
  signal?: AbortSignal,
): Promise<Pokemon | null> {
  await mockRequest(signal, 300);

  return mockPokemon.find((pokemon) => pokemon.id === id) ?? null;
}