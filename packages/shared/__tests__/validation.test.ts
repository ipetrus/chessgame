import { isInCheck, getLegalMoves, getAllLegalMoves, isSquareAttacked } from '../src/validation';
import { createInitialState } from '../src/board';
import { Board, GameState } from '../src/types';

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function stateWithBoard(board: Board, activeColor: 'white' | 'black' = 'white'): GameState {
  return {
    board,
    activeColor,
    castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
    status: 'playing',
    result: null,
    positionHistory: [],
  };
}

describe('isSquareAttacked', () => {
  it('detects rook attack', () => {
    const board = emptyBoard();
    board[0][0] = { type: 'rook', color: 'black' };
    expect(isSquareAttacked(board, { file: 4, rank: 0 }, 'black')).toBe(true);
  });

  it('detects pawn attack diagonally', () => {
    const board = emptyBoard();
    board[1][3] = { type: 'pawn', color: 'white' };
    expect(isSquareAttacked(board, { file: 4, rank: 2 }, 'white')).toBe(true);
    expect(isSquareAttacked(board, { file: 3, rank: 2 }, 'white')).toBe(false); // forward is not attack
  });
});

describe('isInCheck', () => {
  it('detects check from rook', () => {
    const board = emptyBoard();
    board[0][4] = { type: 'king', color: 'white' };
    board[0][0] = { type: 'rook', color: 'black' };
    expect(isInCheck(board, 'white')).toBe(true);
  });

  it('no check in initial position', () => {
    const state = createInitialState();
    expect(isInCheck(state.board, 'white')).toBe(false);
    expect(isInCheck(state.board, 'black')).toBe(false);
  });
});

describe('getLegalMoves', () => {
  it('pinned piece cannot move off pin line', () => {
    const board = emptyBoard();
    board[0][4] = { type: 'king', color: 'white' };
    board[0][5] = { type: 'bishop', color: 'white' };
    board[0][7] = { type: 'rook', color: 'black' };
    const state = stateWithBoard(board);
    const moves = getLegalMoves(state, { file: 5, rank: 0 });
    // Bishop is pinned by rook along rank 0, can't move
    expect(moves).toHaveLength(0);
  });

  it('king cannot move into check', () => {
    const board = emptyBoard();
    board[0][4] = { type: 'king', color: 'white' };
    board[1][5] = { type: 'rook', color: 'black' };
    const state = stateWithBoard(board);
    const moves = getLegalMoves(state, { file: 4, rank: 0 });
    // King should not be able to move to file 5
    expect(moves.some(m => m.to.file === 5)).toBe(false);
  });

  it('must block or capture when in check', () => {
    const board = emptyBoard();
    board[0][4] = { type: 'king', color: 'white' };
    board[0][0] = { type: 'rook', color: 'black' };
    board[3][3] = { type: 'rook', color: 'white' };
    const state = stateWithBoard(board);
    const allMoves = getAllLegalMoves(state);
    // All moves must either move king or block the check
    for (const move of allMoves) {
      expect(
        move.piece.type === 'king' || move.to.rank === 0 // blocking or capturing on rank 0
      ).toBe(true);
    }
  });
});

describe('getAllLegalMoves', () => {
  it('has 20 moves in starting position', () => {
    const state = createInitialState();
    const moves = getAllLegalMoves(state);
    expect(moves).toHaveLength(20);
  });
});
