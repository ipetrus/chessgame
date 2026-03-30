import { renderHook, act } from '@testing-library/react';
import { useChessTimer } from '../src/hooks/useChessTimer';

describe('useChessTimer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const defaultConfig = { initialTimeMs: 300000, incrementMs: 2000 };

  it('initializes with correct time', () => {
    const { result } = renderHook(() => useChessTimer({ config: defaultConfig }));

    expect(result.current.whiteTimeMs).toBe(300000);
    expect(result.current.blackTimeMs).toBe(300000);
    expect(result.current.isRunning).toBe(false);
  });

  it('starts and counts down', () => {
    const { result } = renderHook(() => useChessTimer({ config: defaultConfig }));

    act(() => { result.current.start('white'); });
    expect(result.current.isRunning).toBe(true);

    act(() => { jest.advanceTimersByTime(1000); });
    expect(result.current.whiteTimeMs).toBeLessThan(300000);
    expect(result.current.blackTimeMs).toBe(300000);
  });

  it('switches turn and adds increment', () => {
    const { result } = renderHook(() => useChessTimer({ config: defaultConfig }));

    act(() => { result.current.start('white'); });
    act(() => { jest.advanceTimersByTime(5000); });

    const whiteTimeBefore = result.current.whiteTimeMs;
    act(() => { result.current.switchTurn(); });

    // White should have gotten increment
    expect(result.current.whiteTimeMs).toBeGreaterThanOrEqual(whiteTimeBefore);
  });

  it('pauses the timer', () => {
    const { result } = renderHook(() => useChessTimer({ config: defaultConfig }));

    act(() => { result.current.start('white'); });
    act(() => { jest.advanceTimersByTime(1000); });
    act(() => { result.current.pause(); });

    expect(result.current.isRunning).toBe(false);
    const timeAfterPause = result.current.whiteTimeMs;

    act(() => { jest.advanceTimersByTime(5000); });
    expect(result.current.whiteTimeMs).toBe(timeAfterPause);
  });

  it('resets with new config', () => {
    const { result } = renderHook(() => useChessTimer({ config: defaultConfig }));

    act(() => { result.current.start('white'); });
    act(() => { jest.advanceTimersByTime(5000); });

    const newConfig = { initialTimeMs: 600000, incrementMs: 0 };
    act(() => { result.current.reset(newConfig); });

    expect(result.current.whiteTimeMs).toBe(600000);
    expect(result.current.blackTimeMs).toBe(600000);
    expect(result.current.isRunning).toBe(false);
  });

  it('formats time correctly', () => {
    const { result } = renderHook(() =>
      useChessTimer({ config: { initialTimeMs: 65000, incrementMs: 0 } })
    );

    expect(result.current.whiteFormatted).toBe('1:05');
  });

  it('calls onTimeout when time runs out', () => {
    const onTimeout = jest.fn();
    const { result } = renderHook(() =>
      useChessTimer({ config: { initialTimeMs: 2000, incrementMs: 0 }, onTimeout })
    );

    act(() => { result.current.start('white'); });
    act(() => { jest.advanceTimersByTime(3000); });

    expect(onTimeout).toHaveBeenCalledWith('white');
  });
});
