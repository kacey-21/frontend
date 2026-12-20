
import { useQuery } from '@tanstack/react-query';
import { getPokemonByType } from '../api/pokemonApi';

export function usePokemon(type: string) {
  return useQuery({
    queryKey: ['pokemon', type],
    queryFn: ({ signal }) => getPokemonByType(type, signal),
    enabled: type.length > 0,
    staleTime: 1000 * 60,
    retry: 1,
  });
}
