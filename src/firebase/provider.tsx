'use client';
import {
  createContext,
  useContext,
  ReactNode,
  useMemo,
} from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth } from 'firebase/auth';
import { FirebaseStorage } from 'firebase/storage';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

type FirebaseContextValue = {
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
};

const FirebaseContext = createContext<FirebaseContextValue>({
  firebaseApp: null,
  firestore: null,
  auth: null,
  storage: null,
});

type FirebaseProviderProps = {
  children: ReactNode;
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
};

export function FirebaseProvider({
  children,
  firebaseApp,
  firestore,
  auth,
  storage,
}: FirebaseProviderProps) {
  const value = useMemo(
    () => ({ firebaseApp, firestore, auth, storage }),
    [firebaseApp, firestore, auth, storage]
  );
  return (
    <FirebaseContext.Provider value={value}>
      {children}
      <FirebaseErrorListener />
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  return useContext(FirebaseContext);
}

export function useFirebaseApp() {
  const { firebaseApp } = useFirebase();
  return firebaseApp;
}

export function useFirestore() {
  const { firestore } = useFirebase();
  return firestore;
}

export function useAuth() {
  const { auth } = useFirebase();
  return auth;
}

export function useStorage() {
  const { storage } = useFirebase();
  return storage;
}
