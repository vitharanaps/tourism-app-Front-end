// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAIdhfsghUIc0-kbuYF9MqOuksXj03QxXA",
  authDomain: "journeo-3d8b1.firebaseapp.com",
  projectId: "journeo-3d8b1",
  storageBucket: "journeo-3d8b1.firebasestorage.app",
  messagingSenderId: "107164161313",
  appId: "1:107164161313:web:ce2951950898720e09da60"
};

// Initialize Firebase

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();