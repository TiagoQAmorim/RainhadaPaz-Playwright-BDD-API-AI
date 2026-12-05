"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { CarouselNavButtons } from "@/components/CarouselNavButtons";
import { WorkImageLightbox } from "@/components/obra/WorkImageLightbox";
import { useRotatingCarousel } from "@/components/useRotatingCarousel";
import type { HomeCarouselSlide } from "@/lib/home-carousel";
import {
  HOME_SPOTLIGHT_CARD_CLASS,
  HOME_SPOTLIGHT_MEDIA_BOX_CLASS,
} from "@/lib/home-spotlight-layout";
import { RAFFLE_CARTELA_ICON_PATH } from "@/lib/parish-brand";
import { ticketPriceLabel } from "@/lib/raffle-rules";

const ROTATE_MS = 7000;

type Props = {
  slides: HomeCarouselSlide[];
};

const SWIPE_PX = 48;

export function HomeSpotlightCarousel({ slides }: Props) {
  const count = slides.length;
  const { index, select, next, prev, canNavigate } = useRotatingCarousel(count, ROTATE_MS);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  if (count === 0) return null;

  return (
    <div className="relative w-full min-w-0 max-w-full lg:max-w-md">
      <div
        className="group relative grid w-full min-w-0 grid-cols-[minmax(0,1fr)] touch-pan-y select-none"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          touchStart.current = { x: t.clientX, y: t.clientY };
          swiped.current = false;
        }}
        onTouchEnd={(e) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || !canNavigate) return;
          const t = e.changedTouches[0];
          if (!t) return;
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
          swiped.current = true;
          if (dx < 0) next();
          else prev();
        }}
        onClickCapture={(e) => {
          if (!swiped.current) return;
          e.preventDefault();
          e.stopPropagation();
          swiped.current = false;
        }}
      >
        {slides.map((slide, i) => (
          <div
            key={
              slide.type === "raffle"
                ? `rifa-${slide.slug}`
                : slide.type === "news"
                  ? `news-${slide.slug}`
                  : `aviso-${slide.id}`
            }
            className={`col-start-1 row-start-1 min-w-0 max-w-full transition-opacity duration-700 ease-in-out ${
              i === index ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
            aria-hidden={i !== index}
          >
            {slide.type === "raffle" ? (
              <RaffleSlide slide={slide} priority={i === 0} />
            ) : slide.type === "notice" ? (
              <NoticeSlide slide={slide} priority={i === 0} />
            ) : (
              <NewsSlide slide={slide} priority={i === 0} />
            )}
          </div>
        ))}
      </div>
      {canNavigate ? (
        <CarouselNavButtons
          onPrev={prev}
          onNext={next}
          prevLabel="Destaque anterior"
          nextLabel="Próximo destaque"
          className="mb-1 mt-3 flex items-center justify-center gap-3"
        >
          <div className="flex justify-center gap-2" role="tablist" aria-label="Destaques">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Destaque ${i + 1}`}
                onClick={() => select(i)}
                className={`h-2 w-2 rounded-full transition ${
                  i === index ? "bg-gold-400" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </CarouselNavButtons>
      ) : null}
    </div>
  );
}

function SlidePhoto({ src, priority }: { src: string; priority?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <Image
        src={src}
        alt=""
        fill
        priority={priority}
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 28rem"
        unoptimized={src.startsWith("/uploads/") || src.startsWith("/images/")}
      />
      <div className="absolute inset-0 bg-parish-900/82" />
      <div className="absolute inset-0 bg-black/50" />
    </div>
  );
}

function RaffleSlide({
  slide,
  priority,
}: {
  slide: Extract<HomeCarouselSlide, { type: "raffle" }>;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/rifas/${slide.slug}`}
      className={`${HOME_SPOTLIGHT_CARD_CLASS} border border-white/20 bg-parish-900 hover:border-white/40`}
    >
      <SlidePhoto src={RAFFLE_CARTELA_ICON_PATH} priority={priority} />
      <div className="relative z-10 flex w-full min-w-0 flex-1 gap-3 sm:gap-4">
        <div className={HOME_SPOTLIGHT_MEDIA_BOX_CLASS}>
          <Image
            src={RAFFLE_CARTELA_ICON_PATH}
            alt=""
            width={120}
            height={120}
            priority={priority}
            className="h-full w-full object-contain p-1 transition duration-500 group-hover:scale-105"
            sizes="120px"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">Rifa em destaque</p>
          <h2 className="mt-2 break-words font-[family-name:var(--font-display)] text-lg font-semibold leading-snug text-white sm:text-xl md:text-2xl">
            {slide.title}
          </h2>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-white">
            Prêmio: <strong className="text-gold-200">{slide.prizeTitle}</strong>
            {" · "}
            Cotas a partir de {ticketPriceLabel(slide.ticketPriceCents)}
          </p>
        </div>
      </div>
      <span className="relative z-10 mt-4 inline-flex w-full items-center justify-center rounded-full border-2 border-white/50 bg-white/15 py-3 text-sm font-bold text-white transition group-hover:bg-white/25">
        Participar da rifa
      </span>
    </Link>
  );
}

function NoticeSlide({
  slide,
  priority,
}: {
  slide: Extract<HomeCarouselSlide, { type: "notice" }>;
  priority?: boolean;
}) {
  return (
    <StorySlide
      href={`/avisos/${slide.id}`}
      kicker="Aviso em destaque"
      title={slide.title}
      excerpt={slide.excerpt}
      coverImage={slide.coverImage}
      action="Ler aviso"
      fallback="Aviso"
      priority={priority}
    />
  );
}

function NewsSlide({
  slide,
  priority,
}: {
  slide: Extract<HomeCarouselSlide, { type: "news" }>;
  priority?: boolean;
}) {
  return (
    <StorySlide
      href={`/noticias/${slide.slug}`}
      kicker="Notícia em destaque"
      title={slide.title}
      excerpt={slide.excerpt}
      coverImage={slide.coverImage}
      action="Ler notícia"
      fallback="Notícia"
      priority={priority}
    />
  );
}

function StorySlide({
  href,
  kicker,
  title,
  excerpt,
  coverImage,
  action,
  fallback,
  priority,
}: {
  href: string;
  kicker: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  action: string;
  fallback: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`${HOME_SPOTLIGHT_CARD_CLASS} border border-white/20 bg-parish-900 hover:border-white/40`}
    >
      {coverImage ? <SlidePhoto src={coverImage} priority={priority} /> : null}
      <div className="relative z-10 flex w-full min-w-0 flex-1 gap-3 sm:gap-4">
        {coverImage ? (
          <div className={HOME_SPOTLIGHT_MEDIA_BOX_CLASS}>
            <WorkImageLightbox src={coverImage} alt={title} className="h-full border-0 bg-transparent p-0">
              <Image
                src={coverImage}
                alt=""
                width={120}
                height={120}
                priority={priority}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                sizes="120px"
              />
            </WorkImageLightbox>
          </div>
        ) : (
          <div
            className={`${HOME_SPOTLIGHT_MEDIA_BOX_CLASS} flex items-center justify-center text-[10px] font-bold uppercase tracking-wider text-gold-200`}
          >
            {fallback}
          </div>
        )}
        <Link href={href} className="flex min-w-0 flex-1 flex-col">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">{kicker}</p>
          <h2 className="mt-2 break-words font-[family-name:var(--font-display)] text-lg font-semibold leading-snug text-white sm:text-xl md:text-2xl">
            {title}
          </h2>
          {excerpt ? (
            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-white">{excerpt}</p>
          ) : null}
        </Link>
      </div>
      <Link
        href={href}
        className="relative z-10 mt-4 inline-flex w-full items-center justify-center rounded-full border-2 border-white/50 bg-white/15 py-3 text-sm font-bold text-white transition hover:bg-white/25"
      >
        {action}
      </Link>
    </div>
  );
}