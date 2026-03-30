import { useState, useRef, useCallback } from 'react';
import { Chess, Square, Move } from 'chess.js';

export interface ChessGameState {
  position: string;
  turn: 'w' | 'b';
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
  moveHistory: Move[];
  selectedSquare: Square | null;
  legalMoves: string[];
  pendingPromotion: { from: Square; to: Square } | null;
  lastMove: { from: string; to: string } | null;
  gameOverReason: string | null;
}

export interface ChessGameActions {
  onSquareClick: (square: Square) => void;
  onPieceDrop: (sourceSquare: string, targetSquare: string) => boolean;
  completePromotion: (piece: 'q' | 'r' | 'b' | 'n') => void;
  cancelPromotion: () => void;
  resetGame: () => void;
  resign: (color: 'w' | 'b') => void;
  undoMove: () => void;
}

export function useChessGame(onMoveMade?: () => void): ChessGameState & ChessGameActions {
  const gameRef = useRef(new Chess());
  const [position, setPosition] = useState(gameRef.current.fen());
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [resigned, setResigned] = useState<'w' | 'b' | null>(null);

  const game = gameRef.current;

  const syncState = useCallback(() => {
    setPosition(game.fen());
  }, [game]);

  const clearSelection = useCallback(() => {
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const isPromotionMove = useCallback((from: Square, to: Square): boolean => {
    const moves = game.moves({ square: from, verbose: true });
    return moves.some(m => m.to === to && m.promotion);
  }, [game]);

  const tryMove = useCallback((from: string, to: string, promotion?: string): Move | null => {
    try {
      const result = game.move({ from, to, promotion });
      if (result) {
        setLastMove({ from, to });
        syncState();
        clearSelection();
        onMoveMade?.();
        return result;
      }
    } catch {
      // Invalid move
    }
    return null;
  }, [game, syncState, clearSelection, onMoveMade]);

  const onSquareClick = useCallback((square: Square) => {
    if (game.isGameOver() || resigned) return;

    if (selectedSquare) {
      if (selectedSquare === square) {
        clearSelection();
        return;
      }

      if (isPromotionMove(selectedSquare, square)) {
        setPendingPromotion({ from: selectedSquare, to: square });
        return;
      }

      const result = tryMove(selectedSquare, square);
      if (result) return;
    }

    // Select a new piece
    const piece = game.get(square);
    if (piece && piece.color === game.turn()) {
      setSelectedSquare(square);
      const moves = game.moves({ square, verbose: true });
      setLegalMoves(moves.map(m => m.to));
    } else {
      clearSelection();
    }
  }, [game, selectedSquare, resigned, clearSelection, isPromotionMove, tryMove]);

  const onPieceDrop = useCallback((sourceSquare: string, targetSquare: string): boolean => {
    if (game.isGameOver() || resigned) return false;

    if (isPromotionMove(sourceSquare as Square, targetSquare as Square)) {
      setPendingPromotion({ from: sourceSquare as Square, to: targetSquare as Square });
      clearSelection();
      return true; // Accept the drop, promotion dialog will handle the rest
    }

    const result = tryMove(sourceSquare, targetSquare);
    return result !== null;
  }, [game, resigned, isPromotionMove, tryMove, clearSelection]);

  const completePromotion = useCallback((piece: 'q' | 'r' | 'b' | 'n') => {
    if (!pendingPromotion) return;
    tryMove(pendingPromotion.from, pendingPromotion.to, piece);
    setPendingPromotion(null);
  }, [pendingPromotion, tryMove]);

  const cancelPromotion = useCallback(() => {
    setPendingPromotion(null);
    clearSelection();
  }, [clearSelection]);

  const resetGame = useCallback(() => {
    gameRef.current = new Chess();
    setPosition(gameRef.current.fen());
    clearSelection();
    setPendingPromotion(null);
    setLastMove(null);
    setResigned(null);
  }, [clearSelection]);

  const resign = useCallback((color: 'w' | 'b') => {
    setResigned(color);
  }, []);

  const undoMove = useCallback(() => {
    game.undo();
    syncState();
    setLastMove(null);
    clearSelection();
  }, [game, syncState, clearSelection]);

  const history = game.history({ verbose: true });
  const isGameOver = game.isGameOver() || resigned !== null;

  let gameOverReason: string | null = null;
  if (resigned) {
    gameOverReason = `${resigned === 'w' ? 'White' : 'Black'} resigned`;
  } else if (game.isCheckmate()) {
    gameOverReason = `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins`;
  } else if (game.isStalemate()) {
    gameOverReason = 'Stalemate - Draw';
  } else if (game.isDraw()) {
    gameOverReason = 'Draw';
  }

  return {
    position,
    turn: game.turn(),
    isCheck: game.isCheck(),
    isCheckmate: game.isCheckmate(),
    isStalemate: game.isStalemate(),
    isDraw: game.isDraw(),
    isGameOver,
    moveHistory: history,
    selectedSquare,
    legalMoves,
    pendingPromotion,
    lastMove,
    gameOverReason,
    onSquareClick,
    onPieceDrop,
    completePromotion,
    cancelPromotion,
    resetGame,
    resign,
    undoMove,
  };
}
