"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Stage = "edit" | "rgb" | "grade";
const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "edit", label: "Edit", hint: "Black and white: move across the frame to compare" },
  { id: "rgb", label: "RGB", hint: "Channels split: move across the frame to pull them apart" },
  { id: "grade", label: "Grade", hint: "The finished frame" },
];
const MAX_W = 960;

const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision mediump float;
varying vec2 uv;
uniform sampler2D tex;
uniform vec2 scale; uniform vec2 shift; // object-fit: cover
uniform vec2 off;                       // channel offset (uv units)
uniform float mode;                     // 0 = edit, 1 = rgb
vec4 at(vec2 u){ return texture2D(tex, u * scale + shift); }
void main(){
  if (mode < 0.5) {
    vec3 c = at(uv).rgb;
    float g = dot(c, vec3(0.299, 0.587, 0.114));
    g = clamp((g - 0.5) * 1.35 + 0.47, 0.0, 1.0);
    gl_FragColor = vec4(vec3(g), 1.0);
  } else {
    float r = at(uv - off).r;
    float g = at(uv).g;
    float b = at(uv + off).b;
    vec3 c = vec3(r, g, b);
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    gl_FragColor = vec4(mix(vec3(l), c, 1.35), 1.0);
  }
}`;

function program(gl: WebGLRenderingContext) {
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

/**
 * A playful look inside the hero: pick Edit or RGB and the live footage shows a black-and-white
 * cut or split colour channels on one side of a line that follows the pointer (drag on touch,
 * slider for keyboard); the finished grade stays on the other side. One small WebGL pass reads
 * each frame once, so it's cheap, and nothing extra downloads. No WebGL: the control hides.
 */
export function BuildInspector({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [stage, setStage] = useState<Stage>("grade");
  const [split, setSplit] = useState(50);
  const [supported, setSupported] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0.85, y: 0.5 });

  useEffect(() => {
    if (stage === "grade") return;
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false });
    const prog = gl && program(gl);
    if (!gl || !prog) {
      setSupported(false);
      setStage("grade");
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uScale = u("scale");
    const uShift = u("shift");
    const uOff = u("off");
    gl.uniform1f(u("mode"), stage === "edit" ? 0 : 1);

    const video = frame.querySelector("video");
    const img = frame.querySelector("img");
    let poster: HTMLImageElement | null = null;
    if (video?.poster) {
      poster = new Image();
      poster.src = video.poster;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let lastKey = "";
    let ox = 0;
    let oy = 0;

    const size = () => {
      const k = Math.min(1, MAX_W / frame.offsetWidth);
      canvas.width = Math.round(frame.offsetWidth * k);
      canvas.height = Math.round(frame.offsetHeight * k);
      gl.viewport(0, 0, canvas.width, canvas.height);
      lastKey = "";
    };
    const source = (): [TexImageSource, number, number, string] | null => {
      if (video && video.readyState >= 2 && video.videoWidth) return [video, video.videoWidth, video.videoHeight, `v${video.currentTime}`];
      if (poster?.complete && poster.naturalWidth) return [poster, poster.naturalWidth, poster.naturalHeight, "p"];
      if (img?.complete && img.naturalWidth) return [img, img.naturalWidth, img.naturalHeight, "i"];
      return null;
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 33) return;
      last = now;
      const s = source();
      if (!s) return;
      const [src, sw, sh, key] = s;
      if (key + canvas.width !== lastKey) {
        lastKey = key + canvas.width;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
        const ac = canvas.width / canvas.height;
        const as = sw / sh;
        const sx = as > ac ? ac / as : 1;
        const sy = as > ac ? 1 : as / ac;
        gl.uniform2f(uScale, sx, sy);
        gl.uniform2f(uShift, (1 - sx) / 2, (1 - sy) / 2);
      }
      // RGB: channels part further the further the pointer is from the centre, plus a slow breath
      const p = pointer.current;
      const tx = 0.006 + Math.abs(p.x - 0.5) * 0.05 + (reduced ? 0 : Math.sin(now / 700) * 0.002);
      const ty = (p.y - 0.5) * 0.012;
      ox += (tx - ox) * 0.2;
      oy += (ty - oy) * 0.2;
      gl.uniform2f(uOff, ox, oy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(frame);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [stage]);

  const showing = stage !== "grade";
  const track = (e: React.PointerEvent) => {
    if (!showing || !frameRef.current) return;
    if (e.pointerType !== "mouse" && e.buttons === 0) return; // touch: only while dragging
    const r = frameRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    pointer.current = { x, y: (e.clientY - r.top) / r.height };
    setSplit(x * 100);
  };
  const active = STAGES.find((s) => s.id === stage)!;

  return (
    <div className={className}>
      <div ref={frameRef} className="relative" onPointerMove={track} onPointerDown={track}>
        {children}
        {showing && (
          <>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
              <span className="meta absolute top-3 left-3 bg-carbon/85 px-2 py-1 text-bone">{active.label}</span>
            </div>
            <span aria-hidden="true" className="meta pointer-events-none absolute top-3 right-3 z-[2] bg-carbon/85 px-2 py-1 text-bone">
              Grade
            </span>
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-[3] w-px bg-signal" style={{ left: `${split}%` }}>
              <span className="absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-signal bg-carbon text-[10px] text-signal">
                ◂▸
              </span>
            </div>
          </>
        )}
      </div>

      {supported && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div role="group" aria-label="Look inside the work" className="meta flex items-center gap-1">
            <span className="mr-3 text-concrete">Look inside</span>
            {STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={stage === s.id}
                onClick={() => setStage(s.id)}
                className={`px-2.5 py-1.5 outline outline-1 transition-colors ${stage === s.id ? "bg-bone text-carbon outline-bone" : "text-bone outline-line hover:outline-line-strong"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="meta flex items-center gap-4 text-concrete">
            {showing && (
              <label className="flex items-center">
                <span className="sr-only">Compare {active.label} with the finished grade</span>
                <input type="range" min={0} max={100} value={Math.round(split)} onChange={(e) => setSplit(Number(e.target.value))} className="w-28 accent-signal" />
              </label>
            )}
            <span aria-live="polite">{active.hint}</span>
          </div>
        </div>
      )}
    </div>
  );
}
