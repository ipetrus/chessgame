import { getPieceUnicode } from '../utils/pieceHelpers';

interface PromotionDialogProps {
  color: 'w' | 'b';
  onSelect: (piece: 'q' | 'r' | 'b' | 'n') => void;
  onCancel: () => void;
}

const PROMOTION_PIECES: Array<{ type: 'q' | 'r' | 'b' | 'n'; label: string }> = [
  { type: 'q', label: 'Queen' },
  { type: 'r', label: 'Rook' },
  { type: 'b', label: 'Bishop' },
  { type: 'n', label: 'Knight' },
];

export function PromotionDialog({ color, onSelect, onCancel }: PromotionDialogProps) {
  return (
    <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20" onClick={onCancel}>
      <div
        className="bg-gray-800 rounded-2xl p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-white font-semibold text-center mb-4">Promote to:</h3>
        <div className="flex gap-3">
          {PROMOTION_PIECES.map(({ type, label }) => (
            <button
              key={type}
              onClick={() => onSelect(type)}
              title={label}
              className="w-16 h-16 text-4xl bg-gray-700 hover:bg-gray-600 rounded-xl flex items-center justify-center transition-colors"
            >
              {getPieceUnicode(type, color)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
