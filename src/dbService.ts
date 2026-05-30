/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch, 
  serverTimestamp, 
  query, 
  where,
  getDocsFromServer
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser 
} from 'firebase/auth';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { UserProfile, VideoCampaign, CompletedWatch, AdminProfile } from './types';

const googleProvider = new GoogleAuthProvider();

// Google Auth sign in
export async function signInWithGoogle(): Promise<FirebaseUser> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Auth Sign-In Error: ", error);
    throw error;
  }
}

// Auth sign out
export async function signOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Auth Sign-Out Error: ", error);
    throw error;
  }
}

// Get or Create user profile in Firestore
export async function syncUserProfile(firebaseUser: FirebaseUser): Promise<UserProfile> {
  const userDocRef = doc(db, 'users', firebaseUser.uid);
  try {
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    } else {
      const isBootstrapper = firebaseUser.email === 'samwicks5740@gmail.com';
      const newUser: UserProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || 'Anonymous User',
        photoURL: firebaseUser.photoURL || '',
        walletBalance: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastWatchedVideoId: null,
        approved: isBootstrapper,
        joinRequestStatus: isBootstrapper ? 'approved' : 'none'
      };
      await setDoc(userDocRef, newUser);
      return newUser;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
  }
}

// Submit a join request for access approval
export async function submitJoinRequest(userId: string): Promise<void> {
  const userDocRef = doc(db, 'users', userId);
  try {
    await updateDoc(userDocRef, {
      joinRequestStatus: 'pending',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

// Fetch all register users (Admin function)
export async function fetchUsers(): Promise<UserProfile[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    const usersList: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      usersList.push({ ...doc.data() } as UserProfile);
    });
    return usersList;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'users');
  }
}

// Approve or reject user requests (Admin function)
export async function updateUserApproval(userId: string, approved: boolean, status: 'pending' | 'approved' | 'rejected' | 'none'): Promise<void> {
  const userDocRef = doc(db, 'users', userId);
  try {
    await updateDoc(userDocRef, {
      approved: approved,
      joinRequestStatus: status,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

// Fetch all video campaigns
export async function fetchVideoCampaigns(): Promise<VideoCampaign[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'videos'));
    const campaigns: VideoCampaign[] = [];
    querySnapshot.forEach((doc) => {
      campaigns.push({ id: doc.id, ...doc.data() } as VideoCampaign);
    });
    return campaigns;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'videos');
  }
}

// Add a video campaign (Admin function)
export async function addVideoCampaign(campaign: Omit<VideoCampaign, 'id' | 'createdAt'>): Promise<void> {
  const videoDocId = doc(collection(db, 'videos')).id;
  const newCampaign: VideoCampaign = {
    ...campaign,
    id: videoDocId,
    createdAt: serverTimestamp()
  };
  try {
    await setDoc(doc(db, 'videos', videoDocId), newCampaign);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `videos/${videoDocId}`);
  }
}

// Update an existing video campaign (Admin function)
export async function updateVideoCampaign(videoId: string, updates: Partial<VideoCampaign>): Promise<void> {
  const videoDocRef = doc(db, 'videos', videoId);
  try {
    await updateDoc(videoDocRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `videos/${videoId}`);
  }
}

// Delete video campaign (Admin function)
export async function deleteVideoCampaign(videoId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'videos', videoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `videos/${videoId}`);
  }
}

// Fetch admin users list
export async function fetchAdmins(): Promise<AdminProfile[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'admins'));
    const adminsList: AdminProfile[] = [];
    querySnapshot.forEach((doc) => {
      adminsList.push({ uid: doc.id, ...doc.data() } as AdminProfile);
    });
    return adminsList;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'admins');
  }
}

// Add an admin user (Admin function)
export async function addAdminUser(newAdminUid: string, email: string, addedByUid: string): Promise<void> {
  const adminDocRef = doc(db, 'admins', newAdminUid);
  const newAdmin: AdminProfile = {
    uid: newAdminUid,
    email: email,
    addedBy: addedByUid,
    createdAt: serverTimestamp()
  };
  try {
    await setDoc(adminDocRef, newAdmin);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${newAdminUid}`);
  }
}

// Fetch watches completed by user
export async function fetchCompletedWatches(userId: string): Promise<string[]> {
  const completedPath = `users/${userId}/completed_watches`;
  try {
    const querySnapshot = await getDocs(collection(db, completedPath));
    const completedIds: string[] = [];
    querySnapshot.forEach((doc) => {
      completedIds.push(doc.id);
    });
    return completedIds;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, completedPath);
  }
}

// Security Check: Is email a priority bootstrapped admin or exists in admins collection
export async function checkIfAdmin(uid: string, email: string | null): Promise<boolean> {
  if (email === 'samwicks5740@gmail.com') {
    return true;
  }
  if (!uid) return false;
  try {
    const docSnap = await getDoc(doc(db, 'admins', uid));
    return docSnap.exists();
  } catch (err) {
    console.warn("Verify Admin Check Warning: ", err);
    return false;
  }
}

/**
 * ATOMIC REWARD TRANSACTION (The Atomicity Guarantee)
 * Synced write: Completed watch list created & user wallet balance updated concurrently
 */
export async function claimWatchReward(
  userId: string, 
  videoId: string, 
  rewardAmount: number, 
  currentBalance: number
): Promise<void> {
  const batch = writeBatch(db);
  const completedRef = doc(db, `users/${userId}/completed_watches/${videoId}`);
  const userRef = doc(db, 'users', userId);

  // 1. Create entry in completed watches subcollection
  batch.set(completedRef, {
    videoId,
    rewardAmount,
    completedAt: serverTimestamp()
  });

  // 2. Perform atomic increase in user profile wallet balance
  batch.update(userRef, {
    walletBalance: currentBalance + rewardAmount,
    lastWatchedVideoId: videoId,
    updatedAt: serverTimestamp()
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/completed_watches/${videoId}`);
  }
}
