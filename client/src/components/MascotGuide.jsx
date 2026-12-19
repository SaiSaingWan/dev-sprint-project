import { useState, useEffect } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { ONBOARDING_STEPS, GUIDE_TIPS } from '../constants/guideTips';
import mascotImg from '../assets/mascot_explaining.webp';

const STORAGE_KEY = 'devsprint_onboarding_done';
const TYPING_SPEED_MS = 22;

export default function MascotGuide({ currentPage = 'home', onNavigate }) {
  const [showTour, setShowTour] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [isTipOpen, setIsTipOpen] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Auto-open the step-by-step tour for first-time users
  useEffect(() => {
    const completed = localStorage.getItem(STORAGE_KEY);
    if (!completed) {
      setShowTour(true);
      setStepIdx(0);
    }
  }, []);

  // Automatically close the mini tip bubble when switching pages
  useEffect(() => {
    setIsTipOpen(false);
  }, [currentPage]);

  const currentStep = ONBOARDING_STEPS[stepIdx];
  const isFirstStep = stepIdx === 0;
  const isLastStep = stepIdx === ONBOARDING_STEPS.length - 1;
  const pageGuide = GUIDE_TIPS[currentPage] || GUIDE_TIPS.home;

  // Typewriter effect whenever the onboarding step changes
  useEffect(() => {
    if (!showTour || !currentStep?.message) return;

    const fullText = currentStep.message;
    let index = 0;
    setDisplayedText('');
    setIsTyping(true);

    const timer = setInterval(() => {
      index += 1;
      setDisplayedText(fullText.slice(0, index));
      if (index >= fullText.length) {
        clearInterval(timer);
        setIsTyping(false);
      }
    }, TYPING_SPEED_MS);

    return () => clearInterval(timer);
  }, [showTour, stepIdx, currentStep?.message]);

  const revealFullText = () => {
    if (!isTyping || !currentStep?.message) return;
    setDisplayedText(currentStep.message);
    setIsTyping(false);
  };

  const finishTour = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setShowTour(false);
    setStepIdx(0);
  };

  const handleNext = () => {
    if (isTyping) {
      revealFullText();
      return;
    }
    if (isLastStep) {
      finishTour();
      return;
    }
    const nextIdx = stepIdx + 1;
    setStepIdx(nextIdx);
    const nextTab = ONBOARDING_STEPS[nextIdx]?.tab;
    if (nextTab && onNavigate) onNavigate(nextTab);
  };

  const handleBack = () => {
    if (isFirstStep) return;
    const prevIdx = stepIdx - 1;
    setStepIdx(prevIdx);
    const prevTab = ONBOARDING_STEPS[prevIdx]?.tab;
    if (prevTab && onNavigate) onNavigate(prevTab);
  };

  const startTourAgain = () => {
    setIsTipOpen(false);
    setStepIdx(0);
    setShowTour(true);
    if (onNavigate && ONBOARDING_STEPS[0]?.tab) {
      onNavigate(ONBOARDING_STEPS[0].tab);
    }
  };

  return (
    <div className="fixed bottom-20 left-2 right-2 md:bottom-6 md:left-auto md:right-6 z-40 flex flex-col items-end gap-3 pointer-events-none">
      {/* 1. MASCOT STANDING ALONE + SPEECH BUBBLE (NO outer box around mascot) */}
      {showTour && currentStep && (
        <div className="pointer-events-auto flex items-end gap-2 sm:gap-3 w-full max-w-md md:max-w-lg">
          {/* Standalone Big Mascot */}
          <img
            src={mascotImg}
            alt="DevSprint Mascot"
            className={`w-24 h-auto sm:w-28 md:w-32 shrink-0 select-none drop-shadow-[0_10px_14px_rgba(15,23,42,0.45)] ${
              isTyping ? 'mascot-talking' : 'mascot-idle'
            }`}
          />

          {/* Speech Bubble with pointer tail */}
          <div
            onClick={revealFullText}
            className="relative flex-1 rounded-2xl bg-slate-900 border-2 border-amber-400 shadow-2xl p-3.5 sm:p-4 text-slate-100"
          >
            {/* Pointer tail pointing left to the mascot */}
            <div className="absolute -left-2 bottom-6 w-3.5 h-3.5 bg-slate-900 border-l-2 border-b-2 border-amber-400 rotate-45" />

            {/* Top row: Step counter + Skip */}
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                Guide {stepIdx + 1} / {ONBOARDING_STEPS.length}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  finishTour();
                }}
                className="text-[11px] font-semibold text-slate-400 hover:text-white cursor-pointer"
              >
                Skip
              </button>
            </div>

            {/* Title */}
            <h3 className="text-sm font-extrabold text-white leading-snug mb-1">
              {currentStep.title}
            </h3>

            {/* Typewriter Explanation */}
            <p className="text-xs text-slate-200 leading-relaxed mb-2.5 min-h-[3rem]">
              {displayedText}
              {isTyping && (
                <span className="inline-block w-1.5 h-3.5 bg-amber-400 ml-0.5 align-middle animate-pulse" />
              )}
            </p>

            {!isTyping && currentStep.tip && (
              <div className="rounded-xl bg-slate-800/90 border border-slate-700 px-2.5 py-2 text-[11px] text-amber-200 flex items-start gap-1.5 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{currentStep.tip}</span>
              </div>
            )}

            {/* Progress Dots */}
            <div className="flex items-center justify-center gap-1.5 mb-3">
              {ONBOARDING_STEPS.map((s, idx) => (
                <span
                  key={s.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === stepIdx ? 'w-5 bg-amber-400' : 'w-1.5 bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleBack();
                }}
                disabled={isFirstStep}
                className="px-3 py-1.5 rounded-full text-[11px] font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="px-4 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center gap-1 cursor-pointer"
              >
                <span>{isTyping ? 'Skip Text' : isLastStep ? 'Done' : 'Next'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. FLOATING MASCOT QUICK TIPS (After Tour) */}
      {!showTour && isTipOpen && (
        <div className="pointer-events-auto flex items-end gap-2 sm:gap-3 w-full max-w-sm">
          <img
            src={mascotImg}
            alt="DevSprint Mascot"
            className="w-20 h-auto shrink-0 select-none drop-shadow-[0_8px_12px_rgba(15,23,42,0.4)] mascot-idle"
          />
          <div className="relative flex-1 rounded-2xl bg-slate-900 border-2 border-slate-700 shadow-2xl p-4 text-slate-100">
            <div className="absolute -left-2 bottom-5 w-3.5 h-3.5 bg-slate-900 border-l-2 border-b-2 border-slate-700 rotate-45" />

            <div className="flex items-start justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                Game Guide
              </span>
              <button
                type="button"
                onClick={() => setIsTipOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h4 className="font-bold text-sm text-white mb-1">{pageGuide.title}</h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-2.5">
              {pageGuide.message}
            </p>

            {pageGuide.tips?.length > 0 && (
              <ul className="space-y-1.5 border-t border-slate-800 pt-2.5 mb-3">
                {pageGuide.tips.map((tip, idx) => (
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

            <button
              type="button"
              onClick={startTourAgain}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay Step-by-Step Tour</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Mascot Button (hidden during the tour, visible after) */}
      {!showTour && !isTipOpen && (
        <button
          type="button"
          onClick={() => setIsTipOpen(true)}
          className="pointer-events-auto cursor-pointer transition-transform hover:scale-105 focus:outline-none"
          aria-label="Open Game Guide"
          title="Game Guide"
        >
          <img
            src={mascotImg}
            alt="DevSprint Mascot"
            className="w-16 h-auto sm:w-20 select-none drop-shadow-[0_8px_12px_rgba(15,23,42,0.4)] mascot-idle"
          />
        </button>
      )}
    </div>
  );
}