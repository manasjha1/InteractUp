import { useEffect, useRef } from "react";
import { CircleUserRound, Sparkles, UsersRound } from "lucide-react";
import {
  createEditorialTrigger,
  createLineSplit,
  Draggable,
  DrawSVGPlugin,
  gsap,
  InertiaPlugin,
  MotionPathPlugin,
  registerGsapPlugins,
  ScrambleTextPlugin,
  ScrollTrigger,
  TextPlugin,
} from "~/lib/gsap";
import { InkButton } from "~/components/ui/InkButton";
import { publicAsset } from "~/lib/utils";

export function CircleMatchPromoSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrollTrigger;
    void DrawSVGPlugin;
    void MotionPathPlugin;
    void ScrambleTextPlugin;
    void TextPlugin;
    void InertiaPlugin;

    const section = sectionRef.current;
    if (!section) return;

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = section.querySelector<HTMLElement>("#circle-promo-title");
        const split = createLineSplit(heading);

        const tl = gsap.timeline({
          scrollTrigger: createEditorialTrigger(section),
          defaults: { ease: "power3.out" },
        });

        tl.to("[data-circle-eyebrow-text]", {
          duration: 0.6,
          scrambleText: {
            text: "CIRCLE MATCH",
            chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ ",
            speed: 0.75,
          },
        })
          .from(
            split ? split.lines : "#circle-promo-title",
            { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.09 },
            0.08,
          )
          .from(
            "[data-circle-fade]",
            { y: 20, autoAlpha: 0, duration: 0.55, stagger: 0.08 },
            0.2,
          )
          .fromTo(
            "[data-circle-visual]",
            {
              clipPath: "inset(10% 0% 10% 0% round 28px)",
              scale: 0.93,
              autoAlpha: 0,
            },
            {
              clipPath: "inset(0% 0% 0% 0% round 28px)",
              scale: 1,
              autoAlpha: 1,
              duration: 0.85,
            },
            0.16,
          )
          .from(
            "[data-circle-path]",
            { drawSVG: "0%", duration: 1.2, ease: "power2.out" },
            0.28,
          )
          .from(
            ".circle-promo-avatar, .circle-promo-hub",
            {
              scale: 0.65,
              autoAlpha: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: "back.out(1.7)",
            },
            0.35,
          );

        const pathEl = section.querySelector<SVGPathElement>("[data-circle-path]");
        const pulseEl = section.querySelector<SVGCircleElement>("[data-circle-pulse]");
        if (pathEl && pulseEl) {
          gsap.to(pulseEl, {
            duration: 5.5,
            repeat: -1,
            ease: "none",
            motionPath: {
              path: pathEl,
              align: pathEl,
              alignOrigin: [0.5, 0.5],
            },
          });
        }

        const networkBox = section.querySelector<HTMLElement>(".circle-promo-network");
        const draggables = networkBox
          ? Draggable.create(".circle-promo-avatar", {
              type: "x,y",
              bounds: networkBox,
              edgeResistance: 0.75,
              inertia: true,
            })
          : [];

        return () => {
          draggables.forEach((d) => d.kill());
          split?.revert();
        };
      });
    }, section);

    return () => {
      media.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="circle-promo-section"
      aria-labelledby="circle-promo-title"
    >
      <div className="booth-promo-container">
        <div className="circle-promo-grid">
          <div data-speed="1.09">
            <div
              data-circle-visual
              className="booth-promo-visual circle-promo-art"
            >
              <div className="circle-promo-visual" aria-hidden="true">
                <div className="circle-promo-visual-heading">
                  <span>GROW BETTER, TOGETHER</span>
                  <Sparkles size={16} className="text-[#a574f4]" />
                </div>
                <div className="circle-promo-network">
                  <svg viewBox="0 0 420 230" fill="none">
                    <path
                      data-circle-path
                      d="M92 52 207 112 327 55M92 52l115 60 17 89M327 55 224 201M92 52l17 149 98-89M327 55l-103 57"
                    />
                    <circle data-circle-pulse r="5" fill="#ff5230" cx="92" cy="52" />
                  </svg>
                  <span
                    data-cursor="Drag"
                    className="circle-promo-avatar circle-promo-avatar-one"
                  >
                    <img src={publicAsset("community-avatars/avatar-1.png")} alt="" draggable={false} />
                  </span>
                  <span
                    data-cursor="Drag"
                    className="circle-promo-avatar circle-promo-avatar-two"
                  >
                    <img src={publicAsset("community-avatars/avatar-2.png")} alt="" draggable={false} />
                  </span>
                  <span
                    data-cursor="Drag"
                    className="circle-promo-avatar circle-promo-avatar-three"
                  >
                    <img src={publicAsset("community-avatars/avatar-3.png")} alt="" draggable={false} />
                  </span>
                  <span
                    data-cursor="Drag"
                    className="circle-promo-avatar circle-promo-avatar-four"
                  >
                    <img src={publicAsset("community-avatars/avatar-4.png")} alt="" draggable={false} />
                  </span>
                  <span className="circle-promo-hub">
                    <CircleUserRound size={21} />
                  </span>
                </div>
                <div className="circle-promo-tags">
                  <span>Shared goals</span>
                  <span>Supportive peers</span>
                  <span>Room to grow</span>
                </div>
              </div>
            </div>
          </div>

          <div className="booth-promo-copy circle-match-copy" data-speed="0.95">
            <p className="booth-promo-eyebrow">
              <UsersRound size={15} className="text-[#ff5230]" aria-hidden="true" />
              <span data-circle-eyebrow-text>CIRCLE MATCH</span>
            </p>
            <h2 id="circle-promo-title">
              Find people who
              <span className="pb-5">grow like you.</span>
            </h2>
            <p data-circle-fade className="booth-promo-description">
              Share your current profile, your upskilling priority, and how
              often you want to take part. Start building a circle around what
              matters to you.
            </p>
            <div data-circle-fade>
              <InkButton href="/circle-match" variant="dark">
                Build my circle profile
              </InkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
