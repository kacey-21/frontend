import { useQuery } from '@tanstack/react-query';
import { getPokemonById } from '../api/pokemonApi';

export function usePokemonById(id: number | undefined) {
  return useQuery({
    queryKey: ['pokemon-by-id', id],
    queryFn: ({ signal }) => {
      if (id === undefined) {
        throw new Error('ID покемона не указан');
      }

      return getPokemonById(id, signal);
    },
    enabled: id !== undefined,
    retry: 1,
  });
}