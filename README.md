# Chess Game

Monorepo React application for playing chess locally between two players.

## Tech Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4
- chess.js (game logic) + react-chessboard v5 (board UI)
- Jest + Testing Library

## Project Structure

```
packages/
  shared/   - Shared types, timer logic, constants
  ui/       - React application
```

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Scripts

| Command              | Description                  |
|----------------------|------------------------------|
| `npm run dev`        | Start dev server             |
| `npm run build`      | Build all packages           |
| `npm run test`       | Run all tests                |
| `npm run test:coverage` | Run tests with coverage   |

## Features

- Full chess rules with legal move validation
- Drag-and-drop and click-to-move
- Chess clock with configurable time controls (Bullet, Blitz, Rapid, Classical)
- Move history in algebraic notation
- Captured pieces display with material advantage
- Pawn promotion dialog
- Check, checkmate, stalemate, and draw detection
