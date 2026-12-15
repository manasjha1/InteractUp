import { useState } from "react";
import { ArrowUpRight, Compass, Flame, Mic2, UsersRound, X } from "lucide-react";
import { InkButton } from "~/components/ui/InkButton";
import { useFirebaseAuth } from "~/lib/useFirebaseAuth";
import { AppLink } from "~/components/ui/AppLink";

const quickSpaces = [
  {
    label: "Speaker Booth",
    tag: "01 · SPEAKING",
    href: "/booth",
    icon: Mic2,
  },
  {
    label: "Circle Match",
    tag: "02 · COMMUNITY",
    href: "/circle-match",
    icon: UsersRound,
  },
  {
    label: "Streak Arena",
    tag: "03 · HABITS",
    href: "/streak-arena",
    icon: Flame,
  },
] as const;

export function QuickDock() {
  const [open, setOpen] = useState(false);
  const { user, loading } = useFirebaseAuth();

  return (
    <>
      <button
        type="button"
        data-cursor="Open"
        onClick={() => setOpen(true)}
        className="nc-dock-tab"
        aria-label="Open InteractUp quick spaces"
      >
        <Compass size={15} aria-hidden="true" />
        <span>Spaces</span>
      </button>

      {open && (
        <>
          <div
            className="nc-dock-backdrop"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className="nc-dock-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="InteractUp quick spaces"
          >
            <div className="mx-auto max-w-290">
              <div className="flex items-center justify-between gap-4 pb-6 border-b border-black/10">
                <div className="flex items-center gap-3">
                  <h2 className="m-0 text-3xl font-normal tracking-tight font-display-nc">
                    InteractUp Spaces
                  </h2>
                  <span className="rounded-full bg-black px-3 py-1 text-xs font-mono-nc text-white">
                    03
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close drawer"
                  className="grid h-10 w-10 place-items-center rounded-full bg-black text-white transition-transform hover:scale-105 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {quickSpaces.map(({ label, tag, href, icon: Icon }) => (
                  <AppLink
                    key={href}
                    href={href}
                    data-cursor="Open"
                    className="group flex flex-col justify-between rounded-[14px] border border-black/10 bg-white p-6 no-underline"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-nc text-[11px] tracking-widest text-[#8c8c8a]">
                        {tag}
                      </span>
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#efefed] text-black">
                        <Icon size={18} />
                      </span>
                    </div>
                    <div className="mt-8 flex items-center justify-between">
                      <span className="text-xl font-medium tracking-tight text-black">
                        {label}
                      </span>
                      <ArrowUpRight
                        size={18}
                        className="text-black/50"
                      />
                    </div>
                  </AppLink>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                  document.getElementById("impact-growth")?.scrollIntoView({ behavior: "auto" });
                  }}
                  className="border-0 bg-transparent p-0 font-mono-nc text-xs text-black/60 underline underline-offset-4 hover:text-black cursor-pointer"
                >
                  Jump to Growth Promise ↓
                </button>
                {!loading && (
                  <InkButton
                    href={user ? "/dashboard" : "/register"}
                    variant="dark"
                  >
                    {user ? "Dashboard" : "Join free"}
                  </InkButton>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
