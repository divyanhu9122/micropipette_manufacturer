import BlogListingApp from "@/features/blog/BlogListingApp";
import { BLOG_POSTS } from "@/features/blog/blog.data";
import BrandListingApp from "@/features/brands/BrandListingApp";
import BrandDetailApp from "@/features/brands/BrandDetailApp";
import { brandDetail } from "@/lib/cms/presentation";
import ResourcesApp from "@/features/resources/ResourcesApp";
import ProductHeroSummary from "@/features/products/product-detail/ProductHeroSummary";
import HeroSlider from "@/components/home/HeroSlider";
import { CmsFeaturedProducts } from "@/features/home/CmsHomeSections";
import ArticleBody from "@/features/blog/ArticleBody";
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import CatalogueImage from "@/components/products/CatalogueImage";
import ProductListingApp from "@/features/products/product-listing/ProductListingApp";
import UniversalQuoteApp from "@/features/products/universal-quote/UniversalQuoteApp";
import ProductEnquiryApp from "@/features/products/product-enquiry/ProductEnquiryApp";
import ProductEnquiryForm from "@/features/products/product-enquiry/ProductEnquiryForm";
import { productCatalog } from "@/features/products/product-detail/product-detail.data";
import ContactPageApp from "@/features/contact/ContactPageApp";
import AboutPageApp from "@/features/about/AboutPageApp";
import AdminSidebar from "@/features/admin/components/AdminSidebar";
import ObjectFields from "@/features/admin/cms/ObjectFields";
import { SiteSettingsProvider } from "@/features/site/SiteSettings";
import type { Brand } from "@/types/cms";
import JsonLd from "@/components/seo/JsonLd";
import { productJsonLd } from "@/features/products/product-detail/product-json-ld";
import PrivacyPolicyApp from "@/features/legal/PrivacyPolicyApp";
import TermsApp from "@/features/legal/TermsApp";
import { metaDescription } from "@/lib/seo/text";
import { organizationJsonLd } from "@/lib/seo/organization-json-ld";
import BrandIntro from "@/components/brand/BrandIntro";
import OemFaq from "@/features/oem/OemFaq";
import FaqPageApp from "@/features/faq/FaqPageApp";
import { oemFaqs } from "@/features/oem/oem.data";
import ProductGallery from "@/features/products/product-detail/ProductGallery";
import CatalogueModal from "@/components/ui/CatalogueModal";
import QuoteModal from "@/components/ui/QuoteModal";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import SetPassword from "@/features/auth/SetPassword";
import { qrCodeSource } from "@/features/auth/authenticator";

test("the authenticator QR code is one escaped SVG image, with or without the library prefix", () => {
  const svg =
    '<?xml version="1.0"?>\n<svg width="9" height="9"><rect style="fill:#000"/></svg>';
  const source = qrCodeSource("data:image/svg+xml;utf-8," + svg);
  assert.equal(source, qrCodeSource(svg));
  assert.equal(source.split("data:").length, 2);
  assert.doesNotMatch(source, /[#<>\s]/);
  assert.equal(decodeURIComponent(source.slice(source.indexOf(",") + 1)), svg);
});

test("a password reset asks for a code only when an authenticator is connected", () => {
  const render = (factorId?: string) =>
    renderToStaticMarkup(
      <AppRouterContext.Provider value={{} as never}>
        <SetPassword factorId={factorId} />
      </AppRouterContext.Provider>,
    );
  assert.match(render("factor"), /Six-digit code/);
  assert.doesNotMatch(render(), /Six-digit code/);
});

test("article cards link the title, summary and action together", () => {
  const post = { ...BLOG_POSTS[0], featured: false, slug: "example" };
  const html = renderToStaticMarkup(<BlogListingApp posts={[post]} />);
  const anchor =
    html.match(/<a\b[^>]*href="\/blog\/example"[^>]*>([\s\S]*?)<\/a>/)?.[1] ??
    "";
  assert.match(anchor, /<h3>/);
  assert.match(anchor, /Read Article/);
  assert.doesNotMatch(anchor, /<(?:button|a)\b/);
});

test("a document card links to the request dialog without exposing a direct download", () => {
  const html = renderToStaticMarkup(
    <ResourcesApp
      resources={[
        {
          id: "manual 1",
          title: "Test manual",
          category: "manual",
          brand: "all",
          format: "PDF",
          fileSize: "12 KB",
          description: "Product instructions",
          url: "/api/media/documents/guide.pdf",
        },
      ]}
    />,
  );
  const link =
    html.match(
      /<a\b[^>]*href="#document-manual%201"[^>]*>([\s\S]*?)<\/a>/,
    )?.[1] ?? "";
  assert.match(link, /Test manual/);
  assert.match(link, /Product instructions/);
  assert.doesNotMatch(link, /<(?:a|button)\b/);
  assert.doesNotMatch(html, /href="\/api\/media\//);
});

test("a placeholder brand without a destination never acquires a link", () => {
  const html = renderToStaticMarkup(
    <BrandListingApp
      brands={[
        {
          id: "future",
          name: "Future Brand",
          shortIntro: "",
          badge: "",
          tags: [],
          isFuturePlaceholder: true,
        },
      ]}
    />,
  );
  const card = html.match(/<article\b[\s\S]*?<\/article>/)?.[0] ?? "";
  assert.match(card, /Details coming soon/);
  assert.doesNotMatch(card, /<a\b|linked-card/);
});

test("the initial banner loads only the visible slide image", () => {
  const html = renderToStaticMarkup(<HeroSlider />);
  assert.equal(html.match(/<img\b/g)?.length, 1);
  assert.match(html, /loading="eager"/);
  assert.equal(html.match(/aria-pressed="true"/g)?.length, 1);
});

test("published banners replace the standard ones and upload sizes stay sharp", () => {
  const banner = {
    id: "one",
    title: "New dispenser range",
    label: null,
    description: null,
    image_url: "/api/media/images/user/photo.png",
    button_text: "Get a price",
    button_link: "/request-quote",
    second_button_text: "Details",
    second_button_link: null,
  };
  const html = renderToStaticMarkup(
    <HeroSlider banners={[banner]} onOpenQuote={() => {}} />,
  );
  assert.match(html, /<h1>New dispenser range<\/h1>/);
  assert.match(html, /photo\.png\?width=1920 1920w/);
  assert.match(html, /<button[^>]*>Get a price<\/button>/);
  // One banner has nothing to slide to, and a button without a link is left out.
  assert.doesNotMatch(
    html,
    /Next slide|Go to slide|Details|Global Micropipette/,
  );
  // Without the pop-up form, the same button opens the quote page.
  assert.match(
    renderToStaticMarkup(<HeroSlider banners={[banner]} />),
    /<a[^>]*href="\/request-quote"[^>]*>Get a price/,
  );
});

test("a featured product has one link containing the lazy image and title", () => {
  const html = renderToStaticMarkup(
    <CmsFeaturedProducts
      products={[
        {
          id: "sample",
          slug: "sample-model",
          title: "Sample model",
          brandLabel: "Fixture",
          typeLabel: "Balance",
          family: "Balances",
          description: "Lab balance",
          imageUrl: "/api/media/images/fixture/sample.jpg",
          specs: [],
        },
      ]}
    />,
  );
  assert.equal(html.match(/<a\b/g)?.length, 1);
  assert.match(html, /href="\/products\/sample-model"/);
  const link = html.match(/<a\b[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? "";
  assert.match(link, /<img\b[^>]*loading="lazy"/);
  assert.match(link, /<h3>Sample model<\/h3>/);
  assert.match(link, /View details/);
  assert.doesNotMatch(html, /aria-label="Next products"/);
});

test("long product summaries keep their full text in an expandable section", () => {
  const product = Object.values(productCatalog)[0];
  const intro =
    "A precision instrument with an adjustable range for daily laboratory use.";
  const extra = " Additional product information.".repeat(8);
  const render = (shortOverview: string) =>
    renderToStaticMarkup(
      <ProductHeroSummary product={{ ...product, shortOverview }} />,
    );
  assert.doesNotMatch(render(intro), /<details/);
  const long = render(intro + extra);
  assert.match(long, /<details[^>]*><summary>/);
  assert.equal(long.match(/Additional product information/g)?.length, 8);
});

test("long quote catalogues start with a limited set and a non-submit control", () => {
  const products = Array.from({ length: 9 }, (_, index) => ({
    id: String(index),
    name: "Example model " + (index + 1),
    category: "Balances",
    brand: "Fixture",
  }));
  const html = renderToStaticMarkup(
    <UniversalQuoteApp products={products} categories={[]} brands={[]} />,
  );
  assert.match(html, /Example model 6/);
  assert.doesNotMatch(html, /Example model 7/);
  assert.match(html, /<button type="button"[^>]*>Show more products<\/button>/);
});

test("an empty published catalogue offers a general quote without phantom selections", () => {
  const html = renderToStaticMarkup(
    <UniversalQuoteApp products={[]} categories={[]} brands={[]} />,
  );
  assert.match(html, /Our catalogue is being updated/);
  assert.match(html, /Select a product or model above/);
  assert.doesNotMatch(html, /sp-v010|Science Plus Variable Volume|Qty: 10/);
  assert.doesNotMatch(html, /<input(?=[^>]*type="checkbox")[^>]*checked/);
});

test("the quote selector contains only supplied catalogue options and starts unselected", () => {
  const html = renderToStaticMarkup(
    <UniversalQuoteApp
      products={[
        {
          id: "verified-model",
          name: "Verified Model",
          category: "Verified Category",
          brand: "Verified Brand",
        },
      ]}
      categories={["Verified Category"]}
      brands={["Verified Brand"]}
    />,
  );
  assert.match(html, /Verified Model/);
  assert.match(html, /Verified Category/);
  assert.match(html, /Verified Brand/);
  assert.doesNotMatch(
    html,
    /Science Plus|FAC Plus|<input(?=[^>]*type="checkbox")[^>]*checked/,
  );
  assert.match(html, /aria-label="Search published products or models"/);
});

test("contact information comes from approved public settings", () => {
  const html = renderToStaticMarkup(
    <SiteSettingsProvider
      value={{
        contact: {
          email: "sales@example.test",
          phone: "+91 12345 67890",
          businessHours: "Mon–Fri, 9am–5pm",
          address: "Example office",
        },
      }}
    >
      <ContactPageApp />
    </SiteSettingsProvider>,
  );
  assert.match(html, /href="mailto:sales@example.test"/);
  assert.match(html, /href="tel:\+911234567890"/);
  assert.match(html, /Mon–Fri, 9am–5pm/);
  assert.doesNotMatch(html, /PRIMARY EMAIL FROM CMS|VERIFY BUSINESS HOURS/);
});

test("missing contact settings produce useful enquiry guidance without placeholder links", () => {
  const html = renderToStaticMarkup(<ContactPageApp />);
  assert.match(html, /Send your enquiry using this form/);
  assert.doesNotMatch(html, /href="(?:mailto:|tel:)|\[PRIMARY|\[VERIFY/);
});

test("About links only to the supplied published brands and hides unfinished leadership", () => {
  const brand = {
    id: "fixture",
    name: "Verified Brand",
    slug: "verified-brand",
    description: "Verified description",
    website: null,
  } as Brand;
  const html = renderToStaticMarkup(<AboutPageApp brands={[brand]} />);
  assert.match(html, /href="\/brands\/verified-brand"/);
  assert.doesNotMatch(
    html,
    /href="\/brands\/(?:labxe|ssciences|danwer)"|\[OWNER|\[COMPANY|\[CHAIRMAN/,
  );
});

test("contact settings provide named controls and invalid JSON stays recoverable", () => {
  const html = renderToStaticMarkup(
    <ObjectFields
      id="settings"
      label="Public settings"
      group="contact"
      value='{"email":"sales@example.test"}'
      onChange={() => {}}
    />,
  );
  assert.match(html, /Public email/);
  assert.match(html, /Business hours/);
  assert.match(html, /type="email"/);
  assert.doesNotMatch(html, /<textarea/);
  const invalid = renderToStaticMarkup(
    <ObjectFields
      id="settings"
      label="Public settings"
      group="contact"
      value="{broken"
      onChange={() => {}}
    />,
  );
  assert.match(invalid, /<textarea/);
  assert.match(invalid, /Enter a valid JSON object/);
});

test("an unselected settings group does not offer arbitrary specification fields", () => {
  const html = renderToStaticMarkup(
    <ObjectFields
      id="settings"
      label="Public settings"
      group=""
      value="{}"
      onChange={() => {}}
    />,
  );
  assert.match(html, /Choose a settings group first/);
  assert.doesNotMatch(html, /New specification label|Add specification/);
});

test("custom specification labels keep valid input IDs and associated labels", () => {
  const html = renderToStaticMarkup(
    <ObjectFields
      id="specifications"
      label="Specifications"
      value='{"Accuracy at 10 µL":"±1%"}'
      onChange={() => {}}
    />,
  );
  assert.match(html, /for="specifications-entry-0"/);
  assert.match(html, /id="specifications-entry-0"/);
  assert.doesNotMatch(html, /id="[^"]*\s[^"]*"/);
});

test("the first catalogue HTML contains the requested model and its product link", () => {
  const products = ["A", "B"].map((model) => ({
    id: model,
    slug: "product-" + model.toLowerCase(),
    title: "Catalogue model " + model,
    modelNumber: "MODEL-" + model,
    brandLabel: "Fixture",
    typeLabel: "Balance",
    description: "Summary",
    specs: [],
    family: "Balances",
  }));
  const html = renderToStaticMarkup(
    <ProductListingApp products={products} initialQuery="q=MODEL-B" />,
  );
  assert.match(html, /<article[^>]*>[\s\S]*Catalogue model B/);
  assert.match(html, /href="\/products\/product-b"/);
  assert.match(html, /aria-label="View details for Catalogue model B"/);
  assert.match(html, /aria-label="Get quote for Catalogue model B"/);
  assert.match(html, /href="\/products\/product-b\/request-quote"/);
  assert.doesNotMatch(html, /Catalogue model A|Loading products/);
});

test("only public catalogue image routes get a responsive rendition set", () => {
  const props = {
    alt: "Product photo",
    width: 160,
    height: 100,
    sizes: "160px",
  };
  const publicImage = renderToStaticMarkup(
    <CatalogueImage {...props} src="/api/media/images/example/photo.jpg" />,
  );
  assert.match(publicImage, /width=160 160w/);
  assert.match(publicImage, /width=1200 1200w/);
  const staffImage = renderToStaticMarkup(
    <CatalogueImage
      {...props}
      src="/api/admin/media?bucket=images&path=example"
    />,
  );
  assert.doesNotMatch(staffImage, /srcSet|[?&]width=/i);
});

test("product quotes show the saved model and omit the label when it is missing", () => {
  const example = Object.values(productCatalog)[0];
  for (const model of ["M-17", ""]) {
    const html = renderToStaticMarkup(
      <ProductEnquiryForm
        product={{ ...example, title: "Precision balance", productCode: model }}
      />,
    );
    assert.ok(
      html.includes(
        model
          ? 'value="Precision balance (Model M-17)"'
          : 'value="Precision balance"',
      ),
    );
    assert.doesNotMatch(html, /SKU:/);
  }
});

test("a product quote page follows the selected product's own category", () => {
  const html = renderToStaticMarkup(
    <ProductEnquiryApp
      product={{
        ...Object.values(productCatalog)[0],
        title: "PurFlo",
        category: "Bottle Top Dispensers",
        categoryFilter: "Bottle Top Dispensers",
      }}
    />,
  );
  assert.match(
    html,
    /href="\/products\?category=Bottle%20Top%20Dispensers">Bottle Top Dispensers</,
  );
  assert.doesNotMatch(html, /Variable Volume<|Which Micropipette|CMS-ready/);
});

test("a brand page hides the capabilities section when it has none", () => {
  const brand = {
    id: "b",
    name: "DANWER",
    slug: "danwer",
    description: "Laboratory instruments.",
    is_active: true,
  } as unknown as Brand;
  const detail = brandDetail(brand, [], []);
  const render = (value: typeof detail) =>
    renderToStaticMarkup(<BrandDetailApp brand={value} />);
  assert.doesNotMatch(render(detail), /CAPABILITIES/);
  assert.match(
    render({
      ...detail,
      capabilities: [{ num: "01", title: "Calibration", desc: "Service" }],
    }),
    /CAPABILITIES[\s\S]*Calibration/,
  );
});

test("staff menus only offer destinations for the signed-in role", () => {
  function destinations(role: "admin" | "editor" | "sales") {
    const html = renderToStaticMarkup(
      <AdminSidebar role={role} isOpen={false} onClose={() => {}} />,
    );
    return Array.from(
      html.matchAll(/<a [^>]*href="([^"]+)"/g),
      (m) => m[1],
    ).sort();
  }
  const editorial = [
    "/admin/products",
    "/admin/brands",
    "/admin/categories",
    "/admin/blog",
    "/admin/pages",
    "/admin/banners",
    "/admin/resources",
  ];
  assert.deepEqual(destinations("sales"), ["/", "/admin/enquiries"]);
  assert.deepEqual(destinations("editor"), ["/", ...editorial].sort());
  assert.deepEqual(
    destinations("admin"),
    [
      "/",
      "/admin",
      "/admin/enquiries",
      "/admin/settings",
      "/admin/staff",
      ...editorial,
    ].sort(),
  );
});

test("articles share Markdown and approved MDX formatting between preview and publication", () => {
  const source =
    "## Overview\n\n**Model** and *range*\n\n- One\n- Two\n\n[Browse](/products)\n\n<Note>\nUse **clean** equipment.\n</Note>\n\n<Tip>\nRead the notes.\n</Tip>\n\nModel | Range\n--- | ---\nQA | 10";
  const html = renderToStaticMarkup(<ArticleBody source={source} />);
  assert.equal(
    html,
    renderToStaticMarkup(<ArticleBody source={source} preview />),
  );
  for (const part of [
    "<h2>Overview</h2>",
    "<strong>Model</strong>",
    "<em>range</em>",
    "<ul>",
    "<li>",
    'href="/products"',
    "<aside",
    "<strong>Note</strong>",
    "<strong>Tip</strong>",
    "<table>",
    "<td>QA</td>",
  ])
    assert.ok(html.includes(part), part);
});
test("article input cannot render arbitrary JSX, executable links, event handlers or third-party images", () => {
  for (const source of [
    "<script>alert(1)</script>",
    '<img src="https://example.test/t" onerror="alert(1)" />',
    "<Tip onClick={test}>Unsafe</Tip>",
    "[bad](javascript:alert%281%29)",
    "[bad](//untrusted.example)",
    "[bad](data:text/html,Example)",
    "![remote](https://example.test/pixel)",
    '<iframe src="/admin" />',
    "<Unknown />",
    "{alert(1)}",
  ]) {
    const html = renderToStaticMarkup(<ArticleBody source={source} />);
    assert.doesNotMatch(
      html,
      /<(?:script|img|iframe|aside|Unknown|Tip)\b|<a\s|<[^>]*\son(?:error|click)=/i,
    );
  }
});
test("old paragraphs and unfinished formatting remain readable", () => {
  const legacy = renderToStaticMarkup(
    <ArticleBody source={"First paragraph\n\nSecond paragraph"} />,
  );
  assert.match(legacy, /<p>First paragraph<\/p><p>Second paragraph<\/p>/);
  const partial = renderToStaticMarkup(
    <ArticleBody preview source={"<Note>\nDraft body"} />,
  );
  assert.match(partial, /Draft body/);
  assert.match(partial, /role="status"/);
});

test("product search data states published facts and cannot break out of its tag", () => {
  const product = {
    ...Object.values(productCatalog)[0],
    slug: "sample",
    title: "Sample </script><script>alert(1)</script>",
    brand: "QA brand",
    category: "Micropipettes",
    categoryFilter: "Micropipette",
    productCode: "",
    images: ["/api/media/images/a/b.png", "https://cdn.example.test/c.png"],
  };
  const html = renderToStaticMarkup(
    <JsonLd data={productJsonLd(product, "https://site.example.test")} />,
  );
  assert.equal(html.match(/<\/script>/g)?.length, 1);
  const [item, trail] = JSON.parse(html.replace(/<[^>]+>/g, ""))["@graph"];
  assert.equal(item.name, product.title);
  assert.deepEqual(item.image, [
    "https://site.example.test/api/media/images/a/b.png",
    "https://cdn.example.test/c.png",
  ]);
  for (const key of ["model", "offers", "aggregateRating", "review"])
    assert.ok(!(key in item), key);
  assert.deepEqual(
    trail.itemListElement.map((step: { item: string }) => step.item),
    [
      "https://site.example.test",
      "https://site.example.test/products",
      "https://site.example.test/products?category=Micropipette",
      "https://site.example.test/products/sample",
    ],
  );
});

test("legal pages use the saved business name and contact instead of a guessed domain", () => {
  for (const Page of [PrivacyPolicyApp, TermsApp]) {
    const html = renderToStaticMarkup(
      <Page name="QA Instruments" email="qa@example.test" />,
    );
    assert.ok(html.includes("QA Instruments"));
    assert.ok(html.includes("mailto:qa@example.test"));
    assert.doesNotMatch(html, /micropipettemanufacturer\.(com|in)/i);
    assert.doesNotMatch(
      renderToStaticMarkup(<Page name="QA Instruments" email={null} />),
      /mailto:/,
    );
  }
});

test("the home page slides share one main heading", () => {
  const html = renderToStaticMarkup(<HeroSlider onOpenQuote={() => {}} />);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1);
});

test("search descriptions stay short and end at a whole word", () => {
  assert.equal(metaDescription("  Short\n text. "), "Short text.");
  assert.equal(metaDescription(" "), undefined);
  assert.equal(metaDescription(null), undefined);
  const long = metaDescription("Controlled volume setting, ".repeat(20))!;
  assert.ok(long.length <= 160);
  assert.match(long, /(Controlled|volume|setting)…$/);
});

test("company search data contains only approved details", () => {
  const origin = "https://example.com";
  const [company] = organizationJsonLd(origin, "Example", {
    contact: { email: "sales@example.com" },
  })["@graph"];
  const data = JSON.parse(JSON.stringify(company));
  assert.equal(data.email, "sales@example.com");
  assert.match(data.logo, /^https:\/\/example\.com\/images\//);
  for (const key of ["telephone", "address", "sameAs", "description"])
    assert.equal(key in data, false, key);
});

test("the opening animation plays once a visit and never for staff or reduced motion", () => {
  const html = renderToStaticMarkup(<BrandIntro />);
  assert.match(html, /<div id="brand-intro"[^>]*aria-hidden="true"/);
  // Hidden until its script starts it, so the page is never covered without one.
  assert.doesNotMatch(html.split("<script>")[0], /data-state/);
  const script = html.match(/<script>([\s\S]*)<\/script>/)?.[1];
  assert.ok(script);

  const run = (
    path: string,
    options: { reduced?: boolean; seen?: boolean },
  ) => {
    const state: Record<string, string> = {};
    const saved = new Map(options.seen ? [["brand-intro", "1"]] : []);
    const screen = {
      setAttribute: (name: string, value: string) => (state[name] = value),
      addEventListener: () => {},
    };
    new Function(
      "document",
      "location",
      "matchMedia",
      "sessionStorage",
      "addEventListener",
      script,
    )(
      { getElementById: () => screen },
      { pathname: path },
      () => ({ matches: Boolean(options.reduced) }),
      {
        getItem: (key: string) => saved.get(key) ?? null,
        setItem: (key: string, value: string) => saved.set(key, value),
      },
      () => {},
    );
    return { state: state["data-state"], saved: saved.has("brand-intro") };
  };

  assert.deepEqual(run("/", {}), { state: "play", saved: true });
  assert.equal(run("/products", { seen: true }).state, undefined);
  assert.equal(run("/", { reduced: true }).state, undefined);
  assert.equal(run("/admin/products", {}).state, undefined);
  assert.equal(run("/staff/login", {}).state, undefined);
});

test("closed answers stay in the page for search engines, with one OEM answer open", () => {
  const oem = renderToStaticMarkup(<OemFaq />);
  assert.equal(oem.match(/data-open="true"/g)?.length, 1);
  assert.equal(oem.match(/data-open="false"/g)?.length, oemFaqs.length - 1);

  const faq = renderToStaticMarkup(<FaqPageApp />);
  const questions = faq.match(/aria-expanded="false"/g)?.length;
  assert.ok(questions);
  assert.equal(faq.match(/data-open="false"/g)?.length, questions);
  // A hidden attribute would remove the answer at once instead of closing it.
  assert.doesNotMatch(faq, /role="region"[^>]*\shidden/);
});

test("a product page starts with one large photo, whatever the gallery holds", () => {
  const html = renderToStaticMarkup(
    <ProductGallery title="Example" images={["/a.webp", "/b.webp"]} />,
  );
  assert.equal(html.match(/alt="Example"/g)?.length, 1);
  assert.equal(html.match(/<img[^>]*fetchPriority="high"/gi)?.length, 1);
});

test("popups add nothing to the page until they open", () => {
  for (const Modal of [CatalogueModal, QuoteModal]) {
    const render = (isOpen: boolean) =>
      renderToStaticMarkup(<Modal isOpen={isOpen} onClose={() => {}} />);
    assert.equal(render(false), "");
    assert.match(render(true), /role="dialog"[^>]*aria-modal="true"/);
  }
});
