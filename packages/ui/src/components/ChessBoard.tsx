import { Chessboard } from 'react-chessboard';
import { Square } from 'chess.js';
import { CSSProperties } from 'react';

interface ChessBoardProps {
  position: string;
  onPieceDrop: (sourceSquare: string, targetSquare: string) => boolean;
  onSquareClick: (square: Square) => void;
  selectedSquare: Square | null;
  legalMoves: string[];
  lastMove: { from: string; to: string } | null;
  isCheck: boolean;
  turn: 'w' | 'b';
  isGameOver: boolean;
}

function getKingSquare(fen: string, color: 'w' | 'b'): string | null {
  const rows = fen.split(' ')[0].split('/');
  const king = color === 'w' ? 'K' : 'k';
  for (let r = 0; r < 8; r++) {
    let file = 0;
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') {
        file += parseInt(ch);
      } else {
        if (ch === king) {
          const fileChar = String.fromCharCode(97 + file);
          const rank = 8 - r;
          return `${fileChar}${rank}`;
        }
        file++;
      }
    }
  }
  return null;
}

export function ChessBoard({
  position,
  onPieceDrop,
  onSquareClick,
  selectedSquare,
  legalMoves,
  lastMove,
  isCheck,
  turn,
  isGameOver,
}: ChessBoardProps) {
  const customSquareStyles: Record<string, CSSProperties> = {};

  // Highlight selected square
  if (selectedSquare) {
    customSquareStyles[selectedSquare] = {
      backgroundColor: 'rgba(255, 255, 0, 0.4)',
    };
  }

  // Highlight legal moves
  for (const sq of legalMoves) {
    customSquareStyles[sq] = {
      background: 'radial-gradient(circle, rgba(0,0,0,0.2) 25%, transparent 25%)',
      borderRadius: '50%',
    };
  }

  // Highlight last move
  if (lastMove) {
    customSquareStyles[lastMove.from] = {
      ...customSquareStyles[lastMove.from],
      backgroundColor: 'rgba(255, 255, 0, 0.2)',
    };
    customSquareStyles[lastMove.to] = {
      ...customSquareStyles[lastMove.to],
      backgroundColor: 'rgba(255, 255, 0, 0.2)',
    };
  }

  // Highlight king in check
  if (isCheck) {
    const kingSquare = getKingSquare(position, turn);
    if (kingSquare) {
      customSquareStyles[kingSquare] = {
        ...customSquareStyles[kingSquare],
        backgroundColor: 'rgba(255, 0, 0, 0.5)',
        boxShadow: 'inset 0 0 15px rgba(255, 0, 0, 0.6)',
      };
    }
  }

  return (
    <div className="w-full max-w-[560px] aspect-square">
      <Chessboard
        options={{
          position,
          onPieceDrop: ({ sourceSquare, targetSquare }) =>
            targetSquare ? onPieceDrop(sourceSquare, targetSquare) : false,
          onSquareClick: ({ square }) => onSquareClick(square as Square),
          squareStyles: customSquareStyles,
          allowDragging: !isGameOver,
          boardStyle: {
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          },
          darkSquareStyle: { backgroundColor: '#779952' },
          lightSquareStyle: { backgroundColor: '#edeed1' },
          animationDurationInMs: 200,
        }}
      />
    </div>
  );
}
