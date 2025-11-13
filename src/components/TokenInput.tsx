import { useState } from 'react';
import { X } from 'lucide-react';

interface TokenInputProps {
  tokens: string[];
  onTokensChange: (tokens: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  label: string;
  helperText?: string;
}

export default function TokenInput({
  tokens,
  onTokensChange,
  suggestions = [],
  placeholder = 'Type and press Enter',
  label,
  helperText,
}: TokenInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addToken = (token: string) => {
    const trimmedToken = token.trim();
    if (trimmedToken && !tokens.includes(trimmedToken)) {
      onTokensChange([...tokens, trimmedToken]);
    }
    setInputValue('');
  };

  const removeToken = (index: number) => {
    onTokensChange(tokens.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addToken(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && tokens.length > 0) {
      removeToken(tokens.length - 1);
    }
  };

  const toggleSuggestion = (suggestion: string) => {
    if (tokens.includes(suggestion)) {
      onTokensChange(tokens.filter((t) => t !== suggestion));
    } else {
      onTokensChange([...tokens, suggestion]);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      {helperText && (
        <p className="text-sm text-gray-500 mb-3">{helperText}</p>
      )}

      {suggestions.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => toggleSuggestion(suggestion)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                tokens.includes(suggestion)
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <div className="min-h-[42px] px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus-within:ring-[var(--accent)] focus-within:border-[var(--accent)] bg-white">
        <div className="flex flex-wrap gap-2 items-center">
          {tokens.map((token, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 bg-[var(--accent)] text-white rounded-md text-sm"
            >
              {token}
              <button
                type="button"
                onClick={() => removeToken(index)}
                className="hover:bg-white/20 rounded-full p-0.5"
              >
                <X size={14} />
              </button>
            </span>
          ))}
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={tokens.length === 0 ? placeholder : ''}
            className="flex-1 min-w-[120px] outline-none border-none focus:ring-0 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
