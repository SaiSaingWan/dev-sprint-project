import { AlertOctagon, RotateCcw, ShieldAlert } from 'lucide-react';

export default function SprintGameOver({ isViolationFail, maxWarnings, onClose }) {
  return (
    <div className="text-center py-8 space-y-5 my-auto">
      <div className="runner-gameover-icon w-16 h-16 rounded-full flex items-center justify-center mx-auto text-3xl animate-bounce">
        {isViolationFail ? (
          <ShieldAlert className="w-8 h-8" />
        ) : (
          <AlertOctagon className="w-8 h-8" />
        )}
      </div>

      <div>
        <h3 className="runner-gameover-title text-2xl font-black tracking-tight">
          {isViolationFail ? 'ASSESSMENT TERMINATED!' : 'CRITICAL SYSTEM COLLAPSE!'}
        </h3>
        <p className="runner-gameover-desc text-xs mt-1 max-w-md mx-auto">
          {isViolationFail
            ? `You reached ${maxWarnings}/${maxWarnings} focus warnings (leaving the sprint tab, switching windows, or exiting fullscreen). Please retry while staying on the assessment screen.`
            : 'System Health hit 0%. Multiple risky decisions caused cascading database locks and total API downtime.'}
        </p>
        <div className="runner-gameover-tag mt-2 text-xs font-mono font-bold">
          {isViolationFail ? '🚨 Focus Violation' : '💀 Production Wrecker'}{' '}
          <span className="runner-gameover-desc font-normal">
            {isViolationFail
              ? '(Auto-Ended — 3/3 Warnings)'
              : '(Game Over — Rollback Required)'}
          </span>
        </div>
      </div>

      <div className="runner-gameover-box p-4 rounded-xl max-w-sm mx-auto">
        <span className="runner-gameover-box-label text-[10px] uppercase font-bold">
          Sprint Result
        </span>
        <div className="runner-gameover-box-value text-lg font-bold mt-1">
          {isViolationFail ? 'DISQUALIFIED' : 'INCIDENT FAILED'}
        </div>
      </div>

      <div className="space-y-2 max-w-sm mx-auto pt-4">
        <button
          onClick={onClose}
          className="runner-gameover-btn w-full py-3 font-bold rounded-full text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Return to Missions Catalog</span>
        </button>
      </div>
    </div>
  );
}