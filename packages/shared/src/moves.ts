import { Board, Square, Piece, CastlingRights, Color, Move } from './types';
import { isInBounds, squareEquals } from './utils';

function getAt(board: Board, sq: Square): Piece | null {
  return board[sq.rank][sq.file];
}

function slidingMoves(
  board: Board,
  from: Square,
  piece: Piece,
  directions: [number, number][],
): Move[] {
  const moves: Move[] = [];
  for (const [df, dr] of directions) {
    let f = from.file + df;
    let r = from.rank + dr;
    while (isInBounds(f, r)) {
      const target = board[r][f];
      const to = { file: f, rank: r };
      if (target) {
        if (target.color !== piece.color) {
          moves.push({ from, to, piece, captured: target });
        }
        break;
      }
      moves.push({ from, to, piece });
      f += df;
      r += dr;
    }
  }
  return moves;
}

function pawnMoves(board: Board, from: Square, piece: Piece, enPassantTarget: Square | null): Move[] {
  const moves: Move[] = [];
  const dir = piece.color === 'white' ? 1 : -1;
  const startRank = piece.color === 'white' ? 1 : 6;
  const promoRank = piece.color === 'white' ? 7 : 0;

  // Forward one
  const oneForward = { file: from.file, rank: from.rank + dir };
  if (isInBounds(oneForward.file, oneForward.rank) && !getAt(board, oneForward)) {
    if (oneForward.rank === promoRank) {
      for (const promo of ['queen', 'rook', 'bishop', 'knight'] as const) {
        moves.push({ from, to: oneForward, piece, promotion: promo });
      }
    } else {
      moves.push({ from, to: oneForward, piece });
    }

    // Forward two from starting rank
    if (from.rank === startRank) {
      const twoForward = { file: from.file, rank: from.rank + dir * 2 };
      if (!getAt(board, twoForward)) {
        moves.push({ from, to: twoForward, piece });
      }
    }
  }

  // Captures
  for (const df of [-1, 1]) {
    const capFile = from.file + df;
    const capRank = from.rank + dir;
    if (!isInBounds(capFile, capRank)) continue;
    const capSquare = { file: capFile, rank: capRank };
    const target = getAt(board, capSquare);

    if (target && target.color !== piece.color) {
      if (capRank === promoRank) {
        for (const promo of ['queen', 'rook', 'bishop', 'knight'] as const) {
          moves.push({ from, to: capSquare, piece, captured: target, promotion: promo });
        }
      } else {
        moves.push({ from, to: capSquare, piece, captured: target });
      }
    }

    // En passant
    if (enPassantTarget && squareEquals(capSquare, enPassantTarget)) {
      const capturedPawn = board[from.rank][capFile];
      moves.push({ from, to: capSquare, piece, captured: capturedPawn!, isEnPassant: true });
    }
  }

  return moves;
}

function knightMoves(board: Board, from: Square, piece: Piece): Move[] {
  const moves: Move[] = [];
  const offsets = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (const [df, dr] of offsets) {
    const f = from.file + df;
    const r = from.rank + dr;
    if (!isInBounds(f, r)) continue;
    const target = board[r][f];
    const to = { file: f, rank: r };
    if (!target || target.color !== piece.color) {
      moves.push({ from, to, piece, captured: target || undefined });
    }
  }
  return moves;
}

function kingMoves(
  board: Board,
  from: Square,
  piece: Piece,
  castlingRights: CastlingRights,
): Move[] {
  const moves: Move[] = [];

  // Normal king moves
  for (let df = -1; df <= 1; df++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (df === 0 && dr === 0) continue;
      const f = from.file + df;
      const r = from.rank + dr;
      if (!isInBounds(f, r)) continue;
      const target = board[r][f];
      const to = { file: f, rank: r };
      if (!target || target.color !== piece.color) {
        moves.push({ from, to, piece, captured: target || undefined });
      }
    }
  }

  // Castling
  const rank = piece.color === 'white' ? 0 : 7;
  if (from.file === 4 && from.rank === rank) {
    // Kingside
    const ksRight = piece.color === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;
    if (ksRight && !board[rank][5] && !board[rank][6]) {
      const rook = board[rank][7];
      if (rook && rook.type === 'rook' && rook.color === piece.color) {
        moves.push({ from, to: { file: 6, rank }, piece, isCastle: 'kingside' });
      }
    }

    // Queenside
    const qsRight = piece.color === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;
    if (qsRight && !board[rank][3] && !board[rank][2] && !board[rank][1]) {
      const rook = board[rank][0];
      if (rook && rook.type === 'rook' && rook.color === piece.color) {
        moves.push({ from, to: { file: 2, rank }, piece, isCastle: 'queenside' });
      }
    }
  }

  return moves;
}

const BISHOP_DIRS: [number, number][] = [[-1,-1],[-1,1],[1,-1],[1,1]];
const ROOK_DIRS: [number, number][] = [[-1,0],[1,0],[0,-1],[0,1]];
const QUEEN_DIRS: [number, number][] = [...BISHOP_DIRS, ...ROOK_DIRS];

export function getPseudoLegalMoves(
  board: Board,
  from: Square,
  castlingRights: CastlingRights,
  enPassantTarget: Square | null,
): Move[] {
  const piece = board[from.rank][from.file];
  if (!piece) return [];

  switch (piece.type) {
    case 'pawn': return pawnMoves(board, from, piece, enPassantTarget);
    case 'knight': return knightMoves(board, from, piece);
    case 'bishop': return slidingMoves(board, from, piece, BISHOP_DIRS);
    case 'rook': return slidingMoves(board, from, piece, ROOK_DIRS);
    case 'queen': return slidingMoves(board, from, piece, QUEEN_DIRS);
    case 'king': return kingMoves(board, from, piece, castlingRights);
  }
}
