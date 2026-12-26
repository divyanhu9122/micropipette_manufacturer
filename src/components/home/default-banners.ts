import type { Banner } from "@/types/cms";

const documents = {
  second_button_text: "Catalogues & Documents →",
  second_button_link: "/resources",
};

/** Shown when no banner is published, so the home page never opens empty. */
export const defaultBanners: Banner[] = [
  {
    id: "default-1",
    label: "PRECISION ENGINEERED. GLOBALLY TRUSTED.",
    title: "Global Micropipette Manufacturing & Laboratory Solutions",
    description:
      "Advanced micropipettes and lab instruments for distributors, laboratories, institutions and OEM partners worldwide.",
    image_url: "/images/hero/durax-banner-1920.webp",
    button_text: "Get Quote →",
    button_link: "/request-quote",
    ...documents,
  },
  {
    id: "default-2",
    label: "PRODUCT PORTFOLIO",
    title: "One Portal for Micropipettes, Tips, Controllers and More",
    description:
      "Explore organized product categories, technical information and faster enquiry paths from one unified manufacturer platform.",
    image_url: "/images/hero/durax-banner-1920.webp",
    button_text: "Explore Products →",
    button_link: "/products",
    ...documents,
  },
  {
    id: "default-3",
    label: "OUR BRANDS",
    title: "LABXE, SSCIENCES and DANWER Under One Strong B2B Structure",
    description:
      "Three focused brands connected through one global platform for product discovery, OEM enquiries and distributor partnerships.",
    image_url: "/images/hero/micropipette-range-1920.webp",
    button_text: "Browse Brands →",
    button_link: "/brands",
    ...documents,
  },
  {
    id: "default-4",
    label: "OEM / PRIVATE LABEL",
    title: "Build Your Own Micropipette Brand With Custom Printing",
    description:
      "Custom company-name printing, logo branding, private-label packaging and structured OEM support for global buyers.",
    image_url: "/images/hero/purflo-dispenser-1920.webp",
    button_text: "OEM Inquiries →",
    button_link: "/request-quote",
    ...documents,
  },
];
