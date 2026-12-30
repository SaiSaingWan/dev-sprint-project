import { useEffect } from 'react';
import { X } from 'lucide-react';
import mascotUpset from '../assets/mascot_upset.webp';
import mascotAngry from '../assets/mascot_angry.webp';

// Helper to map answer points (0–10) to a mood
export function getReactionMood(points) {
  if (points === null || points === undefined) return 'idle';
  if (points >= 8) return 'good';
  if (points >= 4) return 'bad';
  return 'worst';
}

const WARNING_CONFIG = {
  bad: {
    label: 'Careful!',
    img: mascotUpset,
    bubble: 'bg-amber-950/95 border-amber-400 text-amber-100',
    tail: 'bg-amber-950 border-amber-400',
    badge: 'text-amber-400',
    defaultMsg: 'Hmm, that could be risky. Double-check the impact on your team.',
  },
  worst: {
    label: 'Warning!',
    img: mascotAngry,
    bubble: 'bg-rose-950/95 border-rose-500 text-rose-100',
    tail: 'bg-rose-950 border-rose-500',
    badge: 'text-rose-400',
    defaultMsg: 'Whoa! That hurts System Health & Morale badly. Watch out on the next step!',
  },
};

export default function SprintMascotReaction({
  visible = false,
  points = null,
  customMessage = '',
  onClose,
  durationMs = 4000,
}) {
  const mood = getReactionMood(points);
  const config = WARNING_CONFIG[mood];

  // Auto-hide after durationMs
  useEffect(() => {
    if (!visible || !config) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [visible, config, durationMs, onClose]);

  // Only pop up on bad or worst choices
  if (!visible || !config) return null;

  const message = customMessage || config.defaultMsg;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col sm:flex-row items-center sm:items-end justify-center gap-3 sm:gap-4 max-w-md w-full"
      >
        {/* Mood-based Standalone Mascot */}
        <img
          key={mood}
          src={config.img}
          alt={mood === 'worst' ? 'Angry DevSprint Mascot' : 'Upset DevSprint Mascot'}
          className="w-32 sm:w-36 h-auto shrink-0 select-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.6)] mascot-warn"
        />

        {/* Centered Warning Speech Bubble */}
        <div
          className={`relative w-full rounded-2xl border-2 px-4 py-3.5 shadow-2xl text-center sm:text-left ${config.bubble}`}
        >
          {/* Pointer tail (visible on desktop) */}
          <div
            className={`hidden sm:block absolute -left-2.5 bottom-6 w-4 h-4 border-l-2 border-b-2 rotate-45 ${config.tail}`}
          />

          <div className="flex items-center justify-between gap-2 mb-1">
            <span className={`text-xs font-extrabold uppercase tracking-wider ${config.badge}`}>
              {config.label}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-300/70 hover:text-white cursor-pointer"
              aria-label="Dismiss warning"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm leading-relaxed font-medium">{message}</p>
        </div>
      </div>
    </div>
  );
}