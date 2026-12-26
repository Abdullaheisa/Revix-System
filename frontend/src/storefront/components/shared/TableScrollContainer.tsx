"use client";

import React, { useRef, useState, useEffect, useCallback, ReactNode } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export interface TableScrollContainerProps {
  children: ReactNode;
  className?: string;
  minWidthClass?: string;
  totalCount?: number;
  recordsLabel?: string;
  hintText?: string;
}

export function TableScrollContainer({
  children,
  className = "",
  minWidthClass = "",
  totalCount,
  recordsLabel,
  hintText,
}: TableScrollContainerProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  const topScrollRef = useRef<HTMLDivElement>(null);
  const mainScrollRef = useRef<HTMLDivElement>(null);

  const [hasOverflow, setHasOverflow] = useState(false);
  const [scrollWidth, setScrollWidth] = useState(0);
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Sync locks to prevent infinite scroll event loops
  const isSyncingFromTop = useRef(false);
  const isSyncingFromMain = useRef(false);

  // Drag-to-scroll state
  const dragInfo = useRef<{
    isDown: boolean;
    startX: number;
    initialScrollLeft: number;
    hasMoved: boolean;
  }>({
    isDown: false,
    startX: 0,
    initialScrollLeft: 0,
    hasMoved: false,
  });

  // Check scroll boundary limits
  const updateScrollBoundaries = useCallback(() => {
    const el = mainScrollRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 1) {
      setHasOverflow(false);
      setCanScrollStart(false);
      setCanScrollEnd(false);
      return;
    }

    setHasOverflow(true);
    setScrollWidth(el.scrollWidth);

    // Direction-aware limits
    const current = Math.abs(el.scrollLeft);
    setCanScrollStart(current > 5);
    setCanScrollEnd(current < maxScroll - 5);
  }, []);

  // Synchronize Top Scroll -> Main Scroll
  const handleTopScroll = useCallback(() => {
    if (!topScrollRef.current || !mainScrollRef.current) return;
    if (isSyncingFromMain.current) {
      isSyncingFromMain.current = false;
      return;
    }
    isSyncingFromTop.current = true;
    mainScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    updateScrollBoundaries();
  }, [updateScrollBoundaries]);

  // Synchronize Main Scroll -> Top Scroll
  const handleMainScroll = useCallback(() => {
    if (!topScrollRef.current || !mainScrollRef.current) return;
    if (isSyncingFromTop.current) {
      isSyncingFromTop.current = false;
      return;
    }
    isSyncingFromMain.current = true;
    topScrollRef.current.scrollLeft = mainScrollRef.current.scrollLeft;
    updateScrollBoundaries();
  }, [updateScrollBoundaries]);

  // Measure on mount, window resize, and DOM mutations
  useEffect(() => {
    const el = mainScrollRef.current;
    if (!el) return;

    const measure = () => {
      if (!el) return;
      const overflow = el.scrollWidth > el.clientWidth + 2;
      setHasOverflow(overflow);
      setScrollWidth(el.scrollWidth);
      updateScrollBoundaries();
    };

    measure();

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    if (el.firstElementChild) {
      ro.observe(el.firstElementChild);
    }

    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [updateScrollBoundaries]);

  // Button navigation
  const handleScrollBy = (direction: "start" | "end") => {
    const el = mainScrollRef.current;
    if (!el) return;

    // In Arabic (RTL), "start" is right and "end" is left.
    // In English (LTR), "start" is left and "end" is right.
    const distance = 340;
    let delta = 0;

    if (isAr) {
      // In RTL, moving to 'start' increases or returns to 0 (rightward)
      delta = direction === "start" ? distance : -distance;
    } else {
      // In LTR, moving to 'start' is negative (leftward)
      delta = direction === "start" ? -distance : distance;
    }

    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  // Mouse Drag-to-Scroll handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Don't intercept clicks on inputs, buttons, links, or controls
    if (
      target.closest(
        'button, a, input, select, textarea, [role="button"], [role="switch"], [data-no-drag]'
      )
    ) {
      return;
    }

    if (!mainScrollRef.current) return;
    dragInfo.current = {
      isDown: true,
      startX: e.pageX,
      initialScrollLeft: mainScrollRef.current.scrollLeft,
      hasMoved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragInfo.current.isDown || !mainScrollRef.current) return;
    const dx = e.pageX - dragInfo.current.startX;
    if (Math.abs(dx) > 4) {
      dragInfo.current.hasMoved = true;
      setIsDragging(true);
      mainScrollRef.current.scrollLeft = dragInfo.current.initialScrollLeft - dx;
    }
  };

  const handleMouseUpOrLeave = () => {
    dragInfo.current.isDown = false;
    setIsDragging(false);
  };

  return (
    <div className={`w-full ${className}`}>
      {/* 1. Top Controls Bar with Scroll Hint & Navigation Arrows */}
      {hasOverflow && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-slate-50/90 border-b border-slate-200/90 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100/70 text-[#14532D] shadow-2xs font-bold shrink-0">
              <RevixIcon name="arrow-right" size={13} className={isAr ? "" : "rotate-180"} />
            </span>
            <span className="font-bold text-slate-700 text-[12px]">
              {hintText ||
                (isAr
                  ? "اسحب الجدول أفقياً أو استخدم شريط التمرير والأسهم لرؤية باقي الأعمدة"
                  : "Scroll horizontally or use top arrows to view all columns")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {typeof totalCount === "number" && (
              <span className="font-mono text-[11px] font-bold text-slate-600 bg-white border border-slate-200 rounded-lg px-2 py-0.5 shadow-2xs">
                {totalCount} {recordsLabel || (isAr ? "سجل" : "records")}
              </span>
            )}

            {/* Directional Scroll Buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleScrollBy(isAr ? "end" : "start")}
                disabled={isAr ? !canScrollEnd : !canScrollStart}
                className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-[#14532D] disabled:opacity-35 disabled:cursor-not-allowed transition-all shadow-2xs cursor-pointer"
                title={isAr ? "تحريك لليمين" : "Scroll Left"}
              >
                <RevixIcon name={isAr ? "chevron-right" : "chevron-left"} size={13} />
                <span>{isAr ? "يمين" : "Left"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleScrollBy(isAr ? "start" : "end")}
                disabled={isAr ? !canScrollStart : !canScrollEnd}
                className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-[#14532D] disabled:opacity-35 disabled:cursor-not-allowed transition-all shadow-2xs cursor-pointer"
                title={isAr ? "تحريك لليسار" : "Scroll Right"}
              >
                <span>{isAr ? "يسار" : "Right"}</span>
                <RevixIcon name={isAr ? "chevron-left" : "chevron-right"} size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Top Synced Horizontal Scrollbar Track (Right at the start of the table!) */}
      {hasOverflow && (
        <div
          ref={topScrollRef}
          dir={isAr ? "rtl" : "ltr"}
          onScroll={handleTopScroll}
          className="w-full overflow-x-auto revix-table-scrollbar bg-slate-100/90 border-b border-slate-200"
          style={{ height: 11 }}
          title={isAr ? "شريط التمرير الأفقي العلوي" : "Top horizontal scrollbar"}
        >
          <div style={{ width: scrollWidth || "100%", height: 1 }} />
        </div>
      )}

      {/* 3. Main Horizontally Scrollable Table Container */}
      <div
        ref={mainScrollRef}
        dir={isAr ? "rtl" : "ltr"}
        onScroll={handleMainScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className={`w-full overflow-x-auto revix-table-scrollbar ${
          hasOverflow ? (isDragging ? "cursor-grabbing select-none" : "cursor-grab") : ""
        } ${minWidthClass}`}
      >
        {children}
      </div>
    </div>
  );
}
