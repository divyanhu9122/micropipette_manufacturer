import type { Brand } from "@/types/cms";
import Link from "next/link";
import styles from "./About.module.css";

export default function AboutPageApp({ brands }: { brands: Brand[] }) {
  return (
    <div className={styles.aboutPage}>
      {/* Hero Section with extreme-left breadcrumb */}
      <section className={styles.aboutHero}>
        <div className={styles.aboutHeroBg} aria-hidden="true" />
        <div className={styles.aboutHeroInner}>
          <div className={styles.aboutHeroCopy}>
            <nav className={styles.aboutCrumb} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className={styles.aboutCrumbSep}>›</span>
              <span>About Us</span>
            </nav>
            <h1>About Us</h1>
            <p>
              MicropipetteManufacturer.com brings together laboratory,
              liquid-handling and scientific-instrument capabilities across
              LABXE, SSCIENCES and DANWER in one focused B2B product-discovery
              platform.
            </p>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section className={styles.aboutSection}>
        <div className={`wrap ${styles.aboutPanel} ${styles.aboutIntro}`}>
          <div className={styles.aboutCopy}>
            <h2 className={styles.aboutTitle}>WHO WE ARE</h2>
            <p>
              Our platform connects customers with scientific and laboratory
              products across three established brands — LABXE, SSCIENCES and
              DANWER — while keeping each brand&apos;s identity distinct.
            </p>
            <p>
              LABXE states that it supplies, trades and exports scientific,
              medical, surgical and weighing equipment, and manufactures
              liquid-handling systems under LABXE and SSCIENCES with in-house
              molding, assembly and calibration facilities.
            </p>
            <p>
              SSCIENCES / Singh Science Systems presents its business around
              scientific instruments and liquid-handling systems, while DANWER
              focuses on weighing balances, micropipettes and laboratory
              equipment.
            </p>
          </div>
          <div className={styles.aboutVisual}>
            <svg
              className={styles.aboutVisualIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Precision liquid handling</span>
          </div>
        </div>
      </section>

      {/* OUR CAPABILITIES */}
      <section className={styles.aboutSection}>
        <div className={`wrap ${styles.aboutPanel}`}>
          <h2 className={styles.aboutTitle}>OUR CAPABILITIES</h2>
          <div className={styles.aboutGrid4}>
            <Link
              className={`card-surface ${styles.aboutBox}`}
              href="/products/micropipettes"
            >
              <h3>Liquid Handling</h3>
              <p>
                Micropipettes, multichannel systems, bottle-top dispensers and
                related liquid-handling solutions.
              </p>
            </Link>
            <Link
              className={`card-surface ${styles.aboutBox}`}
              href="/oem#capabilities"
            >
              <h3>In-House Manufacturing Support</h3>
              <p>
                LABXE states that its liquid-handling operations are supported
                by in-house molding, assembly and calibration facilities.
              </p>
            </Link>
            <Link
              className={`card-surface ${styles.aboutBox}`}
              href="/products"
            >
              <h3>Scientific Instruments</h3>
              <p>
                A broader portfolio serving laboratory, research, educational
                and industrial scientific applications.
              </p>
            </Link>
            <Link
              className={`card-surface ${styles.aboutBox}`}
              href="/products"
            >
              <h3>Weighing Solutions</h3>
              <p>
                DANWER&apos;s product focus includes laboratory and industrial
                weighing balances alongside laboratory equipment.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* OUR BRAND PORTFOLIO */}
      <section className={styles.aboutSection}>
        <div className={`wrap ${styles.aboutPanel}`}>
          <h2 className={styles.aboutTitle}>OUR BRAND PORTFOLIO</h2>
          <div className={styles.aboutGrid3}>
            {brands.map((brand) => (
              <article
                key={brand.id}
                className={`${styles.aboutBox} linked-card`}
              >
                <h3>{brand.name}</h3>
                <p>{brand.description || brand.tagline}</p>
                <div className={styles.aboutActions}>
                  <Link
                    className="btn primary card-link"
                    aria-label={`Explore brand ${brand.name}`}
                    href={`/brands/${brand.slug}`}
                  >
                    Explore Brand
                  </Link>
                  {brand.website && (
                    <a
                      className="btn secondary card-action"
                      aria-label={`${brand.name} official website`}
                      href={brand.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Official Website →
                    </a>
                  )}
                </div>
              </article>
            ))}
            {brands.length === 0 && (
              <p>Contact our team for brand and product information.</p>
            )}
          </div>
        </div>
      </section>

      {/* OEM & PRIVATE LABEL */}
      <section className={styles.aboutSection}>
        <div
          className={`wrap ${styles.aboutPanel} ${styles.aboutSplit} linked-card`}
        >
          <div>
            <div className={styles.aboutOemCopy}>
              <h2 className={styles.aboutTitle}>OEM & PRIVATE LABEL</h2>
              <p>
                Our OEM pathway supports companies looking for custom branding
                and private-label opportunities in liquid-handling products.
                Final branding, packaging, quantity and commercial requirements
                are handled through a dedicated OEM enquiry workflow.
              </p>
            </div>
            <div className={styles.aboutOemAction}>
              <Link className="btn primary card-link" href="/oem">
                Explore OEM Solutions →
              </Link>
            </div>
          </div>

          <div className={styles.aboutFacts}>
            <div className={styles.aboutFact}>
              <strong>Custom Branding</strong>
              <span>
                Logo and brand identity options based on confirmed product
                capability.
              </span>
            </div>
            <div className={styles.aboutFact}>
              <strong>Private Label</strong>
              <span>
                Private-label support for suitable liquid-handling products.
              </span>
            </div>
            <div className={styles.aboutFact}>
              <strong>Packaging</strong>
              <span>
                Packaging requirements can be discussed through the OEM enquiry
                process.
              </span>
            </div>
            <div className={styles.aboutFact}>
              <strong>Bulk / Distributor Enquiries</strong>
              <span>
                Dedicated enquiry path for B2B and distribution requirements.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* WHY WORK WITH US */}
      <section className={styles.aboutSection}>
        <div className={`wrap ${styles.aboutPanel}`}>
          <h2 className={styles.aboutTitle}>WHY WORK WITH US</h2>
          <div className={styles.aboutGrid3}>
            <Link
              className={`card-surface ${styles.aboutBox}`}
              href="/products"
            >
              <h3>Focused Product Expertise</h3>
              <p>
                A product ecosystem centered on scientific instruments, liquid
                handling and laboratory workflows.
              </p>
            </Link>
            <Link className={`card-surface ${styles.aboutBox}`} href="/brands">
              <h3>Multiple Brand Choices</h3>
              <p>
                Explore LABXE, SSCIENCES and DANWER from one platform while
                retaining clear brand-level product discovery.
              </p>
            </Link>
            <Link className={`card-surface ${styles.aboutBox}`} href="/contact">
              <h3>B2B Support</h3>
              <p>
                Structured paths for product enquiries, OEM/private label,
                catalogue access and business communication.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.aboutCta}>
        <div>
          <h2>Explore Our Scientific Product Portfolio</h2>
          <p>
            Discover products across LABXE, SSCIENCES and DANWER or discuss OEM
            and bulk requirements with our team.
          </p>
        </div>
        <div className={styles.aboutCtaActions}>
          <Link className="btn primary" href="/products">
            Explore Products →
          </Link>
          <Link className="btn secondary" href="/request-quote">
            Request Quote
          </Link>
          <Link className="btn secondary" href="/contact">
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}
