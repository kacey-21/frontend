
import { useState } from 'react';
import { useTrivia } from '../hooks/useTrivia';

export function TriviaPanel() {
  const [amount, setAmount] = useState(3);
  const [difficulty, setDifficulty] = useState<
    'easy' | 'medium' | 'hard'
  >('easy');

  const { data, isPending, isError, error, refetch, isFetching } =
    useTrivia({ amount, difficulty });

  const [answers, setAnswers] = useState<Record<number, string>>({});

  function changeAmount(value: number) {
    setAmount(value);
    setAnswers({});
  }

  function changeDifficulty(value: 'easy' | 'medium' | 'hard') {
    setDifficulty(value);
    setAnswers({});
  }

  return (
    <section className="trivia-panel">
      <h2>Вопросы для разминки</h2>

      <div className="trivia-filters">
        <label>
          Количество вопросов:
          <select
            value={amount}
            onChange={(event) => changeAmount(Number(event.target.value))}
          >
            <option value={3}>3</option>
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </label>

        <label>
          Сложность:
          <select
            value={difficulty}
            onChange={(event) =>
              changeDifficulty(event.target.value as 'easy' | 'medium' | 'hard')
            }
          >
            <option value="easy">Лёгкая</option>
            <option value="medium">Средняя</option>
            <option value="hard">Сложная</option>
          </select>
        </label>
      </div>

      {isPending && <p>Загружаем вопросы...</p>}

      {isError && (
        <div role="alert">
          <p>Не удалось загрузить вопросы: {error.message}</p>
          <button type="button" onClick={() => refetch()}>
            Повторить запрос
          </button>
        </div>
      )}

      {!isPending && !isError && data?.length === 0 && (
        <p>По выбранным параметрам вопросов не найдено.</p>
      )}

      {data && data.length > 0 && (
        <div className="trivia-questions">
          {data.map((question, index) => {
            const options = [
              ...question.incorrect_answers,
              question.correct_answer,
            ];

            const selectedAnswer = answers[index];
            const answeredCorrectly =
              selectedAnswer === question.correct_answer;

            return (
              <article className="trivia-question" key={`${question.question}-${index}`}>
                <h3>
                  {index + 1}. {question.question}
                </h3>

                <ul>
                  {options.map((option) => (
                    <li key={option}>
                      <button
                        type="button"
                        disabled={Boolean(selectedAnswer)}
                        onClick={() =>
                          setAnswers((previous) => ({
                            ...previous,
                            [index]: option,
                          }))
                        }
                      >
                        {option}
                      </button>
                    </li>
                  ))}
                </ul>

                {selectedAnswer && (
                  <p>
                    {answeredCorrectly
                      ? 'Правильно!'
                      : `Неверно. Правильный ответ: ${question.correct_answer}`}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setAnswers({});
          refetch();
        }}
        disabled={isFetching}
      >
        {isFetching ? 'Загрузка...' : 'Загрузить новые вопросы'}
      </button>
    </section>
  );
}
