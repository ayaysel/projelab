import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, type Auth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { isStandaloneMode } from './standalone-api.ts';

let authInstance: Auth | null = null;
let googleProviderInstance: GoogleAuthProvider | null = null;

if (!isStandaloneMode()) {
  try {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    authInstance = getAuth(app);
    googleProviderInstance = new GoogleAuthProvider();
  } catch {
    authInstance = null;
    googleProviderInstance = null;
  }
}

export const auth: Auth | null = authInstance;
export const googleAuthProvider: GoogleAuthProvider | null = googleProviderInstance;

export const signInWithGoogle = () => {
  if (!authInstance || !googleProviderInstance) {
    return Promise.reject(new Error('Google ile giriş yalnızca sunucu sürümünde aktiftir.'));
  }
  return signInWithPopup(authInstance, googleProviderInstance);
};

export const logOutFirebase = async () => {
  if (!authInstance) return;
  try {
    await signOut(authInstance);
  } catch {
    // ignore sign-out errors in offline/static mode
  }
};
