// src/firebase/config.js
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, getIdToken } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Replace with your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCaFNBVT9Ft6nw9F5dXfsCi0DTfnxdXsLQ",
  authDomain: "formora-fbf3d.firebaseapp.com",
  projectId: "formora-fbf3d",
  storageBucket: "formora-fbf3d.firebasestorage.app",
  messagingSenderId: "893281962258",
  appId: "1:893281962258:web:9b3282b2ea84d68ee20bcb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);



export default app;