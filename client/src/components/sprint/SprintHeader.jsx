import { Clock, ShieldAlert, Maximize2 } from 'lucide-react';

export default function SprintHeader({
  roleKey,
  title,
  timeLimitMinutes,
  isFullscreen,
  enterFullscreen,
  warnings,
  maxWarnings,
  lastViolation,
  clearLastViolation,
  currentHealth,
  currentMorale,
}) {
  return (
    <div className="runner-header p-4 space-y-3">
      <div className="flex justify-between items-center">
        <div>
          <span className="runner-role-badge text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
            {roleKey} Mode
          </span>
          <h3 className="runner-title font-extrabold text-base mt-1">{title}</h3>
        </div>

        <div className="flex items-center space-x-2">
          {!isFullscreen && (
            <button
              onClick={enterFullscreen}
              title="Enter Fullscreen"
              className="px-2.5 py-1.5 rounded-full bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-bold flex items-center space-x-1 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fullscreen</span>
            </button>
          )}

          <div className="runner-timer-pill font-mono font-bold text-xs sm:text-sm px-3 py-1.5 rounded-full flex items-center space-x-1.5">
            <Clock className="w-4 h-4" />
            <span>{timeLimitMinutes || 15}:00</span>
          </div>
        </div>
      </div>

      {/* Anti-Cheat Warning Banner */}
      {lastViolation && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>Warning {warnings}/{maxWarnings}:</strong> {lastViolation.reason}. Stay on this screen!
            </span>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            {!isFullscreen && (
              <button
                onClick={() => {
                  enterFullscreen();
                  clearLastViolation();
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-500 text-white font-bold flex items-center space-x-1 cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Fullscreen</span>
              </button>
            )}
            <button
              onClick={clearLastViolation}
              className="text-rose-300 hover:text-white font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Status Bar */}
      <div className="runner-status-bar flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-mono">
        <div className="flex items-center space-x-1.5">
          <span className="runner-status-label font-sans text-[11px]">Health:</span>
          <span
            className={`font-bold ${
              currentHealth.includes('STABLE')
                ? 'runner-status-ok'
                : currentHealth.includes('DEGRADED')
                ? 'runner-status-warn'
                : 'runner-status-danger'
            }`}
          >
            {currentHealth}
          </span>
        </div>

        <div className="runner-status-divider">|</div>

        <div className="flex items-center space-x-1.5">
          <span className="runner-status-label font-sans text-[11px]">Morale:</span>
          <span
            className={`font-bold ${
              currentMorale === 'CONFIDENT'
                ? 'runner-status-ok'
                : currentMorale === 'ANXIOUS'
                ? 'runner-status-warn'
                : 'runner-status-danger'
            }`}
          >
            {currentMorale}
          </span>
        </div>

        <div className="runner-status-divider">|</div>

        <div className="flex items-center space-x-1.5">
          <span className="runner-status-label font-sans text-[11px]">Warnings:</span>
          <span
            className={`font-bold ${
              warnings === 0
                ? 'runner-status-ok'
                : warnings < maxWarnings
                ? 'runner-status-warn'
                : 'runner-status-danger'
            }`}
          >
            {warnings}/{maxWarnings}
          </span>
        </div>
      </div>
    </div>
  );
}