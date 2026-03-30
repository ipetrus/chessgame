import { Timer } from './Timer';
import { CapturedPieces } from './CapturedPieces';

interface PlayerPanelProps {
  color: 'w' | 'b';
  label: string;
  timeFormatted: string;
  timeMs: number;
  isActive: boolean;
  capturedPieces: string[];
  materialAdvantage: number;
}

export function PlayerPanel({
  color,
  label,
  timeFormatted,
  timeMs,
  isActive,
  capturedPieces,
  materialAdvantage,
}: PlayerPanelProps) {
  return (
    <div
      className={`
        flex items-center justify-between gap-4 px-4 py-3 rounded-xl
        transition-all duration-200
        ${isActive ? 'bg-gray-800 ring-2 ring-emerald-500' : 'bg-gray-800/50'}
      `}
    >
      <div className="flex flex-col gap-1">
        <span className={`font-semibold ${isActive ? 'text-white' : 'text-gray-400'}`}>
          {label}
        </span>
        <CapturedPieces
          pieces={capturedPieces}
          capturedByColor={color}
          materialAdvantage={materialAdvantage}
        />
      </div>
      <Timer timeFormatted={timeFormatted} timeMs={timeMs} isActive={isActive} />
    </div>
  );
}
