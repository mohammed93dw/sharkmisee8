'use client';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

type FirebaseServices = {
    firebaseApp: FirebaseApp | null;
    firestore: Firestore | null;
    auth: Auth | null;
    storage: FirebaseStorage | null;
}

export function initializeFirebase(): FirebaseServices {
  // Prevent server-side initialization which was causing the crash.
  if (typeof window === 'undefined') {
    return { firebaseApp: null, firestore: null, auth: null, storage: null };
  }
  
  const isConfigValid = firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId;

  if (!isConfigValid) {
    console.warn("Firebase configuration is incomplete. Firebase will not be initialized. Please check your environment variables.");
    return { firebaseApp: null, firestore: null, auth: null, storage: null };
  }

  const apps = getApps();
  let firebaseApp: FirebaseApp;

  if (!apps.length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }

  const firestore = getFirestore(firebaseApp);
  const auth = getAuth(firebaseApp);
  const storage = getStorage(firebaseApp);

  return { firebaseApp, firestore, auth, storage };
}
