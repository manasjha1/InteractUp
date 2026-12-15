import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  gsap,
  handleInkPointerMove,
  registerGsapPlugins,
  ScrollTrigger,
  SplitText,
} from "~/lib/gsap";
import { BentoGrid } from "../ui/bento-grid";
import { InkButton } from "../ui/InkButton";

const inviteFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSdMgxPpXSfm_bcM1-k07zxvt1ebTF9380SFG9hGs9sjRzjGEw/viewform";

function BentoIllustration({ kind }: { kind: "circle" | "teach" | "grow" | "join" }) {
  return (
    <svg
      className={`mind-bento-illustration mind-bento-illustration-${kind}`}
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {kind === "circle" && (
        <>
          <circle cx="90" cy="59" r="20" className="mind-bento-svg-orange-fill" />
          <circle cx="90" cy="59" r="37" className="mind-bento-svg-ring" />
          <circle cx="90" cy="59" r="53" className="mind-bento-svg-ring mind-bento-svg-ring-faint" />
          <circle cx="90" cy="13" r="7" className="mind-bento-svg-orange-fill" />
          <circle cx="130" cy="82" r="6" className="mind-bento-svg-orange-fill" />
          <circle cx="50" cy="82" r="6" className="mind-bento-svg-orange-fill" />
          <path d="M78 59h24M90 47v24" className="mind-bento-svg-dark-line" />
        </>
      )}
      {kind === "teach" && (
        <>
          <rect x="54" y="18" width="72" height="52" rx="8" className="mind-bento-svg-panel" />
          <path d="M67 34h45M67 45h31M67 56h39" className="mind-bento-svg-line" />
          <path d="M90 71v13m-18 0h36" className="mind-bento-svg-line" />
          <circle cx="48" cy="91" r="12" className="mind-bento-svg-orange-fill" />
          <circle cx="90" cy="91" r="12" className="mind-bento-svg-orange-fill" />
          <circle cx="132" cy="91" r="12" className="mind-bento-svg-orange-fill" />
          <path d="M41 91h14m-7-7v14M83 91h14m-7-7v14M125 91h14m-7-7v14" className="mind-bento-svg-dark-line" />
        </>
      )}
      {kind === "grow" && (
        <>
          <path d="M42 88 68 65l19 13 34-40 17 13" className="mind-bento-svg-line" />
          <path d="M123 36h15v15" className="mind-bento-svg-orange-line" />
          <circle cx="42" cy="88" r="6" className="mind-bento-svg-orange-fill" />
          <circle cx="68" cy="65" r="6" className="mind-bento-svg-orange-fill" />
          <circle cx="87" cy="78" r="6" className="mind-bento-svg-orange-fill" />
          <circle cx="121" cy="38" r="6" className="mind-bento-svg-orange-fill" />
          <path d="M42 101h96" className="mind-bento-svg-faint-line" />
        </>
      )}
      {kind === "join" && (
        <>
          <path d="M90 89V49m0 19L60 48m30 20 30-20" className="mind-bento-svg-line" />
          <circle cx="90" cy="36" r="16" className="mind-bento-svg-orange-fill" />
          <circle cx="52" cy="42" r="13" className="mind-bento-svg-panel" />
          <circle cx="128" cy="42" r="13" className="mind-bento-svg-panel" />
          <path d="M59 91h62" className="mind-bento-svg-orange-line" />
          <path d="M73 103h34" className="mind-bento-svg-faint-line" />
        </>
      )}
    </svg>
  );
}

export function MindNutrientsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrollTrigger;

    const section = sectionRef.current;
    if (!section || section.closest(".home-page")) return;

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = section.querySelector<HTMLElement>("#mind-nutrients-title");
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
          split ? split.lines : "#mind-nutrients-title",
          { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.08 },
          0,
        )
          .from(
            "[data-mind-sub]",
            { y: 18, autoAlpha: 0, duration: 0.55 },
            0.16,
          )
          .from(
            ".mind-nutrients-bento-card",
            { y: 30, autoAlpha: 0, duration: 0.65, stagger: 0.1 },
            0.22,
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
      className="launchpad-story-section launchpad-story-section-mind mind-nutrients-section home-band-dark"
      aria-labelledby="mind-nutrients-title"
    >
      <div className="goodwill-foundations-container">
        <header className="goodwill-foundations-header">
          <h2 id="mind-nutrients-title">
            Mind Nutrients
            <span>make learning multiply.</span>
          </h2>
          <p data-mind-sub>
            Weekly peer-sharing sessions where builders study complex modern
            frameworks, then take turns teaching what they learn.
          </p>
        </header>

        <BentoGrid className="mind-nutrients-bento-grid">
          <article className="launchpad-story-card launchpad-story-card-rose mind-nutrients-bento-card mind-nutrients-bento-card-groups">
            <p>
              Groups of 6–7 student builders choose modern topics like
              operations, casing frameworks, startup models, and valuation to
              study independently.
            </p>
            <BentoIllustration kind="circle" />
            <h3>Small circles, big ideas.</h3>
          </article>

          <article className="launchpad-story-card launchpad-story-card-rose mind-nutrients-bento-card mind-nutrients-bento-card-teaching">
            <p>
              Each builder takes a turn teaching the group in a focused
              10-minute session.
            </p>
            <BentoIllustration kind="teach" />
            <h3>Learn it. Teach it.</h3>
          </article>

          <article className="launchpad-story-card launchpad-story-card-rose mind-nutrients-bento-card mind-nutrients-bento-card-outcomes">
            <p>
              Sharpen thinking under strict timers, build skills by teaching
              others, and create lasting, zero-jealousy professional networks.
            </p>
            <BentoIllustration kind="grow" />
            <h3>Grow together, without ego.</h3>
          </article>

          <article className="launchpad-story-card launchpad-story-card-rose mind-nutrients-bento-card mind-nutrients-bento-card-invite">
            <p>
              Batches are invite-only to preserve high-quality sharing. Apply
              to the weekend active showcase to secure your invitation badge.
            </p>
            <BentoIllustration kind="join" />
            <InkButton href={inviteFormUrl} className="w-fit">
              Join the circle
            </InkButton>
          </article>
        </BentoGrid>
      </div>
    </section>
  );
}
