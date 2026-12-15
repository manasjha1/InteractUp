import { useEffect, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowUpRight, BookOpen, Camera, Flame, UsersRound } from "lucide-react";
import { Navbar } from "../components/layout/Navbar";
import { getFirebaseErrorMessage, getMemberProfile, getPracticeSummary, logout, uploadProfilePhoto } from "../lib/firebase";
import { useFirebaseAuth } from "../lib/useFirebaseAuth";

type PracticeSummary = { totalSessions: number; sessionsThisWeek: number; activeDays: number };

export function meta() {
  return [{ title: "Dashboard — InteractUp" }];
}

export default function Dashboard() {
  const { user, loading, error: authError } = useFirebaseAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [summary, setSummary] = useState<PracticeSummary>({ totalSessions: 0, sessionsThisWeek: 0, activeDays: 0 });
  const [photoURL, setPhotoURL] = useState<string | null>(null);
  const [canManageAnnouncements, setCanManageAnnouncements] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/login", { replace: true });
  }, [loading, navigate, user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void Promise.all([getPracticeSummary(user.uid), getMemberProfile(user.uid)])
      .then(([practice, profile]) => {
        if (!active) return;
        setSummary(practice);
        setPhotoURL((profile?.photoURL as string | null) ?? user.photoURL);
        setCanManageAnnouncements(
          profile?.role === "admin" || profile?.role === "super_admin",
        );
      })
      .catch(() => { if (active) setDashboardError("We couldn't load your saved progress. Check your API and MySQL connection."); });
    return () => { active = false; };
  }, [user]);

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file || !user) return;
    setDashboardError(null);
    setUploading(true);
    try { setPhotoURL(await uploadProfilePhoto(user.uid, file)); }
    catch (caughtError) { setDashboardError(getFirebaseErrorMessage(caughtError)); }
    finally { setUploading(false); event.currentTarget.value = ""; }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try { await logout(); navigate("/login", { replace: true }); }
    catch { setDashboardError("We couldn't log you out. Please try again."); }
    finally { setSigningOut(false); }
  }

  if (loading || !user) return <main className="dashboard-loading" aria-live="polite">Loading your dashboard…</main>;

  return (
    <>
      <Navbar />
      <main className="dashboard-page">
        <header className="dashboard-header">
          <span className="dashboard-signed-in">{user.email}</span>
          <button className="dashboard-logout" type="button" onClick={handleSignOut} disabled={signingOut}>{signingOut ? "Signing out…" : "Log out"}</button>
        </header>
        <section className="dashboard-welcome">
          <div className="dashboard-profile-row">
            <div className="dashboard-avatar-wrap">
              {photoURL ? <img className="dashboard-avatar" src={photoURL} alt="Your profile" /> : <span className="dashboard-avatar dashboard-avatar-placeholder" aria-hidden="true">{(user.displayName || user.email || "I").slice(0, 1).toUpperCase()}</span>}
              <label className="dashboard-photo-button" title="Upload profile photo">
                <Camera size={15} aria-hidden="true" />
                <input type="file" accept="image/*" onChange={handlePhoto} disabled={uploading} aria-label="Upload profile photo" />
              </label>
            </div>
            <div><p className="auth-eyebrow">YOUR INTERACTUP SPACE</p><h1>Welcome, {user.displayName?.split(" ")[0] || "there"}.</h1><p>Keep building confidence, one conversation at a time.</p></div>
          </div>
          {(dashboardError || authError) && <p className="auth-error" role="alert">{dashboardError || authError}</p>}
          {uploading && <p className="dashboard-subtle" role="status">Uploading your photo…</p>}
          <div className="dashboard-stats">
            <article className="dashboard-stat"><span><BookOpen size={17} />Practice sessions</span><strong>{summary.totalSessions}</strong><small>{summary.sessionsThisWeek} this week</small></article>
            <article className="dashboard-stat"><span><Flame size={17} />Practice days</span><strong>{summary.activeDays}</strong><small>Days with a completed session</small></article>
            <article className="dashboard-stat"><span><UsersRound size={17} />Circle Match</span><strong>Find your circle</strong><small>Set your interests and goals</small><a href="/circle-match" aria-label="Set Circle Match preferences"><ArrowUpRight size={17} /></a></article>
          </div>
          <div className="dashboard-actions">
            <a className="auth-submit" href="/booth">Practice in the Speaker Booth <ArrowUpRight size={17} /></a>
            <a className="dashboard-secondary-link" href="/streak-arena">View Streak Arena</a>
            {canManageAnnouncements && (
              <a className="dashboard-secondary-link" href="/admin/announcements">
                Manage announcements
              </a>
            )}
          </div>
          <p className="dashboard-subtle">Your progress and profile are saved to your InteractUp account.</p>
        </section>
      </main>
    </>
  );
}
