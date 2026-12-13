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
import ProductEnquiryForm from "@/features/products/product-enquiry/ProductEnquiryForm";
import { productCatalog } from "@/features/products/product-detail/product-detail.data";
import ContactPageApp from "@/features/contact/ContactPageApp";
import AboutPageApp from "@/features/about/AboutPageApp";
import AdminSidebar from "@/features/admin/components/AdminSidebar";
import ObjectFields from "@/features/admin/cms/ObjectFields";
import { SiteSettingsProvider } from "@/features/site/SiteSettings";
import type { Brand } from "@/types/cms";

test("the initial banner loads only the visible slide image", () => {
  const html = renderToStaticMarkup(<HeroSlider />);
  assert.equal(html.match(/<img\b/g)?.length, 1);
  assert.match(html, /loading="eager"/);
  assert.equal(html.match(/aria-pressed="true"/g)?.length, 1);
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
