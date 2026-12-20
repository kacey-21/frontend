import { useQuery } from '@tanstack/react-query';

import { getPokemonByType } from '../api/pokemonApi';

export function usePokemon(type: string) {
  return useQuery({
    queryKey: ['pokemon', 'type', type],
    queryFn: ({ signal }) => getPokemonByType(type, signal),
    staleTime: 1000 * 60,
    retry: 1,
  });
}
