import { CheckCircle2 } from 'lucide-react';

export default function McqQuestion({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      {question.options?.map((opt, idx) => {
        const isSelected = value?.text === opt.text;

        return (
          <button
            key={idx}
            type="button"
            onClick={() => onChange(opt)}
            className={`runner-option-card w-full text-left p-4 rounded-xl flex items-start justify-between space-x-3 cursor-pointer ${
              isSelected ? 'is-selected' : ''
            }`}
          >
            <span className="runner-option-text text-xs md:text-sm leading-snug">
              {opt.text}
            </span>
            {isSelected && (
              <CheckCircle2 className="runner-option-check w-5 h-5 shrink-0 mt-0.5" />
            )}
          </button>
        );
      })}
    </div>
  );
}