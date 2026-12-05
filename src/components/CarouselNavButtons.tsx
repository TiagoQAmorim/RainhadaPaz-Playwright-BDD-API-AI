"use client";

type Props = {
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
};

const buttonClass =
  "absolute top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-parish-900 shadow-lg ring-2 ring-gold-500 hover:bg-gold-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-parish-800";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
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

export function CarouselNavButtons({ onPrev, onNext, prevLabel, nextLabel }: Props) {
  return (
    <>
      <button type="button" aria-label={prevLabel} onClick={onPrev} className={`left-3 ${buttonClass}`}>
        <Chevron direction="left" />
      </button>
      <button type="button" aria-label={nextLabel} onClick={onNext} className={`right-3 ${buttonClass}`}>
        <Chevron direction="right" />
      </button>
    </>
  );
}
