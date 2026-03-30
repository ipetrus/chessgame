interface GameStatusProps {
  isCheck: boolean;
  isGameOver: boolean;
  gameOverReason: string | null;
  turn: 'w' | 'b';
  onNewGame: () => void;
}

export function GameStatus({ isCheck, isGameOver, gameOverReason, turn, onNewGame }: GameStatusProps) {
  if (isGameOver && gameOverReason) {
    return (
      <div className="absolute inset-0 bg-black/70 flex items-center justify-center rounded-lg z-10">
        <div className="bg-gray-800 rounded-2xl p-8 text-center shadow-2xl max-w-xs">
          <h2 className="text-2xl font-bold text-white mb-2">Game Over</h2>
          <p className="text-lg text-gray-300 mb-6">{gameOverReason}</p>
          <button
            onClick={onNewGame}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors"
          >
            New Game
          </button>
        </div>
      </div>
    );
  }

  if (isCheck) {
    return (
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10">
        <span className="px-4 py-1 bg-red-600 text-white text-sm font-bold rounded-full shadow-lg animate-bounce">
          Check!
        </span>
      </div>
    );
  }

  return null;
}
