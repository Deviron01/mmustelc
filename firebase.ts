import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */
export const auth = getAuth();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const rawErrorMessage = error instanceof Error ? error.message : String(error);
  const detailedError = rawErrorMessage === 'Missing or insufficient permissions.'
    ? `Firebase Security Restriction: Missing or insufficient permissions. Operation [${operationType.toUpperCase()}] failed at document/collection path "${path || 'unknown'}". Active Session Email: ${auth.currentUser?.email || 'Guest (Not Logged In)'}.`
    : rawErrorMessage;

  const errInfo: FirestoreErrorInfo = {
    error: detailedError,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  
  console.error('Firestore Error Detailed: ', JSON.stringify(errInfo));

  // Dispatch live custom event so that user interfaces anywhere in the app can catch and report it beautifully!
  if (typeof window !== 'undefined') {
    const customEvent = new CustomEvent('firestore_error_broadcast', {
      detail: {
        message: detailedError,
        operationType,
        path,
        email: auth.currentUser?.email || 'Guest'
      }
    });
    window.dispatchEvent(customEvent);
  }

  throw new Error(detailedError);
}
