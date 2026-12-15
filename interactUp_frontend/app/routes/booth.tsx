import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { Route } from "./+types/booth";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { Navbar } from "../components/layout/Navbar";
import { AppLink } from "../components/ui/AppLink";
import { getFirebaseErrorMessage, logUserActivity, savePracticeSession } from "../lib/firebase";
import { useFirebaseAuth } from "../lib/useFirebaseAuth";

type Prompt = {
  id: string;
  category: "GEN-Z DEBATE" | "LEADERSHIP DEBATE";
  text: string;
  keywords: string[];
};

const prompts: Prompt[] = [
  {
    id: "social-media",
    category: "GEN-Z DEBATE",
    text: "Does social media bring people closer, or make real connection harder?",
    keywords: ["social media", "connection", "people", "online", "real"],
  },
  {
    id: "digital-detox",
    category: "GEN-Z DEBATE",
    text: "Should Gen Z embrace a weekly digital detox?",
    keywords: ["gen z", "digital", "detox", "screen", "offline"],
  },
  {
    id: "side-projects",
    category: "GEN-Z DEBATE",
    text: "Are side projects more valuable than a perfect résumé?",
    keywords: ["side project", "resume", "skills", "experience", "work"],
  },
  {
    id: "empathy",
    category: "LEADERSHIP DEBATE",
    text: "Is empathy more important than expertise in a leader?",
    keywords: ["empathy", "expertise", "leader", "team", "trust"],
  },
  {
    id: "remote-leadership",
    category: "LEADERSHIP DEBATE",
    text: "Can a team thrive when its leader is not in the room?",
    keywords: ["team", "leader", "remote", "communication", "trust"],
  },
  {
    id: "decisions",
    category: "LEADERSHIP DEBATE",
    text: "Should leaders make fast decisions with imperfect information?",
    keywords: ["leader", "decisions", "information", "risk", "team"],
  },
];

const durationOptions = [30, 60, 90, 120] as const;
const waveformBars = [18, 30, 22, 38, 26, 44, 32, 20, 40, 28, 48, 24, 36, 18, 32, 42, 22, 34, 26, 44, 20, 38, 28, 18];

type SpeechResult = {
  readonly 0: { readonly transcript: string };
  readonly isFinal: boolean;
};

type SpeechResultEvent = {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechResult>;
};

type SpeechRecognitionController = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionController;
  webkitSpeechRecognition?: new () => SpeechRecognitionController;
}

type Diagnostics = {
  fluency: number;
  relevance: number;
  wordsPerMinute: number;
  fillerCount: number;
};

function getDiagnostics(
  prompt: Prompt,
  transcript: string,
  elapsedSeconds: number,
): Diagnostics {
  const words = transcript.trim().match(/\b[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*\b/gu) ?? [];
  const fillers =
    transcript.match(
      /\b(?:um+|uh+|er+|ah+|like|basically|actually|literally|you know)\b/gi,
    ) ?? [];
  const normalizedTranscript = transcript.toLowerCase();
  const relevantTerms = prompt.keywords.filter((keyword) =>
    normalizedTranscript.includes(keyword),
  ).length;
  const wordsPerMinute =
    words.length === 0
      ? 0
      : Math.round(words.length / (Math.max(elapsedSeconds, 1) / 60));
  const paceScore =
    words.length === 0
      ? 0
      : Math.max(0, 100 - Math.abs(wordsPerMinute - 140) * 0.65);

  return {
    fluency: Math.round(Math.max(0, paceScore - Math.min(fillers.length * 5, 50))),
    relevance:
      words.length === 0
        ? 0
        : Math.round((relevantTerms / prompt.keywords.length) * 100),
    wordsPerMinute,
    fillerCount: fillers.length,
  };
}

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Speaker Booth — InteractUp" },
    {
      name: "description",
      content: "Practice a spontaneous speech and get an instant speaking scorecard.",
    },
  ];
}

export default function Booth() {
  const { user } = useFirebaseAuth();
  const pageRef = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<"ready" | "running" | "complete">("ready");
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(30);
  const [selectedDuration, setSelectedDuration] = useState<number>(30);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [typedTranscript, setTypedTranscript] = useState("");
  const [captureMessage, setCaptureMessage] = useState(
    "Your live transcript will appear here when the session starts.",
  );
  const recognitionRef = useRef<SpeechRecognitionController | null>(null);
  const sessionStartedAtRef = useRef(0);
  const sessionDurationRef = useRef(30);
  const sessionIsActiveRef = useRef(false);
  const previousPromptIdRef = useRef<string | null>(null);
  const savedSessionIdRef = useRef(0);
  const [sessionNumber, setSessionNumber] = useState(0);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        page,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.out", clearProps: "opacity,visibility,transform" },
      );
    }, page);
    return () => context.revert();
  }, []);

  const endSpeechCapture = useCallback((abort = false) => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    try {
      if (abort) {
        recognitionRef.current = null;
        recognition.abort();
      } else {
        recognition.stop();
      }
    } catch {
      recognitionRef.current = null;
      setCaptureMessage(
        "Voice capture ended unexpectedly. You can continue with the text transcript.",
      );
    }
  }, []);

  const finishChallenge = useCallback(() => {
    if (!sessionIsActiveRef.current) return;

    sessionIsActiveRef.current = false;
    const duration = sessionDurationRef.current;
    const elapsed = Math.min(
      duration,
      Math.floor((Date.now() - sessionStartedAtRef.current) / 1000),
    );
    setElapsedSeconds(elapsed);
    setRemainingSeconds(duration - elapsed);
    setPhase("complete");
    setSessionNumber((current) => current + 1);
    endSpeechCapture();
  }, [endSpeechCapture]);

  const startChallenge = useCallback(() => {
    endSpeechCapture(true);

    const availablePrompts = prompts.filter(
      (candidate) => candidate.id !== previousPromptIdRef.current,
    );
    const nextPrompt =
      availablePrompts[Math.floor(Math.random() * availablePrompts.length)];
    previousPromptIdRef.current = nextPrompt.id;

    setPrompt(nextPrompt);
    setVoiceTranscript("");
    setTypedTranscript("");
    setElapsedSeconds(0);
    sessionDurationRef.current = selectedDuration;
    setRemainingSeconds(selectedDuration);
    setCaptureMessage(
      "Live voice transcription is not available. Type your speech below instead.",
    );
    setPhase("running");
    sessionStartedAtRef.current = Date.now();
    sessionIsActiveRef.current = true;

    const Recognition =
      (window as SpeechRecognitionWindow).SpeechRecognition ??
      (window as SpeechRecognitionWindow).webkitSpeechRecognition;
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";
    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;

      let finalText = "";
      let interimText = "";
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) {
          finalText += `${result[0].transcript} `;
        } else {
          interimText += `${result[0].transcript} `;
        }
      }

      setVoiceTranscript(`${finalText}${interimText}`.trim());
    };
    recognition.onerror = () => {
      if (recognitionRef.current === recognition) {
        setCaptureMessage(
          "Voice capture stopped or was blocked. You can still type your speech below.",
        );
      }
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };

    recognitionRef.current = recognition;
    setCaptureMessage(
      "Microphone listening. Speak naturally and your words will appear here.",
    );
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setCaptureMessage(
        "Could not start voice capture. You can still type your speech below.",
      );
    }
  }, [endSpeechCapture, selectedDuration]);

  useEffect(() => {
    if (phase !== "running") return;

    const intervalId = window.setInterval(() => {
      const duration = sessionDurationRef.current;
      const elapsed = Math.min(
        duration,
        Math.floor((Date.now() - sessionStartedAtRef.current) / 1000),
      );
      setElapsedSeconds(elapsed);
      setRemainingSeconds(duration - elapsed);
      if (elapsed >= duration) finishChallenge();
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [finishChallenge, phase]);

  useEffect(
    () => () => {
      sessionIsActiveRef.current = false;
      endSpeechCapture(true);
    },
    [endSpeechCapture],
  );

  const transcript = [voiceTranscript, typedTranscript]
    .filter(Boolean)
    .join(" ")
    .trim();
  const diagnostics =
    phase === "complete" && prompt
      ? getDiagnostics(prompt, transcript, elapsedSeconds)
      : null;

  useEffect(() => {
    if (!user || phase !== "complete" || !prompt || !diagnostics || sessionNumber === 0 || savedSessionIdRef.current === sessionNumber) return;
    savedSessionIdRef.current = sessionNumber;
    setSaveMessage("Saving your session…");
    void savePracticeSession({
      uid: user.uid,
      promptId: prompt.id,
      prompt: prompt.text,
      durationSeconds: elapsedSeconds,
      transcript,
      fluency: diagnostics.fluency,
      relevance: diagnostics.relevance,
      wordsPerMinute: diagnostics.wordsPerMinute,
      fillerCount: diagnostics.fillerCount,
    }).then(() => {
      void logUserActivity(user.uid, {
        type: "practice_session",
        description: `Completed a Speaker Booth practice: ${prompt.text}`.slice(0, 200),
      }).catch(() => undefined);
      setSaveMessage("Session saved to your practice history.");
    })
      .catch((error: unknown) => setSaveMessage(getFirebaseErrorMessage(error)));
  }, [diagnostics, elapsedSeconds, phase, prompt, sessionNumber, transcript, user]);
  const minutes = Math.floor(remainingSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (remainingSeconds % 60).toString().padStart(2, "0");
  const displayedDuration =
    phase === "running" ? sessionDurationRef.current : selectedDuration;

  return (
    <>
      <Navbar simple />
      <main className="booth-page" ref={pageRef}>
        <div className="booth-container">
          <AppLink className="booth-back-link" href="/">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to InteractUp
          </AppLink>

          <header className="booth-heading">
            <p className="booth-eyebrow">
              <Mic size={15} aria-hidden="true" />
              SPEAKER BOOTH
            </p>
            <h1>
              Find your voice.
              <span>One take at a time.</span>
            </h1>
            <p>
              Pick a prompt, speak your mind for your chosen time, and see how you did.
            </p>
          </header>

          <div className="booth-layout">
            <section className="booth-session-card" aria-label="Speech challenge">
              <div className="booth-card-heading">
                <div>
                  <p className="booth-card-kicker">
                    {displayedDuration}-SECOND CHALLENGE
                  </p>
                  <h2>Your turn to speak</h2>
                  <p className="text-sm text-gray-500 font-medium">
                    Answer this question, try to speak clearly.
                  </p>
                </div>
                <span className={`booth-status booth-status-${phase}`}>
                  <i aria-hidden="true" />
                  {phase === "running"
                    ? "LIVE"
                    : phase === "complete"
                      ? "COMPLETE"
                      : "READY"}
                </span>
              </div>

              <div className="booth-duration-picker">
                <p id="booth-duration-label">Choose your time</p>
                <div role="group" aria-labelledby="booth-duration-label">
                  {durationOptions.map((duration) => (
                    <button
                      aria-pressed={selectedDuration === duration}
                      className={`booth-duration-option ${
                        selectedDuration === duration ? "is-selected" : ""
                      }`}
                      disabled={phase === "running"}
                      key={duration}
                      onClick={() => {
                        setSelectedDuration(duration);
                        setRemainingSeconds(duration);
                      }}
                      type="button"
                    >
                      {duration} sec
                    </button>
                  ))}
                </div>
              </div>

              <div className="booth-prompt">
                {prompt ? (
                  <>
                    <span className="booth-prompt-category">
                      {prompt.category}
                    </span>

                    <p>{prompt.text}</p>
                  </>
                ) : (
                  <p className="booth-prompt-placeholder">
                    Your randomized prompt will appear here when you start.
                  </p>
                )}
              </div>

              <div
                className={`booth-recording booth-recording-${phase}`}
                aria-label={
                  phase === "running"
                    ? "Speech session in progress"
                    : "Speech session timer"
                }
              >
                <div className="booth-timer" role="timer" aria-live="off">
                  {minutes}:{seconds}
                </div>
                <div className="booth-waveform" aria-hidden="true">
                  {waveformBars.map((height, index) => (
                    <span
                      key={index}
                      style={{
                        height: `${height}px`,
                      }}
                    />
                  ))}
                </div>
                <p>
                  {phase === "running"
                    ? `Your ${sessionDurationRef.current} seconds are on the clock`
                    : phase === "complete"
                      ? "Challenge finished"
                      : "Ready when you are"}
                </p>
              </div>

              <div className="booth-session-actions">
                {phase === "running" ? (
                  <button
                    className="booth-button booth-button-stop"
                    onClick={finishChallenge}
                    type="button"
                  >
                    <Square size={15} fill="currentColor" aria-hidden="true" />
                    Stop session
                  </button>
                ) : (
                  <button
                    className="booth-button booth-button-primary"
                    onClick={startChallenge}
                    type="button"
                  >
                    {phase === "complete" ? (
                      <RotateCcw size={17} aria-hidden="true" />
                    ) : (
                      <Sparkles size={17} aria-hidden="true" />
                    )}
                    {phase === "complete" ? "Retry with a new prompt" : "Start challenge"}
                    {phase === "ready" && (
                      <ArrowUpRight size={16} aria-hidden="true" />
                    )}
                  </button>
                )}
                {phase === "running" && (
                  <button
                    className="booth-button booth-button-retry"
                    onClick={startChallenge}
                    type="button"
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    Retry
                  </button>
                )}
              </div>

              {phase !== "ready" && (
                <div className="booth-transcript">
                  <div className="booth-transcript-heading">
                    <h3>Live transcript</h3>
                    <span>{voiceTranscript ? "VOICE" : "TEXT INPUT"}</span>
                  </div>
                  <p className="booth-voice-transcript" aria-live="polite">
                    {voiceTranscript ||
                      (phase === "running"
                        ? "Listening for your first words..."
                        : "No voice transcript captured.")}
                  </p>
                  <label htmlFor="booth-manual-transcript">
                    Add or edit your transcript
                  </label>
                  <textarea
                    id="booth-manual-transcript"
                    value={typedTranscript}
                    onChange={(event) => setTypedTranscript(event.target.value)}
                    placeholder="Type your speech here if voice capture isn't available..."
                    rows={3}
                  />
                  <p className="booth-capture-message" aria-live="polite">
                    {captureMessage}
                  </p>
                </div>
              )}
            </section>

            <aside className="booth-scorecard" aria-labelledby="booth-score-title">
              <div className="booth-score-heading">
                <span className="booth-score-icon">
                  <TrendingUp size={19} aria-hidden="true" />
                </span>
                <div>
                  <p className="booth-card-kicker">INSTANT FEEDBACK</p>
                  <h2 id="booth-score-title">Your scorecard</h2>
                </div>
              </div>

              <p className="booth-score-intro">
                {diagnostics
                  ? "A quick estimate based on your transcript."
                  : "Complete a round to see your speaking breakdown."}
              </p>

              <div className="booth-score-metrics">
                <div className="booth-score-metric">
                  <span className="booth-metric-icon">
                    <Sparkles size={16} aria-hidden="true" />
                  </span>
                  <span className="booth-metric-label">Fluency score</span>
                  <strong>
                    {diagnostics ? `${diagnostics.fluency}%` : "--"}
                  </strong>
                </div>
                <div className="booth-score-metric">
                  <span className="booth-metric-icon">
                    <BookOpen size={16} aria-hidden="true" />
                  </span>
                  <span className="booth-metric-label">Topic relevance</span>
                  <strong>
                    {diagnostics ? `${diagnostics.relevance}%` : "--"}
                  </strong>
                </div>
                <div className="booth-score-metric">
                  <span className="booth-metric-icon">
                    <TrendingUp size={16} aria-hidden="true" />
                  </span>
                  <span className="booth-metric-label">Speaking pace</span>
                  <strong>
                    {diagnostics
                      ? `${diagnostics.wordsPerMinute} WPM`
                      : "--"}
                  </strong>
                </div>
                <div className="booth-score-metric">
                  <span className="booth-metric-icon">
                    <UsersRound size={16} aria-hidden="true" />
                  </span>
                  <span className="booth-metric-label">Filler words</span>
                  <strong>
                    {diagnostics ? diagnostics.fillerCount : "--"}
                  </strong>
                </div>
              </div>

              <p className="booth-score-note">
                <Mic size={14} aria-hidden="true" />
                Scores are practice estimates, not a formal assessment.
              </p>
            </aside>
          </div>

          <p className="booth-footnote">
            Voice transcription depends on your browser and microphone
            permissions. You can always type your response instead.
          </p>
          {saveMessage && <p className="booth-save-note" role="status">{saveMessage}</p>}
          {!user && <p className="booth-save-note">Sign in to save completed practice sessions to your dashboard.</p>}
        </div>
      </main>
    </>
  );
}
