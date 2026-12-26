"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    __revix_intro_has_played?: boolean;
  }
}

/**
 * RevixIntroSplash
 * Zero-flash, luxury intro splash screen on a pure white background.
 * Rendered immediately in the initial markup on page load/refresh of the home page.
 * Once drawing & fill are complete, the white overlay smoothly dissolves to reveal the website.
 * Never interrupts internal page-to-page client navigation.
 */
export function RevixIntroSplash() {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDestroyed, setIsDestroyed] = useState(() => {
    // If intro has already completed in this client-side window session, skip
    if (typeof window !== "undefined" && window.__revix_intro_has_played) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    // If intro has already finished playing in this window session, skip
    if (typeof window !== "undefined" && window.__revix_intro_has_played) {
      setIsDestroyed(true);
      window.dispatchEvent(new CustomEvent("revix-intro-complete"));
      return;
    }

    // Lock body scroll while splash is active
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Timing timeline:
    // 0.0s - 1.5s: Smooth mathematical letter drawing
    // 1.5s - 2.1s: Solid green fill transition
    // 2.2s: Smooth dissolve of the white overlay & mark as played
    // 2.7s: Unmount from DOM & reveal website seamlessly
    const fadeTimer = setTimeout(() => {
      if (typeof window !== "undefined") {
        window.__revix_intro_has_played = true;
      }
      setIsFadingOut(true);
      window.dispatchEvent(new CustomEvent("revix-intro-complete"));
    }, 2200);

    const removeTimer = setTimeout(() => {
      setIsDestroyed(true);
      document.body.style.overflow = originalOverflow;
    }, 2700);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const handleSkip = () => {
    if (typeof window !== "undefined") {
      window.__revix_intro_has_played = true;
    }
    setIsFadingOut(true);
    window.dispatchEvent(new CustomEvent("revix-intro-complete"));
    setTimeout(() => {
      setIsDestroyed(true);
      document.body.style.overflow = "";
    }, 250);
  };

  if (isDestroyed) return null;

  return (
    <div
      id="revix-splash-overlay"
      onClick={handleSkip}
      role="dialog"
      aria-modal="true"
      aria-label="Revix Welcome Animation"
      className={`fixed inset-0 z-[999999] flex items-center justify-center bg-white cursor-pointer transition-opacity duration-600 ease-out select-none ${
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ backgroundColor: "#ffffff" }}
    >
      {/* Centered REVIX Logo with mathematical razor-sharp vector curves */}
      <div className="relative flex items-center justify-center px-6">
        <svg
          viewBox="0 0 250 55"
          className="w-64 sm:w-80 md:w-[440px] h-auto overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle drop shadow filter for luxury depth on white */}
          <defs>
            <filter id="revix-soft-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0A4A2F" floodOpacity="0.08" />
            </filter>
          </defs>

          {/* Group of REVIX Letters */}
          <g id="revix-vector-letters" filter="url(#revix-soft-shadow)">
            {/* R - Left vertical stem */}
            <path
              className="revix-line revix-r-stem"
              d="M 2 18 H 17 V 50 H 2 Z"
            />
            {/* R - Aerodynamic wing loop & diagonal leg */}
            <path
              className="revix-line revix-r-head"
              d="M 3 5 C 7 5, 25 5, 43 5 C 51 5, 56 10, 56 19 C 56 26, 51 31.5, 41 34 L 57 50 H 40 L 26 34.5 H 19 V 27.5 H 37 C 41 27.5, 43 24, 43 19 C 43 14, 40 13.5, 36 13.5 H 14 C 9 13.5, 5 9, 3 5 Z"
            />
            {/* E */}
            <path
              className="revix-line revix-e"
              d="M 61 4 H 102 V 13.5 H 75 V 22 H 99 V 30.5 H 75 V 41.5 H 105 V 51 H 61 Z"
            />
            {/* V */}
            <path
              className="revix-line revix-v"
              d="M 104 4 L 127 51 H 143 L 167 4 H 152 L 135 37 L 119 4 Z"
            />
            {/* I */}
            <path
              className="revix-line revix-i"
              d="M 170 4 H 183 V 51 H 170 Z"
            />
            {/* X */}
            <path
              className="revix-line revix-x"
              d="M 188 4 L 205 27.5 L 187 51 H 205 L 217 35.5 L 229 51 H 247 L 229 27.5 L 246 4 H 228 L 217 19.5 L 205 4 Z"
            />
          </g>
        </svg>
      </div>

      {/* Scoped CSS for the drawing line animation on white */}
      <style jsx>{`
        .revix-line {
          stroke: #0A4A2F;
          stroke-width: 1.5;
          fill: #0A4A2F;
          fill-opacity: 0;
          stroke-dasharray: 400;
          stroke-dashoffset: 400;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        /* Sequential Letter Drawing */
        .revix-r-stem {
          animation:
            drawLine 0.5s cubic-bezier(0.65, 0, 0.35, 1) forwards 0.1s,
            fillBrand 0.6s ease-out forwards 1.45s;
        }
        .revix-r-head {
          animation:
            drawLine 0.75s cubic-bezier(0.65, 0, 0.35, 1) forwards 0.2s,
            fillBrand 0.6s ease-out forwards 1.45s;
        }
        .revix-e {
          animation:
            drawLine 0.65s cubic-bezier(0.65, 0, 0.35, 1) forwards 0.45s,
            fillBrand 0.6s ease-out forwards 1.45s;
        }
        .revix-v {
          animation:
            drawLine 0.65s cubic-bezier(0.65, 0, 0.35, 1) forwards 0.7s,
            fillBrand 0.6s ease-out forwards 1.45s;
        }
        .revix-i {
          animation:
            drawLine 0.45s cubic-bezier(0.65, 0, 0.35, 1) forwards 0.9s,
            fillBrand 0.6s ease-out forwards 1.45s;
        }
        .revix-x {
          animation:
            drawLine 0.7s cubic-bezier(0.65, 0, 0.35, 1) forwards 1.05s,
            fillBrand 0.6s ease-out forwards 1.45s;
        }

        @keyframes drawLine {
          0% {
            stroke-dashoffset: 400;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }

        @keyframes fillBrand {
          0% {
            fill-opacity: 0;
            stroke-width: 1.5;
          }
          100% {
            fill-opacity: 1;
            stroke-width: 0;
          }
        }
      `}</style>
    </div>
  );
}
