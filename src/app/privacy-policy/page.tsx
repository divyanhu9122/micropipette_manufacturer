import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getSiteIdentity } from "@/lib/cms/site-identity";
import PrivacyPolicyApp from "@/features/legal/PrivacyPolicyApp";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Review our B2B privacy policy, detailing commercial quotation handling, data security, international export compliance, and GDPR commitments.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

export const revalidate = 300;

export default async function PrivacyPolicyPage() {
  const { name, email } = await getSiteIdentity();
  return (
    <main>
      <Header />
      <PrivacyPolicyApp name={name} email={email} />
      <Footer />
    </main>
  );
}
