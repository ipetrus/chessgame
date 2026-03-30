import { useState, useCallback, useRef } from 'react';
import { TimerConfig, DEFAULT_TIMER_CONFIG } from '@chess/shared';
import { useChessGame } from './hooks/useChessGame';
import { useChessTimer } from './hooks/useChessTimer';
import { ChessBoard } from './components/ChessBoard';
import { PlayerPanel } from './components/PlayerPanel';
import { MoveHistory } from './components/MoveHistory';
import { GameStatus } from './components/GameStatus';
import { GameControls } from './components/GameControls';
import { PromotionDialog } from './components/PromotionDialog';
import { computeCapturedPieces, computeMaterialAdvantage } from './utils/pieceHelpers';

export default function App() {
  const [timerConfig, setTimerConfig] = useState<TimerConfig>(DEFAULT_TIMER_CONFIG);
  const moveCountRef = useRef(0);

  const handleTimeout = useCallback((color: 'white' | 'black') => {
    // Timer handles this via state - game over detected in render
    console.log(`${color} ran out of time`);
  }, []);

  const timer = useChessTimer({ config: timerConfig, onTimeout: handleTimeout });
  const [timedOut, setTimedOut] = useState<'w' | 'b' | null>(null);

  const onMoveMade = useCallback(() => {
    moveCountRef.current++;
    if (moveCountRef.current === 1) {
      timer.start('white');
    }
    timer.switchTurn();
  }, [timer]);

  const game = useChessGame(onMoveMade);

  // Check for timeout
  const checkTimeout = useCallback(() => {
    if (timer.whiteTimeMs <= 0 && !timedOut) {
      setTimedOut('w');
      timer.pause();
    } else if (timer.blackTimeMs <= 0 && !timedOut) {
      setTimedOut('b');
      timer.pause();
    }
  }, [timer, timedOut]);

  // Run timeout check
  if (!timedOut && (timer.whiteTimeMs <= 0 || timer.blackTimeMs <= 0)) {
    checkTimeout();
  }

  // Pause timer when game ends
  if (game.isGameOver && timer.isRunning) {
    timer.pause();
  }

  const captured = computeCapturedPieces(game.moveHistory);
  const materialAdvantage = computeMaterialAdvantage(captured);

  const handleNewGame = useCallback(() => {
    game.resetGame();
    timer.reset(timerConfig);
    moveCountRef.current = 0;
    setTimedOut(null);
  }, [game, timer, timerConfig]);

  const handleTimerConfigChange = useCallback((config: TimerConfig) => {
    setTimerConfig(config);
    timer.reset(config);
    game.resetGame();
    moveCountRef.current = 0;
    setTimedOut(null);
  }, [game, timer]);

  const isGameOver = game.isGameOver || timedOut !== null;

  let gameOverReason = game.gameOverReason;
  if (timedOut && !gameOverReason) {
    gameOverReason = `${timedOut === 'w' ? 'White' : 'Black'} ran out of time - ${timedOut === 'w' ? 'Black' : 'White'} wins!`;
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="flex flex-col lg:flex-row gap-6 max-w-5xl w-full items-center lg:items-start">
        {/* Left: Board area */}
        <div className="flex flex-col gap-3 w-full max-w-[560px]">
          {/* Black player panel */}
          <PlayerPanel
            color="b"
            label="Black"
            timeFormatted={timer.blackFormatted}
            timeMs={timer.blackTimeMs}
            isActive={game.turn === 'b' && !isGameOver}
            capturedPieces={captured.b}
            materialAdvantage={materialAdvantage}
          />

          {/* Board with overlays */}
          <div className="relative">
            <ChessBoard
              position={game.position}
              onPieceDrop={game.onPieceDrop}
              onSquareClick={game.onSquareClick}
              selectedSquare={game.selectedSquare}
              legalMoves={game.legalMoves}
              lastMove={game.lastMove}
              isCheck={game.isCheck}
              turn={game.turn}
              isGameOver={isGameOver}
            />
            <GameStatus
              isCheck={game.isCheck}
              isGameOver={isGameOver}
              gameOverReason={gameOverReason}
              turn={game.turn}
              onNewGame={handleNewGame}
            />
            {game.pendingPromotion && (
              <PromotionDialog
                color={game.turn === 'w' ? 'b' : 'w'}
                onSelect={game.completePromotion}
                onCancel={game.cancelPromotion}
              />
            )}
          </div>

          {/* White player panel */}
          <PlayerPanel
            color="w"
            label="White"
            timeFormatted={timer.whiteFormatted}
            timeMs={timer.whiteTimeMs}
            isActive={game.turn === 'w' && !isGameOver}
            capturedPieces={captured.w}
            materialAdvantage={materialAdvantage}
          />
        </div>

        {/* Right: Sidebar */}
        <div className="flex flex-col gap-4 w-full lg:w-72 lg:h-[640px]">
          <div className="flex-1 min-h-0">
            <MoveHistory history={game.moveHistory} />
          </div>
          <GameControls
            onNewGame={handleNewGame}
            onResign={() => game.resign(game.turn)}
            onUndo={game.undoMove}
            isGameOver={isGameOver}
            canUndo={game.moveHistory.length > 0}
            turn={game.turn}
            timerConfig={timerConfig}
            onTimerConfigChange={handleTimerConfigChange}
            isTimerRunning={timer.isRunning}
          />
        </div>
      </div>
    </div>
  );
}
