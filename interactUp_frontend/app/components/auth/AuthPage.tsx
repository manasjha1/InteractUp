import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { getFirebaseErrorMessage, loginWithEmail, loginWithGoogle, registerWithEmail } from "../../lib/firebase";

export function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const isSignUp = mode === "sign-up";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const normalizedEmail = email.trim().toLowerCase();
    try {
      if (isSignUp) {
        await registerWithEmail(name, normalizedEmail, password);
        navigate(`/verify-email?email=${encodeURIComponent(normalizedEmail)}`, { replace: true });
      } else {
        await loginWithEmail(normalizedEmail, password);
        navigate(redirectTo?.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/dashboard", { replace: true });
      }
    } catch (caughtError) {
      const message = getFirebaseErrorMessage(caughtError);
      if (message.startsWith("Your email is not verified")) {
        navigate(`/verify-email?email=${encodeURIComponent(normalizedEmail)}`, { replace: true });
        return;
      }
      if (message.startsWith("Firebase is not configured")) {
        setError("Firebase is not configured yet. Add the project settings to the frontend environment.");
        return;
      }
      if (!isSignUp && caughtError instanceof Error && caughtError.message.includes("auth/user-not-found")) {
        setError("Account not found. Please create an account first.");
        return;
      }
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setGoogleSubmitting(true);
    try {
      await loginWithGoogle();
      navigate(redirectTo?.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/dashboard", { replace: true });
    } catch (caughtError) {
      setError(getFirebaseErrorMessage(caughtError));
    } finally {
      setGoogleSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" to="/" aria-label="InteractUp home">
          <span className="auth-brand-mark" aria-hidden="true">✦</span>
          <span>interact<span>up</span></span>
        </Link>
        <p className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
        <h1 id="auth-title">{isSignUp ? "Join InteractUp" : "Welcome back"}</h1>
        <p className="auth-description">
          {isSignUp
            ? "Create your account and start building confidence, one conversation at a time."
            : "Sign in to continue building your confidence and finding your voice."}
        </p>

        <button className="auth-google" type="button" onClick={handleGoogle} disabled={submitting || googleSubmitting}>
          <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.79 7.18l7.73 6C44.39 38.06 46.98 31.8 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.55 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.74-6c-2.15 1.45-4.9 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
          {googleSubmitting ? "Connecting…" : "Continue with Google"}
        </button>
        <div className="auth-divider"><span>or continue with email</span></div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && <>
            <label htmlFor="auth-name">Full name</label>
            <input id="auth-name" name="name" type="text" autoComplete="name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
          </>}
          <label htmlFor="auth-email">Email address</label>
          <input id="auth-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          <label htmlFor="auth-password">Password</label>
          <input id="auth-password" name="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} minLength={isSignUp ? 12 : undefined} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignUp ? "At least 12 characters" : "Enter your password"} />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={submitting || googleSubmitting}>
            {submitting ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {isSignUp ? "Already have an account? " : "New to InteractUp? "}
          <Link to={isSignUp ? "/login" : "/register"}>{isSignUp ? "Sign in" : "Create an account"}</Link>
        </p>
      </section>
    </main>
  );
}
