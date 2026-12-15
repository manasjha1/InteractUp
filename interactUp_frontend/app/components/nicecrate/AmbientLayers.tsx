import { useEffect, useRef } from "react";
import {
  attachMotionPathDebug,
  DrawSVGPlugin,
  gsap,
  MotionPathPlugin,
  prefersReducedMotion,
  registerGsapPlugins,
} from "~/lib/gsap";

export function AmbientLayers({ focusMode }: { focusMode: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planesLayerRef = useRef<HTMLDivElement>(null);
  const purplePlaneRef = useRef<HTMLDivElement>(null);
  const orangePlaneRef = useRef<HTMLDivElement>(null);
  // const purpleTrailRef = useRef<SVGPathElement>(null);
  // const orangeTrailRef = useRef<SVGPathElement>(null);

  // Ambient caustic shadow light canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let rafId = 0;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const shiftX = Math.sin(time * 0.35) * w * 0.1;
      const shiftY = Math.cos(time * 0.28) * h * 0.08;

      // Soft warm caustic diagonal bands
      const g1 = ctx.createRadialGradient(
        w * 0.18 + shiftX,
        h * 0.24 + shiftY,
        10,
        w * 0.18 + shiftX,
        h * 0.24 + shiftY,
        Math.max(w, h) * 0.55,
      );
      g1.addColorStop(0, "rgba(255, 255, 255, 0.5)");
      g1.addColorStop(0.55, "rgba(165, 116, 244, 0.035)");
      g1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(
        w * 0.82 - shiftX * 0.9,
        h * 0.68 - shiftY * 0.8,
        10,
        w * 0.82 - shiftX * 0.9,
        h * 0.68 - shiftY * 0.8,
        Math.max(w, h) * 0.52,
      );
      g2.addColorStop(0, "rgba(255, 82, 48, 0.04)");
      g2.addColorStop(0.5, "rgba(0, 0, 0, 0.025)");
      g2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      if (!reduced) {
        time += 0.012;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Flying paper planes via GSAP MotionPathPlugin + DrawSVGPlugin + MotionPathHelper
  useEffect(() => {
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const layer = planesLayerRef.current;
    const purplePlane = purplePlaneRef.current;
    const orangePlane = orangePlaneRef.current;
    // const purpleTrail = purpleTrailRef.current;
    // const orangeTrail = orangeTrailRef.current;
    if (!layer || !purplePlane || !orangePlane) {
      return;
    }

    const ctx = gsap.context(() => {
      void MotionPathPlugin;
      void DrawSVGPlugin;

      gsap.set([purplePlane, orangePlane], {
        xPercent: -50,
        yPercent: -50,
        transformOrigin: "50% 50%",
      });

      // const orangeTl = gsap.timeline({ repeat: -1, repeatDelay: 1.5 });
      // orangeTl
      //   .set(orangeTrail, { drawSVG: "0% 0%", opacity: 0.45 })
      //   .to(
      //     orangePlane,
      //     {
      //       duration: 13,
      //       ease: "sine.inOut",
      //       motionPath: {
      //         path: orangeTrail,
      //         align: orangeTrail,
      //         alignOrigin: [0.5, 0.5],
      //         autoRotate: true,
      //       },
      //     },
      //     0,
      //   )
      //   .to(
      //     orangeTrail,
      //     {
      //       duration: 6.5,
      //       drawSVG: "0% 34%",
      //       ease: "sine.out",
      //     },
      //     0,
      //   )
      //   .to(
      //     orangeTrail,
      //     {
      //       duration: 6.5,
      //       drawSVG: "72% 100%",
      //       opacity: 0,
      //       ease: "sine.in",
      //     },
      //     6.5,
      //   );

      // const purpleTl = gsap.timeline({ repeat: -1, delay: 4.2, repeatDelay: 2.2 });
      // purpleTl
      //   .set(purpleTrail, { drawSVG: "0% 0%", opacity: 0.45 })
      //   .to(
      //     purplePlane,
      //     {
      //       duration: 15,
      //       ease: "sine.inOut",
      //       motionPath: {
      //         path: purpleTrail,
      //         align: purpleTrail,
      //         alignOrigin: [0.5, 0.5],
      //         autoRotate: true,
      //       },
      //     },
      //     0,
      //   )
      //   .to(
      //     purpleTrail,
      //     {
      //       duration: 7.5,
      //       drawSVG: "0% 34%",
      //       ease: "sine.out",
      //     },
      //     0,
      //   )
      //   .to(
      //     purpleTrail,
      //     {
      //       duration: 7.5,
      //       drawSVG: "70% 100%",
      //       opacity: 0,
      //       ease: "sine.in",
      //     },
      //     7.5,
      //   );

      attachMotionPathDebug(orangePlane, purplePlane);
    }, layer);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="nc-ambient-caustics"
        aria-hidden="true"
      />
      <div
        ref={planesLayerRef}
        className={`nc-planes-layer ${focusMode ? "is-hidden" : ""}`}
        aria-hidden="true"
      >
        {/* <svg
          className="nc-plane-trail-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
        >
          <path
            ref={orangeTrailRef}
            d="M -90 220 C 260 110, 540 320, 820 180 C 1080 50, 1260 290, 1540 160"
            fill="none"
            stroke="#ff5230"
            strokeWidth="2"
            strokeDasharray="7 8"
            strokeLinecap="round"
            opacity="0"
          />
          <path
            ref={purpleTrailRef}
            d="M 1530 660 C 1180 520, 920 750, 620 600 C 360 470, 140 690, -100 540"
            fill="none"
            stroke="#a574f4"
            strokeWidth="2"
            strokeDasharray="7 8"
            strokeLinecap="round"
            opacity="0"
          />
        </svg> */}

        <div ref={orangePlaneRef} className="nc-plane-item">
          <svg viewBox="0 0 64 64" fill="none">
            <path
              d="M6 30 L58 14 L42 52 L28 38 L58 14 L22 33 Z"
              fill="#ff5230"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M28 38 L24 49 L34 42 Z" fill="#c93618" />
          </svg>
        </div>

        <div ref={purplePlaneRef} className="nc-plane-item">
          <svg viewBox="0 0 64 64" fill="none">
            <path
              d="M6 30 L58 14 L42 52 L28 38 L58 14 L22 33 Z"
              fill="#a574f4"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M28 38 L24 49 L34 42 Z" fill="#7c47d6" />
          </svg>
        </div>
      </div>
    </>
  );
}
