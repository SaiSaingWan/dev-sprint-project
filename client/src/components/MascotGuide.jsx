import { useState, useEffect } from 'react';
import { HelpCircle, X, Sparkles, ChevronRight } from 'lucide-react';
import { GUIDE_TIPS } from '../constants/guideTips';

export default function MascotGuide({ currentPage = 'missions' }) {
  const [isOpen, setIsOpen] = useState(false);

  const guide = GUIDE_TIPS[currentPage] || GUIDE_TIPS.missions;

  // Close the bubble automatically when the user navigates to a different page
  useEffect(() => {
    setIsOpen(false);
  }, [currentPage]);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Speech Bubble Card */}
      {isOpen && (
        <div className="w-72 sm:w-80 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-4 text-slate-100 animate-fade-in">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-amber-400">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-xs font-extrabold uppercase tracking-wider">
                Game Guide
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h4 className="font-bold text-sm text-white mb-1">{guide.title}</h4>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {guide.message}
          </p>

          {guide.tips?.length > 0 && (
            <ul className="space-y-1.5 border-t border-slate-800 pt-2.5">
              {guide.tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-1.5 text-[11px] text-slate-300 leading-snug"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Floating Mascot Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-12 h-12 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        aria-label="Toggle Game Guide"
        title="Game Guide"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <HelpCircle className="w-6 h-6" />
        )}
      </button>
    </div>
  );
}