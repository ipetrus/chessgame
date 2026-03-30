import { renderHook, act } from '@testing-library/react';
import { useChessGame } from '../src/hooks/useChessGame';

describe('useChessGame', () => {
  it('starts with the initial position', () => {
    const { result } = renderHook(() => useChessGame());
    expect(result.current.position).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(result.current.turn).toBe('w');
    expect(result.current.isGameOver).toBe(false);
  });

  it('makes a legal move via onPieceDrop', () => {
    const { result } = renderHook(() => useChessGame());

    let success: boolean;
    act(() => {
      success = result.current.onPieceDrop('e2', 'e4');
    });

    expect(success!).toBe(true);
    expect(result.current.turn).toBe('b');
    expect(result.current.moveHistory).toHaveLength(1);
    expect(result.current.moveHistory[0].san).toBe('e4');
  });

  it('rejects an illegal move', () => {
    const { result } = renderHook(() => useChessGame());

    let success: boolean;
    act(() => {
      success = result.current.onPieceDrop('e2', 'e5');
    });

    expect(success!).toBe(false);
    expect(result.current.turn).toBe('w');
    expect(result.current.moveHistory).toHaveLength(0);
  });

  it('detects checkmate (scholar\'s mate)', () => {
    const { result } = renderHook(() => useChessGame());

    act(() => { result.current.onPieceDrop('e2', 'e4'); });
    act(() => { result.current.onPieceDrop('e7', 'e5'); });
    act(() => { result.current.onPieceDrop('d1', 'h5'); });
    act(() => { result.current.onPieceDrop('b8', 'c6'); });
    act(() => { result.current.onPieceDrop('f1', 'c4'); });
    act(() => { result.current.onPieceDrop('g8', 'f6'); });
    act(() => { result.current.onPieceDrop('h5', 'f7'); });

    expect(result.current.isCheckmate).toBe(true);
    expect(result.current.isGameOver).toBe(true);
    expect(result.current.gameOverReason).toContain('White wins');
  });

  it('undoes a move', () => {
    const { result } = renderHook(() => useChessGame());

    act(() => { result.current.onPieceDrop('e2', 'e4'); });
    expect(result.current.turn).toBe('b');

    act(() => { result.current.undoMove(); });
    expect(result.current.turn).toBe('w');
    expect(result.current.moveHistory).toHaveLength(0);
  });

  it('resets the game', () => {
    const { result } = renderHook(() => useChessGame());

    act(() => { result.current.onPieceDrop('e2', 'e4'); });
    act(() => { result.current.onPieceDrop('e7', 'e5'); });
    expect(result.current.moveHistory).toHaveLength(2);

    act(() => { result.current.resetGame(); });
    expect(result.current.moveHistory).toHaveLength(0);
    expect(result.current.turn).toBe('w');
    expect(result.current.position).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });

  it('handles click-to-move', () => {
    const { result } = renderHook(() => useChessGame());

    // Click on e2 to select
    act(() => { result.current.onSquareClick('e2' as any); });
    expect(result.current.selectedSquare).toBe('e2');
    expect(result.current.legalMoves.length).toBeGreaterThan(0);

    // Click on e4 to move
    act(() => { result.current.onSquareClick('e4' as any); });
    expect(result.current.turn).toBe('b');
    expect(result.current.selectedSquare).toBeNull();
  });

  it('handles resignation', () => {
    const { result } = renderHook(() => useChessGame());

    act(() => { result.current.resign('w'); });
    expect(result.current.isGameOver).toBe(true);
    expect(result.current.gameOverReason).toContain('White resigned');
  });

  it('calls onMoveMade callback when a move is made', () => {
    const onMoveMade = jest.fn();
    const { result } = renderHook(() => useChessGame(onMoveMade));

    act(() => { result.current.onPieceDrop('e2', 'e4'); });
    expect(onMoveMade).toHaveBeenCalledTimes(1);
  });
});
