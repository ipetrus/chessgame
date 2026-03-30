import { useEffect, useRef } from 'react';
import { Move } from 'chess.js';

interface MoveHistoryProps {
  history: Move[];
}

export function MoveHistory({ history }: MoveHistoryProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current?.scrollIntoView) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history.length]);

  const pairs: Array<{ number: number; white: string; black?: string }> = [];
  for (let i = 0; i < history.length; i += 2) {
    pairs.push({
      number: Math.floor(i / 2) + 1,
      white: history[i].san,
      black: history[i + 1]?.san,
    });
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col h-full">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
        Moves
      </h3>
      <div className="flex-1 overflow-y-auto space-y-1 min-h-0">
        {pairs.length === 0 && (
          <p className="text-gray-500 text-sm italic">No moves yet</p>
        )}
        {pairs.map(({ number, white, black }) => (
          <div
            key={number}
            className={`flex text-sm font-mono px-2 py-1 rounded ${
              number % 2 === 0 ? 'bg-gray-750' : ''
            }`}
          >
            <span className="text-gray-500 w-8 shrink-0">{number}.</span>
            <span className="text-white w-20">{white}</span>
            <span className="text-gray-300 w-20">{black ?? ''}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
