import { useEffect, useRef } from "react";
import {
  gsap,
  registerGsapPlugins,
  ScrollTrigger,
  SplitText,
} from "~/lib/gsap";

const testimonials = [
  {
    id: "arjun",
    quote:
      "In my first week at B-school, I shook every time a professor called my name. Four weeks at InteractUp completely rewired my confidence. I ended up placing in top-bracket consulting.",
    name: "Arjun S.",
    role: "MBA Student, Class of 2026",
  },
  {
    id: "rhea",
    quote:
      "Most college clubs are about ego and hierarchy. InteractUp is the complete opposite. It is an authentic safe space where people genuinely cheer for your growth.",
    name: "Rhea K.",
    role: "Undergraduate Leader, Delhi Chapter",
  },
  {
    id: "tanvi",
    quote:
      "The Connect Circles saved my mental health during placement season. Having a group of 5,000 supportive peers behind me makes you unstoppable.",
    name: "Tanvi M.",
    role: "Core Committee Member",
  },
  {
    id: "megha",
    quote:
      "InteractUp has helped me bring people together, lead with empathy, and create a space where every voice feels welcome.",
    name: "Megha",
    role: "President",
  },
  {
    id: "ananya",
    quote:
      "Being part of the core team has helped me grow in confidence while creating meaningful experiences for our community.",
    name: "Ananya",
    role: "Core Member",
  },
] as const;

export function CommunityTestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrollTrigger;

    const section = sectionRef.current;
    if (!section || section.closest(".home-page")) return;

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = section.querySelector<HTMLElement>(
          "#community-testimonials-title",
        );
        const split = heading
          ? SplitText.create(heading, {
              type: "lines",
              mask: "lines",
              linesClass: "nc-split-line-mask",
            })
          : null;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
          defaults: { ease: "power3.out" },
        });

        timeline
          .from(
            split ? split.lines : "#community-testimonials-title",
            { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.08 },
            0,
          )
          .from(
            "[data-testimonials-sub]",
            { y: 18, autoAlpha: 0, duration: 0.55 },
            0.16,
          );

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
      className="community-testimonials-section home-band-light"
      aria-labelledby="community-testimonials-title"
    >
      <div className="community-testimonials-container">
        <header className="community-testimonials-header">
          <h2 id="community-testimonials-title">
            Loved by students and
            <span>changemakers alike.</span>
          </h2>
          <p data-testimonials-sub>
            Hear how the InteractUp community is helping people build
            confidence, find support, and grow together.
          </p>
        </header>

        <div className="community-testimonials-grid">
          {testimonials.map(({ id, quote, name, role }) => (
            <article
              className="community-testimonial"
              key={id}
              aria-labelledby={`community-testimonial-${id}`}
            >
              <div className="community-testimonial-author">
                <span className="community-testimonial-avatar" aria-hidden="true">
                  {name.trim().charAt(0).toUpperCase()}
                </span>
                <span>
                  <strong id={`community-testimonial-${id}`}>{name}</strong>
                  <small>{role}</small>
                </span>
              </div>
              <blockquote>
                <p>{quote}</p>
              </blockquote>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
