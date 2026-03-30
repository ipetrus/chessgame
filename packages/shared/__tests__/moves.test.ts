import { getPseudoLegalMoves } from '../src/moves';
import { Board, CastlingRights } from '../src/types';

const NO_CASTLING: CastlingRights = {
  whiteKingside: false, whiteQueenside: false,
  blackKingside: false, blackQueenside: false,
};

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

describe('pawn moves', () => {
  it('white pawn can move forward one from e2', () => {
    const board = emptyBoard();
    board[1][4] = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 1 }, NO_CASTLING, null);
    expect(moves.some(m => m.to.file === 4 && m.to.rank === 2)).toBe(true);
  });

  it('white pawn can double push from starting rank', () => {
    const board = emptyBoard();
    board[1][4] = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 1 }, NO_CASTLING, null);
    expect(moves.some(m => m.to.file === 4 && m.to.rank === 3)).toBe(true);
  });

  it('pawn captures diagonally', () => {
    const board = emptyBoard();
    board[1][4] = { type: 'pawn', color: 'white' };
    board[2][5] = { type: 'pawn', color: 'black' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 1 }, NO_CASTLING, null);
    expect(moves.some(m => m.to.file === 5 && m.to.rank === 2 && m.captured)).toBe(true);
  });

  it('pawn promotes on reaching last rank', () => {
    const board = emptyBoard();
    board[6][0] = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 0, rank: 6 }, NO_CASTLING, null);
    const promos = moves.filter(m => m.promotion);
    expect(promos).toHaveLength(4); // queen, rook, bishop, knight
  });

  it('en passant capture', () => {
    const board = emptyBoard();
    board[4][4] = { type: 'pawn', color: 'white' };
    board[4][5] = { type: 'pawn', color: 'black' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 4 }, NO_CASTLING, { file: 5, rank: 5 });
    expect(moves.some(m => m.isEnPassant)).toBe(true);
  });
});

describe('knight moves', () => {
  it('has 8 moves from center of empty board', () => {
    const board = emptyBoard();
    board[4][4] = { type: 'knight', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 4 }, NO_CASTLING, null);
    expect(moves).toHaveLength(8);
  });

  it('has 2 moves from corner', () => {
    const board = emptyBoard();
    board[0][0] = { type: 'knight', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 0, rank: 0 }, NO_CASTLING, null);
    expect(moves).toHaveLength(2);
  });
});

describe('bishop moves', () => {
  it('has 13 moves from center of empty board', () => {
    const board = emptyBoard();
    board[4][4] = { type: 'bishop', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 4 }, NO_CASTLING, null);
    expect(moves).toHaveLength(13);
  });

  it('is blocked by own pieces', () => {
    const board = emptyBoard();
    board[4][4] = { type: 'bishop', color: 'white' };
    board[5][5] = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 4 }, NO_CASTLING, null);
    expect(moves.some(m => m.to.file === 5 && m.to.rank === 5)).toBe(false);
  });
});

describe('rook moves', () => {
  it('has 14 moves from center of empty board', () => {
    const board = emptyBoard();
    board[4][4] = { type: 'rook', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 4 }, NO_CASTLING, null);
    expect(moves).toHaveLength(14);
  });
});

describe('queen moves', () => {
  it('has 27 moves from center of empty board', () => {
    const board = emptyBoard();
    board[4][4] = { type: 'queen', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 4 }, NO_CASTLING, null);
    expect(moves).toHaveLength(27);
  });
});

describe('king moves', () => {
  it('has 8 moves from center of empty board', () => {
    const board = emptyBoard();
    board[4][4] = { type: 'king', color: 'white' };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 4 }, NO_CASTLING, null);
    expect(moves).toHaveLength(8);
  });

  it('can castle kingside when rights available', () => {
    const board = emptyBoard();
    board[0][4] = { type: 'king', color: 'white' };
    board[0][7] = { type: 'rook', color: 'white' };
    const cr: CastlingRights = { ...NO_CASTLING, whiteKingside: true };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 0 }, cr, null);
    expect(moves.some(m => m.isCastle === 'kingside')).toBe(true);
  });

  it('cannot castle kingside when pieces in between', () => {
    const board = emptyBoard();
    board[0][4] = { type: 'king', color: 'white' };
    board[0][5] = { type: 'bishop', color: 'white' };
    board[0][7] = { type: 'rook', color: 'white' };
    const cr: CastlingRights = { ...NO_CASTLING, whiteKingside: true };
    const moves = getPseudoLegalMoves(board, { file: 4, rank: 0 }, cr, null);
    expect(moves.some(m => m.isCastle === 'kingside')).toBe(false);
  });
});
