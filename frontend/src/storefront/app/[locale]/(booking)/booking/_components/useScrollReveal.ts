"use client";

import { useState, useEffect, useRef, type RefObject } from "react";

interface UseScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  enterDurationMs?: number;
}

interface UseScrollRevealResult<T extends HTMLElement> {
  sectionRef: RefObject<T | null>;
  isVisible: boolean;
  isEntering: boolean;
}

/**
 * Triggers a smooth scroll-reveal when a section enters the viewport,
 * resets when scrolled back above it so re-scrolling replays the motion,
 * and releases `isEntering` after `enterDurationMs` so hover transforms never clash.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.16,
  rootMargin = "0px 0px -50px 0px",
  enterDurationMs = 1600,
}: UseScrollRevealOptions = {}): UseScrollRevealResult<T> {
  const sectionRef = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isEntering, setIsEntering] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsVisible(true);
          setIsEntering(true);
        } else if (entry.boundingClientRect.top > 0) {
          setIsVisible(false);
          setIsEntering(false);
        }
      },
      { threshold, rootMargin }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  useEffect(() => {
    if (!isEntering) return;
    const timer = window.setTimeout(() => {
      setIsEntering(false);
    }, enterDurationMs);
    return () => window.clearTimeout(timer);
  }, [isEntering, enterDurationMs]);

  return { sectionRef, isVisible, isEntering };
}
