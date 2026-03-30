import { getPieceUnicode } from '../utils/pieceHelpers';

interface CapturedPiecesProps {
  pieces: string[];
  capturedByColor: 'w' | 'b';
  materialAdvantage: number;
}

const PIECE_ORDER = ['q', 'r', 'b', 'n', 'p'];

export function CapturedPieces({ pieces, capturedByColor, materialAdvantage }: CapturedPiecesProps) {
  const opponentColor = capturedByColor === 'w' ? 'b' : 'w';
  const sorted = [...pieces].sort((a, b) => PIECE_ORDER.indexOf(a) - PIECE_ORDER.indexOf(b));
  const advantage = capturedByColor === 'w' ? materialAdvantage : -materialAdvantage;

  return (
    <div className="flex items-center gap-1 min-h-[28px] flex-wrap">
      {sorted.map((piece, i) => (
        <span key={i} className="text-xl leading-none">
          {getPieceUnicode(piece, opponentColor)}
        </span>
      ))}
      {advantage > 0 && (
        <span className="text-sm text-gray-400 ml-1">+{advantage}</span>
      )}
    </div>
  );
}
