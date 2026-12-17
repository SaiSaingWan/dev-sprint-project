// src/utils/scoreUtils.js

export function moraleLabelToScore(moraleStatus = '') {
  const upper = String(moraleStatus).toUpperCase();
  if (upper.includes('CONFIDENT')) return 100;
  if (upper.includes('ANXIOUS')) return 60;
  if (upper.includes('PANICKED')) return 20;
  return 50; // fallback
}

export function extractHealthScore(healthStatus = '') {
  const match = String(healthStatus).match(/(\d+)/);
  if (!match) return 0;
  return Math.max(0, Math.min(100, Number(match[1])));
}

/**
 * Combines Health (0-100) and Morale (mapped 0-100) into a single median/average score (0-100)
 * and returns the pass/fail state and color theme key.
 */
export function calculateFinalSprintScore(healthStatus, moraleStatus) {
  const healthScore = extractHealthScore(healthStatus);
  const moraleScore = moraleLabelToScore(moraleStatus);

  // Median of two numbers is (a + b) / 2
  const finalScore = Math.round((healthScore + moraleScore) / 2);

  let status = 'PASS';
  let theme = 'green'; // > 80
  if (finalScore < 50) {
    status = 'FAIL';
    theme = 'red';
  } else if (finalScore <= 80) {
    status = 'PASS';
    theme = 'amber';
  }

  return {
    healthScore,
    moraleScore,
    finalScore,
    passed: finalScore >= 50,
    status,
    theme, // 'red' | 'amber' | 'green'
  };
}