
import type { Board, Player, Pokemon } from '../types/game';

interface GameBoardProps {
  board: Board;
  isActive: boolean;
  onCellClick: (index: number) => void;
  pokemonByPlayer: Record<Player, Pokemon | null>;
}

export function GameBoard({
  board,
  isActive,
  onCellClick,
  pokemonByPlayer,
}: GameBoardProps) {
  return (
    <div className="board">
      {board.map((cell, index) => {
        const pokemon = cell
          ? pokemonByPlayer[cell]
          : null;

        return (
          <button
            className={`cell ${cell ? `cell-${cell.toLowerCase()}` : ''}`}
            key={index}
            onClick={() => onCellClick(index)}
            disabled={!isActive || cell !== ''}
            aria-label={`Клетка ${index + 1}: ${cell || 'пустая'}`}
          >
            {pokemon ? (
              <img
                src={pokemon.image}
                alt={pokemon.name}
                className="pokemon-image"
              />
            ) : (
              cell
            )}
          </button>
        );
      })}
    </div>
  );
}
