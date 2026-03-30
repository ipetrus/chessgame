import { TimerConfig } from '@chess/shared';
import { TimerConfigSelector } from './TimerConfig';

interface GameControlsProps {
  onNewGame: () => void;
  onResign: () => void;
  onUndo: () => void;
  isGameOver: boolean;
  canUndo: boolean;
  turn: 'w' | 'b';
  timerConfig: TimerConfig;
  onTimerConfigChange: (config: TimerConfig) => void;
  isTimerRunning: boolean;
}

export function GameControls({
  onNewGame,
  onResign,
  onUndo,
  isGameOver,
  canUndo,
  turn,
  timerConfig,
  onTimerConfigChange,
  isTimerRunning,
}: GameControlsProps) {
  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
        Controls
      </h3>

      <TimerConfigSelector
        currentConfig={timerConfig}
        onConfigChange={onTimerConfigChange}
        disabled={isTimerRunning}
      />

      <div className="flex flex-col gap-2">
        <button
          onClick={onNewGame}
          className="w-full px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors"
        >
          New Game
        </button>

        <button
          onClick={onUndo}
          disabled={!canUndo || isGameOver}
          className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Undo Move
        </button>

        <button
          onClick={onResign}
          disabled={isGameOver}
          className="w-full px-4 py-2 bg-red-700 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Resign ({turn === 'w' ? 'White' : 'Black'})
        </button>
      </div>
    </div>
  );
}
