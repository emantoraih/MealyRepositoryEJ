import { X } from 'lucide-react';

interface ChipProps {
  label: string;
  selected: boolean;
  onToggle: () => void;
  removable?: boolean;
}

export default function Chip({ label, selected, onToggle, removable = false }: ChipProps) {
  return (
    <button
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
        selected
          ? 'bg-[var(--accent)] text-white shadow-sm hover:opacity-90'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      {label}
      {removable && selected && <X size={14} />}
    </button>
  );
}
