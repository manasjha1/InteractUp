import { useEffect, useRef } from "react";
import {
  gsap,
  registerGsapPlugins,
  ScrollTrigger,
  smoothScrollTo,
} from "~/lib/gsap";

export function ScrollProgressRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!rail || !thumb) return;

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const trackHeight = rail.clientHeight - thumb.clientHeight - 6;
        gsap.set(thumb, { y: self.progress * Math.max(0, trackHeight) });
      },
    });

    return () => trigger.kill();
  }, []);

  const handleRailClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    smoothScrollTo(ratio * maxY, 0, 0.9);
  };

  return (
    <div
      ref={railRef}
      className="nc-scroll-rail"
      onClick={handleRailClick}
      role="presentation"
      title="Scroll progress"
    >
      <div className="nc-scroll-rail-track">
        <div ref={thumbRef} className="nc-scroll-rail-thumb" />
      </div>
    </div>
  );
}
