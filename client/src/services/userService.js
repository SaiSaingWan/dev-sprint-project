import { db } from '../config/firebase';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  increment,
  serverTimestamp,
} from 'firebase/firestore';

/**
 * Fetch or initialize default user profile
 */
export async function getOrCreateUserProfile(userId = 'user_test_client') {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return { id: userSnap.id, ...userSnap.data() };
  } else {
    const newProfile = {
      uid: userId,
      displayName: 'Alex Developer',
      email: 'alex.dev@example.com',
      studentId: 'DEV-88492',
      role: 'user',
      totalExp: 0,
      roleExp: {
        QA: 0,
        Tester: 0,
        PM: 0,
      },
      highScores: {},
      failCounts: {},
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, newProfile);
    return { id: userId, ...newProfile };
  }
}

/**
 * Record a sprint attempt (passed or failed) and update EXP / High Scores / Fail Counts
 */
export async function recordSprintAttempt({
  userId = 'user_test_client',
  scenarioId,
  scenarioTitle,
  role,
  score = 0,
  healthStatus,
  moraleStatus,
  warnings = 0,
  status = 'passed', // 'passed' | 'failed'
  failReason = null, // null | 'health_crash' | 'focus_violation'
}) {
  const userRef = doc(db, 'users', userId);
  let userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await getOrCreateUserProfile(userId);
    userSnap = await getDoc(userRef);
  }

  const userData = userSnap.data();
  const scoreKey = `${scenarioId}_${role}`;
  const attemptsRef = collection(db, 'users', userId, 'attempts');

  // Failed attempt: increment failCounts, do NOT award EXP or overwrite highScores
  if (status === 'failed') {
    await updateDoc(userRef, {
      [`failCounts.${scoreKey}`]: increment(1),
      updatedAt: serverTimestamp(),
    });

    await addDoc(attemptsRef, {
      scenarioId,
      scenarioTitle,
      role,
      score: 0,
      expDelta: 0,
      healthStatus,
      moraleStatus,
      warnings,
      status: 'failed',
      failReason,
      completedAt: serverTimestamp(),
    });

    return {
      expDelta: 0,
      newTotalExp: userData.totalExp || 0,
      newRoleExp: userData.roleExp?.[role] || 0,
      newHighScore: userData.highScores?.[scoreKey] || 0,
      newFailCount: (userData.failCounts?.[scoreKey] || 0) + 1,
    };
  }

  // Passed attempt: calculate EXP delta and update highScores
  const previousHighScore = userData.highScores?.[scoreKey] || 0;
  const expDelta = Math.max(0, score - previousHighScore);

  const updatedTotalExp = (userData.totalExp || 0) + expDelta;
  const updatedRoleExp = {
    ...userData.roleExp,
    [role]: (userData.roleExp?.[role] || 0) + expDelta,
  };
  const updatedHighScores = {
    ...userData.highScores,
    [scoreKey]: Math.max(previousHighScore, score),
  };

  await updateDoc(userRef, {
    totalExp: updatedTotalExp,
    roleExp: updatedRoleExp,
    highScores: updatedHighScores,
    updatedAt: serverTimestamp(),
  });

  await addDoc(attemptsRef, {
    scenarioId,
    scenarioTitle,
    role,
    score,
    previousHighScore,
    expDelta,
    healthStatus,
    moraleStatus,
    warnings,
    status: 'passed',
    failReason: null,
    completedAt: serverTimestamp(),
  });

  return {
    expDelta,
    newTotalExp: updatedTotalExp,
    newRoleExp: updatedRoleExp[role],
    newHighScore: updatedHighScores[scoreKey],
  };
}