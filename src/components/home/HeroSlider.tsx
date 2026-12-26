"use client";

import Link from "next/link";
import { useState } from "react";
import { bannerWidths } from "@/lib/cms/media";
import type { Banner } from "@/types/cms";
import { defaultBanners } from "./default-banners";

interface HeroSliderProps {
  banners?: Banner[];
  onOpenQuote?: () => void;
}

const preparedImage = /^(\/images\/hero\/[a-z0-9-]+)-1920\.webp$/;

function imageSizes(src: string) {
  // The original pictures are ready-made files; uploads are resized on request.
  const prepared = src.match(preparedImage)?.[1];
  if (prepared)
    return [768, 1280, 1920]
      .map((width) => `${prepared}-${width}.webp ${width}w`)
      .join(", ");
  if (src.startsWith("/api/media/images/") && !src.includes("?"))
    return bannerWidths
      .map((width) => `${src}?width=${width} ${width}w`)
      .join(", ");
}

export default function HeroSlider({
  banners = [],
  onOpenQuote,
}: HeroSliderProps) {
  const slides = banners.length ? banners : defaultBanners;
  const [current, setCurrent] = useState(0);
  // Which side the last change came from; empty until the visitor moves.
  const [from, setFrom] = useState<"next" | "previous">();
  // The first picture loads alone. The rest follow once someone reaches for
  // the controls, so a slide never fades in before its picture.
  const [prepared, setPrepared] = useState(false);
  const prepare = () => setPrepared(true);

  function show(index: number, side: "next" | "previous") {
    if (index === current) return;
    setPrepared(true);
    setFrom(side);
    setCurrent(index);
  }

  return (
    <section
      className="hero hero-full-slider hero-lab-background"
      aria-label="Micropipette Manufacturing Hero Slideshow"
      data-from={from}
    >
      <div className="hero-slider-full">
        {slides.map((slide, index) => {
          const isActive = index === current;
          // One main heading per page; the other slides are sections of it.
          const Heading = index === 0 ? "h1" : "h2";
          return (
            <article
              key={slide.id}
              className={`hero-full-slide ${isActive ? "active" : ""}`}
              aria-hidden={!isActive}
              inert={!isActive}
            >
              {slide.image_url && (isActive || prepared) && (
                // eslint-disable-next-line @next/next/no-img-element -- Prepared files and the public media route already provide each size.
                <img
                  className="hero-slide-image"
                  src={slide.image_url}
                  srcSet={imageSizes(slide.image_url)}
                  sizes="100vw"
                  alt=""
                  loading="eager"
                  fetchPriority={isActive ? "high" : "low"}
                />
              )}
              <div className="hero-image-overlay" aria-hidden="true" />
              <div className="wrap hero-image-content">
                <div className="hero-image-copy">
                  {slide.label &&
                    (index === 0 ? (
                      <div className="eyebrow hero-eyebrow">{slide.label}</div>
                    ) : (
                      <span className="slide-label">{slide.label}</span>
                    ))}
                  <Heading>{slide.title}</Heading>
                  {slide.description && <p>{slide.description}</p>}
                  <div className="hero-actions">
                    {slide.button_text &&
                      slide.button_link &&
                      (slide.button_link === "/request-quote" && onOpenQuote ? (
                        <button
                          type="button"
                          className="btn primary"
                          onClick={onOpenQuote}
                        >
                          {slide.button_text}
                        </button>
                      ) : (
                        <Link className="btn primary" href={slide.button_link}>
                          {slide.button_text}
                        </Link>
                      ))}
                    {slide.second_button_text && slide.second_button_link && (
                      <Link
                        className="btn hero-catalog"
                        href={slide.second_button_link}
                      >
                        {slide.second_button_text}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {slides.length > 1 && (
          <>
            {" "}
            <button
              className="hero-slider-nav hero-prev"
              type="button"
              onPointerEnter={prepare}
              onFocus={prepare}
              onClick={() =>
                show((current + slides.length - 1) % slides.length, "previous")
              }
              aria-label="Previous slide"
            >
              ‹
            </button>
            <button
              className="hero-slider-nav hero-next"
              type="button"
              onPointerEnter={prepare}
              onFocus={prepare}
              onClick={() => show((current + 1) % slides.length, "next")}
              aria-label="Next slide"
            >
              ›
            </button>
            <div
              className="hero-slider-dots"
              onPointerEnter={prepare}
              onFocus={prepare}
            >
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  className={`hero-dot ${index === current ? "active" : ""}`}
                  type="button"
                  aria-pressed={index === current}
                  onClick={() =>
                    show(index, index > current ? "next" : "previous")
                  }
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
