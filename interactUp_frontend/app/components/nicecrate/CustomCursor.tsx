import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, registerGsapPlugins } from "~/lib/gsap";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("You");
  const [mode, setMode] = useState<"default" | "drag" | "open" | "orange">("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer || prefersReducedMotion()) return;

    registerGsapPlugins();
    const cursor = cursorRef.current;
    if (!cursor) return;

    document.documentElement.classList.add("nc-custom-cursor");

    const xTo = gsap.quickTo(cursor, "x", { duration: 0.18, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.18, ease: "power3.out" });

    const updateCursorFromTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setLabel("You");
        setMode("default");
        return;
      }

      const customEl = target.closest<HTMLElement>("[data-cursor]");
      if (customEl) {
        const val = customEl.getAttribute("data-cursor") || "You";
        setLabel(val);
        if (val.toLowerCase() === "drag") setMode("drag");
        else if (val.toLowerCase() === "open") setMode("open");
        else setMode("orange");
        return;
      }

      const interactive = target.closest("a, button, [role='button']");
      if (interactive) {
        setLabel("Open");
        setMode("open");
        return;
      }

      setLabel("You");
      setMode("default");
    };

    const handleMove = (e: PointerEvent) => {
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);
      updateCursorFromTarget(e.target);
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      document.documentElement.classList.remove("nc-custom-cursor");
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      data-mode={mode}
      className={`nc-cursor ${visible ? "is-visible" : ""}`}
      aria-hidden="true"
    >
      <svg className="nc-cursor-arrow" viewBox="0 0 20 22" fill="none">
        <path
          d="M2.5 2L17.5 10.5L10.5 12.6L7.4 19.5L2.5 2Z"
          fill="currentColor"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="nc-cursor-pill">{label}</span>
    </div>
  );
}
