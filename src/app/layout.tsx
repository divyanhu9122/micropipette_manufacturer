import { getNavigation } from "@/lib/cms/public";
import { getSiteIdentity } from "@/lib/cms/site-identity";
import { getSiteOrigin } from "@/lib/config/site";
import { SiteSettingsProvider } from "@/features/site/SiteSettings";
import BrandIntro from "@/components/brand/BrandIntro";
import PageMotion from "@/components/motion/PageMotion";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/globals.css";
import "@/styles/motion.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const baseMetadata: Metadata = {
  description:
    "Central B2B platform for precision micropipettes, multichannel pipettes, laboratory plasticware, and custom OEM manufacturing across LABXE, SSCIENCES, and DANWER brands.",
  keywords: [
    "micropipette",
    "pipette manufacturer",
    "liquid handling",
    "laboratory equipment",
    "LABXE",
    "SSCIENCES",
    "DANWER",
    "autoclavable micropipette",
    "multichannel pipette",
    "OEM pipette manufacturing",
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const { settings, name } = await getSiteIdentity();
  const images = settings.seo?.image
    ? [settings.seo.image]
    : [
        {
          url: "/images/brand/social-preview.png",
          width: 1200,
          height: 630,
          alt: name,
        },
      ];
  return {
    ...baseMetadata,
    metadataBase: new URL(getSiteOrigin()),
    title: { default: settings.seo?.title || name, template: `%s | ${name}` },
    description:
      settings.seo?.description ||
      settings.site?.description ||
      baseMetadata.description,
    icons: settings.site?.favicon
      ? { icon: settings.site.favicon }
      : {
          icon: { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
          apple: "/apple-touch-icon.png",
        },
    openGraph: {
      siteName: name,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      images,
    },
    authors: [{ name }],
    creator: name,
    publisher: name,
  };
}
export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [{ settings }, navigation] = await Promise.all([
    getSiteIdentity(),
    getNavigation(),
  ]);
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <BrandIntro />
        <SiteSettingsProvider value={settings} navigation={navigation}>
          {children}
        </SiteSettingsProvider>
        {/* Last, so a new page is in place and scrolled before it is measured. */}
        <PageMotion />
      </body>
    </html>
  );
}
