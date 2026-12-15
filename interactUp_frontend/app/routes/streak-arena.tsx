import type { Route } from "./+types/streak-arena";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Check, Clock3, Copy, ExternalLink, Flame, MousePointer2, Sparkles, WandSparkles } from "lucide-react";
import { Navbar } from "../components/layout/Navbar";
import { AppLink } from "../components/ui/AppLink";
import { getPracticeSummary, getStreakSummary, type StreakSummary } from "../lib/firebase";
import { useFirebaseAuth } from "../lib/useFirebaseAuth";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Streak Arena — InteractUp" },
    {
      name: "description",
      content: "Build a steady practice habit and celebrate your progress in Streak Arena.",
    },
  ];
}

function formatActivityDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit",
  }).format(new Date(value));
}

function formatClock(value: Date) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", second: "2-digit",
  }).format(value);
}

export default function StreakArena() {
  const { user } = useFirebaseAuth();
  const [streak, setStreak] = useState<StreakSummary | null>(null);
  const [sessionsThisWeek, setSessionsThisWeek] = useState(0);
  const [clock, setClock] = useState(() => new Date());
  const [achievement, setAchievement] = useState("Completed weekly Fluency Debate Session");
  const [workDescription, setWorkDescription] = useState("");
  const [linkedinPost, setLinkedinPost] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  const achievements = [
    "Completed weekly Fluency Debate Session",
    "Unlocked verified Streak Rewards Certificate",
    "Solved a corporate case study casing challenge",
    "Shared a wellness milestone in Connect Circle",
    "Pitched a co-created startup idea at Hub",
  ];

  const generateLinkedInPost = () => {
    const description = workDescription.trim();
    if (!description) return;
    const streakLine = user && streak?.currentStreak
      ? `I’ve kept my learning streak going for ${streak.currentStreak} day${streak.currentStreak === 1 ? "" : "s"}.`
      : "";
    const practiceLine = user && sessionsThisWeek > 0
      ? `This week, I completed ${sessionsThisWeek} practice session${sessionsThisWeek === 1 ? "" : "s"} to keep building the skill.\n\n`
      : "";
    setLinkedinPost([
      `A small win in my learning journey: ${achievement}.`,
      "",
      description,
      "",
      streakLine,
      practiceLine.trimEnd(),
      "Growth comes from showing up, staying curious, and putting what you learn into practice. I’m looking forward to building on this experience and taking on the next challenge.",
      "",
      "#ContinuousLearning #PersonalGrowth #ProfessionalDevelopment",
    ].filter((line) => line.length > 0).join("\n"));
    setCopyMessage("");
  };

  const copyLinkedInPost = async () => {
    if (!linkedinPost) return;
    try {
      await navigator.clipboard.writeText(linkedinPost);
      setCopyMessage("LinkedIn post copied. It’s ready to share.");
    } catch {
      setCopyMessage("Copy wasn’t available here. Select the post and copy it manually.");
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) {
      setStreak(null);
      return;
    }
    let active = true;
    const refresh = () => {
      void Promise.all([getStreakSummary(user.uid), getPracticeSummary(user.uid)])
        .then(([summary, practice]) => {
          if (!active) return;
          setStreak(summary);
          setSessionsThisWeek(practice.sessionsThisWeek);
        })
        .catch(() => undefined);
    };
    refresh();
    const timer = window.setInterval(refresh, 15_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user]);

  const activityIcon = (type: string) => {
    if (type === "link_click") return <MousePointer2 size={16} aria-hidden="true" />;
    if (type === "practice_session") return <Flame size={16} aria-hidden="true" />;
    if (type === "event_participation") return <Sparkles size={16} aria-hidden="true" />;
    return <Check size={16} aria-hidden="true" />;
  };

  return (
    <>
      <Navbar />
      <main className="streak-arena-page">
        <div className="streak-arena-container">
          <AppLink className="circle-match-back-link" href="/">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to InteractUp
          </AppLink>

          <section className="streak-arena-content" aria-labelledby="streak-arena-title">
            <div className="streak-arena-copy">
              <p className="booth-promo-eyebrow"><Flame size={15} aria-hidden="true" /> STREAK ARENA</p>
              <h1 id="streak-arena-title">Make progress<span>one day at a time.</span></h1>
              <p>Build consistency through small daily wins. Every visit, practice, and link you explore adds to your journey.</p>
            </div>

          </section>

          <section className="streak-progress-card" aria-label="Your practice progress">
            <div><span className="streak-progress-icon"><Flame size={19} /></span><p>Current streak</p><strong>{user ? `${streak?.currentStreak ?? 0} days` : "—"}</strong></div>
            <div><span className="streak-progress-icon"><CalendarDays size={19} /></span><p>Practice sessions this week</p><strong>{user ? sessionsThisWeek : "—"}</strong></div>
            <AppLink href={user ? "/booth" : "/login"}>{user ? "Practice today" : "Sign in to track your progress"}<span aria-hidden="true">↗</span></AppLink>
          </section>

          <section className="streak-details-grid" aria-label="Your streak details">
            <div className="streak-detail-card">
              <div className="streak-detail-heading">
                <div><p className="streak-detail-eyebrow">YOUR MOMENTUM</p><h2>Seven-day check-in</h2></div>
                <span className="streak-detail-total">{streak?.activeDays ?? 0} active days</span>
              </div>
              <div className="streak-week-grid">
                {(streak?.week ?? []).map((day) => {
                  const localDate = new Date(`${day.date}T12:00:00`);
                  return <div className={`streak-day${day.active ? " is-active" : ""}${day.today ? " is-today" : ""}`} key={day.date}>
                    <span>{new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(localDate)}</span>
                    <strong>{localDate.getDate()}</strong>
                    <i aria-label={day.active ? "Activity recorded" : "No activity recorded"}>{day.active ? <Check size={15} /> : null}</i>
                  </div>;
                })}
                {!streak && Array.from({ length: 7 }, (_, index) => <div className="streak-day is-empty" key={index}><span>—</span><strong>—</strong><i /></div>)}
              </div>
              <p className="streak-week-note">{streak?.week.some((day) => day.today && day.active) ? "You checked in today. Keep the momentum going!" : "Visit or do an activity to check in today."}</p>
            </div>

            <div className="streak-detail-card streak-activity-card">
              <div className="streak-detail-heading">
                <div><p className="streak-detail-eyebrow">TODAY</p><h2>Activity timeline</h2></div>
                <span className="streak-live-clock"><Clock3 size={14} aria-hidden="true" /> Live</span>
              </div>
              <p className="streak-current-time" aria-live="off">{formatClock(clock)}</p>
              {!user ? <p className="streak-empty-activity">Sign in to see your activity.</p> : !streak ? <p className="streak-empty-activity">Loading today’s activity…</p> : streak.todayActivities.length === 0 ? <p className="streak-empty-activity">No activity yet today. Visit a page or start a practice to begin your streak.</p> : (
                <ol className="streak-activity-list">
                  {streak.todayActivities.map((activity) => <li key={activity.id}>
                    <span className="streak-activity-icon">{activityIcon(activity.type)}</span>
                    <div className="streak-activity-copy"><p>{activity.description}</p><time dateTime={activity.createdAt}>{formatActivityDate(activity.createdAt)}</time></div>
                    {activity.targetUrl ? <a href={activity.targetUrl} target="_blank" rel="noreferrer" aria-label="Open activity link"><ExternalLink size={15} /></a> : null}
                  </li>)}
                </ol>
              )}
            </div>
          </section>

          <section className="portfolio-builder-card" aria-labelledby="portfolio-builder-title">
            <div className="portfolio-builder-intro">
              <p className="streak-detail-eyebrow"><WandSparkles size={14} aria-hidden="true" /> YOUR GROWTH, READY TO SHARE</p>
              <h2 id="portfolio-builder-title">Viral LinkedIn Portfolio Builder</h2>
              <p>Turn a daily upskilling streak or weekly casing win into a polished personal-brand post, ready to share.</p>
            </div>
            <div className="portfolio-builder-form">
              <label htmlFor="portfolio-achievement">Choose an achievement</label>
              <select id="portfolio-achievement" value={achievement} onChange={(event) => setAchievement(event.target.value)}>
                {achievements.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              <label htmlFor="portfolio-description">Describe what you worked on</label>
              <textarea
                id="portfolio-description"
                value={workDescription}
                onChange={(event) => setWorkDescription(event.target.value)}
                placeholder="What did you do, learn, or contribute? Add a few details to make your post personal."
                maxLength={800}
                rows={4}
              />
              <div className="portfolio-form-footer">
                <span>{workDescription.length}/800</span>
                <button type="button" onClick={generateLinkedInPost} disabled={!workDescription.trim()}>
                  <WandSparkles size={16} aria-hidden="true" /> Generate post
                </button>
              </div>
            </div>
            {linkedinPost ? <div className="portfolio-generated" aria-live="polite">
              <div className="portfolio-generated-heading"><div><p className="streak-detail-eyebrow">YOUR LINKEDIN POST</p><h3>Ready to share</h3></div>
                <button className="portfolio-copy-button" type="button" onClick={() => void copyLinkedInPost()}><Copy size={15} aria-hidden="true" /> Copy post</button>
              </div>
              <pre>{linkedinPost}</pre>
              {copyMessage ? <p className="portfolio-copy-message" role="status">{copyMessage}</p> : null}
            </div> : null}
          </section>
        </div>
      </main>
    </>
  );
}
