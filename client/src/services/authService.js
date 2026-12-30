import { signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../config/firebase';

const ALLOWED_DOMAIN = '@lamduan.mfu.ac.th';

function isAllowedEmail(email = '') {
  return email.toLowerCase().endsWith(ALLOWED_DOMAIN);
}

// Ensure the user has a profile document in Firestore
async function ensureUserProfile(user) {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const generatedId = `DEV-${Math.floor(10000 + Math.random() * 90000)}`;

    await setDoc(userRef, {
      uid: user.uid,
      displayName: user.displayName || 'DevSprint Player',
      email: user.email,
      photoURL: user.photoURL || '',
      studentId: generatedId,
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
    });
  }
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  if (!isAllowedEmail(cred.user.email)) {
    await signOut(auth);
    throw new Error(`Please sign in with your ${ALLOWED_DOMAIN} Google account.`);
  }
  await ensureUserProfile(cred.user);
  return cred.user;
}

export async function logOut() {
  await signOut(auth);
}