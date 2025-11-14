interface ToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  leftLabel: string;
  rightLabel: string;
}

export default function Toggle({ enabled, onChange, leftLabel, rightLabel }: ToggleProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      <button
        onClick={() => onChange(false)}
        className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
          !enabled
            ? 'bg-[var(--accent)] text-white shadow-sm'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        {leftLabel}
      </button>
      <button
        onClick={() => onChange(true)}
        className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
          enabled
            ? 'bg-[var(--accent)] text-white shadow-sm'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        {rightLabel}
      </button>
    </div>
  );
}
