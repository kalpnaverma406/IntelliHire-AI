import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// Verifying a Firebase ID token only needs the project id (public keys are
// fetched from Google), so no service-account file is required.
const app = getApps()[0] || initializeApp({
  projectId: process.env.FIREBASE_PROJECT_ID || "intellihire-1ff27",
});

export const firebaseAuth = getAuth(app);
