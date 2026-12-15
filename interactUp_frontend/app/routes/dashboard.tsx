import { useEffect, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Camera,
  Flame,
  Mic2,
  Trophy,
  UsersRound,
} from "lucide-react";
import { Navbar } from "../components/layout/Navbar";
import { AppLink } from "../components/ui/AppLink";
import {
  getFirebaseErrorMessage,
  getMemberProfile,
  getPracticeSummary,
  logout,
  uploadProfilePhoto,
} from "../lib/firebase";
import { useFirebaseAuth } from "../lib/useFirebaseAuth";

type PracticeSummary = {
  totalSessions: number;
  sessionsThisWeek: number;
  activeDays: number;
};

export function meta() {
  return [{ title: "Dashboard — InteractUp" }];
}

export default function Dashboard() {
  const { user, loading, error: authError } = useFirebaseAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [summary, setSummary] = useState<PracticeSummary>({
    totalSessions: 0,
    sessionsThisWeek: 0,
    activeDays: 0,
  });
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
      .catch(() => {
        if (active) {
          setDashboardError(
            "We couldn't load your saved progress. Check your API and MySQL connection.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || !user) return;
    setDashboardError(null);
    setUploading(true);
    try {
      setPhotoURL(await uploadProfilePhoto(user.uid, file));
    } catch (caughtError) {
      setDashboardError(getFirebaseErrorMessage(caughtError));
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setDashboardError("We couldn't log you out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  if (loading || !user) {
    return (
      <main className="member-dashboard-loading" aria-live="polite">
        Loading your dashboard…
      </main>
    );
  }

  const firstName = user.displayName?.split(" ")[0] || "there";

  return (
    <>
      <Navbar />
      <main className="member-dashboard-page">
        <div className="member-dashboard-shell">
          <header className="member-dashboard-toolbar">
            <div>
              <p className="member-dashboard-eyebrow">YOUR INTERACTUP SPACE</p>
              <span className="member-dashboard-toolbar-title">Dashboard</span>
            </div>
            <div className="member-dashboard-account">
              <span className="member-dashboard-email">{user.email}</span>
              <button
                className="member-dashboard-logout"
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out…" : "Log out"}
              </button>
            </div>
          </header>

          <section
            className="member-dashboard-welcome"
            aria-labelledby="dashboard-welcome-title"
          >
            <div className="member-dashboard-profile">
              <div className="member-dashboard-avatar-wrap">
                {photoURL ? (
                  <img
                    className="member-dashboard-avatar"
                    src={photoURL}
                    alt="Your profile"
                  />
                ) : (
                  <span
                    className="member-dashboard-avatar member-dashboard-avatar-placeholder"
                    aria-hidden="true"
                  >
                    {(user.displayName || user.email || "I")
                      .slice(0, 1)
                      .toUpperCase()}
                  </span>
                )}
                <label
                  className="member-dashboard-photo-button"
                  title="Upload profile photo"
                >
                  <Camera size={15} aria-hidden="true" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhoto}
                    disabled={uploading}
                    aria-label="Upload profile photo"
                  />
                </label>
              </div>
              <div className="member-dashboard-intro">
                <p className="member-dashboard-eyebrow">
                  A LITTLE PROGRESS ADDS UP
                </p>
                <h1 id="dashboard-welcome-title">
                  Welcome back, <span>{firstName}.</span>
                </h1>
                <p className="member-dashboard-description">
                  Keep building confidence, one conversation at a time.
                </p>
              </div>
            </div>

            <AppLink className="member-dashboard-featured-action" href="/booth">
              <span className="member-dashboard-featured-icon">
                <Mic2 size={20} aria-hidden="true" />
              </span>
              <span className="member-dashboard-featured-copy">
                <span>Ready when you are</span>
                <strong>Practice in the Speaker Booth</strong>
                <small>Start a new practice session</small>
              </span>
              <ArrowUpRight
                className="member-dashboard-featured-arrow"
                size={19}
                aria-hidden="true"
              />
            </AppLink>
          </section>

          {(dashboardError || authError) && (
            <p className="auth-error member-dashboard-error" role="alert">
              {dashboardError || authError}
            </p>
          )}
          {uploading && (
            <p className="member-dashboard-upload-status" role="status">
              Uploading your photo…
            </p>
          )}

          <section
            className="member-dashboard-section"
            aria-labelledby="dashboard-progress-title"
          >
            <div className="member-dashboard-section-heading">
              <div>
                <p className="member-dashboard-eyebrow">YOUR MOMENTUM</p>
                <h2 id="dashboard-progress-title">Progress at a glance</h2>
              </div>
              <p>Every session is a step forward.</p>
            </div>
            <div className="member-dashboard-stats">
              <article className="member-dashboard-stat">
                <div className="member-dashboard-stat-top">
                  <span>Practice sessions</span>
                  <span className="member-dashboard-stat-icon">
                    <BookOpen size={18} aria-hidden="true" />
                  </span>
                </div>
                <strong>{summary.totalSessions}</strong>
                <small>Sessions completed</small>
              </article>
              <article className="member-dashboard-stat">
                <div className="member-dashboard-stat-top">
                  <span>This week</span>
                  <span className="member-dashboard-stat-icon">
                    <CalendarDays size={18} aria-hidden="true" />
                  </span>
                </div>
                <strong>{summary.sessionsThisWeek}</strong>
                <small>Practice sessions this week</small>
              </article>
              <article className="member-dashboard-stat">
                <div className="member-dashboard-stat-top">
                  <span>Practice days</span>
                  <span className="member-dashboard-stat-icon">
                    <Flame size={18} aria-hidden="true" />
                  </span>
                </div>
                <strong>{summary.activeDays}</strong>
                <small>Days with a completed session</small>
              </article>
            </div>
          </section>

          <section
            className="member-dashboard-section member-dashboard-quick-section"
            aria-labelledby="dashboard-quick-links-title"
          >
            <div className="member-dashboard-section-heading">
              <div>
                <p className="member-dashboard-eyebrow">MAKE YOUR NEXT MOVE</p>
                <h2 id="dashboard-quick-links-title">Explore your space</h2>
              </div>
              <p>Pick a place to keep growing.</p>
            </div>
            <div className="member-dashboard-links">
              <AppLink className="member-dashboard-link-card" href="/streak-arena">
                <span className="member-dashboard-link-icon">
                  <Trophy size={19} aria-hidden="true" />
                </span>
                <span>
                  <strong>Streak Arena</strong>
                  <small>Build a steady practice habit</small>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </AppLink>
              <AppLink className="member-dashboard-link-card" href="/circle-match">
                <span className="member-dashboard-link-icon">
                  <UsersRound size={19} aria-hidden="true" />
                </span>
                <span>
                  <strong>Circle Match</strong>
                  <small>Find people who share your goals</small>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </AppLink>
              {canManageAnnouncements && (
                <AppLink
                  className="member-dashboard-link-card"
                  href="/admin/announcements"
                >
                  <span className="member-dashboard-link-icon">
                    <BookOpen size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Manage announcements</strong>
                    <small>Share news with your community</small>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </AppLink>
              )}
            </div>
          </section>

          <p className="member-dashboard-note">
            Your progress and profile are saved to your InteractUp account.
          </p>
        </div>
      </main>
    </>
  );
}
