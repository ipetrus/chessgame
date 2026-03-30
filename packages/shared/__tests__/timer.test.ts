import { createTimer, startTimer, tickTimer, switchTimer, pauseTimer, isTimedOut, formatTime } from '../src/timer';

describe('createTimer', () => {
  it('initializes both clocks', () => {
    const timer = createTimer({ initialTimeMs: 600000, incrementMs: 0 });
    expect(timer.whiteTimeMs).toBe(600000);
    expect(timer.blackTimeMs).toBe(600000);
    expect(timer.activeColor).toBeNull();
  });
});

describe('startTimer', () => {
  it('sets active color and timestamp', () => {
    const timer = createTimer({ initialTimeMs: 600000, incrementMs: 0 });
    const started = startTimer(timer, 'white', 1000);
    expect(started.activeColor).toBe('white');
    expect(started.lastTickTimestamp).toBe(1000);
  });
});

describe('tickTimer', () => {
  it('deducts elapsed time from active player', () => {
    let timer = createTimer({ initialTimeMs: 600000, incrementMs: 0 });
    timer = startTimer(timer, 'white', 1000);
    timer = tickTimer(timer, 2000);
    expect(timer.whiteTimeMs).toBe(599000);
    expect(timer.blackTimeMs).toBe(600000);
  });

  it('clamps to zero', () => {
    let timer = createTimer({ initialTimeMs: 1000, incrementMs: 0 });
    timer = startTimer(timer, 'white', 0);
    timer = tickTimer(timer, 5000);
    expect(timer.whiteTimeMs).toBe(0);
  });

  it('does nothing when paused', () => {
    const timer = createTimer({ initialTimeMs: 600000, incrementMs: 0 });
    const ticked = tickTimer(timer, 5000);
    expect(ticked.whiteTimeMs).toBe(600000);
  });
});

describe('switchTimer', () => {
  it('switches active color and adds increment', () => {
    let timer = createTimer({ initialTimeMs: 600000, incrementMs: 5000 });
    timer = startTimer(timer, 'white', 1000);
    timer = switchTimer(timer, 5000, 3000);
    expect(timer.activeColor).toBe('black');
    expect(timer.whiteTimeMs).toBe(600000 - 2000 + 5000); // 603000
    expect(timer.blackTimeMs).toBe(600000);
  });
});

describe('pauseTimer', () => {
  it('deducts elapsed and stops', () => {
    let timer = createTimer({ initialTimeMs: 600000, incrementMs: 0 });
    timer = startTimer(timer, 'white', 1000);
    timer = pauseTimer(timer, 3000);
    expect(timer.whiteTimeMs).toBe(598000);
    expect(timer.activeColor).toBeNull();
  });
});

describe('isTimedOut', () => {
  it('returns timed out color', () => {
    const timer = { whiteTimeMs: 0, blackTimeMs: 600000, activeColor: null, lastTickTimestamp: null };
    expect(isTimedOut(timer)).toBe('white');
  });

  it('returns null when no timeout', () => {
    const timer = { whiteTimeMs: 600000, blackTimeMs: 600000, activeColor: null, lastTickTimestamp: null };
    expect(isTimedOut(timer)).toBeNull();
  });
});

describe('formatTime', () => {
  it('formats correctly', () => {
    expect(formatTime(600000)).toBe('10:00');
    expect(formatTime(61000)).toBe('1:01');
    expect(formatTime(500)).toBe('0:01');
    expect(formatTime(0)).toBe('0:00');
  });
});
