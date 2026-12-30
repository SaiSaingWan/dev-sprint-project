export function calculateMetrics(selectedAnswers, upToIdx) {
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
}