import { useEffect, useRef } from "react";
import {
  gsap,
  registerGsapPlugins,
  ScrambleTextPlugin,
  ScrollTrigger,
  SplitText,
} from "~/lib/gsap";
import { InkButton } from "~/components/ui/InkButton";

const pitchDeckFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSeScSZcuZVs191TnoDtgXVewBNt3OhssblJOaF_JRnWg0Ch0g/viewform";

export function StartupLaunchpadSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrollTrigger;
    void ScrambleTextPlugin;

    const section = sectionRef.current;
    if (!section || section.closest(".home-page")) return;

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = section.querySelector<HTMLElement>(
          "#startup-launchpad-title",
        );
        const split = heading
          ? SplitText.create(heading, {
            type: "lines",
            mask: "lines",
            linesClass: "nc-split-line-mask",
          })
          : null;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
          defaults: { ease: "power3.out" },
        });

        tl.from(
          split ? split.lines : "#startup-launchpad-title",
          { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.08 },
          0,
        )
          .from(
            "[data-launchpad-sub]",
            { y: 18, autoAlpha: 0, duration: 0.55 },
            0.16,
          )
          .from(
            ".launchpad-story-section-startup .launchpad-story-card",
            { y: 34, autoAlpha: 0, duration: 0.65, stagger: 0.12 },
            0.22,
          );

        section
          .querySelectorAll<HTMLElement>(".launchpad-story-metric")
          .forEach((metric) => {
            const finalNum = metric.textContent?.trim() || "";
            gsap.to(metric, {
              duration: 0.7,
              scrambleText: { text: finalNum, chars: "0123456789", speed: 0.75 },
              scrollTrigger: {
                trigger: metric,
                start: "top 86%",
                once: true,
              },
            });
          });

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
      className="launchpad-story-section launchpad-story-section-startup home-band-light"
      aria-labelledby="startup-launchpad-title"
    >
      <div className="goodwill-foundations-container">
        <header className="goodwill-foundations-header">
          <h2 id="startup-launchpad-title">
            Startup Launchpad
            <span>turns ideas into action.</span>
          </h2>
          <p data-launchpad-sub>
            Co-create early-stage products, find complementary co-founders,
            and track the operational steps that move an idea forward.
          </p>
        </header>

        <div className="launchpad-story-grid">
          <article className="launchpad-story-card launchpad-story-card-light">
            <span className="launchpad-story-metric">01</span>
            <h3>MVP testing</h3>
            <p>
              Launch a functional, simple mockup of your business to the
              community and get early feedback.
            </p>
            <p className="launchpad-story-card-note">
              Weekly check-ins resolve roadblocks and keep the focus on peer
              ownership—not transactional card-swapping.
            </p>
          </article>

          <article className="launchpad-story-card launchpad-story-card-purple">
            <span className="launchpad-story-metric">02</span>
            <h3>Co-founder matching</h3>
            <p>
              Share your startup outline and the operational skills you need to
              find compatible builder profiles.
            </p>
            <p className="launchpad-story-card-note">
              Connect with CA, MBA, and tech minds who complement your
              strengths.
            </p>
          </article>

          <article className="launchpad-story-card launchpad-story-card-rose">
            <span className="launchpad-story-metric">03</span>
            <h3>Venture pitching</h3>
            <p>
              Share outlines and pitch files inside safe weekend showcases.
              Turn a promising idea into a clear next step.
            </p>
            <div className="mt-auto pt-4 text-black">
              <InkButton
                className="text-black"
                href={pitchDeckFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="light"
              >
                Submit pitch deck
              </InkButton>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
