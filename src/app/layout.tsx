import { getNavigation } from "@/lib/cms/public";
import { getSiteIdentity } from "@/lib/cms/site-identity";
import { getSiteOrigin } from "@/lib/config/site";
import { SiteSettingsProvider } from "@/features/site/SiteSettings";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/globals.css";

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
  return {
    ...baseMetadata,
    metadataBase: new URL(getSiteOrigin()),
    title: { default: settings.seo?.title || name, template: `%s | ${name}` },
    description:
      settings.seo?.description ||
      settings.site?.description ||
      baseMetadata.description,
    icons: { icon: settings.site?.favicon || "/favicon.ico" },
    openGraph: {
      siteName: name,
      images: settings.seo?.image ? [settings.seo.image] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      images: settings.seo?.image ? [settings.seo.image] : undefined,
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
        <SiteSettingsProvider value={settings} navigation={navigation}>
          {children}
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
