
import type { GameState, Player, Pokemon } from '../types/game';

interface GameStatusProps {
  state: GameState;
  pokemonByPlayer: Record<Player, Pokemon | null>;
}

export function GameStatus({
  state,
  pokemonByPlayer,
}: GameStatusProps) {
  let message: string;

  if (state.winner === 'draw') {
    message = 'Ничья!';
  } else if (state.winner) {
    const pokemon = pokemonByPlayer[state.winner];
    message = `Победил: ${pokemon?.name ?? state.winner}!`;
  } else {
    const pokemon = pokemonByPlayer[state.currentPlayer];
    message = `Ходит: ${pokemon?.name ?? state.currentPlayer}`;
  }

  return <h2 id="status">{message}</h2>;
}
