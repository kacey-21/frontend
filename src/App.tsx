import { useEffect, useState } from 'react';
import {
  createInitialState,
  isValidState,
  makeMove,
} from './game/game';

import { usePokemon } from './hooks/usePokemon';
import { usePokemonById } from './hooks/usePokemonById';
import { GameBoard } from './components/GameBoard';
import { GameStatus } from './components/GameStatus';
import { RoomInput } from './components/RoomInput';
import { MoveHistory } from './components/MoveHistory';
import { GameControls } from './components/GameControls';
import { useTheme } from './context/ThemeContext';

import type {
  GameState,
  Player,
  Pokemon,
} from './types/game';

const SAVE_KEY = 'tictactoe_save';
const SAVE_VERSION = 3;

const POKEMON_TYPES = [
  'fire',
  'water',
  'grass',
  'electric',
  'normal',
  'psychic',
];

interface SavedData {
  version: number;
  gameState: GameState;
  roomInput: string;
  pokemonByPlayer: Record<Player, Pokemon | null>;
}

function isPokemon(value: unknown): value is Pokemon {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const pokemon = value as Record<string, unknown>;

  return (
    typeof pokemon.id === 'number' &&
    typeof pokemon.name === 'string' &&
    typeof pokemon.image === 'string' &&
    Array.isArray(pokemon.types) &&
    pokemon.types.every((type) => typeof type === 'string')
  );
}

function loadSavedData(): SavedData | null {
  try {
    const saved = localStorage.getItem(SAVE_KEY);

    if (!saved) return null;

    const parsed: unknown = JSON.parse(saved);

    if (typeof parsed !== 'object' || parsed === null) {
      throw new Error('Некорректное сохранение');
    }

    const data = parsed as Record<string, unknown>;

    if (
      typeof data.roomInput !== 'string' ||
      !isValidState(data.gameState)
    ) {
      throw new Error('Некорректное сохранение');
    }

    if (data.version === 2) {
      return {
        version: SAVE_VERSION,
        gameState: data.gameState,
        roomInput: data.roomInput,
        pokemonByPlayer: {
          X: null,
          O: null,
        },
      };
    }

    if (data.version !== SAVE_VERSION) {
      throw new Error('Неподдерживаемая версия сохранения');
    }

    const savedPokemon = data.pokemonByPlayer;

    const pokemonByPlayer: Record<Player, Pokemon | null> = {
      X: null,
      O: null,
    };

    if (
      typeof savedPokemon === 'object' &&
      savedPokemon !== null
    ) {
      const pokemonData = savedPokemon as Record<string, unknown>;

      pokemonByPlayer.X = isPokemon(pokemonData.X)
        ? pokemonData.X
        : null;

      pokemonByPlayer.O = isPokemon(pokemonData.O)
        ? pokemonData.O
        : null;
    }

    return {
      version: SAVE_VERSION,
      gameState: data.gameState,
      roomInput: data.roomInput,
      pokemonByPlayer,
    };
  } catch (error) {
    console.warn('Не удалось загрузить сохранение:', error);

    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (storageError) {
      console.warn('Не удалось удалить сохранение:', storageError);
    }

    return null;
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [initialData] = useState(() => loadSavedData());

  const [gameState, setGameState] = useState<GameState>(
    () => initialData?.gameState ?? createInitialState(),
  );

  const [roomName, setRoomName] = useState(
    () => initialData?.roomInput ?? '',
  );

  const [pokemonByPlayer, setPokemonByPlayer] =
    useState<Record<Player, Pokemon | null>>(
      () => initialData?.pokemonByPlayer ?? { X: null, O: null },
    );

  const [type, setType] = useState('fire');
  const [selectingPlayer, setSelectingPlayer] = useState<Player>('X');

  const {
    data: pokemonList = [],
    isLoading,
    isError,
    error,
    refetch,
  } = usePokemon(type);

  const { data: freshPokemonX } = usePokemonById(
    pokemonByPlayer.X?.id,
  );

  const { data: freshPokemonO } = usePokemonById(
    pokemonByPlayer.O?.id,
  );

  const displayPokemonByPlayer: Record<Player, Pokemon | null> = {
    X: freshPokemonX ?? pokemonByPlayer.X,
    O: freshPokemonO ?? pokemonByPlayer.O,
  };

  useEffect(() => {
    const data: SavedData = {
      version: SAVE_VERSION,
      gameState,
      roomInput: roomName,
      pokemonByPlayer,
    };

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Не удалось сохранить игру:', error);
    }
  }, [gameState, roomName, pokemonByPlayer]);

  function handleMove(index: number): void {
    setGameState((previousState) =>
      makeMove(previousState, index) ?? previousState,
    );
  }

  function handleReset(): void {
    setGameState(createInitialState());
  }

  function choosePokemon(pokemon: Pokemon): void {
    const otherPlayer: Player = selectingPlayer === 'X' ? 'O' : 'X';

    if (pokemonByPlayer[otherPlayer]?.id === pokemon.id) {
      return;
    }

    setPokemonByPlayer((previous) => ({
      ...previous,
      [selectingPlayer]: pokemon,
    }));
  }

  return (
    <main className="game-container">
      <h1>Крестики-нолики</h1>

      <button onClick={toggleTheme}>
        {theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
      </button>

      <RoomInput value={roomName} onChange={setRoomName} />

      <section>
        <h2>Выбор покемонов</h2>

        <label htmlFor="pokemon-type">Тип покемонов:</label>

        <select
          id="pokemon-type"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          {POKEMON_TYPES.map((pokemonType) => (
            <option key={pokemonType} value={pokemonType}>
              {pokemonType}
            </option>
          ))}
        </select>

        <div className="player-select-buttons">
          <button
            className={selectingPlayer === 'X' ? 'active' : ''}
            onClick={() => setSelectingPlayer('X')}
          >
            Выбрать для X
          </button>

          <button
            className={selectingPlayer === 'O' ? 'active' : ''}
            onClick={() => setSelectingPlayer('O')}
          >
            Выбрать для O
          </button>
        </div>

        <p>Выбираем покемона для: {selectingPlayer}</p>

        <button
          onClick={() => {
            setPokemonByPlayer((previous) => ({
              ...previous,
              [selectingPlayer]: null,
            }));
          }}
        >
          Играть обычным символом {selectingPlayer}
        </button>

        {isLoading && <p>Загружаем покемонов...</p>}

        {isError && (
          <div>
            <p>Ошибка: {error.message}</p>
            <button onClick={() => refetch()}>
              Повторить загрузку
            </button>
          </div>
        )}

        {!isLoading && !isError && pokemonList.length === 0 && (
          <p>Покемоны не найдены.</p>
        )}

        <div className="pokemon-list">
          {pokemonList.map((pokemon) => (
            <button
              key={pokemon.id}
              onClick={() => choosePokemon(pokemon)}
              disabled={
                pokemonByPlayer[
                  selectingPlayer === 'X' ? 'O' : 'X'
                ]?.id === pokemon.id
              }
            >
              <img
                src={pokemon.image}
                alt={pokemon.name}
                width="80"
              />
              <span>{pokemon.name}</span>
            </button>
          ))}
        </div>

        <p>
          X: {displayPokemonByPlayer.X?.name ?? 'Не выбран'}
          {' | '}
          O: {displayPokemonByPlayer.O?.name ?? 'Не выбран'}
        </p>
      </section>

      <GameStatus
        state={gameState}
        pokemonByPlayer={displayPokemonByPlayer}
      />

      <GameBoard
        board={gameState.board}
        isActive={gameState.isActive}
        onCellClick={handleMove}
        pokemonByPlayer={displayPokemonByPlayer}
      />

      <GameControls onReset={handleReset} />

      <MoveHistory history={gameState.history} />
    </main>
  );
}