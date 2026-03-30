import { Square, Board, Piece, PieceType } from './types';

export function isInBounds(file: number, rank: number): boolean {
  return file >= 0 && file <= 7 && rank >= 0 && rank <= 7;
}

export function squareEquals(a: Square, b: Square): boolean {
  return a.file === b.file && a.rank === b.rank;
}

export function cloneBoard(board: Board): Board {
  return board.map(rank => rank.map(piece => piece ? { ...piece } : null));
}

const fileLetters = 'abcdefgh';

export function squareToAlgebraic(sq: Square): string {
  return fileLetters[sq.file] + (sq.rank + 1);
}

export function algebraicToSquare(str: string): Square {
  return { file: fileLetters.indexOf(str[0]), rank: parseInt(str[1]) - 1 };
}

export function pieceToFenChar(piece: Piece): string {
  const chars: Record<PieceType, string> = {
    king: 'k', queen: 'q', rook: 'r', bishop: 'b', knight: 'n', pawn: 'p',
  };
  const c = chars[piece.type];
  return piece.color === 'white' ? c.toUpperCase() : c;
}

export function fenCharToPiece(c: string): Piece | null {
  const map: Record<string, PieceType> = {
    k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn',
  };
  const type = map[c.toLowerCase()];
  if (!type) return null;
  return { type, color: c === c.toUpperCase() ? 'white' : 'black' };
}

export function oppositeColor(color: 'white' | 'black'): 'white' | 'black' {
  return color === 'white' ? 'black' : 'white';
}
