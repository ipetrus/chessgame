import { Board, Square, Color, GameState, Move, CastlingRights } from './types';
import { cloneBoard, oppositeColor } from './utils';
import { getPseudoLegalMoves } from './moves';

export function isSquareAttacked(board: Board, square: Square, byColor: Color): boolean {
  // Check if any piece of byColor can attack the given square
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (!piece || piece.color !== byColor) continue;

      const moves = getPseudoLegalMoves(
        board,
        { file, rank },
        { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
        null,
      );

      // For pawns, only diagonal captures count as attacks (not forward moves)
      if (piece.type === 'pawn') {
        const dir = piece.color === 'white' ? 1 : -1;
        for (const df of [-1, 1]) {
          if (square.file === file + df && square.rank === rank + dir) {
            return true;
          }
        }
        continue;
      }

      for (const move of moves) {
        if (move.to.file === square.file && move.to.rank === square.rank) {
          return true;
        }
      }
    }
  }
  return false;
}

export function findKing(board: Board, color: Color): Square {
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece && piece.type === 'king' && piece.color === color) {
        return { file, rank };
      }
    }
  }
  throw new Error(`No ${color} king found`);
}

export function isInCheck(board: Board, color: Color): boolean {
  const kingSquare = findKing(board, color);
  return isSquareAttacked(board, kingSquare, oppositeColor(color));
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);

  // Remove piece from origin
  newBoard[move.from.rank][move.from.file] = null;

  // Place piece at destination (with promotion if applicable)
  const placedPiece = move.promotion
    ? { type: move.promotion, color: move.piece.color }
    : { ...move.piece };
  newBoard[move.to.rank][move.to.file] = placedPiece;

  // En passant: remove captured pawn
  if (move.isEnPassant) {
    newBoard[move.from.rank][move.to.file] = null;
  }

  // Castling: move the rook
  if (move.isCastle) {
    const rank = move.from.rank;
    if (move.isCastle === 'kingside') {
      newBoard[rank][5] = newBoard[rank][7];
      newBoard[rank][7] = null;
    } else {
      newBoard[rank][3] = newBoard[rank][0];
      newBoard[rank][0] = null;
    }
  }

  return newBoard;
}

export function getLegalMoves(state: GameState, from: Square): Move[] {
  const piece = state.board[from.rank][from.file];
  if (!piece || piece.color !== state.activeColor) return [];

  const pseudoMoves = getPseudoLegalMoves(
    state.board,
    from,
    state.castlingRights,
    state.enPassantTarget,
  );

  return pseudoMoves.filter(move => {
    const newBoard = applyMoveToBoard(state.board, move);

    // King must not be in check after the move
    if (isInCheck(newBoard, state.activeColor)) return false;

    // Castling: king must not be in check, and must not pass through check
    if (move.isCastle) {
      // Can't castle out of check
      if (isInCheck(state.board, state.activeColor)) return false;

      // Can't castle through check
      const throughFile = move.isCastle === 'kingside' ? 5 : 3;
      const throughSquare = { file: throughFile, rank: move.from.rank };
      if (isSquareAttacked(state.board, throughSquare, oppositeColor(state.activeColor))) {
        return false;
      }
    }

    return true;
  });
}

export function getAllLegalMoves(state: GameState): Move[] {
  const moves: Move[] = [];
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = state.board[rank][file];
      if (piece && piece.color === state.activeColor) {
        moves.push(...getLegalMoves(state, { file, rank }));
      }
    }
  }
  return moves;
}

export { applyMoveToBoard };
