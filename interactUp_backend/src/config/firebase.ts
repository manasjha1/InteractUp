import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { env } from "./env.js";

const firebaseApp = getApps()[0] ?? initializeApp({ projectId: env.FIREBASE_PROJECT_ID });

export const firebaseAuth = getAuth(firebaseApp);
