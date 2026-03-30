import { createInitialBoard, createInitialState, boardToFenPosition, fenToBoard } from '../src/board';

describe('createInitialBoard', () => {
  it('places 32 pieces correctly', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        if (board[r][f]) count++;
      }
    }
    expect(count).toBe(32);
  });

  it('has white pieces on ranks 0-1', () => {
    const board = createInitialBoard();
    expect(board[0][0]).toEqual({ type: 'rook', color: 'white' });
    expect(board[0][4]).toEqual({ type: 'king', color: 'white' });
    expect(board[1][3]).toEqual({ type: 'pawn', color: 'white' });
  });

  it('has black pieces on ranks 6-7', () => {
    const board = createInitialBoard();
    expect(board[7][0]).toEqual({ type: 'rook', color: 'black' });
    expect(board[7][4]).toEqual({ type: 'king', color: 'black' });
    expect(board[6][3]).toEqual({ type: 'pawn', color: 'black' });
  });

  it('has empty squares in the middle', () => {
    const board = createInitialBoard();
    for (let r = 2; r <= 5; r++) {
      for (let f = 0; f < 8; f++) {
        expect(board[r][f]).toBeNull();
      }
    }
  });
});

describe('FEN conversion', () => {
  it('round-trips the starting position', () => {
    const board = createInitialBoard();
    const fen = boardToFenPosition(board, 'white', {
      whiteKingside: true, whiteQueenside: true,
      blackKingside: true, blackQueenside: true,
    }, null);
    expect(fen).toContain('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
  });

  it('fenToBoard reconstructs starting position', () => {
    const original = createInitialBoard();
    const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
    const reconstructed = fenToBoard(fen);
    expect(reconstructed).toEqual(original);
  });
});

describe('createInitialState', () => {
  it('has correct defaults', () => {
    const state = createInitialState();
    expect(state.activeColor).toBe('white');
    expect(state.status).toBe('playing');
    expect(state.moveHistory).toHaveLength(0);
    expect(state.fullMoveNumber).toBe(1);
  });
});
