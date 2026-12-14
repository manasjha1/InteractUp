import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Flame,
  LayoutDashboard,
  Mic,
  Sparkles,
  UserCheck,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/how-it-works";
import { Navbar } from "../components/layout/Navbar";
import { useFirebaseAuth } from "../lib/useFirebaseAuth";

type DocSection = {
  id: string;
  title: string;
  badge: string;
  summary: string;
  icon: typeof BookOpen;
  accent: string;
  howItWorks: string[];
  features: { label: string; detail: string }[];
  cta: { label: string; href: string };
};

const tocItems = [
  { id: "overview", label: "Overview" },
  { id: "getting-started", label: "Getting Started" },
  { id: "speaker-booth", label: "Speaker Booth" },
  { id: "circle-match", label: "Circle Match" },
  { id: "streak-arena", label: "Streak Arena" },
  { id: "dashboard", label: "Dashboard" },
];

const docSections: DocSection[] = [
  {
    id: "getting-started",
    title: "Getting Started & Account",
    badge: "01 · AUTH & PROFILE",
    summary:
      "Create a free InteractUp account to save your speaking sessions, track your weekly streaks, and unlock personalized circle recommendations.",
    icon: UserCheck,
    accent: "#a574f4",
    howItWorks: [
      "Sign up with your email address or continue with Google in seconds.",
      "Verify your email (for email sign-ups) to secure your account and sync progress.",
      "Once signed in, your navbar and hero automatically surface quick links to your Dashboard and Speaker Booth.",
    ],
    features: [
      {
        label: "Email & Google Sign-In",
        detail: "Fast authentication powered by Firebase Auth.",
      },
      {
        label: "Persistent Progress",
        detail: "All practice rounds, streak days, and circle preferences are saved to your profile.",
      },
    ],
    cta: { label: "Create a free account", href: "/register" },
  },
  {
    id: "speaker-booth",
    title: "Speaker Booth",
    badge: "02 · PRACTICE",
    summary:
      "Your private space to practice spontaneous speaking. Pick a round length, respond to a prompt by voice or text, and get instant delivery feedback.",
    icon: Mic,
    accent: "#ff5230",
    howItWorks: [
      "Choose a round duration between 30 and 120 seconds.",
      "Receive a spontaneous speaking prompt to think on your feet.",
      "Speak into your microphone or type your transcript directly.",
      "Review your post-round breakdown: fluency, relevance, speaking pace, and filler words.",
    ],
    features: [
      {
        label: "Timed Rounds (30–120s)",
        detail: "Short, low-pressure sprints designed to build confidence quickly.",
      },
      {
        label: "Voice & Transcript Input",
        detail: "Practice out loud or type when you're in a quiet environment.",
      },
      {
        label: "Instant Delivery Metrics",
        detail: "See estimated fluency, relevance, pace, and filler-word counts after every round.",
      },
    ],
    cta: { label: "Open Speaker Booth", href: "/booth" },
  },
  {
    id: "circle-match",
    title: "Circle Match",
    badge: "03 · COMMUNITY",
    summary:
      "Connect with peers who share your speaking goals and schedule. Share what you want to grow, and let Circle Match recommend the right community.",
    icon: UsersRound,
    accent: "#a574f4",
    howItWorks: [
      "Fill in your profile, speaking focus areas, and what you want to improve.",
      "Set your weekly availability so matches fit your real schedule.",
      "Explore recommended circles and next steps tailored to your goals.",
    ],
    features: [
      {
        label: "Goal-Based Matching",
        detail: "Pair up around shared objectives—from interview prep to stage confidence.",
      },
      {
        label: "Availability-Aware",
        detail: "Recommendations respect your weekly time commitment.",
      },
    ],
    cta: { label: "Explore Circle Match", href: "/circle-match" },
  },
  {
    id: "streak-arena",
    title: "Streak Arena",
    badge: "04 · CONSISTENCY",
    summary:
      "Turn speaking practice into a daily habit. Streak Arena visualizes your active days, current streak, and momentum over time.",
    icon: Flame,
    accent: "#ff5230",
    howItWorks: [
      "Complete a practice round in the Speaker Booth to log activity for the day.",
      "Visit Streak Arena to view your current streak and recent activity history.",
      "Keep your rhythm steady—even a 30-second round counts toward your streak.",
    ],
    features: [
      {
        label: "Daily Streak Tracking",
        detail: "Stay motivated with a clear view of consecutive practice days.",
      },
      {
        label: "Activity History",
        detail: "Spot patterns in your weekly practice rhythm.",
      },
    ],
    cta: { label: "Visit Streak Arena", href: "/streak-arena" },
  },
  {
    id: "dashboard",
    title: "Dashboard",
    badge: "05 · OVERVIEW",
    summary:
      "Your central hub bringing together saved practice totals, weekly progress, and quick-launch shortcuts to every tool.",
    icon: LayoutDashboard,
    accent: "#ffffff",
    howItWorks: [
      "Sign in to unlock your personal Dashboard.",
      "Review your total completed rounds, practice minutes, and weekly progress.",
      "Jump straight back into the Speaker Booth, Circle Match, or Streak Arena.",
    ],
    features: [
      {
        label: "Unified Stats",
        detail: "See your speaking totals and streak status in one place.",
      },
      {
        label: "Quick Navigation",
        detail: "One-click access to all core InteractUp workflows.",
      },
    ],
    cta: { label: "Go to Dashboard", href: "/dashboard" },
  },
];

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Documentation & How It Works — InteractUp" },
    {
      name: "description",
      content:
        "Learn how InteractUp works and explore its features: Speaker Booth, Circle Match, Streak Arena, and Dashboard.",
    },
  ];
}

export default function HowItWorksPage() {
  const { user, loading } = useFirebaseAuth();

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#0a0a0a] pt-28 pb-24 text-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Header */}
          <section id="overview" className="border-b border-white/10 pb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium tracking-wide text-white/80">
              <BookOpen size={14} className="text-[#ff5230]" aria-hidden="true" />
              <span>INTERACTUP DOCUMENTATION</span>
            </div>

            <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              How InteractUp works &amp; what&apos;s inside.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
              InteractUp helps you build speaking confidence through short,
              low-pressure practice rounds, peer circles, and daily streak
              tracking. Use this guide to explore every feature.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/booth"
                className="inline-flex items-center gap-2 rounded-full bg-[#ff5230] px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                Try Speaker Booth <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              {!loading && (
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  {user ? "Open Dashboard" : "Create free account"}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>

          {/* Documentation Body: Sticky TOC + Feature Sections */}
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr]">
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/45">
                On this page
              </p>
              <nav aria-label="Documentation sections" className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                {tocItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="rounded-lg px-3 py-2 text-sm text-white/65 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </aside>

            <div className="space-y-10">
              {docSections.map((section) => {
                const Icon = section.icon;
                const ctaHref =
                  section.id === "getting-started" && user
                    ? "/dashboard"
                    : section.cta.href;
                const ctaLabel =
                  section.id === "getting-started" && user
                    ? "Go to your Dashboard"
                    : section.cta.label;

                return (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#141414] p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-xs uppercase tracking-widest text-white/50">
                        {section.badge}
                      </span>
                      <span
                        className="inline-flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/5"
                        style={{ color: section.accent }}
                      >
                        <Icon size={18} aria-hidden="true" />
                      </span>
                    </div>

                    <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white">
                      {section.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/65 sm:text-base">
                      {section.summary}
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                      {/* How it works */}
                      <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/75">
                          <Sparkles size={14} className="text-[#ff5230]" aria-hidden="true" />
                          How it works
                        </h3>
                        <ol className="mt-3 space-y-2.5 text-sm text-white/70">
                          {section.howItWorks.map((step, idx) => (
                            <li key={idx} className="flex gap-2.5">
                              <span className="font-mono text-xs text-white/40">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Key features */}
                      <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-white/75">
                          Key features
                        </h3>
                        <ul className="mt-3 space-y-3 text-sm">
                          {section.features.map((feat) => (
                            <li key={feat.label}>
                              <p className="font-medium text-white">{feat.label}</p>
                              <p className="mt-0.5 text-xs leading-relaxed text-white/60">
                                {feat.detail}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6">
                      <Link
                        to={ctaHref}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ff5230] transition-opacity hover:opacity-80"
                      >
                        {ctaLabel} <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
