import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";

const MIN_DISPLAY_MS = 500;
const FADE_DURATION_MS = 400;

export function Preloader() {
  const [fading, setFading] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    const startTime = performance.now();
    let fadeTimer: number | undefined;
    let unmountTimer: number | undefined;
    let cancelled = false;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const dismiss = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const remaining = prefersReducedMotion ? 0 : Math.max(0, MIN_DISPLAY_MS - elapsed);

      fadeTimer = window.setTimeout(() => {
        if (cancelled) return;
        setFading(true);
        unmountTimer = window.setTimeout(
          () => {
            if (!cancelled) setUnmounted(true);
          },
          prefersReducedMotion ? 0 : FADE_DURATION_MS,
        );
      }, remaining);
    };

    const waitForReady = async () => {
      if (document.readyState !== "complete") {
        await new Promise<void>((resolve) => {
          const onLoad = () => {
            window.removeEventListener("load", onLoad);
            resolve();
          };
          window.addEventListener("load", onLoad);
        });
      }

      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => undefined);
      }

      dismiss();
    };

    void waitForReady();

    return () => {
      cancelled = true;
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
      if (unmountTimer !== undefined) window.clearTimeout(unmountTimer);
    };
  }, []);

  if (unmounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading InteractUp"
      className={`fixed inset-0 z-9999 flex flex-col items-center justify-center bg-[#0a0a0a] transition-opacity duration-400 ease-out ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="animate-pulse">
          <BrandLogo size={64} />
        </div>
        <div className="h-0.5 w-32 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full w-1/2 rounded-full bg-[#ff5230]"
            style={{
              animation: "preloader-slide 1.1s ease-in-out infinite",
            }}
          />
        </div>
      </div>
      <style>{`
        @keyframes preloader-slide {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(200%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse { animation: none; }
        }
      `}</style>
    </div>
  );
}
