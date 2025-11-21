import { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionSectionProps {
  id: string;
  title: string;
  icon: string;
  isRequired: boolean;
  isActive: boolean;
  isCompleted: boolean;
  onToggle: () => void;
  children: ReactNode;
  summary?: string;
  onSaveSection?: (sectionId: string) => void;
}

export default function AccordionSection({
  id,
  title,
  icon,
  isRequired,
  isActive,
  isCompleted,
  onToggle,
  children,
  summary,
  onSaveSection,
}: AccordionSectionProps) {
  return (
    <div
      className={`
        border-2 rounded-xl transition-all
        ${isActive ? 'border-green-500 shadow-lg' : 'border-gray-200'}
        ${isCompleted ? 'bg-green-50' : 'bg-white'}
      `}
    >
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full p-6 flex items-center gap-4 text-left hover:bg-gray-50 transition-colors"
      >
        {/* Status Icon */}
        <div
          className={`
          flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-xl
          ${isCompleted ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}
        `}
        >
          {isCompleted ? '✓' : icon}
        </div>

        {/* Title and Summary */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {isRequired && (
              <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                Required
              </span>
            )}
          </div>

          {/* Show summary when collapsed */}
          {!isActive && isCompleted && summary && (
            <p className="text-sm text-gray-600 mt-1 truncate">{summary}</p>
          )}

          {!isActive && !isCompleted && (
            <p className="text-sm text-gray-500 mt-1">Click to fill out</p>
          )}
        </div>

        {/* Expand/Collapse Icon */}
        <ChevronDown
          className={`
          flex-shrink-0 w-6 h-6 text-gray-400 transition-transform
          ${isActive ? 'rotate-180' : ''}
        `}
        />
      </button>

      {/* Content */}
      {isActive && (
        <div className="px-6 pb-6 pt-2 border-t border-gray-100">
          {children}

          {/* Section Actions */}
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                
                // Call onSaveSection if provided, otherwise just toggle
                if (onSaveSection) {
                  onSaveSection(id);
                } else if (onToggle) {
                  onToggle();
                }
              }}
              className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              {isCompleted ? 'Update & Continue' : 'Save & Continue'}
            </button>

            {!isRequired && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle();
                }}
                className="px-4 py-3 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Skip
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

