import { useEffect, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  Handshake,
  Heart,
  Mic2,
  Plus,
  Minus,
  type LucideIcon,
} from "lucide-react";
import {
  createEditorialTrigger,
  createLineSplit,
  Flip,
  gsap,
  MorphSVGPlugin,
  registerGsapPlugins,
  ScrambleTextPlugin,
  ScrollTrigger,
} from "~/lib/gsap";

const foundations: {
  id: string;
  num: string;
  icon: LucideIcon;
  visualLabel: string;
  title: string;
  description: string;
  morphShape: string;
}[] = [
    {
      id: "expression",
      num: "01",
      icon: Mic2,
      visualLabel: "YOUR VOICE MATTERS",
      title: "Fearless Impromptu Expression",
      description:
        "We throw away rehearsed scripts. Members practice spontaneous 2-minute table topics with instant, loving feedback, making fear of the stage vanish forever.",
      morphShape:
        "M12 2 C17.5 2 22 6.5 22 12 C22 17.5 17.5 22 12 22 C6.5 22 2 17.5 2 12 C2 6.5 6.5 2 12 2 Z",
    },
    {
      id: "fellowship",
      num: "02",
      icon: Handshake,
      visualLabel: "PEERS, NOT COMPETITION",
      title: "Non-Transactional Fellowship",
      description:
        "No corporate pretenses or resume bragging. First-year undergrads connect as genuine peers with top-tier MBA scholars and startup builders.",
      morphShape: "M12 2 L22 12 L12 22 L2 12 Z",
    },
    {
      id: "career",
      num: "03",
      icon: BriefcaseBusiness,
      visualLabel: "READY FOR WHAT'S NEXT",
      title: "Placement & Corporate Edge",
      description:
        "Members master spontaneous case studies, unstructured group discussions, and high-pressure interview storytelling that wins dream placements.",
      morphShape: "M4 4 H20 V20 H4 Z",
    },
    {
      id: "wellness",
      num: "04",
      icon: Heart,
      visualLabel: "A SPACE TO RESET",
      title: "Mental Wellness & Sanctuary",
      description:
        "Academic burnout and social isolation are real. Our weekly curated wellness mixers offer an empathetic space to de-stress and be heard.",
      morphShape:
        "M12 1.5 L14.5 9 L22 12 L14.5 15 L12 22.5 L9.5 15 L2 12 L9.5 9 Z",
    },
  ];

export function GoodwillFoundationsSection() {
  const [openId, setOpenId] = useState<string>("expression");
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const morphPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    void ScrollTrigger;
    void ScrambleTextPlugin;
    void MorphSVGPlugin;

    const section = sectionRef.current;
    if (!section || section.closest(".home-page")) return;

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = section.querySelector<HTMLElement>("#goodwill-foundations-title");
        const split = createLineSplit(heading);

        const tl = gsap.timeline({
          scrollTrigger: createEditorialTrigger(section),
          defaults: { ease: "power3.out" },
        });

        tl.from(
          split ? split.lines : "#goodwill-foundations-title",
          { yPercent: 110, autoAlpha: 0, duration: 0.75, stagger: 0.08 },
          0,
        )
          .from(
            "[data-goodwill-sub]",
            { y: 18, autoAlpha: 0, duration: 0.55 },
            0.16,
          )
          .from(
            ".nc-faq-item",
            {
              y: 28,
              scale: 0.97,
              autoAlpha: 0,
              duration: 0.6,
              stagger: 0.09,
            },
            0.2,
          );

        return () => split?.revert();
      });
    }, section);

    return () => {
      media.revert();
      ctx.revert();
    };
  }, []);

  const handleToggle = (id: string, morphShape: string) => {
    if (sectionRef.current?.closest(".home-page")) {
      setOpenId(id);
      morphPathRef.current?.setAttribute("d", morphShape);
      return;
    }
    registerGsapPlugins();
    const list = listRef.current;
    const state = list ? Flip.getState(list.querySelectorAll(".nc-faq-item")) : null;

    setOpenId(id);

    if (morphPathRef.current) {
      gsap.to(morphPathRef.current, {
        duration: 0.5,
        ease: "power2.inOut",
        morphSVG: morphShape,
      });
    }

    requestAnimationFrame(() => {
      if (state) {
        Flip.from(state, {
          duration: 0.45,
          ease: "power3.inOut",
          nested: true,
        });
      }
    });
  };

  return (
    <section
      ref={sectionRef}
      className="goodwill-foundations-section home-band-light"
      aria-labelledby="goodwill-foundations-title"
    >
      <div className="goodwill-foundations-container">
        <div className="nc-faq-layout">
          <header className="goodwill-foundations-header mb-0" data-speed="0.95">
            <div className="flex items-center gap-3 mb-4">
              <span className="nc-faq-badge mb-0">FOUNDATIONS</span>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  ref={morphPathRef}
                  d={foundations[0].morphShape}
                  fill="#a574f4"
                />
              </svg>
            </div>
            <h2 id="goodwill-foundations-title">
              The Goodwill Foundations
              of <span> InteractUp</span>
            </h2>
            <p data-goodwill-sub>
              A community built on fearless expression, genuine fellowship,
              practical growth, and the space to feel supported.
            </p>
          </header>

          <div ref={listRef} className="nc-faq-list" data-speed="1.05">
            {foundations.map(
              ({ id, num, icon: Icon, visualLabel, title, description, morphShape }) => {
                const isOpen = openId === id;
                return (
                  <article
                    key={id}
                    aria-labelledby={`goodwill-foundation-${id}`}
                    className={`nc-faq-item ${isOpen ? "is-open" : ""}`}
                    onClick={() => handleToggle(id, morphShape)}
                    data-cursor="Open"
                  >
                    <span className="nc-faq-watermark" aria-hidden="true">
                      {num}
                    </span>
                    <div className="nc-faq-item-head">
                      <div className="nc-faq-item-left">
                        <span className="nc-faq-num">{num}</span>
                        <h3
                          id={`goodwill-foundation-${id}`}
                          className="nc-faq-item-title"
                        >
                          {title}
                        </h3>
                      </div>
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-full ${isOpen
                          ? "bg-black text-white"
                          : "bg-black/5 text-black"
                          }`}
                        aria-hidden="true"
                      >
                        {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                      </span>
                    </div>

                    {isOpen && (
                      <div className="nc-faq-body">
                        <div className="nc-faq-icon-box" aria-hidden="true">
                          <Icon size={26} strokeWidth={1.7} />
                        </div>
                        <div className="">
                          <span className=" text-left text-black text-sm font-medium font-inter-tight">
                            {visualLabel}
                          </span>
                          <p className="
                          text-left text-sm text-black font-normal font-inter-tight">
                            {description}
                          </p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              },
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
