
import type { TriviaResponse, TriviaQuestion } from '../types/api';
import { getMockQuestions } from './mockApi';

export interface TriviaFilters {
  amount: number;
  category?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
}

const API_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://opentdb.com/api.php'
).replace(/\/$/, '');

function decodeQuestion(question: TriviaQuestion): TriviaQuestion {
  return {
    ...question,
    category: decodeURIComponent(question.category),
    question: decodeURIComponent(question.question),
    correct_answer: decodeURIComponent(question.correct_answer),
    incorrect_answers: question.incorrect_answers.map((answer) =>
      decodeURIComponent(answer),
    ),
  };
}

export async function getTriviaQuestions(
  filters: TriviaFilters,
  signal?: AbortSignal,
): Promise<TriviaQuestion[]> {
  // Если включён mock, используем тестовые данные
  if (import.meta.env.VITE_USE_MOCK_API === 'true') {
    return getMockQuestions(filters, signal);
  }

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

  return data.results.map(decodeQuestion);
}
