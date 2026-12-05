"use client";

import type { ReactNode } from "react";

type Props = {
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
  className?: string;
  children?: ReactNode;
};

const buttonClass =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-parish-900 shadow-md ring-2 ring-gold-500 hover:bg-gold-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-parish-800";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        d={direction === "left" ? "M14.5 5.5 8 12l6.5 6.5" : "M9.5 5.5 16 12l-6.5 6.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Setas ao lado do conteúdo, sem cobrir a foto nem o texto. */
export function CarouselNavButtons({
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  className,
  children,
}: Props) {
  return (
    <div className={className ?? "flex items-center justify-center gap-3"}>
      <button type="button" aria-label={prevLabel} onClick={onPrev} className={buttonClass}>
        <Chevron direction="left" />
      </button>
      {children}
      <button type="button" aria-label={nextLabel} onClick={onNext} className={buttonClass}>
        <Chevron direction="right" />
      </button>
    </div>
  );
}
