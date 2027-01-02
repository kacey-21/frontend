
import { useSearchParams, Link } from 'react-router-dom';

import { usePokemon } from '../hooks/usePokemon';

const POKEMON_TYPES = [
  'fire',
  'water',
  'grass',
  'poison',
  'electric',
  'normal',
  'psychic',
];

export default function PokemonPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedType = searchParams.get('type') || 'fire';

  const {
    data: pokemonList = [],
    isLoading,
    isError,
    error,
    refetch,
  } = usePokemon(selectedType);

  function handleTypeChange(type: string) {
    setSearchParams({ type }, { replace: true });
  }

  const queryString = searchParams.toString();

  return (
    <main className="game-container">
      <h1>Каталог покемонов</h1>

      <p>Выбери тип покемонов.</p>

      <label htmlFor="pokemon-type">Тип покемонов:</label>

      <select
        id="pokemon-type"
        value={selectedType}
        onChange={(event) => handleTypeChange(event.target.value)}
      >
        {POKEMON_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>

      {isLoading && <p>Загружаем покемонов...</p>}

      {isError && (
        <div>
          <p>Ошибка: {error.message}</p>
          <button onClick={() => refetch()}>Повторить загрузку</button>
        </div>
      )}

      {!isLoading && !isError && pokemonList.length === 0 && (
        <p>Покемоны не найдены.</p>
      )}

      <div className="pokemon-list">
        {pokemonList.map((pokemon) => (
          <Link
            key={pokemon.id}
            to={`/pokemon/${pokemon.id}${queryString ? `?${queryString}` : ''}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div>
              <img
                src={pokemon.image}
                alt={pokemon.name}
                width="80"
                height="80"
              />
              <p>{pokemon.name}</p>
              <small>#{pokemon.id}</small>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
