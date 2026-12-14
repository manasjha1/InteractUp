import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "./firebase";

export function useFirebaseAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      return onAuthStateChanged(getFirebaseAuth(), (currentUser) => {
        if (currentUser && currentUser.emailVerified) setUser(currentUser);
        else setUser(null);
        setLoading(false);
        setError(null);
      }, () => {
        setUser(null);
        setLoading(false);
        setError("Could not connect to Firebase Authentication.");
      });
    } catch (caughtError) {
      setUser(null);
      setLoading(false);
      setError(caughtError instanceof Error ? caughtError.message : "Firebase is not configured.");
    }
  }, []);

  return { user, loading, error };
}
