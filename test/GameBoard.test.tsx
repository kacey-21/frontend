
import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameBoard } from '../src/components/GameBoard';

describe('GameBoard', () => {
  test('отображает изображения выбранных покемонов', () => {
    const pokemonByPlayer = {
      X: {
        id: 4,
        name: 'charmander',
        image: 'charmander.png',
        types: ['fire'],
      },
      O: {
        id: 25,
        name: 'pikachu',
        image: 'pikachu.png',
        types: ['electric'],
      },
    };

    render(
      <GameBoard
        board={['X', 'O', '', '', '', '', '', '', '']}
        isActive={true}
        onCellClick={vi.fn()}
        pokemonByPlayer={pokemonByPlayer}
      />
    );

    expect(screen.getByAltText('charmander')).toBeInTheDocument();
    expect(screen.getByAltText('pikachu')).toBeInTheDocument();
  });

  test('вызывает обработчик при нажатии на пустую клетку', () => {
    const handleClick = vi.fn();

    render(
      <GameBoard
        board={['', '', '', '', '', '', '', '', '']}
        isActive={true}
        onCellClick={handleClick}
        pokemonByPlayer={{ X: null, O: null }}
      />
    );

    fireEvent.click(screen.getByRole('button', {
      name: 'Клетка 1: пустая',
    }));

    expect(handleClick).toHaveBeenCalledWith(0);
  });
});
