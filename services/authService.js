import {
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
} from "firebase/auth";
import { getAuthInstance } from "../lib/firebase";

export const authService = {
  onChange: (callback) => onAuthStateChanged(getAuthInstance(), callback),
  signIn: (email, password) => signInWithEmailAndPassword(getAuthInstance(), email.trim(), password),
  signUp: (email, password) => createUserWithEmailAndPassword(getAuthInstance(), email.trim(), password),
  signOut: () => signOut(getAuthInstance()),
};
