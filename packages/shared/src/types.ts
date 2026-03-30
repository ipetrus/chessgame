export type Color = 'white' | 'black';
export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';

export interface Square {
  file: number; // 0-7 (a-h)
  rank: number; // 0-7 (1-8)
}

export interface Piece {
  type: PieceType;
  color: Color;
}

// board[rank][file], null = empty
export type Board = (Piece | null)[][];

export interface Move {
  from: Square;
  to: Square;
  piece: Piece;
  captured?: Piece;
  promotion?: PieceType;
  isEnPassant?: boolean;
  isCastle?: 'kingside' | 'queenside';
  isCheck?: boolean;
  isCheckmate?: boolean;
  algebraic?: string;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export type GameResult =
  | { outcome: 'checkmate'; winner: Color }
  | { outcome: 'stalemate' }
  | { outcome: 'draw'; reason: 'agreement' | 'insufficient_material' | 'fifty_move' | 'threefold_repetition' }
  | { outcome: 'timeout'; winner: Color }
  | { outcome: 'resignation'; winner: Color };

export type GameStatus = 'waiting' | 'playing' | 'check' | 'finished';

export interface GameState {
  board: Board;
  activeColor: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Square | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  moveHistory: Move[];
  status: GameStatus;
  result: GameResult | null;
  positionHistory: string[];
}

export interface TimerConfig {
  initialTimeMs: number;
  incrementMs: number;
}

export interface TimerState {
  whiteTimeMs: number;
  blackTimeMs: number;
  activeColor: Color | null;
  lastTickTimestamp: number | null;
}
