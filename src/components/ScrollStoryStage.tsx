import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Compass,
  Navigation,
  Radio,
  ShieldCheck,
  Truck,
  Warehouse,
} from 'lucide-react';
import { renderFreightFrame } from '../canvas/freightCanvasRenderer';
import { BRAND_NAME, HUB_LOCATION } from '../data/transportConfig';

gsap.registerPlugin(ScrollTrigger);

interface ScrollStoryStageProps {
  onOpenQuote: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

function getActMeta(p: number) {
  if (p < 0.18) {
    return { code: 'ACT 01', label: 'YARD CONTAINER LIFT', darkBg: false };
  }
  if (p < 0.42) {
    return { code: 'ACT 02', label: 'TRAILER COUPLING', darkBg: false };
  }
  if (p < 0.62) {
    return { code: 'ACT 03', label: 'HIGHWAY TELEMETRY CORRIDOR', darkBg: false };
  }
  if (p < 0.86) {
    return { code: 'ACT 04', label: 'PAN-INDIA EXPRESSWAY', darkBg: true };
  }
  return { code: 'ACT 05', label: 'CONNECTING INDIA BY ROAD', darkBg: true };
}

export function ScrollStoryStage({ onOpenQuote }: ScrollStoryStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let lenis: Lenis | null = null;
    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
    }

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        setProgress(self.progress);
      },
    });

    const startTime = performance.now();
    const tick = (time: number) => {
      if (lenis) lenis.raf(time * 1000);
      const elapsed = reducedMotion ? 0 : (performance.now() - startTime) * 0.001;
      renderFreightFrame({
        ctx,
        width,
        height,
        progress: progressRef.current,
        elapsed,
      });
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('resize', resize);
      gsap.ticker.remove(tick);
      trigger.kill();
      if (lenis) lenis.destroy();
    };
  }, [reducedMotion]);

  const scrollToProgress = (targetProgress: number) => {
    const container = containerRef.current;
    if (!container) return;
    const maxScroll = container.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.max(0, maxScroll * targetProgress),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const act = getActMeta(progress);

  // Act opacity / transform choreography
  const act1Opacity = 1 - smoothstep(0.08, 0.14, progress);
  const act2Opacity =
    smoothstep(0.21, 0.27, progress) * (1 - smoothstep(0.38, 0.43, progress));
  const act2MarqueeX = (0.29 - progress) * 420;
  const act3Opacity =
    smoothstep(0.45, 0.5, progress) * (1 - smoothstep(0.58, 0.63, progress));
  const act4Opacity =
    smoothstep(0.68, 0.74, progress) * (1 - smoothstep(0.83, 0.87, progress));
  const act5Opacity = smoothstep(0.88, 0.94, progress);

  const pct = Math.round(progress * 100);
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);

  return (
    <div ref={containerRef} className="relative w-full h-[650vh]">
      {/* Sticky 100vw x 100vh Stage */}
      <div className="sticky top-0 w-full h-screen overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block w-full h-full"
          aria-label="Interactive 5-Act Freight Scroll Choreography"
        />

        {/* Top Editorial Navigation Bar */}
        <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-1 sm:gap-3 px-2 sm:px-8 py-3 sm:py-5">
          <div
            className={`pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 rounded-full border px-2 sm:px-3.5 py-1.5 sm:py-2 backdrop-blur-md transition-colors duration-300 shrink-0 ${
              act.darkBg
                ? 'border-white/15 bg-[#060A14]/75 text-white'
                : 'border-slate-900/15 bg-white/75 text-[#060A14]'
            }`}
          >
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#0284C7] animate-pulse shrink-0" />
            <span className="font-display text-[8.5px] sm:text-sm md:text-base font-extrabold tracking-tight whitespace-nowrap">
              {BRAND_NAME}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1 sm:gap-2 rounded-full border px-1.5 sm:px-4 py-1 sm:py-1.5 font-mono text-[8px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest backdrop-blur-md transition-colors duration-300 shrink-0 ${
              act.darkBg
                ? 'border-sky-400/25 bg-[#060A14]/75 text-sky-300'
                : 'border-slate-900/15 bg-white/75 text-slate-700'
            }`}
          >
            <span className="font-bold text-[#0284C7]">{act.code}</span>
            <span className="hidden md:inline opacity-40">//</span>
            <span className="hidden md:inline">{act.label}</span>
          </div>

          <button
            type="button"
            onClick={onOpenQuote}
            className="pointer-events-auto inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-[9.5px] sm:text-sm px-2.5 sm:px-4 py-1.5 sm:py-2 shadow-lg transition-colors shrink-0 whitespace-nowrap"
          >
            <span className="sm:hidden">Quote</span>
            <span className="hidden sm:inline">Book Cargo</span>
            <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </button>
        </header>

        {/* ACT 1 OVERLAY (0% - 14%): Hero Editorial Title */}
        <section
          aria-hidden={act1Opacity < 0.05}
          className="pointer-events-none absolute inset-x-0 top-20 sm:top-24 z-20 px-5 pr-14 sm:px-12 sm:pr-16 transition-opacity duration-150"
          style={{ opacity: act1Opacity }}
        >
          <div className="mx-auto max-w-6xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white/70 px-3 py-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-slate-700 mb-3">
              <Compass className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>{HUB_LOCATION}</span>
            </div>
            <h1 className="font-display text-[19px] sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#060A14] leading-[1.02] max-w-4xl">
              PAN-INDIA ROAD FREIGHT,{' '}
              <span className="text-[#0284C7]">DELIVERED.</span>
            </h1>
            <p className="mt-3 max-w-md text-xs sm:text-sm text-slate-700 leading-relaxed">
              Scroll to follow one SRI RAJAGOPAL container from yard lift to
              heavy-duty trailer coupling and Pan-India expressway dispatch.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#0284C7]">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              <span>Scroll to Lift Container</span>
            </div>
          </div>
        </section>

        {/* ACT 2 OVERLAY (21% - 43%): Dark Wipe Kinetic Marquee + 3 Service Cards */}
        <section
          aria-hidden={act2Opacity < 0.05}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58vh] z-20 flex flex-col justify-center px-4 pr-12 sm:px-10 sm:pr-14 pb-20 sm:pb-24 overflow-hidden"
          style={{ opacity: act2Opacity }}
        >
          <div
            className="whitespace-nowrap font-bebas text-4xl sm:text-7xl tracking-wider text-white/15 select-none mb-4 sm:mb-6"
            style={{ transform: `translateX(${act2MarqueeX}px)` }}
          >
            PAN-INDIA CONTAINER FLEET · EVERYTHING ROAD FREIGHT · PAN-INDIA CONTAINER FLEET ·
          </div>

          <div className="mx-auto w-full max-w-6xl grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-5">
            {[
              {
                Icon: Warehouse,
                title: 'WAREHOUSING & 3PL',
                code: '01 // HUB STORAGE',
                desc: 'Namakkal & metro hub storage, pallet cross-docking, and automated dispatch sync.',
              },
              {
                Icon: Box,
                title: 'HEAVY PROJECT LORRY',
                code: '02 // ODC & RIGGING',
                desc: '40ft trailers, industrial machinery transport, and escorted highway permits.',
              },
              {
                Icon: Truck,
                title: 'PAN-INDIA EXPRESS ROAD',
                code: '03 // FTL & PTL FLEET',
                desc: 'Dedicated 20ft & 32ft SXL/MXL container lorries running daily metro corridors.',
              },
            ].map(({ Icon, title, code, desc }) => (
              <div
                key={title}
                className="pointer-events-auto rounded-2xl border border-white/12 bg-white/[0.04] backdrop-blur-md p-3.5 sm:p-5 text-white hover:border-sky-400/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] tracking-widest text-sky-400">
                    {code}
                  </span>
                  <Icon className="h-4 w-4 text-sky-400" />
                </div>
                <h2 className="font-display text-xs sm:text-sm md:text-base font-bold tracking-tight">
                  {title}
                </h2>
                <p className="hidden sm:block mt-1.5 text-xs text-slate-300 leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ACT 3 OVERLAY (43% - 63%): Split Columns Flanking Central Highway */}
        <section
          aria-hidden={act3Opacity < 0.05}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between pt-20 pb-20 px-4 pr-14 sm:flex-row sm:items-center sm:justify-between sm:py-0 sm:px-10 sm:pr-20"
          style={{ opacity: act3Opacity }}
        >
          {/* Left Column */}
          <div className="w-full max-w-[310px] sm:w-[36%] sm:max-w-[400px] rounded-2xl border border-slate-900/15 bg-white/85 backdrop-blur-md p-3.5 sm:p-5 shadow-lg">
            <div className="inline-flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-widest text-[#0284C7] mb-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>SLA VERIFIED</span>
            </div>
            <h2 className="font-display text-base sm:text-lg md:text-2xl xl:text-[26px] font-extrabold text-[#060A14] leading-[1.08] tracking-tight break-normal">
              RELIABILITY AT EVERY MILESTONE
            </h2>
            <p className="hidden sm:block mt-2 text-xs text-slate-700 leading-relaxed">
              Automated geofence check-ins across national expressways with 99.4%
              on-time port gate arrival.
            </p>
          </div>

          {/* Right Column */}
          <div className="self-end sm:self-auto w-full max-w-[310px] sm:w-[36%] sm:max-w-[400px] rounded-2xl border border-slate-900/15 bg-white/85 backdrop-blur-md p-3.5 sm:p-5 shadow-lg text-right">
            <div className="inline-flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-widest text-emerald-700 mb-1.5">
              <Radio className="h-3.5 w-3.5 shrink-0 animate-pulse" />
              <span>LIVE TELEMETRY</span>
            </div>
            <h2 className="font-display text-base sm:text-lg md:text-2xl xl:text-[26px] font-extrabold text-[#060A14] leading-[1.08] tracking-tight break-normal">
              REAL-TIME FREIGHT TRACKING
            </h2>
            <p className="hidden sm:block mt-2 text-xs text-slate-700 leading-relaxed">
              Sub-second GPS coordinates, axle temperature sensors, and instant digital
              POD handoff.
            </p>
          </div>
        </section>

        {/* ACT 4 OVERLAY (63% - 86%): Pan-India Express Highway Telemetry */}
        <section
          aria-hidden={act4Opacity < 0.05}
          className="pointer-events-none absolute bottom-20 sm:bottom-10 right-4 sm:right-14 z-20 max-w-[290px] sm:max-w-sm"
          style={{ opacity: act4Opacity }}
        >
          <div className="rounded-2xl border border-sky-300/25 bg-[#060A14]/80 backdrop-blur-md p-4 sm:p-5 text-white shadow-xl">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-sky-400">
              <Navigation className="h-3.5 w-3.5" />
              <span>PAN-INDIA EXPRESSWAY · 24/7 GPS</span>
            </div>
            <h2 className="mt-1.5 font-display text-lg sm:text-xl font-bold">
              Namakkal to Metro Corridors
            </h2>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              Direct FTL &amp; PTL container lorry dispatches linking Tamil Nadu hubs
              to Salem, Bengaluru, Chennai, Hyderabad &amp; Mumbai.
            </p>
          </div>
        </section>

        {/* ACT 5 OVERLAY (86% - 100%): Horizon Outro + KRISH TechWorks Signature */}
        <section
          aria-hidden={act5Opacity < 0.05}
          className="pointer-events-none absolute inset-x-0 bottom-14 sm:bottom-16 z-20 px-5 sm:px-10 text-center"
          style={{ opacity: act5Opacity }}
        >
          <div className="mx-auto max-w-3xl">
            <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.26em] text-sky-300 mb-2">
              {BRAND_NAME} · {HUB_LOCATION}
            </div>
            <h2 className="font-display text-xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.04]">
              CONNECTING INDIA BY ROAD ·{' '}
              <span className="text-sky-400">ON-TIME CONTAINER FLEET</span>
            </h2>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
              <button
                type="button"
                onClick={onOpenQuote}
                className="inline-flex items-center gap-2 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs sm:text-sm px-6 py-3 shadow-xl transition-colors"
              >
                <span>Book Container Lorry</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToProgress(0)}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-white font-mono text-xs px-5 py-3 transition-colors"
              >
                <span>Replay Journey</span>
              </button>
            </div>

            <div className="mt-6 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-slate-300/80">
              ENGINEERED BY <span className="text-white font-bold">KRISH TECHWORKS</span>
            </div>
          </div>
        </section>

        {/* Bottom-Left Circular Scroll Progress Ring + Jump to Quote */}
        <div className="pointer-events-auto fixed left-4 bottom-4 sm:left-6 sm:bottom-6 z-40 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => scrollToProgress(progress > 0.9 ? 0 : 1)}
            title={progress > 0.9 ? 'Back to top' : 'Jump to end'}
            aria-label="Scroll progress indicator"
            className={`group relative flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md shadow-lg transition-colors ${
              act.darkBg
                ? 'border-white/20 bg-[#060A14]/80 text-white'
                : 'border-slate-900/15 bg-white/85 text-[#060A14]'
            }`}
          >
            <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44">
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.15"
                strokeWidth="3"
              />
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                stroke="#0284C7"
                strokeWidth="3"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute font-mono text-[10px] font-bold tabular-nums">
              {pct}%
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenQuote}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest backdrop-blur-md transition-colors ${
              act.darkBg
                ? 'border-white/20 bg-[#060A14]/75 text-slate-200 hover:border-sky-400'
                : 'border-slate-900/15 bg-white/85 text-slate-800 hover:border-[#0284C7]'
            }`}
          >
            <span>Skip / Jump to Quote</span>
          </button>
        </div>
      </div>
    </div>
  );
}
