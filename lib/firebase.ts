// Import the functions you need from the SDKs you need
import {initializeApp} from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth";
import {getFirestore, doc, collection, CollectionReference, DocumentReference, DocumentData} from "firebase/firestore";
import {getStorage} from "firebase/storage";
import {ref as storageRef} from 'firebase/storage';

// Your web app's Firebase configuration
// Use process.env to access variables from .env.local
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

// Firestore collection references
const usersRef = (uid: string) => doc(db, 'users', uid);
const linksColRef = (uid: string): CollectionReference<DocumentData> => collection(db, 'users', uid, 'links');
const linkDocRef = (uid: string, linkId: string): DocumentReference<DocumentData> => doc(db, 'users', uid, 'links', linkId);
const publicProfilesRef = (slug: string) => doc(db, 'publicProfiles', slug);

// Storage references
const profileImagesRef = (uid: string) => storageRef(storage, `profile-images/${uid}`);
const customFaviconsRef = (uid: string, linkId: string) =>
  storageRef(storage, `custom-favicons/${uid}/${linkId}`);

// You might want to export app and auth for use elsewhere
export {
  app,
  auth,
  db,
  storage,
  googleProvider,
  usersRef,
  linksColRef,
  linkDocRef,
  publicProfilesRef,
  profileImagesRef,
  customFaviconsRef,
};

