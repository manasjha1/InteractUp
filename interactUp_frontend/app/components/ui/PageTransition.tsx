import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { BrandLogo } from "./BrandLogo";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_progress;

  void main() {
    // Diagonal coordinate from bottom-left (0.0) to top-right (1.0)
    float diag = (v_uv.x + v_uv.y) * 0.5;

    // Sweep phase: 0.0 -> 0.5 covers screen, 0.5 -> 1.0 reveals new page
    float edge;
    float alpha;
    if (u_progress < 0.5) {
      float t = u_progress * 2.0;
      edge = mix(-0.25, 1.25, t);
      alpha = 1.0 - smoothstep(edge - 0.14, edge + 0.04, diag);
    } else {
      float t = (u_progress - 0.5) * 2.0;
      edge = mix(-0.25, 1.25, t);
      alpha = smoothstep(edge - 0.04, edge + 0.14, diag);
    }

    // Diagonal light-band highlight along the curtain edge
    float band = exp(-pow((diag - edge) * 14.0, 2.0));
    vec3 baseColor = vec3(0.039, 0.039, 0.039); // #0a0a0a
    vec3 bandColor = vec3(1.0, 0.322, 0.188);   // #ff5230
    vec3 color = mix(baseColor, bandColor, band * 0.65);

    gl_FragColor = vec4(color, alpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function PageTransition() {
  const { pathname } = useLocation();
  const prevPathRef = useRef(pathname);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    setActive(true);
  }, [pathname]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);

    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });
    if (!gl) {
      const timer = window.setTimeout(() => setActive(false), 500);
      return () => window.clearTimeout(timer);
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setActive(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setActive(false);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const progressLoc = gl.getUniformLocation(program, "u_progress");
    const duration = 760;
    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(progressLoc, progress);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (progress < 1) {
        rafId = requestAnimationFrame(render);
      } else {
        setActive(false);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-9999 flex items-center justify-center"
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div className="relative z-10 animate-pulse">
        <BrandLogo size={64} />
      </div>
    </div>
  );
}
