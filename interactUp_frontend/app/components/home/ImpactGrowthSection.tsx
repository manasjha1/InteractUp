import { useEffect, useRef } from "react";
import {
  Check,
  Dot,
  Mic2,
  TrendingUp,
  UserRound,
  UsersRound,
} from "lucide-react";
import {
  createEditorialTrigger,
  createLineSplit,
  DrawSVGPlugin,
  gsap,
  MotionPathPlugin,
  registerGsapPlugins,
  ScrambleTextPlugin,
  ScrollTrigger,
} from "~/lib/gsap";

const growthPillars = [
  {
    id: "voice",
    category: "CONFIDENCE & EXPRESSION",
    title: "Find Your Voice",
    description:
      "Build confidence through public speaking, impromptu challenges, fluency practice, debates and opportunities to express your ideas.",
    visual: "voice",
    speed: "0.96",
  },
  {
    id: "community",
    category: "COMMUNITY & CONNECTION",
    title: "Find Your People",
    description:
      "Connect with supportive peers, discover shared interests and become part of communities where people learn and grow together.",
    visual: "community",
    speed: "1.06",
  },
  {
    id: "growth",
    category: "PERSONAL & PROFESSIONAL DEVELOPMENT",
    title: "Keep Growing",
    description:
      "Develop practical soft skills, explore new interests, participate in collaborative learning and turn experiences into achievements.",
    visual: "growth",
    speed: "0.94",
  },
] as const;

const waveformHeights = [
  12, 19, 28, 17, 36, 24, 44, 30, 20, 38, 25, 16, 31, 22, 12,
];

function VoiceVisual() {
  return (
    <div className="pillar-visual pillar-visual-voice" aria-hidden="true">
      <div className="voice-orbit" />
      <div className="voice-mic">
        <Mic2 size={22} strokeWidth={1.8} />
      </div>
      <div className="voice-wave">
        {waveformHeights.map((height, index) => (
          <span key={index} data-voice-bar style={{ height }} />
        ))}
      </div>
      <span className="voice-caption">YOUR VOICE MATTERS</span>
    </div>
  );
}

function CommunityVisual() {
  return (
    <div className="pillar-visual pillar-visual-community" aria-hidden="true">
      <svg
        className="community-connections"
        viewBox="0 0 320 170"
        fill="none"
        aria-hidden="true"
      >
        <path
          data-impact-network-path
          d="M64 45 150 82 252 42M64 45l86 82 102-85M150 82l102-40"
        />
        <circle data-impact-pulse r="4" fill="#ff5230" cx="64" cy="45" />
      </svg>
      <span className="community-node community-node-one">
        <UserRound size={17} />
      </span>
      <span className="community-node community-node-two">
        <UserRound size={17} />
      </span>
      <span className="community-node community-node-three">
        <UserRound size={17} />
      </span>
      <span className="community-node community-node-four">
        <UserRound size={17} />
      </span>
      <span className="community-hub">
        <UsersRound size={17} />
        <span>grow together</span>
      </span>
    </div>
  );
}

function GrowthVisual() {
  return (
    <div className="pillar-visual pillar-visual-growth" aria-hidden="true">
      <div className="growth-journey">
        <div className="growth-journey-heading">
          <span>SMALL STEPS, REAL GROWTH</span>
          <TrendingUp size={17} strokeWidth={1.8} />
        </div>
        <div className="growth-journey-line">
          <span data-growth-line-fill />
        </div>
        <div className="growth-steps">
          <div className="growth-step">
            <span className="growth-step-marker is-complete">
              <Check size={13} strokeWidth={2.5} />
            </span>
            <span>Practice</span>
          </div>
          <div className="growth-step">
            <span className="growth-step-marker is-current" />
            <span>Reflect</span>
          </div>
          <div className="growth-step">
            <span className="growth-step-marker" />
            <span>Grow</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PillarVisual({
  visual,
}: {
  visual: (typeof growthPillars)[number]["visual"];
}) {
  if (visual === "voice") return <VoiceVisual />;
  if (visual === "community") return <CommunityVisual />;
  return <GrowthVisual />;
}

export function ImpactGrowthSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrollTrigger;
    void DrawSVGPlugin;
    void MotionPathPlugin;
    void ScrambleTextPlugin;

    const section = sectionRef.current;
    if (!section || section.closest(".home-page")) return;

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const titleEl = section.querySelector<HTMLElement>(
          "[data-impact-heading]",
        );
        const split = createLineSplit(titleEl);

        const timeline = gsap.timeline({
          scrollTrigger: createEditorialTrigger(section),
          defaults: { ease: "power3.out" },
        });

        timeline
          .to("[data-impact-eyebrow]", {
            duration: 0.65,
            scrambleText: {
              text: "OUR GROWTH PROMISE",
              chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ ",
              speed: 0.7,
            },
          })
          .from(
            split ? split.lines : "[data-impact-heading]",
            { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.08 },
            0.08,
          )
          .from(
            "[data-impact-description]",
            { autoAlpha: 0, y: 20, duration: 0.55 },
            0.2,
          )
          .from(
            "[data-growth-card-reveal]",
            {
              y: 36,
              scale: 0.96,
              autoAlpha: 0,
              duration: 0.7,
              stagger: 0.12,
            },
            0.24,
          )
          .from(
            ".growth-card .pillar-visual",
            {
              clipPath: "inset(10% 0% 10% 0% round 18px)",
              duration: 0.75,
              stagger: 0.12,
            },
            0.28,
          )
          .from(
            "[data-impact-network-path]",
            { drawSVG: "0%", duration: 1.05, ease: "power2.out" },
            0.42,
          );

        gsap.to("[data-voice-bar]", {
          scaleY: 1.35,
          duration: 0.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          stagger: { each: 0.06, from: "center" },
        });

        const pulseDot = section.querySelector("[data-impact-pulse]");
        const netPath = section.querySelector("[data-impact-network-path]");
        if (pulseDot && netPath) {
          gsap.to(pulseDot, {
            duration: 4.4,
            repeat: -1,
            ease: "none",
            motionPath: {
              path: netPath as SVGPathElement,
              align: netPath as SVGPathElement,
              alignOrigin: [0.5, 0.5],
            },
          });
        }

        return () => split?.revert();
      });
    }, section);

    return () => {
      media.revert();
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="impact-growth"
      className="impact-section home-band-dark"
      aria-labelledby="impact-growth-title"
    >
      <div id="how-it-works" className="impact-container">
        <header className=" mb-0" data-speed="0.95">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs text-gray-200 font-geist-mono font-normal flex items-center gap-1 mb-0">
              <Dot className="size-10 text-orange-500" /> OUR GROWTH PROMISE
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#a574f4" />
            </svg>
          </div>
          <h2
            id="goodwill-foundations-title"
            className="text-white text-2xl md:text-5xl lg:text-7xl font-medium font-inter-tight mb-4"
          >
            Growth is better when we <br />
            <span className="text-orange-500"> grow together</span>
          </h2>
          <p data-goodwill-sub className="text-gray-300">
            InteractUp is built on three core pillars designed to make you more
            confident, supportive, and happy.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {growthPillars.map((pillar) => (
            <div key={pillar.id} data-speed={pillar.speed}>
              <div className="my-5" data-growth-card-reveal>
                <article
                  aria-labelledby={`growth-pillar-${pillar.id}`}
                  className=" hover:-translate-y-2 transition-transform bg-white border border-gray-500 rounded-2xl p-3"
                >
                  <PillarVisual visual={pillar.visual} />
                  <div className="growth-card-copy">
                    <p className="growth-card-category text-[10px] text-gray-800 font-geist-mono font-normal mb-2">
                      {pillar.category}
                    </p>
                    <h3
                      className="text-xl text-black text-left font-inter-tight font-medium"
                      id={`growth-pillar-${pillar.id}`}
                    >
                      {pillar.title}
                    </h3>
                    <p className="growth-card-description text-sm text-gray-900 font-normal font-inter-tight">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
