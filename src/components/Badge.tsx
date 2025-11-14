interface BadgeProps {
  label: string;
  variant: 'voice' | 'manual' | 'ocr' | 'receipt';
}

export default function Badge({ label, variant }: BadgeProps) {
  const variantStyles = {
    voice: 'bg-blue-100 text-blue-700 border-blue-200',
    manual: 'bg-gray-100 text-gray-700 border-gray-200',
    ocr: 'bg-purple-100 text-purple-700 border-purple-200',
    receipt: 'bg-orange-100 text-orange-700 border-orange-200',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${variantStyles[variant]}`}>
      {label}
    </span>
  );
}
