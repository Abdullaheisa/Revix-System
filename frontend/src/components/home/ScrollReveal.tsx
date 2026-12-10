"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  variant?: "up" | "scale" | "start" | "end";
  className?: string;
}

const VARIANT_FROM: Record<NonNullable<ScrollRevealProps["variant"]>, string> = {
  up: "translate3d(0, 22px, 0)",
  scale: "translate3d(0, 16px, 0) scale(0.97)",
  start: "translate3d(-18px, 0, 0)",
  end: "translate3d(18px, 0, 0)",
};

export function ScrollReveal({
  children,
  delay = 0,
  variant = "up",
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      style={
        {
          "--reveal-delay": `${delay}ms`,
          "--reveal-from": VARIANT_FROM[variant],
        } as CSSProperties
      }
      className={`revix-reveal ${className}`.trim()}
    >
      {children}
    </div>
  );
}
