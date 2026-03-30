interface TimerProps {
  timeFormatted: string;
  timeMs: number;
  isActive: boolean;
}

export function Timer({ timeFormatted, timeMs, isActive }: TimerProps) {
  const isLow = timeMs < 30000;
  const isCritical = timeMs < 10000;

  return (
    <div
      className={`
        font-mono text-3xl font-bold px-4 py-2 rounded-lg text-center min-w-[140px]
        transition-colors duration-200
        ${isActive
          ? isCritical
            ? 'bg-red-600 text-white animate-pulse'
            : isLow
              ? 'bg-red-500 text-white'
              : 'bg-emerald-600 text-white'
          : 'bg-gray-700 text-gray-300'
        }
      `}
    >
      {timeFormatted}
    </div>
  );
}
