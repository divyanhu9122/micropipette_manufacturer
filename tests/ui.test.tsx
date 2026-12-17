import BlogListingApp from "@/features/blog/BlogListingApp";
import { BLOG_POSTS } from "@/features/blog/blog.data";
import BrandListingApp from "@/features/brands/BrandListingApp";
import ResourcesApp from "@/features/resources/ResourcesApp";
import SubcategoryProductCard from "@/features/products/subcategory/SubcategoryProductCard";
import { subcategoryConfigs } from "@/features/products/subcategory/subcategory.data";
import VariableVolumeProductCard from "@/features/products/variable-volume/VariableVolumeProductCard";
import { initialVariableVolumeProducts } from "@/features/products/variable-volume/variable-volume.data";
import ProductHeroSummary from "@/features/products/product-detail/ProductHeroSummary";
import { productCatalog } from "@/features/products/product-detail/product-detail.data";
import HeroSlider from "@/components/home/HeroSlider";
import { CmsFeaturedProducts } from "@/features/home/CmsHomeSections";
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import UniversalQuoteApp from "@/features/products/universal-quote/UniversalQuoteApp";
import ContactPageApp from "@/features/contact/ContactPageApp";
import AboutPageApp from "@/features/about/AboutPageApp";
import ObjectFields from "@/features/admin/cms/ObjectFields";
import { SiteSettingsProvider } from "@/features/site/SiteSettings";
import type { Brand } from "@/types/cms";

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

test("product variations have one details link and an independent quote button", () => {
  const product = Object.values(subcategoryConfigs).flatMap(
    (item) => item.products,
  )[0];
  const cards = [
    <SubcategoryProductCard
      key="sub"
      product={product}
      onOpenQuote={() => {}}
    />,
    <VariableVolumeProductCard
      key="variable"
      product={initialVariableVolumeProducts[0]}
      onOpenQuote={() => {}}
    />,
  ];
  for (const card of cards) {
    const html = renderToStaticMarkup(card);
    assert.equal(html.match(/<a\b/g)?.length, 1);
    assert.match(html, /<a\b[^>]*card-link/);
    assert.match(html, /<button\b[^>]*card-action/);
    assert.doesNotMatch(html, /<a\b[^>]*>[^<]*<button/);
  }
});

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
