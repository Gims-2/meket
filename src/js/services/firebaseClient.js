import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../../firebase-applet-config.json';
import { ROLES } from '../config/env.js';
import { setAuthSession } from '../utils/storage.js';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Always pass firebaseConfig.firestoreDatabaseId (never default to '(default)')
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

/**
 * Structured Firestore error wrapper required for rules/permission diagnostics.
 */
export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  testConnection();
}

const ALLOWED_SELF_ROLES = new Set([ROLES.CLIENT, ROLES.FOURNISSEUR, ROLES.LIVREUR]);

function sanitizeRole(role) {
  return ALLOWED_SELF_ROLES.has(role) ? role : ROLES.CLIENT;
}

function truncateString(value, maxLen) {
  return String(value || '').trim().slice(0, maxLen);
}

function toIsoDate(timestampLike) {
  if (!timestampLike) return new Date().toISOString();
  if (typeof timestampLike.toDate === 'function') {
    return timestampLike.toDate().toISOString();
  }
  if (typeof timestampLike === 'string') return timestampLike;
  return new Date().toISOString();
}

function mapProfileToAppUser(data, fbUser) {
  const safeRole = sanitizeRole(data?.role);
  return {
    id_utilisateur: data?.uid || fbUser?.uid || '',
    uid: data?.uid || fbUser?.uid || '',
    nom: data?.nom || fbUser?.displayName || 'Utilisateur MeKET',
    email: data?.email || fbUser?.email || '',
    role: safeRole,
    telephone: data?.telephone || '',
    adresse: data?.adresse || '',
    boutique: data?.boutique || '',
    description: data?.description || '',
    zone: data?.zone || '',
    photoUrl: data?.photoUrl || fbUser?.photoURL || '',
    authProvider: 'google',
    date_inscription: toIsoDate(data?.createdAt),
  };
}

/**
 * Authentifie l'utilisateur directement avec un compte Google / Gmail via popup
 * puis charge ou initialise son profil Firestore et ouvre sa session locale.
 */
export async function signInWithGoogleAccount(options = {}) {
  const { role = ROLES.CLIENT, extraProfile = {} } = options;
  const safeRole = sanitizeRole(role);

  const credential = await signInWithPopup(auth, googleProvider);
  const fbUser = credential.user;
  if (!fbUser) {
    throw new Error('Connexion Google interrompue.');
  }

  const uid = fbUser.uid;
  const idToken = await fbUser.getIdToken();
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let profileData;
  if (snap && snap.exists()) {
    profileData = snap.data();
  } else {
    const newDoc = {
      uid,
      nom: truncateString(fbUser.displayName || fbUser.email?.split('@')[0] || 'Utilisateur MeKET', 120),
      email: truncateString(fbUser.email || '', 180),
      role: safeRole,
      telephone: truncateString(extraProfile.telephone, 40),
      adresse: truncateString(extraProfile.adresse, 240),
      boutique: safeRole === ROLES.FOURNISSEUR ? truncateString(extraProfile.boutique, 140) : '',
      description: safeRole === ROLES.FOURNISSEUR ? truncateString(extraProfile.description, 1000) : '',
      zone: safeRole === ROLES.LIVREUR ? truncateString(extraProfile.zone, 160) : '',
      photoUrl: truncateString(fbUser.photoURL || '', 500),
      authProvider: 'google',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(userRef, newDoc);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }

    profileData = {
      ...newDoc,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  const appUser = mapProfileToAppUser(profileData, fbUser);
  setAuthSession(idToken, appUser);
  return { token: idToken, user: appUser };
}

export async function getFirebaseUserProfile(uid) {
  await auth.authStateReady();
  const activeUid = auth.currentUser?.uid || uid;
  if (!activeUid || !auth.currentUser) {
    return null;
  }

  const userPath = `users/${activeUid}`;
  const userRef = doc(db, 'users', activeUid);
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!snap || !snap.exists()) {
    return null;
  }
  const appUser = mapProfileToAppUser(snap.data(), auth.currentUser);
  const idToken = await auth.currentUser.getIdToken();
  setAuthSession(idToken, appUser);
  return appUser;
}

export async function updateFirebaseUserProfile(uid, profileData = {}) {
  await auth.authStateReady();
  const activeUser = auth.currentUser;
  const activeUid = activeUser?.uid;
  if (!activeUser || !activeUid || (uid && uid !== activeUid)) {
    throw new Error('Session Google expirée. Veuillez vous reconnecter avec Gmail.');
  }

  const userPath = `users/${activeUid}`;
  const userRef = doc(db, 'users', activeUid);

  const patch = {
    updatedAt: serverTimestamp(),
  };

  if (profileData.nom !== undefined && truncateString(profileData.nom, 120)) {
    patch.nom = truncateString(profileData.nom, 120);
  }
  if (profileData.telephone !== undefined) {
    patch.telephone = truncateString(profileData.telephone, 40);
  }
  if (profileData.adresse !== undefined) {
    patch.adresse = truncateString(profileData.adresse, 240);
  }
  if (profileData.boutique !== undefined) {
    patch.boutique = truncateString(profileData.boutique, 140);
  }
  if (profileData.description !== undefined) {
    patch.description = truncateString(profileData.description, 1000);
  }
  if (profileData.zone !== undefined) {
    patch.zone = truncateString(profileData.zone, 160);
  }

  try {
    await updateDoc(userRef, patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  return getFirebaseUserProfile(activeUid);
}

export async function signOutFirebase() {
  await auth.authStateReady();
  if (auth.currentUser) {
    await signOut(auth);
  }
}
