import { Board, CastlingRights, GameState, Square } from './types';
import { INITIAL_BOARD } from './constants';
import { cloneBoard, pieceToFenChar, fenCharToPiece } from './utils';

export function createInitialBoard(): Board {
  return cloneBoard(INITIAL_BOARD);
}

export function createInitialState(): GameState {
  const board = createInitialBoard();
  return {
    board,
    activeColor: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
    status: 'playing',
    result: null,
    positionHistory: [boardToFenPosition(board, 'white', {
      whiteKingside: true, whiteQueenside: true,
      blackKingside: true, blackQueenside: true,
    }, null)],
  };
}

export function boardToFenPosition(
  board: Board,
  activeColor: 'white' | 'black',
  castling: CastlingRights,
  enPassant: Square | null,
): string {
  const rows: string[] = [];
  for (let rank = 7; rank >= 0; rank--) {
    let row = '';
    let empty = 0;
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece) {
        if (empty > 0) { row += empty; empty = 0; }
        row += pieceToFenChar(piece);
      } else {
        empty++;
      }
    }
    if (empty > 0) row += empty;
    rows.push(row);
  }

  let castlingStr = '';
  if (castling.whiteKingside) castlingStr += 'K';
  if (castling.whiteQueenside) castlingStr += 'Q';
  if (castling.blackKingside) castlingStr += 'k';
  if (castling.blackQueenside) castlingStr += 'q';
  if (!castlingStr) castlingStr = '-';

  const epStr = enPassant
    ? String.fromCharCode(97 + enPassant.file) + (enPassant.rank + 1)
    : '-';

  return `${rows.join('/')} ${activeColor[0]} ${castlingStr} ${epStr}`;
}

export function fenToBoard(fen: string): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
  const ranks = fen.split('/');

  for (let i = 0; i < 8; i++) {
    const rank = 7 - i;
    let file = 0;
    for (const c of ranks[i]) {
      if (c >= '1' && c <= '8') {
        file += parseInt(c);
      } else {
        board[rank][file] = fenCharToPiece(c);
        file++;
      }
    }
  }
  return board;
}
