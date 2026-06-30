import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  setDoc,
  doc, 
  updateDoc, 
  increment,
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { CivicIssue } from '../types';
import { INITIAL_ISSUES, RECENT_NOTICES } from '../data';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {}, // No active authentication in this pilot build
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const firebaseConfig = {
  projectId: "radiant-depth-d09p9",
  appId: "1:563644062327:web:7cca1ba7237d99c0210472",
  apiKey: "AIzaSyAU9W7HPku1Pded7ShbdnXAOTRO2SP4DfY",
  authDomain: "radiant-depth-d09p9.firebaseapp.com",
  storageBucket: "radiant-depth-d09p9.firebasestorage.app",
  messagingSenderId: "563644062327"
};

const app = initializeApp(firebaseConfig);
// CRITICAL: We must specify the exact custom firestore databaseId
export const db = getFirestore(app, "ai-studio-wero-9dfc5ff4-f401-4e78-a804-24ed6cdc337e");

// Seed the DB with default issues and notices if empty
export async function seedDatabaseIfEmpty() {
  try {
    const issuesCol = collection(db, 'issues');
    let issuesSnapshot;
    try {
      issuesSnapshot = await getDocs(issuesCol);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'issues');
      return;
    }
    
    if (issuesSnapshot.empty) {
      console.log('Seeding initial issues into Firestore...');
      for (const issue of INITIAL_ISSUES) {
        // Use issue.id as document ID so we avoid duplicates
        try {
          await setDoc(doc(db, 'issues', issue.id), issue);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `issues/${issue.id}`);
        }
      }
    }

    const noticesCol = collection(db, 'notices');
    let noticesSnapshot;
    try {
      noticesSnapshot = await getDocs(noticesCol);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'notices');
      return;
    }

    if (noticesSnapshot.empty) {
      console.log('Seeding initial notices into Firestore...');
      for (const notice of RECENT_NOTICES) {
        try {
          await setDoc(doc(db, 'notices', notice.id), notice);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `notices/${notice.id}`);
        }
      }
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// Fetch all issues from Firestore
export async function fetchAllIssues(): Promise<CivicIssue[]> {
  const path = 'issues';
  try {
    const issuesCol = collection(db, path);
    const issuesSnapshot = await getDocs(issuesCol);
    const issuesList: CivicIssue[] = [];
    
    issuesSnapshot.forEach((doc) => {
      issuesList.push(doc.data() as CivicIssue);
    });
    
    return issuesList;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Save a new issue to Firestore
export async function createIssueInFirestore(issue: CivicIssue): Promise<void> {
  const path = `issues/${issue.id}`;
  try {
    await setDoc(doc(db, 'issues', issue.id), issue);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Increment confirmed upvote count for an issue
export async function upvoteIssueInFirestore(issueId: string): Promise<number> {
  const path = `issues/${issueId}`;
  try {
    const issueRef = doc(db, 'issues', issueId);
    const docSnap = await getDoc(issueRef);
    if (docSnap.exists()) {
      const currentCount = docSnap.data().confirmedCount || 0;
      const newCount = currentCount + 1;
      await updateDoc(issueRef, {
        confirmedCount: newCount
      });
      return newCount;
    }
    return 1;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return 1;
  }
}

// Fetch notices from Firestore
export async function fetchAllNotices() {
  const path = 'notices';
  try {
    const noticesCol = collection(db, path);
    const noticesSnapshot = await getDocs(noticesCol);
    const noticesList: any[] = [];
    
    noticesSnapshot.forEach((doc) => {
      noticesList.push(doc.data());
    });
    
    return noticesList;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Add a resolution update to an issue in Firestore
export async function addIssueUpdateInFirestore(
  issueId: string, 
  update: any, 
  newStatus: string
): Promise<void> {
  const path = `issues/${issueId}`;
  try {
    const issueRef = doc(db, 'issues', issueId);
    const docSnap = await getDoc(issueRef);
    if (docSnap.exists()) {
      const existingData = docSnap.data();
      const existingUpdates = existingData.updates || [];
      const updatedList = [...existingUpdates, update];
      await updateDoc(issueRef, {
        status: newStatus,
        updates: updatedList
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Create a new public notice in Firestore
export async function createNoticeInFirestore(notice: any): Promise<void> {
  const path = `notices/${notice.id}`;
  try {
    await setDoc(doc(db, 'notices', notice.id), notice);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Update an existing public notice in Firestore
export async function updateNoticeInFirestore(noticeId: string, updatedFields: any): Promise<void> {
  const path = `notices/${noticeId}`;
  try {
    await updateDoc(doc(db, 'notices', noticeId), updatedFields);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Delete an existing public notice from Firestore
export async function deleteNoticeInFirestore(noticeId: string): Promise<void> {
  const path = `notices/${noticeId}`;
  try {
    await deleteDoc(doc(db, 'notices', noticeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Google Workspace OAuth & Authentication Integration ---
export const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive.file');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else {
        // Fallback or session state
        if (onAuthSuccess && cachedAccessToken) {
          onAuthSuccess(user, cachedAccessToken);
        } else if (onAuthFailure) {
          onAuthFailure();
        }
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    if (error.code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in cancelled. Please complete the Google sign-in popup to continue.');
    }
    if (error.message && error.message.includes('Firebase:')) {
       throw new Error(error.message.replace(/Firebase:\s*(Error\s*)?(\([^)]+\))?\s*-?\s*/i, '').trim() || 'Authentication failed. Please try again.');
    }
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};
