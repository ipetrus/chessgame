import { TimerConfig, TIME_CONTROLS, TimeControlPreset } from '@chess/shared';

interface TimerConfigProps {
  currentConfig: TimerConfig;
  onConfigChange: (config: TimerConfig) => void;
  disabled: boolean;
}

export function TimerConfigSelector({ currentConfig, onConfigChange, disabled }: TimerConfigProps) {
  const currentPreset = TIME_CONTROLS.find(
    tc => tc.config.initialTimeMs === currentConfig.initialTimeMs &&
          tc.config.incrementMs === currentConfig.incrementMs
  );

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        Time Control
      </label>
      <select
        value={currentPreset?.name ?? 'custom'}
        onChange={e => {
          const preset = TIME_CONTROLS.find(tc => tc.name === e.target.value);
          if (preset) onConfigChange(preset.config);
        }}
        disabled={disabled}
        className="bg-gray-700 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {TIME_CONTROLS.map((tc: TimeControlPreset) => (
          <option key={tc.name} value={tc.name}>
            {tc.name}
          </option>
        ))}
      </select>
    </div>
  );
}
