import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDiFGo9eBqvtXD9few7ozqiZste9bgKM_o",
  authDomain: "green-corridor-97aaa.firebaseapp.com",
  projectId: "green-corridor-97aaa",
  storageBucket: "green-corridor-97aaa.appspot.com",
  messagingSenderId: "848245529265",
  appId: "1:848245529265:web:7b794ebae2c78caa3e2090"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;