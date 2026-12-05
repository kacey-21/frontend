
import type { TriviaQuestion } from '../types/api';
import type { TriviaFilters } from './triviaApi';

const mockQuestions: TriviaQuestion[] = [
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'Science: Computers',
    question: 'What does CPU stand for?',
    correct_answer: 'Central Processing Unit',
    incorrect_answers: [
      'Computer Personal Unit',
      'Central Process Utility',
      'Control Processing Unit',
    ],
  },
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'Science: Computers',
    question: 'Which language is used to style web pages?',
    correct_answer: 'CSS',
    incorrect_answers: ['HTML', 'Python', 'Java'],
  },
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'Science: Computers',
    question: 'What does HTML stand for?',
    correct_answer: 'HyperText Markup Language',
    incorrect_answers: ['HighText Machine Language', 'Home Tool Markup Language', 'Hyperlink Text Management Language'],
  },
];

export async function getMockQuestions(
  filters: TriviaFilters,
  signal?: AbortSignal,
): Promise<TriviaQuestion[]> {
  const latency = Number(import.meta.env.VITE_MOCK_LATENCY ?? 500);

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

  if (import.meta.env.VITE_MOCK_ERROR === 'true') {
    throw new Error('Тестовая ошибка сервера');
  }

  return mockQuestions.slice(0, filters.amount);
}
