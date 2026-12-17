import { useState } from 'react';
import { recordSprintAttempt } from '../services/userService';
import CertificateModal from './CertificateModal';
import QuestionRenderer from './questions/QuestionRenderer';
import { calculateFinalSprintScore } from '../utils/scoreUtils';
import { useAntiCheat } from '../hooks/useAntiCheat';
import {
  Clock,
  ArrowRight,
  AlertOctagon,
  RotateCcw,
  ShieldAlert,
  Maximize2,
} from 'lucide-react';
import '../styles/SprintRunnerModal.css';

export default function SprintRunnerModal({ scenario, roleKey, onClose }) {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const [isFinished, setIsFinished] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isViolationFail, setIsViolationFail] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const currentQuestions = scenario?.roles?.[roleKey]?.questions || [];
  const currentQuestion = currentQuestions[currentQuestionIdx];

  // Built-in browser Anti-Cheat APIs (Visibility, Blur, Fullscreen)
  const {
    warnings,
    maxWarnings,
    lastViolation,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
    clearLastViolation,
  } = useAntiCheat({
    enabled: !isFinished,
    maxWarnings: 3,
    onViolation: ({ reason, count }) => {
      console.log(`Anti-cheat warning ${count}/3: ${reason}`);
    },
    onMaxViolations: () => {
      exitFullscreen();
      setIsViolationFail(true);
      setIsGameOver(true);
      setIsFinished(true);
    },
  });

  // Cumulative Health & Morale Calculator
  const calculateMetrics = (upToIdx) => {
    let healthHP = 100;
    let riskyChoiceCount = 0;

    for (let i = 0; i < upToIdx; i++) {
      const opt = selectedAnswers[i];
      if (opt) {
        if (opt.points === 6) {
          healthHP -= 10;
          riskyChoiceCount += 0.5;
        } else if (opt.points <= 2) {
          healthHP -= 25;
          riskyChoiceCount += 1;
        }
      }
    }

    healthHP = Math.max(0, Math.min(100, healthHP));

    let healthLabel = `${healthHP}% (STABLE)`;
    if (healthHP === 0) {
      healthLabel = '0% (CRASHED)';
    } else if (healthHP < 40) {
      healthLabel = `${healthHP}% (CRITICAL)`;
    } else if (healthHP < 80) {
      healthLabel = `${healthHP}% (DEGRADED)`;
    }

    let moraleLabel = 'CONFIDENT';
    if (riskyChoiceCount >= 2.5) {
      moraleLabel = 'PANICKED';
    } else if (riskyChoiceCount >= 1) {
      moraleLabel = 'ANXIOUS';
    }

    return { healthHP, healthLabel, moraleLabel };
  };

  const { healthLabel: currentHealth, moraleLabel: currentMorale } = calculateMetrics(currentQuestionIdx);

  const handleSelectOption = (option) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIdx]: option,
    }));
  };

  const handleNext = async () => {
    const nextMetrics = calculateMetrics(currentQuestionIdx + 1);

    if (nextMetrics.healthHP === 0) {
      setIsGameOver(true);
      setIsFinished(true);
      exitFullscreen();
      return;
    }

    if (currentQuestionIdx + 1 < currentQuestions.length) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      // Combine Health (0-100) and Morale (mapped 0-100) into the final median score
      const { finalScore: combinedScore } = calculateFinalSprintScore(
        nextMetrics.healthLabel,
        nextMetrics.moraleLabel
      );

      setFinalScore(combinedScore);
      setIsFinished(true);
      exitFullscreen();

      try {
        await recordSprintAttempt({
          userId: 'user_test_client',
          scenarioId: scenario.id || scenario.firestoreId,
          scenarioTitle: scenario.title,
          role: roleKey,
          score: combinedScore,
          healthStatus: nextMetrics.healthLabel,
          moraleStatus: nextMetrics.moraleLabel,
          warnings,
        });
      } catch (err) {
        console.error('Failed to save attempt to Firestore:', err);
      }
    }
  };

  const selectedOptionForCurrent = selectedAnswers[currentQuestionIdx];
  const finalMetrics = calculateMetrics(currentQuestions.length);

  // Render shared CertificateModal upon completion with isPostSprint set to true
  if (isFinished && !isGameOver) {
    return (
      <CertificateModal
        scenarioTitle={scenario.title}
        roleKey={roleKey}
        record={{
          score: finalScore,
          healthStatus: finalMetrics.healthLabel,
          moraleStatus: finalMetrics.moraleLabel,
          warnings,
        }}
        isPostSprint={true}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="runner-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="runner-modal-shell rounded-2xl max-w-3xl w-full h-[90vh] flex flex-col overflow-hidden my-auto">

        {/* Header */}
        {!isFinished && (
          <div className="runner-header p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <span className="runner-role-badge text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                  {roleKey} Mode
                </span>
                <h3 className="runner-title font-extrabold text-base mt-1">{scenario.title}</h3>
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
                  <span>{scenario.timeLimitMinutes || 15}:00</span>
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
        )}

        {/* Dynamic Content Body */}
        <div className="runner-body flex-1 p-4 sm:p-6 overflow-y-auto flex flex-col justify-between">
          {!isFinished ? (
            currentQuestion ? (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="runner-act-label text-xs font-extrabold tracking-wider uppercase">
                    {currentQuestion.actTitle || `ACT ${Math.ceil((currentQuestionIdx + 1) / 3)}`}
                  </span>
                  <span className="runner-q-counter text-xs font-mono">
                    Question {currentQuestionIdx + 1} of {currentQuestions.length}
                  </span>
                </div>

                <h3 className="runner-prompt text-lg md:text-xl font-bold leading-relaxed">
                  {currentQuestion.prompt}
                </h3>

                {/* Renders MCQ, Reorder Steps, or Fill in the Code */}
                <QuestionRenderer
                  question={currentQuestion}
                  value={selectedOptionForCurrent}
                  onChange={handleSelectOption}
                />
              </div>
            ) : (
              <div className="runner-empty-msg text-center py-10">
                No questions available for this role.
              </div>
            )
          ) : (
            /* GAME OVER STATE (Health Crash OR Max Anti-Cheat Violations) */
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
                  {isViolationFail
                    ? 'ASSESSMENT TERMINATED!'
                    : 'CRITICAL SYSTEM COLLAPSE!'}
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
          )}
        </div>

        {/* Footer Navigation Toolbar */}
        {!isFinished && (
          <div className="runner-footer p-4 flex justify-end items-center">
            <button
              onClick={handleNext}
              disabled={!selectedOptionForCurrent}
              className={`runner-next-btn px-6 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider flex items-center space-x-2 cursor-pointer ${
                !selectedOptionForCurrent
                  ? 'is-disabled'
                  : currentQuestionIdx + 1 === currentQuestions.length
                  ? 'is-submit'
                  : ''
              }`}
            >
              <span>
                {currentQuestionIdx + 1 === currentQuestions.length
                  ? 'Submit Assessment'
                  : 'Next Question'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}