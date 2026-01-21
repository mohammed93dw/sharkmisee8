'use client';
import { ReactNode, useMemo } from 'react';
import { initializeFirebase } from './init';
import { FirebaseProvider } from './provider';

type FirebaseClientProviderProps = {
  children: ReactNode;
};

export function FirebaseClientProvider({
  children,
}: FirebaseClientProviderProps) {
  const { firebaseApp, firestore, auth, storage } = useMemo(() => initializeFirebase(), []);
  
  if (!firebaseApp || !firestore || !auth) {
      console.warn("Firebase could not be initialized. Please check your configuration. Application might not work as expected.");
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseApp}
      firestore={firestore}
      auth={auth}
      storage={storage}
    >
      {children}
    </FirebaseProvider>
  );
}
