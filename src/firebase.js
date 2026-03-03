import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyBmVWF7MrjZY7EZurDLHiHkIfZ4ENbiy40",
    authDomain: "circulacion-anfi-8472.firebaseapp.com",
    projectId: "circulacion-anfi-8472",
    storageBucket: "circulacion-anfi-8472.firebasestorage.app",
    messagingSenderId: "332630401392",
    appId: "1:332630401392:web:eee32e88a65c2a1241efb5",
    measurementId: ""
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
