import { Dot } from "lucide-react";
import { Link } from "react-router";

type Card = {
  index: string;
  title: string;
  description: string;
  image: string;
  href: string;
};

const CARDS: Card[] = [
  {
    index: "01",
    title: "Track your streak & earn badges",
    description:
      "Turn steady effort into a habit. Track your daily progress and keep your momentum going.",
    image: "https://i.pinimg.com/736x/5a/90/69/5a9069a3741e0f6b2b076b7099ddfc50.jpg",
    href: "/streak-arena",
  },
  {
    index: "02",
    title: "Find your match",
    description:
      "A studio catalog built around texture and restraint, where each frame leaves room for the object to breathe.",
    image: `https://i.pinimg.com/736x/be/5a/12/be5a12362f9ee1266fffd3ede93836be.jpg`,
    href: "/circle-match",
  },
  {
    index: "03",
    title: "Speak clearly & move confident",
    description:
      "Pieces shaped to outlast trends — matte stoneware, warm ash glaze, and forms that settle into daily use.",
    image: `https://i.pinimg.com/736x/1f/fa/0d/1ffa0d9f080bf7d90632ed30ff7b5612.jpg`,
    href: "/booth",
  },
  // {
  //   index: "04",
  //   title: "A shelf worth returning to",
  //   description:
  //     "Curated vessels and tableware arranged like a small exhibition — tactile, calm, and easy to browse.",
  //   image: "https://i.pinimg.com/736x/1c/86/1e/1c861e36eda929dd5c4af7dcf8f476f4.jpg",
  // },
];

export default function StackScrollReveal() {
  return (
    <section
      className="home-stack-section home-band-light px-0 py-0 md:px-5 md:py-20 bg-black"
      aria-label="Discover the InteractUp experience"
    >
      <div className="home-stack-container">

        <header className="max-w-225 mb-16">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs text-gray-200 font-geist-mono font-normal flex items-center gap-1 mb-0">
              <Dot className="size-10 text-orange-500" /> EVERYDAY MOVES
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#a574f4" />
            </svg>
          </div>
          <h2 className="m-0 text-white text-2xl md:text-4xl lg:text-6xl font-georgia font-medium tracking-tighter mb-2">
            Find Your next<span className=" w-fit text-orange-500"> Move</span>.

          </h2>
          <p data-launchpad-sub className="mb-4 max-w-180 text-[#9b999e] text-[15px] font-medium font-plus-jakarta-sans tracking-tight">
            Practise, connect, and build momentum with tools made for everyday
            growth.
          </p>
        </header>
        <div className="home-stack-grid">
          {CARDS.map((card, cardIndex) => {
            const isFeatured = cardIndex === 0;
            const cardClassName = isFeatured
              ? "home-stack-card home-stack-card--featured"
              : "home-stack-card";

            return (
              <Link
                to={card.href}
                className={cardClassName}
                key={card.index}
              >
                <div className="home-stack-image group">
                  <img className="group-hover:scale-110" src={card.image} alt="" loading="lazy" />
                  <span>{card.index}</span>
                </div>
                <div className="home-stack-copy">
                  <h2 className="text-white">{card.title}</h2>
                  <p>{card.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
