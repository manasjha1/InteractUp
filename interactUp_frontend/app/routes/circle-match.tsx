import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import type { Route } from "./+types/circle-match";
import { ArrowLeft, ArrowRight, CircleUserRound, UsersRound } from "lucide-react";
import { FindCircle } from "../components/circle-match/FindCircle";
import { Navbar } from "../components/layout/Navbar";
import { AppLink } from "../components/ui/AppLink";
import { getCircleMatch, getFirebaseErrorMessage, logUserActivity, saveCircleMatch } from "../lib/firebase";
import { useFirebaseAuth } from "../lib/useFirebaseAuth";

type AnswerKey = "profile" | "priority" | "commitment";

type Question = {
  id: AnswerKey;
  title: string;
  options: string[];
};

const questions: Question[] = [
  {
    id: "profile",
    title: "What is your current profile?",
    options: [
      "College / University Student",
      "MBA Student, CA, or Finance Professional",
      "Early Stage Founder or Entrepreneur",
      "General Corporate Working Professional",
      "Creative Writer, Actor, or Artist",
    ],
  },
  {
    id: "priority",
    title: "What is your highest upskilling priority?",
    options: [
      "Impromptu Speaking, Stage Fear & Fluency",
      "Personal Branding & LinkedIn Networks",
      "Mental Wellness, Support & True Friends",
      "Structured Problem-Solving, Casework & Analytical Skills",
      "Creative Writer, Actor, or Artist",
    ],
  },
  {
    id: "commitment",
    title: "What is your weekly commitment capability?",
    options: [
      "Highly consistent: Active weekly meetings",
      "Flexible: Bi-weekly workshops & panels",
      "Casual: Weekend debates & open DMs",
    ],
  },
];

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Circle Match — InteractUp" },
    {
      name: "description",
      content: "Share your interests and availability to get started with Circle Match.",
    },
  ];
}

export default function CircleMatch() {
  const { user } = useFirebaseAuth();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<AnswerKey, string>>({
    profile: "",
    priority: "",
    commitment: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isComplete = Object.values(answers).every(Boolean);
  const answeredCount = Object.values(answers).filter(Boolean).length;

  useEffect(() => {
    if (!user) return;
    let active = true;
    void getCircleMatch(user.uid).then((saved) => {
      if (active && saved) setAnswers((current) => ({ ...current, ...saved }));
    }).catch(() => { if (active) setError("We couldn't load your saved preferences."); });
    return () => { active = false; };
  }, [user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isComplete) return;
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent("/circle-match")}`);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveCircleMatch(user.uid, answers);
      void logUserActivity(user.uid, {
        type: "circle_match",
        description: "Completed the Circle Match questionnaire",
      }).catch(() => undefined);
      setSubmitted(true);
    } catch (caughtError) {
      setError(getFirebaseErrorMessage(caughtError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="circle-match-page">
        <div className="circle-match-container">
          <AppLink className="circle-match-back-link" href="/">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to InteractUp</span>
          </AppLink>

          <header className="circle-match-heading">
            <div className="circle-match-heading-copy">
              <p className="circle-match-eyebrow">
                <CircleUserRound size={15} aria-hidden="true" />
                YOUR PEOPLE, YOUR PACE
              </p>
              <h1>
                Find your people.
                <span>Start with you.</span>
              </h1>
              <p>
                Tell us what you do, what you want to grow, and how you like to
                show up. We’ll help you find a good place to begin.
              </p>
              <div className="circle-match-heading-note">
                <span aria-hidden="true" />
                Speak <b>·</b> Connect <b>·</b> Grow
              </div>
            </div>
            <div className="circle-match-visual" aria-hidden="true">
              <span className="circle-match-orbit circle-match-orbit-outer" />
              <span className="circle-match-orbit circle-match-orbit-inner" />
              <span className="circle-match-orbit-dot circle-match-orbit-dot-one" />
              <span className="circle-match-orbit-dot circle-match-orbit-dot-two" />
              <span className="circle-match-orbit-center">
                <UsersRound size={34} strokeWidth={1.5} />
              </span>
              <span className="circle-match-visual-caption">
                better, together
              </span>
            </div>
          </header>

          {error && <p className="auth-error" role="alert">{error}</p>}

          {submitted ? (
            <FindCircle priority={answers.priority} />
          ) : (
            <form className="circle-match-form" onSubmit={handleSubmit}>
              <div className="circle-match-form-intro">
                <div>
                  <p className="circle-match-eyebrow">YOUR STARTING POINT</p>
                  <h2>A few things about you</h2>
                </div>
                <p className="circle-match-progress" aria-live="polite">
                  <strong>{String(answeredCount).padStart(2, "0")}</strong>
                  <span>/ 03 answered</span>
                </p>
              </div>

              {questions.map((question, index) => (
                <fieldset
                  className={`circle-match-question ${
                    question.id === "commitment"
                      ? "circle-match-question-commitment"
                      : ""
                  }`}
                  key={question.id}
                >
                  <legend>
                    <span className="circle-match-question-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{question.title}</span>
                  </legend>
                  <div
                    className={`circle-match-options ${
                      question.id === "commitment"
                        ? "circle-match-options-commitment"
                        : ""
                    }`}
                  >
                    {question.options.map((option) => (
                      <label
                        className={`circle-match-option ${
                          answers[question.id] === option ? "is-selected" : ""
                        }`}
                        key={option}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option}
                          checked={answers[question.id] === option}
                          onChange={() => {
                            setAnswers((current) => ({
                              ...current,
                              [question.id]: option,
                            }));
                            setSubmitted(false);
                          }}
                          required
                        />
                        <span className="circle-match-radio" aria-hidden="true" />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              <div className="circle-match-submit-row">
                <button
                  className="circle-match-submit"
                  type="submit"
                  disabled={!isComplete || saving}
                >
                  {saving ? "Saving…" : "Find my circle"}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <p>
                  {isComplete
                    ? "Your answers are ready. Let’s find your next step."
                    : "Choose one answer in each section to continue."}
                </p>
              </div>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
