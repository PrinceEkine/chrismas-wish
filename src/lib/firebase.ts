import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocFromServer,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OWNER_EMAIL = 'princedagogoekine@gmail.com';
export const WISH_NAME_MAX = 80;
export const WISH_TEXT_MAX = 280;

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
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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

void testConnection();

export interface CollectedWish {
  id: string;
  visitorName: string;
  wishText: string;
  createdAt: Date | null;
}

function generateSafeId(): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  return `wish_${random}`.slice(0, 64);
}

export async function submitWishToFirestore(
  rawVisitorName: string,
  rawWishText: string
): Promise<string> {
  const visitorName = (rawVisitorName || 'Guest').trim().slice(0, WISH_NAME_MAX) || 'Guest';
  const wishText = rawWishText.trim().slice(0, WISH_TEXT_MAX);
  if (!wishText) {
    throw new Error('Wish text cannot be empty.');
  }

  const wishId = generateSafeId();
  const path = `wishes/${wishId}`;
  try {
    await setDoc(doc(db, 'wishes', wishId), {
      visitorName,
      wishText,
      createdAt: serverTimestamp(),
    });
    return wishId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function isVerifiedOwner(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase() && user.emailVerified
  );
}

export async function signInOwnerWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutOwner(): Promise<void> {
  await signOut(auth);
}

export async function fetchCollectedWishes(): Promise<CollectedWish[]> {
  const path = 'wishes';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((snap) => {
      const data = snap.data();
      const ts = data.createdAt;
      return {
        id: snap.id,
        visitorName: typeof data.visitorName === 'string' ? data.visitorName : 'Guest',
        wishText: typeof data.wishText === 'string' ? data.wishText : '',
        createdAt: ts instanceof Timestamp ? ts.toDate() : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCollectedWish(wishId: string): Promise<void> {
  const path = `wishes/${wishId}`;
  try {
    await deleteDoc(doc(db, 'wishes', wishId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
