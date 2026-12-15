import { ArrowUp, Moon } from "lucide-react";
import { smoothScrollTo } from "~/lib/gsap";
import { InkButton } from "~/components/ui/InkButton";
import { navigationItems } from "./Navbar";
import { BrandLogo } from "~/components/ui/BrandLogo";
import { useFirebaseAuth } from "~/lib/useFirebaseAuth";
import { AppLink } from "~/components/ui/AppLink";

export function Footer({
  focusMode,
  onToggleFocus,
  instantBackToTop = false,
}: {
  focusMode: boolean;
  onToggleFocus: () => void;
  instantBackToTop?: boolean;
}) {
  const { user, loading } = useFirebaseAuth();

  return (
    <div className="nc-footer-wrap">
      <footer className="nc-footer" aria-label="Footer">
        {/* Top-right notched cutout housing Back to top */}
        <div className="nc-footer-top-notch">
          <InkButton
            variant="light"
            onClick={() => instantBackToTop ? window.scrollTo({ top: 0, behavior: "auto" }) : smoothScrollTo(0, 0, 1.2)}
            icon={<ArrowUp size={15} />}
            aria-label="Back to top"
          >
            Back to top
          </InkButton>
        </div>

        <div className="mx-auto max-w-310">
          <div className="nc-footer-grid">
            <div>
              <BrandLogo size={56} className="mb-5" />
              <h2 className="m-0 text-4xl font-normal tracking-tight leading-[1.02] text-white font-display-nc">
                From Stage Fear to the{" "}
                <span className="text-[#ff5230]">National Stage.</span>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#a7a7a6]">
                Practise speaking, find your circle and build the confidence to
                take your voice from your first 30-second speech to a national
                stage.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <InkButton href="/booth" variant="light">
                  Try the booth
                </InkButton>
                {!loading && (
                  <InkButton
                    href={user ? "/dashboard" : "/register"}
                    variant="purple"
                  >
                    {user ? "Dashboard" : "Join free"}
                  </InkButton>
                )}
              </div>
            </div>

            <div>
              <p className="m-0 mb-4 font-mono-nc text-[11px] uppercase tracking-widest text-[#8c8c8a]">
                Explore
              </p>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-sm">
                {navigationItems
                  .filter((item) => item.href !== "/dashboard" || user)
                  .map((item) => (
                    <li key={item.href}>
                      <AppLink
                        href={item.href}
                        data-cursor="Open"
                        className="text-white/80 no-underline transition-colors hover:text-[#ff5230]"
                      >
                        {item.label}
                      </AppLink>
                    </li>
                  ))}
              </ul>
            </div>

            <div>
              <p className="m-0 mb-4 font-mono-nc text-[11px] uppercase tracking-widest text-[#8c8c8a]">
                Spaces
              </p>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-sm">
                <li>
                  <AppLink
                    href="/booth"
                    data-cursor="Open"
                    className="text-white/80 no-underline transition-colors hover:text-[#ff5230]"
                  >
                    Speaker Booth
                  </AppLink>
                </li>
                <li>
                  <AppLink
                    href="/circle-match"
                    data-cursor="Open"
                    className="text-white/80 no-underline transition-colors hover:text-[#ff5230]"
                  >
                    Circle Match
                  </AppLink>
                </li>
                <li>
                  <AppLink
                    href="/streak-arena"
                    data-cursor="Open"
                    className="text-white/80 no-underline transition-colors hover:text-[#ff5230]"
                  >
                    Streak Arena
                  </AppLink>
                </li>
                {!loading && !user && (
                  <li>
                    <AppLink
                      href="/login"
                      data-cursor="Open"
                      className="text-white/80 no-underline transition-colors hover:text-[#ff5230]"
                    >
                      Log in
                    </AppLink>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <p className="m-0 mb-4 font-mono-nc text-[11px] uppercase tracking-widest text-[#8c8c8a]">
                University Immersion
              </p>
              <a
                href="https://www.interactup.in/immersion.html"
                data-cursor="Open"
                className="block rounded-[22px] border border-white/10 bg-[#202020] p-5 no-underline transition-colors hover:border-[#ff5230]"
              >
                <span className="font-mono-nc text-[10px] uppercase tracking-widest text-[#ff5230]">
                  New Delhi
                </span>
                <p className="mt-2 mb-0 text-base font-medium text-white">
                  Explore the program →
                </p>
                <p className="mt-1 mb-0 text-xs text-[#8c8c8a]">
                  Hands-on market sprints &amp; cultural immersion.
                </p>
              </a>
            </div>
          </div>

          <div className="nc-footer-bottom-bar">
            <span>INTERACTUP · SPEAKING &amp; PERSONAL GROWTH</span>

          </div>
        </div>

        <p className="nc-footer-wordmark" aria-hidden="true">
          INTERACTUP
        </p>
      </footer>
    </div>
  );
}
