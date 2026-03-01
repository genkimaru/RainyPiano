import { KEY_SIGNATURES } from '@/config/constants';

interface KeySignatureSelectorProps {
  value: string;
  onChange: (key: string) => void;
  className?: string;
}

const DISPLAY_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

export function KeySignatureSelector({ value, onChange, className = '' }: KeySignatureSelectorProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-white/50 text-sm">1 =</span>
      <div className="flex gap-1">
        {DISPLAY_KEYS.map((k) => (
          <button
            key={k}
            onClick={() => onChange(k)}
            className={`
              w-9 h-9 rounded-lg text-sm font-semibold transition-all duration-200
              ${
                value === k
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                  : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
              }
            `}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
