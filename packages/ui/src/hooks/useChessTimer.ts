import { useState, useRef, useCallback, useEffect } from 'react';
import {
  TimerConfig,
  TimerState,
  createTimer,
  startTimer,
  tickTimer,
  switchTimer,
  pauseTimer,
  isTimedOut,
  formatTime,
} from '@chess/shared';

interface UseChessTimerOptions {
  config: TimerConfig;
  onTimeout?: (color: 'white' | 'black') => void;
}

export interface ChessTimerState {
  whiteTimeMs: number;
  blackTimeMs: number;
  isRunning: boolean;
  whiteFormatted: string;
  blackFormatted: string;
}

export interface ChessTimerActions {
  start: (color: 'white' | 'black') => void;
  switchTurn: () => void;
  pause: () => void;
  reset: (config?: TimerConfig) => void;
}

export function useChessTimer({ config, onTimeout }: UseChessTimerOptions): ChessTimerState & ChessTimerActions {
  const [timerState, setTimerState] = useState<TimerState>(() => createTimer(config));
  const configRef = useRef(config);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTimeoutRef = useRef(onTimeout);

  onTimeoutRef.current = onTimeout;
  configRef.current = config;

  const clearTick = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTick = useCallback(() => {
    clearTick();
    intervalRef.current = setInterval(() => {
      setTimerState(prev => {
        const updated = tickTimer(prev, Date.now());
        const timedOutColor = isTimedOut(updated);
        if (timedOutColor) {
          onTimeoutRef.current?.(timedOutColor);
        }
        return updated;
      });
    }, 100);
  }, [clearTick]);

  const start = useCallback((color: 'white' | 'black') => {
    setTimerState(prev => startTimer(prev, color, Date.now()));
    startTick();
  }, [startTick]);

  const switchTurnFn = useCallback(() => {
    setTimerState(prev => switchTimer(prev, configRef.current.incrementMs, Date.now()));
  }, []);

  const pause = useCallback(() => {
    clearTick();
    setTimerState(prev => pauseTimer(prev, Date.now()));
  }, [clearTick]);

  const reset = useCallback((newConfig?: TimerConfig) => {
    clearTick();
    const cfg = newConfig ?? configRef.current;
    configRef.current = cfg;
    setTimerState(createTimer(cfg));
  }, [clearTick]);

  useEffect(() => {
    return clearTick;
  }, [clearTick]);

  return {
    whiteTimeMs: timerState.whiteTimeMs,
    blackTimeMs: timerState.blackTimeMs,
    isRunning: timerState.activeColor !== null,
    whiteFormatted: formatTime(timerState.whiteTimeMs),
    blackFormatted: formatTime(timerState.blackTimeMs),
    start,
    switchTurn: switchTurnFn,
    pause,
    reset,
  };
}
