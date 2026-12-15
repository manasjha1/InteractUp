import { getApp, getApps, initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

function getFirebaseApp() {
  const missing = [
    ["VITE_FIREBASE_API_KEY", firebaseConfig.apiKey],
    ["VITE_FIREBASE_AUTH_DOMAIN", firebaseConfig.authDomain],
    ["VITE_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
    ["VITE_FIREBASE_STORAGE_BUCKET", firebaseConfig.storageBucket],
    ["VITE_FIREBASE_MESSAGING_SENDER_ID", firebaseConfig.messagingSenderId],
    ["VITE_FIREBASE_APP_ID", firebaseConfig.appId],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    throw new Error(
      `Firebase is not configured. Missing frontend environment variables: ${missing.join(", ")}`,
    );
  }
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseApp());
}

export function getFirebaseStorage() {
  return getStorage(getFirebaseApp());
}

const API_BASE = (
  import.meta.env.VITE_API_URL || "https://interactup-k481.onrender.com/api/v1"
).replace(/\/$/, "");

async function backendRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error("auth/invalid-credential");
  headers.set("Authorization", `Bearer ${await user.getIdToken()}`);
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });
  const result = await response.json().catch(() => null) as {
    success?: boolean;
    data?: T;
    message?: string;
  } | null;
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "The database request could not be completed");
  }
  return result.data as T;
}

function verificationActionSettings(email: string) {
  return {
    url: `${window.location.origin}${import.meta.env.BASE_URL}login?email=${encodeURIComponent(email)}&verified=1`,
  };
}

export async function ensureUserProfile(user: User, name?: string) {
  const displayName = name?.trim() || user.displayName || user.email?.split("@")[0] || "Member";
  await backendRequest("/me", {
    method: "PUT",
    body: JSON.stringify({ name: displayName, ...(user.photoURL ? { photoURL: user.photoURL } : {}) }),
  });
}

export async function registerWithEmail(name: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(getFirebaseAuth(), email.trim().toLowerCase(), password);
  await updateProfile(credential.user, { displayName: name.trim() });
  try {
    await sendEmailVerification(credential.user, verificationActionSettings(credential.user.email ?? email));
  } finally {
    await signOut(getFirebaseAuth());
  }
}

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email.trim().toLowerCase(), password);
  if (!credential.user.emailVerified) {
    try {
      await sendEmailVerification(credential.user, verificationActionSettings(credential.user.email ?? email));
    } finally {
      await signOut(getFirebaseAuth());
    }
    throw new Error("auth/email-not-verified");
  }
  await ensureUserProfile(credential.user).catch(() => undefined);
}

export async function loginWithGoogle() {
  const credential = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
  if (!credential.user.emailVerified) {
    await signOut(getFirebaseAuth());
    throw new Error("auth/email-not-verified");
  }
  await ensureUserProfile(credential.user).catch(() => undefined);
}

export async function logout() {
  await signOut(getFirebaseAuth());
}

export async function saveCircleMatch(uid: string, answers: Record<string, string>) {
  void uid;
  await backendRequest("/circle-match", { method: "PUT", body: JSON.stringify(answers) });
}

export async function getCircleMatch(uid: string) {
  void uid;
  return backendRequest<Record<string, string> | null>("/circle-match");
}

export async function savePracticeSession(input: {
  uid: string;
  promptId: string;
  prompt: string;
  durationSeconds: number;
  transcript: string;
  fluency: number;
  relevance: number;
  wordsPerMinute: number;
  fillerCount: number;
}) {
  const { uid, ...session } = input;
  void uid;
  await backendRequest("/practice-sessions", { method: "POST", body: JSON.stringify(session) });
}

export async function getPracticeSummary(uid: string) {
  void uid;
  return backendRequest<{ totalSessions: number; sessionsThisWeek: number; activeDays: number }>("/practice-sessions/summary");
}

export type UserActivityType = "visit" | "link_click" | "practice_session" | "circle_match" | "event_participation";
export type StreakSummary = {
  today: string;
  timeZone: string;
  currentStreak: number;
  activeDays: number;
  week: { date: string; active: boolean; today: boolean }[];
  todayActivities: { id: string; type: UserActivityType; description: string; targetUrl: string | null; createdAt: string }[];
};

function getLocalTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export async function logUserActivity(
  uid: string,
  activity: { type: UserActivityType; description: string; targetUrl?: string },
) {
  void uid;
  await backendRequest("/activities", {
    method: "POST",
    body: JSON.stringify({ ...activity, timeZone: getLocalTimeZone() }),
  });
}

export async function getStreakSummary(uid: string) {
  void uid;
  return backendRequest<StreakSummary>(`/activities/streak?timeZone=${encodeURIComponent(getLocalTimeZone())}`);
}

export async function getMemberProfile(uid: string) {
  void uid;
  return backendRequest<Record<string, unknown>>("/me");
}

export type AnnouncementStatus = "active" | "live" | "ongoing" | "closed";
export type AnnouncementPublicationStatus = "draft" | "published";

export const announcementStatusLabels: Record<AnnouncementStatus, string> = {
  active: "Active",
  live: "Live",
  ongoing: "Ongoing",
  closed: "closed",
};

export type Announcement = {
  id: string;
  title: string;
  slug: string;
  details: string;
  softSkillFocus: string;
  status: AnnouncementStatus;
  publicationStatus?: AnnouncementPublicationStatus;
  actionLabel: string | null;
  actionUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AnnouncementInput = {
  title: string;
  details: string;
  softSkillFocus: string;
  status: AnnouncementStatus;
  publicationStatus: AnnouncementPublicationStatus;
  actionLabel: string;
  actionUrl: string;
};

export function getAnnouncements() {
  return backendRequest<Announcement[]>("/announcements");
}

export function getAnnouncement(slug: string) {
  return backendRequest<Announcement>(`/announcements/${encodeURIComponent(slug)}`);
}

export function getAdminAnnouncements() {
  return backendRequest<Announcement[]>("/admin/announcements");
}

export function createAnnouncement(input: AnnouncementInput) {
  return backendRequest<Announcement>("/admin/announcements", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateAnnouncement(id: string, input: AnnouncementInput) {
  return backendRequest<Announcement>(`/admin/announcements/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function uploadProfilePhoto(uid: string, file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose an image smaller than 5 MB.");
  const photoRef = ref(getFirebaseStorage(), `users/${uid}/avatar`);
  await uploadBytes(photoRef, file, { contentType: file.type });
  const photoURL = await getDownloadURL(photoRef);
  await backendRequest("/me", { method: "PUT", body: JSON.stringify({ photoURL }) });
  return photoURL;
}

export function getFirebaseErrorMessage(error: unknown) {
  const code = error instanceof Error ? error.message : "";
  if (code.includes("auth/email-not-verified")) return "Your email is not verified. We sent you a new verification link.";
  if (code.includes("auth/email-already-in-use")) return "User already exists. Please sign in";
  if (code.includes("auth/invalid-credential") || code.includes("auth/wrong-password") || code.includes("auth/user-not-found")) return "Email or password is incorrect";
  if (code.includes("auth/weak-password")) return "Choose a stronger password (at least 12 characters).";
  if (code.includes("auth/invalid-email")) return "Enter a valid email address.";
  if (code.includes("auth/popup-closed-by-user")) return "Google sign-in was closed before it finished.";
  if (code.includes("auth/unauthorized-domain")) return "This domain is not authorized for Firebase sign-in.";
  if (code.includes("auth/operation-not-allowed")) return "Enable this sign-in method in Firebase Authentication settings.";
  if (code.includes("auth/network-request-failed")) return "Network error. Check your connection and try again.";
  if (code.includes("Firebase is not configured")) return code;
  if (code && !code.startsWith("auth/")) return code;
  return "We couldn't complete that request. Please try again.";
}

