import { Link, useSearchParams } from "react-router";

export function VerificationPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="verification-title">
        <Link className="auth-brand" to="/" aria-label="InteractUp home">
          <span className="auth-brand-mark" aria-hidden="true">✦</span>
          <span>interact<span>up</span></span>
        </Link>
        <p className="auth-eyebrow">ONE QUICK STEP</p>
        <h1 id="verification-title">Check your inbox</h1>
        <p className="auth-description verification-message">
          We have sent you a verification email to <strong>{email || "your email address"}</strong>. Please verify it and log in.
        </p>
        <p className="auth-notice">Open the Firebase verification link from your inbox. After confirming your address, return here and sign in.</p>
        <Link className="auth-submit auth-login-link" to={`/login${email ? `?email=${encodeURIComponent(email)}` : ""}`}>Login</Link>
        <p className="auth-switch">Need another verification email? Sign in with your password and we’ll send a new link.</p>
      </section>
    </main>
  );
}
