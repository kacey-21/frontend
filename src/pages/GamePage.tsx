
import { useEffect, useState } from 'react';

import {
  createInitialState,
  isValidState,
  makeMove,
} from '../game/game';

import { usePokemon } from '../hooks/usePokemon';
import { usePokemonById } from '../hooks/usePokemonById';

import { GameBoard } from '../components/GameBoard';
import { GameStatus } from '../components/GameStatus';
import { RoomInput } from '../components/RoomInput';
import { MoveHistory } from '../components/MoveHistory';
import { GameControls } from '../components/GameControls';
import { useTheme } from '../context/ThemeContext';

import type {
  GameState,
  Player,
  Pokemon,
} from '../types/game';

const SAVE_KEY = 'tictactoe_save';
const SAVE_VERSION = 4;

const TYPE_KEY = 'tictactoe_selected_type';
const PLAYER_KEY = 'tictactoe_selecting_player';

const POKEMON_TYPES = [
  'fire',
  'water',
  'grass',
  'electric',
  'normal',
  'psychic',
];

type PokemonIds = Record<Player, number | null>;

interface SavedData {
  version: number;
  gameState: GameState;
  roomInput: string;
  pokemonIdsByPlayer: PokemonIds;
}

function loadSelectedType(): string {
  try {
    const savedType = sessionStorage.getItem(TYPE_KEY);

    return savedType && POKEMON_TYPES.includes(savedType)
      ? savedType
      : 'fire';
  } catch {
    return 'fire';
  }
}

function loadSelectingPlayer(): Player {
  try {
    const savedPlayer = sessionStorage.getItem(PLAYER_KEY);

    return savedPlayer === 'O' ? 'O' : 'X';
  } catch {
    return 'X';
  }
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
      ![2, 3, SAVE_VERSION].includes(data.version as number) ||
      typeof data.roomInput !== 'string' ||
      !isValidState(data.gameState)
    ) {
      throw new Error('Некорректное сохранение');
    }

    const pokemonIdsByPlayer: PokemonIds = {
      X: null,
      O: null,
    };

    // Миграция сохранения версии 3.
    if (data.version === 3) {
      const savedPokemon = data.pokemonByPlayer;

      if (
        typeof savedPokemon === 'object' &&
        savedPokemon !== null
      ) {
        const pokemonData = savedPokemon as Record<string, unknown>;

        pokemonIdsByPlayer.X = isPokemon(pokemonData.X)
          ? pokemonData.X.id
          : null;

        pokemonIdsByPlayer.O = isPokemon(pokemonData.O)
          ? pokemonData.O.id
          : null;
      }
    }

    // Загрузка сохранения версии 4.
    if (data.version === SAVE_VERSION) {
      const savedIds = data.pokemonIdsByPlayer;

      if (
        typeof savedIds === 'object' &&
        savedIds !== null
      ) {
        const ids = savedIds as Record<string, unknown>;

        pokemonIdsByPlayer.X =
          typeof ids.X === 'number' &&
          Number.isInteger(ids.X) &&
          ids.X > 0
            ? ids.X
            : null;

        pokemonIdsByPlayer.O =
          typeof ids.O === 'number' &&
          Number.isInteger(ids.O) &&
          ids.O > 0
            ? ids.O
            : null;
      }
    }

    return {
      version: SAVE_VERSION,
      gameState: data.gameState,
      roomInput: data.roomInput,
      pokemonIdsByPlayer,
    };
  } catch (error) {
    console.warn('Не удалось загрузить сохранение:', error);

    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (removeError) {
      console.warn('Не удалось очистить сохранение:', removeError);
    }

    return null;
  }
}

export default function GamePage() {
  const { theme, toggleTheme } = useTheme();

  const [initialData] = useState(() => loadSavedData());

  const [gameState, setGameState] = useState<GameState>(
    () => initialData?.gameState ?? createInitialState(),
  );

  const [roomName, setRoomName] = useState(
    () => initialData?.roomInput ?? '',
  );

  const [pokemonIdsByPlayer, setPokemonIdsByPlayer] =
    useState<PokemonIds>(
      () => initialData?.pokemonIdsByPlayer ?? {
        X: null,
        O: null,
      },
    );

  // Восстанавливаем настройки после возврата на страницу игры.
  const [type, setType] = useState(loadSelectedType);
  const [selectingPlayer, setSelectingPlayer] =
    useState<Player>(loadSelectingPlayer);

  // Сохраняем выбранный тип и игрока отдельно от сохранения игры.
  useEffect(() => {
    try {
      sessionStorage.setItem(TYPE_KEY, type);
      sessionStorage.setItem(PLAYER_KEY, selectingPlayer);
    } catch (error) {
      console.warn('Не удалось сохранить настройки выбора:', error);
    }
  }, [type, selectingPlayer]);

  const {
    data: pokemonList = [],
    isLoading,
    isError,
    error,
    refetch,
  } = usePokemon(type);

  // Получаем актуальные данные выбранных покемонов по ID.
  const { data: pokemonX } = usePokemonById(
    pokemonIdsByPlayer.X ?? undefined,
  );

  const { data: pokemonO } = usePokemonById(
    pokemonIdsByPlayer.O ?? undefined,
  );

  const pokemonByPlayer: Record<Player, Pokemon | null> = {
    X: pokemonX ?? null,
    O: pokemonO ?? null,
  };

  // Сохраняем состояние самой игры.
  useEffect(() => {
    const data: SavedData = {
      version: SAVE_VERSION,
      gameState,
      roomInput: roomName,
      pokemonIdsByPlayer,
    };

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Не удалось сохранить игру:', error);
    }
  }, [gameState, roomName, pokemonIdsByPlayer]);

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

    if (pokemonIdsByPlayer[otherPlayer] === pokemon.id) {
      return;
    }

    setPokemonIdsByPlayer((previous) => ({
      ...previous,
      [selectingPlayer]: pokemon.id,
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
            setPokemonIdsByPlayer((previous) => ({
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
                pokemonIdsByPlayer[
                  selectingPlayer === 'X' ? 'O' : 'X'
                ] === pokemon.id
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
          X: {pokemonByPlayer.X?.name ?? 'Не выбран'}
          {' | '}
          O: {pokemonByPlayer.O?.name ?? 'Не выбран'}
        </p>
      </section>

      <GameStatus
        state={gameState}
        pokemonByPlayer={pokemonByPlayer}
      />

      <GameBoard
        board={gameState.board}
        isActive={gameState.isActive}
        onCellClick={handleMove}
        pokemonByPlayer={pokemonByPlayer}
      />

      <GameControls onReset={handleReset} />

      <MoveHistory history={gameState.history} />
    </main>
  );
}
