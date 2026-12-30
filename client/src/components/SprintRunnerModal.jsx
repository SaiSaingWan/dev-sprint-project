import { useState, useEffect } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { auth } from '../config/firebase';
import { recordSprintAttempt, getOrCreateUserProfile } from '../services/userService';
import CertificateModal from './CertificateModal';
import QuestionRenderer from './questions/QuestionRenderer';
import SprintMascotReaction from './SprintMascotReaction';
import SprintHeader from './sprint/SprintHeader';
import SprintGameOver from './sprint/SprintGameOver';
import { calculateFinalSprintScore } from '../utils/scoreUtils';
import { calculateMetrics } from '../utils/sprintMetrics';
import { useAntiCheat } from '../hooks/useAntiCheat';
import '../styles/SprintRunnerModal.css';

export default function SprintRunnerModal({ scenario, roleKey, onClose }) {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isAnswerLocked, setIsAnswerLocked] = useState(false);
  const [showWarningPopup, setShowWarningPopup] = useState(false);

  const [isFinished, setIsFinished] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isViolationFail, setIsViolationFail] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [userProfile, setUserProfile] = useState(null);

  const currentQuestions = scenario?.roles?.[roleKey]?.questions || [];
  const currentQuestion = currentQuestions[currentQuestionIdx];
  const selectedOptionForCurrent = selectedAnswers[currentQuestionIdx];

  const activeUserId = auth.currentUser?.uid;

  useEffect(() => {
    if (!activeUserId) return;
    getOrCreateUserProfile(activeUserId)
      .then((profile) => setUserProfile(profile))
      .catch((err) => console.error('Failed to load user profile:', err));
  }, [activeUserId]);

  const saveFailedAttempt = async (failReason, metrics, warningCount) => {
    if (!activeUserId) {
      console.error('No signed-in user found — cannot save failed attempt.');
      return;
    }
    try {
      await recordSprintAttempt({
        userId: activeUserId,
        scenarioId: scenario.id || scenario.firestoreId,
        scenarioTitle: scenario.title,
        role: roleKey,
        score: 0,
        healthStatus: metrics.healthLabel,
        moraleStatus: metrics.moraleLabel,
        warnings: warningCount,
        status: 'failed',
        failReason,
      });
    } catch (err) {
      console.error('Failed to save failed attempt to Firestore:', err);
    }
  };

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

      const metrics = calculateMetrics(selectedAnswers, currentQuestionIdx + 1);
      saveFailedAttempt('focus_violation', metrics, 3);
    },
  });

  const { healthLabel: currentHealth, moraleLabel: currentMorale } = calculateMetrics(
    selectedAnswers,
    isAnswerLocked ? currentQuestionIdx + 1 : currentQuestionIdx
  );
  const finalMetrics = calculateMetrics(selectedAnswers, currentQuestions.length);

  const handleSelectOption = (option) => {
    if (isAnswerLocked) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIdx]: option,
    }));
  };

  const handleAction = async () => {
    if (!isAnswerLocked) {
      setIsAnswerLocked(true);
      if (selectedOptionForCurrent && selectedOptionForCurrent.points < 8) {
        setShowWarningPopup(true);
      }
      return;
    }

    setShowWarningPopup(false);
    const nextMetrics = calculateMetrics(selectedAnswers, currentQuestionIdx + 1);

    if (nextMetrics.healthHP === 0) {
      setIsGameOver(true);
      setIsFinished(true);
      exitFullscreen();
      await saveFailedAttempt('health_crash', nextMetrics, warnings);
      return;
    }

    if (currentQuestionIdx + 1 < currentQuestions.length) {
      setIsAnswerLocked(false);
      setCurrentQuestionIdx((prev) => prev + 1);
      return;
    }

    const { finalScore: combinedScore } = calculateFinalSprintScore(
      nextMetrics.healthLabel,
      nextMetrics.moraleLabel
    );

    setFinalScore(combinedScore);
    setIsFinished(true);
    exitFullscreen();

    if (!activeUserId) {
      console.error('No signed-in user found — cannot save passed attempt.');
      return;
    }

    try {
      await recordSprintAttempt({
        userId: activeUserId,
        scenarioId: scenario.id || scenario.firestoreId,
        scenarioTitle: scenario.title,
        role: roleKey,
        score: combinedScore,
        healthStatus: nextMetrics.healthLabel,
        moraleStatus: nextMetrics.moraleLabel,
        warnings,
        status: 'passed',
        failReason: null,
      });
    } catch (err) {
      console.error('Failed to save attempt to Firestore:', err);
    }
  };

  if (isFinished && !isGameOver) {
    return (
      <CertificateModal
        scenarioTitle={scenario.title}
        roleKey={roleKey}
        userProfile={userProfile}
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
        {!isFinished && (
          <SprintHeader
            roleKey={roleKey}
            title={scenario.title}
            timeLimitMinutes={scenario.timeLimitMinutes}
            isFullscreen={isFullscreen}
            enterFullscreen={enterFullscreen}
            warnings={warnings}
            maxWarnings={maxWarnings}
            lastViolation={lastViolation}
            clearLastViolation={clearLastViolation}
            currentHealth={currentHealth}
            currentMorale={currentMorale}
          />
        )}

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

                <div className={isAnswerLocked ? 'pointer-events-none opacity-80' : ''}>
                  <QuestionRenderer
                    question={currentQuestion}
                    value={selectedOptionForCurrent}
                    onChange={handleSelectOption}
                  />
                </div>
              </div>
            ) : (
              <div className="runner-empty-msg text-center py-10">
                No questions available for this role.
              </div>
            )
          ) : (
            <SprintGameOver
              isViolationFail={isViolationFail}
              maxWarnings={maxWarnings}
              onClose={onClose}
            />
          )}
        </div>

        {!isFinished && (
          <div className="runner-footer p-4 flex justify-end items-center">
            <button
              onClick={handleAction}
              disabled={!selectedOptionForCurrent}
              className={`runner-next-btn px-6 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider flex items-center space-x-2 cursor-pointer ${
                !selectedOptionForCurrent
                  ? 'is-disabled'
                  : isAnswerLocked && currentQuestionIdx + 1 === currentQuestions.length
                  ? 'is-submit'
                  : ''
              }`}
            >
              <span>
                {!isAnswerLocked
                  ? 'Confirm Answer'
                  : currentQuestionIdx + 1 === currentQuestions.length
                  ? 'Submit Assessment'
                  : 'Next Question'}
              </span>
              {!isAnswerLocked ? (
                <Check className="w-4 h-4" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
            </button>
          </div>
        )}
      </div>

      <SprintMascotReaction
        visible={showWarningPopup}
        points={selectedOptionForCurrent?.points ?? null}
        customMessage={selectedOptionForCurrent?.feedback}
        onClose={() => setShowWarningPopup(false)}
      />
    </div>
  );
}