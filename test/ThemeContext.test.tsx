
import { describe, test, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

function ThemeTestComponent() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div>
      <span>{theme}</span>
      <button onClick={toggleTheme}>Сменить тему</button>
    </div>
  );
}

describe('ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('переключает светлую тему на тёмную', () => {
    render(
      <ThemeProvider>
        <ThemeTestComponent />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Сменить тему' }));

    expect(screen.getByText('dark')).toBeInTheDocument();
  });

  test('сохраняет выбранную тему в localStorage', () => {
    render(
      <ThemeProvider>
        <ThemeTestComponent />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Сменить тему' }));

    expect(localStorage.getItem('game-theme')).toBe('dark');
  });

  test('восстанавливает тёмную тему после перезапуска', () => {
    localStorage.setItem('game-theme', 'dark');

    render(
      <ThemeProvider>
        <ThemeTestComponent />
      </ThemeProvider>
    );

    expect(screen.getByText('dark')).toBeInTheDocument();
  });
});
