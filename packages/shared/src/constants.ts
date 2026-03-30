import { Piece, PieceType, Color, TimerConfig } from './types';

const p = (type: PieceType, color: Color): Piece => ({ type, color });

export const INITIAL_BOARD: (Piece | null)[][] = [
  [p('rook','white'), p('knight','white'), p('bishop','white'), p('queen','white'), p('king','white'), p('bishop','white'), p('knight','white'), p('rook','white')],
  [p('pawn','white'), p('pawn','white'), p('pawn','white'), p('pawn','white'), p('pawn','white'), p('pawn','white'), p('pawn','white'), p('pawn','white')],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [p('pawn','black'), p('pawn','black'), p('pawn','black'), p('pawn','black'), p('pawn','black'), p('pawn','black'), p('pawn','black'), p('pawn','black')],
  [p('rook','black'), p('knight','black'), p('bishop','black'), p('queen','black'), p('king','black'), p('bishop','black'), p('knight','black'), p('rook','black')],
];

export const DEFAULT_TIMER_CONFIG: TimerConfig = {
  initialTimeMs: 600000,
  incrementMs: 0,
};

export interface TimeControlPreset {
  name: string;
  config: TimerConfig;
}

export const TIME_CONTROLS: TimeControlPreset[] = [
  { name: 'Bullet 1+0', config: { initialTimeMs: 60000, incrementMs: 0 } },
  { name: 'Bullet 2+1', config: { initialTimeMs: 120000, incrementMs: 1000 } },
  { name: 'Blitz 3+0', config: { initialTimeMs: 180000, incrementMs: 0 } },
  { name: 'Blitz 3+2', config: { initialTimeMs: 180000, incrementMs: 2000 } },
  { name: 'Blitz 5+0', config: { initialTimeMs: 300000, incrementMs: 0 } },
  { name: 'Rapid 10+0', config: { initialTimeMs: 600000, incrementMs: 0 } },
  { name: 'Rapid 15+10', config: { initialTimeMs: 900000, incrementMs: 10000 } },
  { name: 'Classical 30+0', config: { initialTimeMs: 1800000, incrementMs: 0 } },
];

export const PIECE_VALUES: Record<string, number> = {
  p: 1, n: 3, b: 3, r: 5, q: 9, k: 0,
};
