import { GameState, Move, GameResult, GameStatus, Color, PieceType, Square } from './types';
import { createInitialState, boardToFenPosition } from './board';
import { getLegalMoves, getAllLegalMoves, isInCheck, applyMoveToBoard } from './validation';
import { oppositeColor, squareToAlgebraic } from './utils';

export function createGame(): GameState {
  return createInitialState();
}

function toAlgebraic(move: Move, allMoves: Move[]): string {
  if (move.isCastle === 'kingside') return 'O-O';
  if (move.isCastle === 'queenside') return 'O-O-O';

  let notation = '';

  if (move.piece.type !== 'pawn') {
    const typeChar: Record<PieceType, string> = {
      king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', pawn: '',
    };
    notation += typeChar[move.piece.type];

    // Disambiguate: other pieces of same type that can move to same square
    const ambiguous = allMoves.filter(
      m => m.piece.type === move.piece.type
        && m.to.file === move.to.file && m.to.rank === move.to.rank
        && (m.from.file !== move.from.file || m.from.rank !== move.from.rank),
    );
    if (ambiguous.length > 0) {
      if (ambiguous.every(m => m.from.file !== move.from.file)) {
        notation += String.fromCharCode(97 + move.from.file);
      } else if (ambiguous.every(m => m.from.rank !== move.from.rank)) {
        notation += (move.from.rank + 1);
      } else {
        notation += squareToAlgebraic(move.from);
      }
    }
  } else if (move.captured) {
    notation += String.fromCharCode(97 + move.from.file);
  }

  if (move.captured) notation += 'x';
  notation += squareToAlgebraic(move.to);
  if (move.promotion) {
    const promoChar: Record<PieceType, string> = {
      queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', king: '', pawn: '',
    };
    notation += '=' + promoChar[move.promotion];
  }

  return notation;
}

export function makeMove(
  state: GameState,
  from: Square,
  to: Square,
  promotion?: PieceType,
): GameState | null {
  if (state.status === 'finished') return null;

  const legalMoves = getLegalMoves(state, from);
  const move = legalMoves.find(
    m => m.to.file === to.file && m.to.rank === to.rank
      && (promotion ? m.promotion === promotion : !m.promotion),
  );

  if (!move) return null;

  // Apply move
  const newBoard = applyMoveToBoard(state.board, move);

  // Update castling rights
  const cr = { ...state.castlingRights };
  if (move.piece.type === 'king') {
    if (move.piece.color === 'white') { cr.whiteKingside = false; cr.whiteQueenside = false; }
    else { cr.blackKingside = false; cr.blackQueenside = false; }
  }
  if (move.piece.type === 'rook') {
    if (move.from.file === 0 && move.from.rank === 0) cr.whiteQueenside = false;
    if (move.from.file === 7 && move.from.rank === 0) cr.whiteKingside = false;
    if (move.from.file === 0 && move.from.rank === 7) cr.blackQueenside = false;
    if (move.from.file === 7 && move.from.rank === 7) cr.blackKingside = false;
  }
  // If a rook is captured
  if (move.captured?.type === 'rook') {
    if (move.to.file === 0 && move.to.rank === 0) cr.whiteQueenside = false;
    if (move.to.file === 7 && move.to.rank === 0) cr.whiteKingside = false;
    if (move.to.file === 0 && move.to.rank === 7) cr.blackQueenside = false;
    if (move.to.file === 7 && move.to.rank === 7) cr.blackKingside = false;
  }

  // En passant target
  let enPassantTarget: Square | null = null;
  if (move.piece.type === 'pawn' && Math.abs(move.to.rank - move.from.rank) === 2) {
    enPassantTarget = { file: move.from.file, rank: (move.from.rank + move.to.rank) / 2 };
  }

  // Half-move clock
  const halfMoveClock = (move.piece.type === 'pawn' || move.captured)
    ? 0
    : state.halfMoveClock + 1;

  const nextColor = oppositeColor(state.activeColor);
  const fullMoveNumber = nextColor === 'white'
    ? state.fullMoveNumber + 1
    : state.fullMoveNumber;

  // Position for repetition tracking
  const positionFen = boardToFenPosition(newBoard, nextColor, cr, enPassantTarget);
  const positionHistory = [...state.positionHistory, positionFen];

  // Compute algebraic notation
  const allMoves = getAllLegalMoves(state);
  let algebraic = toAlgebraic(move, allMoves);

  // Build new state to check game status
  const newState: GameState = {
    board: newBoard,
    activeColor: nextColor,
    castlingRights: cr,
    enPassantTarget,
    halfMoveClock,
    fullMoveNumber,
    moveHistory: [...state.moveHistory],
    status: 'playing',
    result: null,
    positionHistory,
  };

  // Check game status
  const nextLegalMoves = getAllLegalMoves(newState);
  const inCheck = isInCheck(newBoard, nextColor);

  let status: GameStatus = 'playing';
  let result: GameResult | null = null;

  if (nextLegalMoves.length === 0) {
    status = 'finished';
    if (inCheck) {
      result = { outcome: 'checkmate', winner: state.activeColor };
      algebraic += '#';
    } else {
      result = { outcome: 'stalemate' };
    }
  } else if (inCheck) {
    status = 'check';
    algebraic += '+';
  }

  // Fifty-move rule
  if (halfMoveClock >= 100 && !result) {
    status = 'finished';
    result = { outcome: 'draw', reason: 'fifty_move' };
  }

  // Threefold repetition
  if (!result) {
    const count = positionHistory.filter(p => p === positionFen).length;
    if (count >= 3) {
      status = 'finished';
      result = { outcome: 'draw', reason: 'threefold_repetition' };
    }
  }

  // Insufficient material
  if (!result && isInsufficientMaterial(newBoard)) {
    status = 'finished';
    result = { outcome: 'draw', reason: 'insufficient_material' };
  }

  const completedMove: Move = { ...move, algebraic, isCheck: inCheck, isCheckmate: result?.outcome === 'checkmate' };

  return {
    ...newState,
    moveHistory: [...state.moveHistory, completedMove],
    status,
    result,
  };
}

function isInsufficientMaterial(board: (import('./types').Piece | null)[][]): boolean {
  const pieces: { type: PieceType; color: Color; file: number; rank: number }[] = [];
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const p = board[rank][file];
      if (p) pieces.push({ ...p, file, rank });
    }
  }

  // King vs King
  if (pieces.length === 2) return true;

  // King + minor vs King
  if (pieces.length === 3) {
    const nonKing = pieces.find(p => p.type !== 'king');
    if (nonKing && (nonKing.type === 'bishop' || nonKing.type === 'knight')) return true;
  }

  // King + Bishop vs King + Bishop (same color bishops)
  if (pieces.length === 4) {
    const bishops = pieces.filter(p => p.type === 'bishop');
    if (bishops.length === 2 && bishops[0].color !== bishops[1].color) {
      const color1 = (bishops[0].file + bishops[0].rank) % 2;
      const color2 = (bishops[1].file + bishops[1].rank) % 2;
      if (color1 === color2) return true;
    }
  }

  return false;
}

export function resign(state: GameState, color: Color): GameState {
  return {
    ...state,
    status: 'finished',
    result: { outcome: 'resignation', winner: oppositeColor(color) },
  };
}

export function timeout(state: GameState, color: Color): GameState {
  return {
    ...state,
    status: 'finished',
    result: { outcome: 'timeout', winner: oppositeColor(color) },
  };
}
