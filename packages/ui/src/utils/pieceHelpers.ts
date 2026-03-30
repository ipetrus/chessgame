export const PIECE_UNICODE: Record<string, Record<string, string>> = {
  w: { k: '\u2654', q: '\u2655', r: '\u2656', b: '\u2657', n: '\u2658', p: '\u2659' },
  b: { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' },
};

export function getPieceUnicode(type: string, color: string): string {
  return PIECE_UNICODE[color]?.[type] ?? '';
}

export function computeCapturedPieces(history: Array<{ captured?: string; color: string }>) {
  const captured: { w: string[]; b: string[] } = { w: [], b: [] };
  for (const move of history) {
    if (move.captured) {
      // The color that made the move captured an opponent's piece
      captured[move.color as 'w' | 'b'].push(move.captured);
    }
  }
  return captured;
}

export function computeMaterialAdvantage(captured: { w: string[]; b: string[] }): number {
  const VALS: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const whiteCaptures = captured.w.reduce((sum, p) => sum + (VALS[p] ?? 0), 0);
  const blackCaptures = captured.b.reduce((sum, p) => sum + (VALS[p] ?? 0), 0);
  return whiteCaptures - blackCaptures;
}
