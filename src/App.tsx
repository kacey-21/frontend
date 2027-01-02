
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  Link,
} from 'react-router-dom';

import GamePage from './pages/GamePage';
import PokemonPage from './pages/PokemonPage';
import PokemonDetailsPage from './pages/PokemonDetailsPage';

function NotFoundPage() {
  return (
    <main className="game-container">
      <h1>404</h1>
      <h2>Страница не найдена</h2>

      <p>
        Такой страницы не существует.
        Возможно, адрес введён неправильно.
      </p>

      <Link to="/game">Вернуться к игре</Link>
    </main>
  );
}

function Navigation() {
  return (
    <nav className="main-navigation">
      <NavLink
        to="/game"
        className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }
      >
        Игра
      </NavLink>

      <NavLink
        to="/pokemon"
        className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }
      >
        Покемоны
      </NavLink>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Navigation />

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/game" replace />}
        />

        <Route
          path="/game"
          element={<GamePage />}
        />

        <Route
          path="/pokemon"
          element={<PokemonPage />}
        />

        <Route
          path="/pokemon/:id"
          element={<PokemonDetailsPage />}
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Routes>
    </BrowserRouter>
  );
}
