import { useEffect, useRef } from "react";
import { Flame } from "lucide-react";
import {
  createEditorialTrigger,
  createLineSplit,
  gsap,
  registerGsapPlugins,
  ScrambleTextPlugin,
  ScrollTrigger,
} from "~/lib/gsap";
import { InkButton } from "~/components/ui/InkButton";
import { publicAsset } from "~/lib/utils";

export function StreakArenaPromoSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrollTrigger;
    void ScrambleTextPlugin;

    const section = sectionRef.current;
    if (!section) return;

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = section.querySelector<HTMLElement>("#streak-arena-promo-title");
        const split = createLineSplit(heading);

        const tl = gsap.timeline({
          scrollTrigger: createEditorialTrigger(section),
          defaults: { ease: "power3.out" },
        });

        tl.to("[data-streak-eyebrow-text]", {
          duration: 0.6,
          scrambleText: {
            text: "STREAK ARENA",
            chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ ",
            speed: 0.75,
          },
        })
          .from(
            split ? split.lines : "#streak-arena-promo-title",
            { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.09 },
            0.08,
          )
          .from(
            "[data-streak-fade]",
            { y: 20, autoAlpha: 0, duration: 0.55, stagger: 0.08 },
            0.2,
          )
          .fromTo(
            "[data-streak-visual]",
            {
              clipPath: "inset(10% 0% 10% 0% round 28px)",
              scale: 0.92,
              autoAlpha: 0,
            },
            {
              clipPath: "inset(0% 0% 0% 0% round 28px)",
              scale: 1,
              autoAlpha: 1,
              duration: 0.9,
            },
            0.16,
          );

        return () => split?.revert();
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
      className="booth-promo-section streak-arena-promo-section"
      aria-labelledby="streak-arena-promo-title"
    >
      <div className="booth-promo-container">
        <div className="booth-promo-grid">
          <div className="booth-promo-copy" data-speed="0.95">
            <p className="booth-promo-eyebrow">
              <Flame size={15} className="text-[#ff5230]" aria-hidden="true" />
              <span data-streak-eyebrow-text>STREAK ARENA</span>
            </p>
            <h2 id="streak-arena-promo-title">
              Small wins make
              <span className="pb-4">lasting streaks.</span>
            </h2>
            <p data-streak-fade className="booth-promo-description">
              Turn steady effort into a habit. Track your daily progress,
              celebrate each milestone, and keep your momentum going in Streak
              Arena.
            </p>
            <div data-streak-fade>
              <InkButton href="/streak-arena" variant="dark">
                Enter Streak Arena
              </InkButton>
            </div>
          </div>

          <div data-speed="1.09">
            <div
              data-streak-visual
              className="booth-promo-visual streak-arena-promo-visual"
            >
              <img
                src={publicAsset("streak-arena-preview.svg")}
                alt="Streak Arena preview showing a seven-day streak and weekly activity"
                width="760"
                height="600"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
