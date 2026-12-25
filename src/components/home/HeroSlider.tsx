"use client";

import Link from "next/link";
import { useState } from "react";

interface HeroSliderProps {
  onOpenQuote?: () => void;
}

const heroWidths = [768, 1280, 1920];
const heroImage = (name: string, width: number) =>
  `/images/hero/${name}-${width}.webp`;

const slides = [
  {
    id: 1,
    image: "durax-banner",
    eyebrow: "PRECISION ENGINEERED. GLOBALLY TRUSTED.",
    isEyebrow: true,
    title: "Global Micropipette Manufacturing & Laboratory Solutions",
    description:
      "Advanced micropipettes and lab instruments for distributors, laboratories, institutions and OEM partners worldwide.",
    primaryCta: "Get Quote →",
    primaryAction: "quote",
    secondaryCta: "Catalogues & Documents →",
    secondaryHref: "/resources",
  },
  {
    id: 2,
    image: "durax-banner",
    eyebrow: "PRODUCT PORTFOLIO",
    isEyebrow: false,
    title: "One Portal for Micropipettes, Tips, Controllers and More",
    description:
      "Explore organized product categories, technical information and faster enquiry paths from one unified manufacturer platform.",
    primaryCta: "Explore Products →",
    primaryAction: "categories",
    secondaryCta: "Catalogues & Documents →",
    secondaryHref: "/resources",
  },
  {
    id: 3,
    image: "micropipette-range",
    eyebrow: "OUR BRANDS",
    isEyebrow: false,
    title: "LABXE, SSCIENCES and DANWER Under One Strong B2B Structure",
    description:
      "Three focused brands connected through one global platform for product discovery, OEM enquiries and distributor partnerships.",
    primaryCta: "Browse Brands →",
    primaryAction: "brands",
    secondaryCta: "Catalogues & Documents →",
    secondaryHref: "/resources",
  },
  {
    id: 4,
    image: "purflo-dispenser",
    eyebrow: "OEM / PRIVATE LABEL",
    isEyebrow: false,
    title: "Build Your Own Micropipette Brand With Custom Printing",
    description:
      "Custom company-name printing, logo branding, private-label packaging and structured OEM support for global buyers.",
    primaryCta: "OEM Inquiries →",
    primaryAction: "quote",
    secondaryCta: "Catalogues & Documents →",
    secondaryHref: "/resources",
  },
];

export default function HeroSlider({ onOpenQuote }: HeroSliderProps) {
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
              {(isActive || prepared) && (
                // eslint-disable-next-line @next/next/no-img-element -- Prepared sizes are served as files, with no resizing step on a first visit.
                <img
                  className="hero-slide-image"
                  src={heroImage(slide.image, 1920)}
                  srcSet={heroWidths
                    .map(
                      (width) => `${heroImage(slide.image, width)} ${width}w`,
                    )
                    .join(", ")}
                  sizes="100vw"
                  alt=""
                  loading="eager"
                  fetchPriority={isActive ? "high" : "low"}
                />
              )}
              <div className="hero-image-overlay" aria-hidden="true" />
              <div className="wrap hero-image-content">
                <div className="hero-image-copy">
                  {slide.isEyebrow ? (
                    <div className="eyebrow hero-eyebrow">{slide.eyebrow}</div>
                  ) : (
                    <span className="slide-label">{slide.eyebrow}</span>
                  )}
                  <Heading>{slide.title}</Heading>
                  <p>{slide.description}</p>
                  <div className="hero-actions">
                    {slide.primaryAction === "quote" ? (
                      <button
                        type="button"
                        className="btn primary"
                        onClick={onOpenQuote}
                      >
                        {slide.primaryCta}
                      </button>
                    ) : (
                      <Link
                        className="btn primary"
                        href={
                          slide.primaryAction === "categories"
                            ? "/products"
                            : "/brands"
                        }
                      >
                        {slide.primaryCta}
                      </Link>
                    )}
                    <Link
                      className="btn hero-catalog"
                      href={slide.secondaryHref}
                    >
                      {slide.secondaryCta}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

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
              onClick={() => show(index, index > current ? "next" : "previous")}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
