import { TimerConfig, TimerState, Color } from './types';

export function createTimer(config: TimerConfig): TimerState {
  return {
    whiteTimeMs: config.initialTimeMs,
    blackTimeMs: config.initialTimeMs,
    activeColor: null,
    lastTickTimestamp: null,
  };
}

export function startTimer(state: TimerState, color: Color, now: number): TimerState {
  return { ...state, activeColor: color, lastTickTimestamp: now };
}

export function tickTimer(state: TimerState, now: number): TimerState {
  if (!state.activeColor || state.lastTickTimestamp === null) return state;

  const elapsed = now - state.lastTickTimestamp;
  const key = state.activeColor === 'white' ? 'whiteTimeMs' : 'blackTimeMs';
  const newTime = Math.max(0, state[key] - elapsed);

  return {
    ...state,
    [key]: newTime,
    lastTickTimestamp: now,
  };
}

export function switchTimer(state: TimerState, incrementMs: number, now: number): TimerState {
  if (!state.activeColor || state.lastTickTimestamp === null) return state;

  const elapsed = now - state.lastTickTimestamp;
  const currentKey = state.activeColor === 'white' ? 'whiteTimeMs' : 'blackTimeMs';
  const newTime = Math.max(0, state[currentKey] - elapsed) + incrementMs;
  const nextColor: Color = state.activeColor === 'white' ? 'black' : 'white';

  return {
    ...state,
    [currentKey]: newTime,
    activeColor: nextColor,
    lastTickTimestamp: now,
  };
}

export function pauseTimer(state: TimerState, now: number): TimerState {
  if (!state.activeColor || state.lastTickTimestamp === null) return state;

  const elapsed = now - state.lastTickTimestamp;
  const key = state.activeColor === 'white' ? 'whiteTimeMs' : 'blackTimeMs';

  return {
    ...state,
    [key]: Math.max(0, state[key] - elapsed),
    activeColor: null,
    lastTickTimestamp: null,
  };
}

export function isTimedOut(state: TimerState): Color | null {
  if (state.whiteTimeMs <= 0) return 'white';
  if (state.blackTimeMs <= 0) return 'black';
  return null;
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
