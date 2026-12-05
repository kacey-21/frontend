
import type { TriviaResponse, TriviaQuestion } from '../types/api';

const API_URL = 'https://opentdb.com/api.php';

export interface TriviaFilters {
  amount: number;
  category?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export async function getTriviaQuestions(
  filters: TriviaFilters,
  signal?: AbortSignal,
): Promise<TriviaQuestion[]> {
  const params = new URLSearchParams({
    amount: String(filters.amount),
    encode: 'url3986',
  });

  if (filters.category) {
    params.set('category', String(filters.category));
  }

  if (filters.difficulty) {
    params.set('difficulty', filters.difficulty);
  }

  const response = await fetch(`${API_URL}?${params}`, { signal });

  if (!response.ok) {
    throw new Error(`Ошибка API: ${response.status}`);
  }

  const data: TriviaResponse = await response.json();

  if (data.response_code !== 0) {
    throw new Error(`API вернул код ошибки: ${data.response_code}`);
  }

  return data.results;
}
