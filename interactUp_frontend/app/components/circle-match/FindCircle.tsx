import { ArrowRight, Sparkles } from "lucide-react";

type Recommendation = {
  title: string;
  description: string;
  href: string;
  action: string;
};

const recommendations: Record<string, Recommendation[]> = {
  "Impromptu Speaking, Stage Fear & Fluency": [
    {
      title: "Fluency Sessions",
      description:
        "Interactive, small-group sessions led by certified trainer Mrs. Shweta Shukla to ease public-speaking anxiety and stage fear. Weekly batches.",
      href: "https://docs.google.com/forms/d/e/1FAIpQLSfCyGthrh57KDbl2XT_Nc4DkMB6TRXofwdxdWgghfOvIvaNAw/viewform",
      action: "Apply for a session",
    },
    {
      title: "Theatre & Creative Arts",
      description:
        "A creative theatre collective for scriptwriters, actors, and artists to express their voices and build speaking confidence through weekend practice.",
      href: "https://forms.gle/PW6s6u4vn4RMKpxs8",
      action: "Join the collective",
    },
    {
      title: "Weekend Active Showcases",
      description:
        "Join weekend debates, speech contests, and open fluency rounds, with a path into the InteractUp community Inner Circle.",
      href: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
      action: "Join the community",
    },
  ],
  "Personal Branding & LinkedIn Networks": [
    {
      title: "LinkedIn Personal Branding",
      description:
        "Build organic LinkedIn visibility and a confident personal brand in a collaborative, ego-free mastermind group.",
      href: "https://forms.gle/u7ybJGzvtaaZyimN9",
      action: "Apply to join",
    },
    {
      title: "Mind Nutrients",
      description:
        "An invite-only peer-learning network where student builders take turns teaching modern topics like AI and personal growth in weekly sessions.",
      href: "https://docs.google.com/forms/d/e/1FAIpQLSdMgxPpXSfm_bcM1-k07zxvt1ebTF9380SFG9hGs9sjRzjGEw/viewform",
      action: "Request an invitation",
    },
  ],
  "Mental Wellness, Support & True Friends": [
    {
      title: "Connect Circle",
      description:
        "A peer-to-peer circle focused on emotional support, social wellness, and building deeper, more supportive friendships. Meets bi-weekly.",
      href: "https://docs.google.com/forms/d/e/1FAIpQLSe3nTzLVauoKqW4Id1f9com6kNzV_T5M8M__3EqkxrlFcV_1A/viewform",
      action: "Apply to Connect Circle",
    },
    {
      title: "Theatre & Creative Arts",
      description:
        "A creative theatre collective for scriptwriters, actors, and artists to express their voices and build speaking confidence through weekend practice.",
      href: "https://docs.google.com/forms/d/e/1FAIpQLSe9yLiKnRTHFHy5QUespX6GtbyLDnZi_8Lr0Tm7bmTjE7iGDA/viewform",
      action: "Join the collective",
    },
    {
      title: "InteractUp Social",
      description:
        "Join community service, donation drives, and youth mental-health support through monthly projects.",
      href: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
      action: "Join InteractUp Social",
    },
  ],
  "Structured Problem-Solving, Casework & Analytical Skills": [
    {
      title: "LinkedIn Personal Branding",
      description:
        "Build organic LinkedIn visibility and a confident personal brand in a collaborative, ego-free mastermind group.",
      href: "https://forms.gle/u7ybJGzvtaaZyimN9",
      action: "Apply to join",
    },
    {
      title: "Mind Nutrients",
      description:
        "An invite-only peer-learning network where student builders take turns teaching modern topics like AI and personal growth in weekly sessions.",
      href: "https://docs.google.com/forms/d/e/1FAIpQLSdMgxPpXSfm_bcM1-k07zxvt1ebTF9380SFG9hGs9sjRzjGEw/viewform",
      action: "Request an invitation",
    },
  ],
  "Creative Writer, Actor, or Artist": [
    {
      title: "Connect Circle",
      description:
        "A peer-to-peer circle focused on emotional support, social wellness, and building deeper, more supportive friendships. Meets bi-weekly.",
      href: "https://docs.google.com/forms/d/e/1FAIpQLSe3nTzLVauoKqW4Id1f9com6kNzV_T5M8M__3EqkxrlFcV_1A/viewform",
      action: "Apply to Connect Circle",
    },
    {
      title: "Weekend Active Showcases",
      description:
        "Join weekend debates, speech contests, and open fluency rounds, with a path into the InteractUp community Inner Circle.",
      href: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
      action: "Join the community",
    },
  ],
};

type FindCircleProps = {
  priority: string;
};

export function FindCircle({ priority }: FindCircleProps) {
  const matches = recommendations[priority];

  return (
    <section
      className="circle-match-results"
      aria-live="polite"
      aria-labelledby="circle-match-results-title"
    >
      <header className="circle-match-results-heading">
        <div className="circle-match-results-copy">
          <p className="circle-match-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            YOUR NEXT CHAPTER
          </p>
          <h2 id="circle-match-results-title">
            Your people are <span>out there.</span>
          </h2>
          <p>
            Here are a few places to start, based on what you want to grow.
          </p>
        </div>
        <div className="circle-match-results-focus">
          <span>YOUR FOCUS</span>
          <strong>{priority}</strong>
        </div>
      </header>
      {matches ? (
        <div className="circle-match-results-grid">
          {matches.map((recommendation, index) => (
            <article
              className="circle-match-result-card"
              key={`${recommendation.title}-${recommendation.href}`}
            >
              <div className="circle-match-result-copy">
                <span className="circle-match-result-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{recommendation.title}</h3>
                <p>{recommendation.description}</p>
              </div>
              <a
                className="circle-match-result-action"
                href={recommendation.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {recommendation.action}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      ) : (
        <p role="status">No recommendations are available for this priority yet.</p>
      )}
    </section>
  );
}
