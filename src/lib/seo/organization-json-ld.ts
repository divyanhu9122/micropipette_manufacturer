type SiteValues = Record<string, string | undefined>;

/** Only details staff have approved in Settings; nothing is assumed. */
export function organizationJsonLd(
  origin: string,
  name: string,
  settings: { site?: SiteValues; contact?: SiteValues },
) {
  const contact = settings.contact || {};
  const logo =
    settings.site?.logo || "/images/brand/micropipette-manufacturer-logo.png";
  const profiles = [contact.linkedin, contact.twitter].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name,
        url: origin,
        logo: new URL(logo, origin).href,
        description: settings.site?.description || undefined,
        email: contact.email || undefined,
        telephone: contact.phone || undefined,
        address: contact.address || undefined,
        sameAs: profiles.length ? profiles : undefined,
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name,
        url: origin,
        publisher: { "@id": `${origin}/#organization` },
      },
    ],
  };
}
