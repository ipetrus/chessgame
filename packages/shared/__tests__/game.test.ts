import { createGame, makeMove, resign, timeout } from '../src/game';

describe('createGame', () => {
  it('starts with white to move', () => {
    const game = createGame();
    expect(game.activeColor).toBe('white');
    expect(game.status).toBe('playing');
  });
});

describe('makeMove', () => {
  it('e2-e4 is valid and switches turn', () => {
    const game = createGame();
    const after = makeMove(game, { file: 4, rank: 1 }, { file: 4, rank: 3 });
    expect(after).not.toBeNull();
    expect(after!.activeColor).toBe('black');
    expect(after!.board[3][4]).toEqual({ type: 'pawn', color: 'white' });
    expect(after!.board[1][4]).toBeNull();
  });

  it('rejects illegal move', () => {
    const game = createGame();
    const after = makeMove(game, { file: 4, rank: 1 }, { file: 4, rank: 5 });
    expect(after).toBeNull();
  });

  it('sets en passant target on double pawn push', () => {
    const game = createGame();
    const after = makeMove(game, { file: 4, rank: 1 }, { file: 4, rank: 3 });
    expect(after!.enPassantTarget).toEqual({ file: 4, rank: 2 });
  });

  it('generates algebraic notation', () => {
    const game = createGame();
    const after = makeMove(game, { file: 4, rank: 1 }, { file: 4, rank: 3 });
    expect(after!.moveHistory[0].algebraic).toBe('e4');
  });
});

describe('Scholar\'s mate', () => {
  it('detects checkmate in 4 moves', () => {
    let game = createGame();
    game = makeMove(game, { file: 4, rank: 1 }, { file: 4, rank: 3 })!; // e4
    game = makeMove(game, { file: 4, rank: 6 }, { file: 4, rank: 4 })!; // e5
    game = makeMove(game, { file: 5, rank: 0 }, { file: 2, rank: 3 })!; // Bc4
    game = makeMove(game, { file: 1, rank: 7 }, { file: 2, rank: 5 })!; // Nc6
    game = makeMove(game, { file: 3, rank: 0 }, { file: 7, rank: 4 })!; // Qh5
    game = makeMove(game, { file: 6, rank: 7 }, { file: 5, rank: 5 })!; // Nf6
    game = makeMove(game, { file: 7, rank: 4 }, { file: 5, rank: 6 })!; // Qxf7#

    expect(game.status).toBe('finished');
    expect(game.result).toEqual({ outcome: 'checkmate', winner: 'white' });
  });
});

describe('resign', () => {
  it('ends game with resignation', () => {
    const game = createGame();
    const resigned = resign(game, 'white');
    expect(resigned.status).toBe('finished');
    expect(resigned.result).toEqual({ outcome: 'resignation', winner: 'black' });
  });
});

describe('timeout', () => {
  it('ends game with timeout', () => {
    const game = createGame();
    const timedOut = timeout(game, 'black');
    expect(timedOut.status).toBe('finished');
    expect(timedOut.result).toEqual({ outcome: 'timeout', winner: 'white' });
  });
});
