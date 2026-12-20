import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getSiteIdentity } from "@/lib/cms/site-identity";
import TermsApp from "@/features/legal/TermsApp";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Review standard commercial terms, quotation validity, OEM private label conditions, ISO 8655 calibration guarantees, and international shipping terms.",
  alternates: {
    canonical: "/terms",
  },
};

export const revalidate = 300;

export default async function TermsPage() {
  const { name, email } = await getSiteIdentity();
  return (
    <main>
      <Header />
      <TermsApp name={name} email={email} />
      <Footer />
    </main>
  );
}
