
import { useQuery } from '@tanstack/react-query';

import { getPokemonById } from '../api/pokemonApi';

export function usePokemonById(id: number | undefined) {
  return useQuery({
    queryKey: ['pokemon', 'id', id],
    queryFn: ({ signal }) => {
      if (id === undefined) {
        throw new Error('ID покемона не указан');
      }

      return getPokemonById(id, signal);
    },
    enabled: id !== undefined && Number.isInteger(id) && id > 0,
    staleTime: 0,
    refetchOnMount: 'always',
    retry: 1,
  });
}
