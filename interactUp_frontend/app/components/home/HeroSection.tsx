import { Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  Draggable,
  gsap,
  InertiaPlugin,
  registerGsapPlugins,
  ScrambleTextPlugin,
  SplitText,
} from "~/lib/gsap";
import { InkButton } from "~/components/ui/InkButton";
import { useFirebaseAuth } from "~/lib/useFirebaseAuth";
import { publicAsset } from "~/lib/utils";

export function HeroSection() {
  const { user, loading } = useFirebaseAuth();
  const stageRef = useRef<HTMLElement>(null);
  const capsuleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrambleTextPlugin;
    void SplitText;
    void InertiaPlugin;

    const stage = stageRef.current;
    if (!stage || stage.closest(".home-page")) return;

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const titleEl = stage.querySelector<HTMLElement>("[data-hero-title]");
        const copyEl = stage.querySelector<HTMLElement>("[data-hero-copy]");
        const eyebrowEl = stage.querySelector<HTMLElement>(
          "[data-hero-eyebrow]",
        );

        const titleSplit = titleEl
          ? SplitText.create(titleEl, {
            type: "lines",
            mask: "lines",
            linesClass: "nc-split-line-mask",
          })
          : null;
        const copySplit = copyEl
          ? SplitText.create(copyEl, {
            type: "lines",
            mask: "lines",
            linesClass: "nc-split-line-mask",
          })
          : null;

        // const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });

        // if (eyebrowEl) {
        //   introTl.to(
        //     eyebrowEl,
        //     {
        //       duration: 0.75,
        //       scrambleText: {
        //         text: "INTERACTUP · SPEAKING & PERSONAL GROWTH",
        //         chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ· ",
        //         speed: 0.65,
        //       },
        //     },
        //     0,
        //   );
        // }

        // if (titleSplit) {
        //   introTl.from(
        //     titleSplit.lines,
        //     { yPercent: 110, autoAlpha: 0, duration: 0.85, stagger: 0.1 },
        //     0.12,
        //   );
        // }

        // if (copySplit) {
        //   introTl.from(
        //     copySplit.lines,
        //     { yPercent: 100, autoAlpha: 0, duration: 0.7, stagger: 0.08 },
        //     0.34,
        //   );
        // }

        // introTl.from(
        //   "[data-hero-actions] > *",
        //   { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.08 },
        //   0.48,
        // );

        // introTl.from(
        //   ".hero-doodle",
        //   {
        //     scale: 0.72,
        //     autoAlpha: 0,
        //     duration: 0.75,
        //     stagger: 0.09,
        //     ease: "back.out(1.6)",
        //   },
        //   0.35,
        // );

        gsap.to(".hero-doodle-mic", {
          y: -10,
          rotation: -6,
          duration: 3.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".hero-doodle-bulb", {
          y: -12,
          rotation: 10,
          duration: 3.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        const draggables = Draggable.create(
          ".hero-doodle-mic, .hero-doodle-bulb",
          {
            type: "x,y",
            bounds: stage,
            edgeResistance: 0.65,
            inertia: true,
            onDragStart() {
              gsap.killTweensOf(this.target, "y,rotation");
            },
          },
        );

        return () => {
          draggables.forEach((d) => d.kill());
          titleSplit?.revert();
          copySplit?.revert();
        };
      });
    }, stage);

    return () => {
      media.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={stageRef} id="hero" className="w-full h-screen p-2 m-auto">
      <div className="flex h-screen items-center justify-center">
        <div className="w-auto h-auto">
          <div className="w-full mx-auto md:w-fit lg:w-[50%] grid gap-2 items-center justify-center align-middle">
            <p
              className="text-xs text-center text-gray-400 font-mono font-medium mx-auto mb-5"
              data-hero-eyebrow
            >
              INTERACTUP <span aria-hidden="true">·</span> SPEAKING &amp;
              PERSONAL GROWTH
            </p>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-semibold font-inter-tight text-center">
              Start
              <span
                ref={capsuleRef}
                className="bg-purple-500 text-white font-medium rounded-full px-6 mx-2"
              >
                nervous
              </span>
            </h1>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-inter-tight text-center flex items-center gap-1">
              Leave <span className="text-orange-500 font-semibold">national</span>.
            </h1>

            <p data-hero-copy className="text-center text-gray-600 font-medium my-2">
              Practise speaking, find your circle and build the confidence
              to take your voice from your first 30-second speech to a
              national stage.
            </p>

            <div data-hero-actions className="flex justify-center gap-4 my-5">
              <InkButton href="/booth" variant="dark">
                Try the booth
              </InkButton>
              {!loading && (
                <InkButton
                  href={user ? "/dashboard" : "/register"}
                  variant="light"
                >
                  {user ? "Dashboard" : "Join free"}
                </InkButton>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* NiceCrate-style rotating circular stamp badge */}
      <div className="nc-stamp-badge" aria-hidden="true">
        <svg className="nc-stamp-badge-rotator" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="56" fill="#000000" />
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
          />
          <defs>
            <path
              id="nc-stamp-circle"
              d="M60,60 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
            />
          </defs>
          <text
            fill="#ffffff"
            fontSize="8.5"
            fontFamily="Geist Mono, monospace"
            letterSpacing="2.4"
          >
            <textPath href="#nc-stamp-circle">
              SPEAK ★ CONNECT ★ GROW ★
            </textPath>
          </text>
          <path
            d="M60 46 L63.5 55.5 L73 59 L63.5 62.5 L60 72 L56.5 62.5 L47 59 L56.5 55.5 Z"
            fill="#ff5230"
          />
        </svg>
      </div>

      {/* Original InteractUp Stickers (Draggable + Inertia) */}
      <div
        className="hero-doodle hero-doodle-mic"
        data-cursor="Drag"
        aria-hidden="true"
      >
        <img
          className="hero-sticker-image"
          src={publicAsset("hero-sticker.svg")}
          alt="display-svg"
          draggable={false}
        />
        <Sparkles className="hero-doodle-spark" size={16} />
      </div>
      <div
        className="hero-doodle hero-doodle-bulb"
        data-cursor="Drag"
        aria-hidden="true"
      >
        <img
          className="w-60 h-40"
          src={publicAsset("hero-bulb.svg")}
          alt=""
          draggable={false}
        />
      </div>
      <div
        className="hero-doodle hero-doodle-left-spark"
        aria-hidden="true"
      >
        <img
          className="w-20 h-18 rotate-6"
          src={publicAsset("hero-spark.svg")}
          alt=""
          draggable={false}
        />
      </div>
      <div
        className="hero-doodle hero-doodle-right-spark"
        aria-hidden="true"
      >
        <img
          className="w-20 h-18 rotate-6"
          src={publicAsset("hero-spark-orange.svg")}
          alt=""
          draggable={false}
        />
      </div>
    </section>
  );
}
