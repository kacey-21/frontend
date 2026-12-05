
import { useQuery } from '@tanstack/react-query';
import { getTriviaQuestions } from '../api/triviaApi';
import type { TriviaFilters } from '../api/triviaApi';

export function useTrivia(filters: TriviaFilters) {
  return useQuery({
    queryKey: ['trivia', filters],
    queryFn: ({ signal }) => getTriviaQuestions(filters, signal),
    enabled: filters.amount > 0,
    staleTime: 1000 * 60,
    retry: 1,
  });
}
