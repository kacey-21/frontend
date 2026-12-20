import { useQuery } from '@tanstack/react-query';
import { getPokemonById } from '../api/pokemonApi';

export function usePokemonById(id: number) {
  return useQuery({
    queryKey: ['pokemon', id],
    queryFn: ({ signal }) => getPokemonById(id, signal),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 1000 * 60,
    retry: 1,
  });
}
