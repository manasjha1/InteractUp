import { useEffect, useRef } from "react";
import { ArrowUpRight, Mic, Sparkles } from "lucide-react";
import {
  createEditorialTrigger,
  createLineSplit,
  gsap,
  registerGsapPlugins,
  ScrambleTextPlugin,
  ScrollTrigger,
} from "~/lib/gsap";
import { InkButton } from "~/components/ui/InkButton";
import { AppLink } from "~/components/ui/AppLink";
import { publicAsset } from "~/lib/utils";

export function BoothPromoSection() {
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
        const heading = section.querySelector<HTMLElement>("#booth-promo-title");
        const split = createLineSplit(heading);

        const tl = gsap.timeline({
          scrollTrigger: createEditorialTrigger(section),
          defaults: { ease: "power3.out" },
        });

        tl.to("[data-booth-eyebrow-text]", {
          duration: 0.6,
          scrambleText: {
            text: "SPEAKING PRACTICE",
            chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ ",
            speed: 0.75,
          },
        })
          .from(
            split ? split.lines : "#booth-promo-title",
            { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.09 },
            0.08,
          )
          .from(
            "[data-booth-fade]",
            { y: 22, autoAlpha: 0, duration: 0.55, stagger: 0.08 },
            0.2,
          )
          .fromTo(
            "[data-booth-visual]",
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
      className="booth-promo-section"
      aria-labelledby="booth-promo-title"
    >
      <div className="booth-promo-container">
        <div className="booth-promo-grid">
          <div className="booth-promo-copy" data-speed="0.95">
            <p className="booth-promo-eyebrow">
              <Mic size={15} className="text-[#a574f4]" aria-hidden="true" />
              <span data-booth-eyebrow-text>SPEAKING PRACTICE</span>
            </p>
            <h2 id="booth-promo-title">
              Your next big idea starts with
              <span>one brave minute.</span>
            </h2>
            <p data-booth-fade className="booth-promo-description">
              Step into the Speaker Booth for a spontaneous prompt, a timer
              that fits your practice, and instant feedback on your delivery.
            </p>
            <div data-booth-fade className="booth-promo-actions">
              <InkButton href="/booth" variant="dark">
                Try the booth
              </InkButton>
              <InkButton
                href="/booth"
                variant="outline"
                icon={<Sparkles size={15} aria-hidden="true" />}
              >
                Start a challenge
              </InkButton>
            </div>
            <p data-booth-fade className="booth-promo-note">
              Pick a prompt. Find your flow. Get a little better every time.
            </p>
          </div>

          <div data-speed="1.09">
            <div data-booth-visual className="booth-promo-visual">
              <img
                src={publicAsset("speaker-booth-preview.svg")}
                alt="Speaker Booth preview showing a speech prompt, countdown timer, waveform, and performance scorecard"
                width="760"
                height="600"
                loading="lazy"
              />
              <AppLink
                className="booth-promo-visual-link"
                href="/booth"
                data-cursor="Open"
              >
                Open Speaker Booth
                <ArrowUpRight size={15} aria-hidden="true" />
              </AppLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
