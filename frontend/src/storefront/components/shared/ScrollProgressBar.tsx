"use client";

import { useEffect, useRef } from "react";

/**
 * ScrollProgressBar
 * - Native 120Hz/60Hz Hardware-accelerated scroll progress
 * - Follows the scroll in real-time with ZERO lag (continuous real-time tracking while scrolling)
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    let ticking = false;

    const update = () => {
      const scrollY =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight =
        document.documentElement.clientHeight || window.innerHeight;
      const maxScroll = Math.max(1, scrollHeight - clientHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      el.style.transform = `scaleX(${progress})`;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3.5px] bg-slate-200/20 pointer-events-none"
    >
      <div
        ref={barRef}
        className="revix-scroll-progress-fill h-full w-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-300 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
      />
    </div>
  );
}

export default ScrollProgressBar;
