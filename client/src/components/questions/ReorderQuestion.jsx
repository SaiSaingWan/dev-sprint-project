import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, CheckCircle2 } from 'lucide-react';

export default function ReorderQuestion({ question, value, onChange }) {
  const initialItems = question.items || [];
  const [items, setItems] = useState(value?.orderedItems || initialItems);

  useEffect(() => {
    setItems(value?.orderedItems || question.items || []);
  }, [question.prompt]);

  const emitScore = (nextItems) => {
    const correctOrder = question.correctOrder || [];
    let matches = 0;
    nextItems.forEach((item, idx) => {
      if (item === correctOrder[idx]) matches += 1;
    });

    const ratio = correctOrder.length > 0 ? matches / correctOrder.length : 0;
    const points = ratio === 1 ? 10 : ratio >= 0.5 ? 6 : 2;

    onChange({
      text: nextItems.join(' → '),
      orderedItems: nextItems,
      points,
    });
  };

  const moveItem = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const updated = [...items];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIdx, 0, moved);
    setItems(updated);
    emitScore(updated);
  };

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
        Use the arrows to arrange steps in the correct order
      </p>
      {items.map((item, idx) => (
        <div
          key={item}
          className="runner-option-card p-3.5 rounded-xl flex items-center justify-between gap-3"
        >
          <div className="flex items-center space-x-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-200 text-xs font-bold flex items-center justify-center shrink-0">
              {idx + 1}
            </span>
            <span className="runner-option-text text-xs md:text-sm leading-snug">
              {item}
            </span>
          </div>

          <div className="flex items-center space-x-1 shrink-0">
            <button
              type="button"
              onClick={() => moveItem(idx, -1)}
              disabled={idx === 0}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
              aria-label="Move up"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => moveItem(idx, 1)}
              disabled={idx === items.length - 1}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
              aria-label="Move down"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}

      {value && (
        <div className="text-xs text-emerald-400 flex items-center space-x-1.5 pt-1">
          <CheckCircle2 className="w-4 h-4" />
          <span>Order saved — click Next when ready.</span>
        </div>
      )}
    </div>
  );
}