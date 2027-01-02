
import { Link, useParams, useLocation } from 'react-router-dom';

import { usePokemonById } from '../hooks/usePokemonById';
import { PokemonNotFoundError } from '../api/pokemonApi';

export default function PokemonDetailsPage() {
  const { id } = useParams();
  const location = useLocation();

  const backToCatalog = `/pokemon${location.search}`;

  const isDecimalId = typeof id === 'string' && /^\d+$/.test(id);
  const pokemonId = isDecimalId ? Number(id) : 0;

  const isValidId =
    isDecimalId &&
    Number.isSafeInteger(pokemonId) &&
    pokemonId > 0;

  const {
    data: pokemon,
    isLoading,
    isError,
    error,
    refetch,
  } = usePokemonById(isValidId ? pokemonId : 0);

  if (!isValidId) {
    return (
      <main className="game-container">
        <h1>Некорректный ID</h1>
        <p>Указан неправильный идентификатор покемона.</p>
        <Link to={backToCatalog}>Вернуться в каталог</Link>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="game-container">
        <p>Загружаем покемона...</p>
      </main>
    );
  }

  if (isError) {
    const isNotFound = error instanceof PokemonNotFoundError;

    return (
      <main className="game-container">
        <h1>{isNotFound ? 'Покемон не найден' : 'Ошибка загрузки'}</h1>

        <p>
          {isNotFound
            ? 'Возможно, этот покемон не существует или был удалён.'
            : error.message}
        </p>

        {!isNotFound && (
          <button onClick={() => refetch()}>
            Повторить загрузку
          </button>
        )}

        <br />

        <Link to={backToCatalog}>Вернуться в каталог</Link>
      </main>
    );
  }

  if (!pokemon) {
    return (
      <main className="game-container">
        <h1>Покемон не найден</h1>
        <Link to={backToCatalog}>Вернуться в каталог</Link>
      </main>
    );
  }

  return (
    <main className="game-container">
      <h1>{pokemon.name}</h1>

      <img
        src={pokemon.image}
        alt={pokemon.name}
        width="180"
        height="180"
      />

      <p>Номер: #{pokemon.id}</p>
      <p>Типы: {pokemon.types.join(', ')}</p>

      <Link to={backToCatalog}>Вернуться в каталог</Link>
    </main>
  );
}
