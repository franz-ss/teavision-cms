import assert from "node:assert/strict";
import test from "node:test";

import { homePage } from "./documents/home-page";
import { blogPost } from "./documents/blog-post";
import { schemaTypes } from "./index";
import { isSiteRelativeContentPath } from "./objects/seo";

const schemaTypeByName = new Map(
  schemaTypes.map((schemaType) => [schemaType.name, schemaType]),
);

test("registers expected schema types", () => {
  assert.deepEqual([...schemaTypeByName.keys()], [
    "blog",
    "blogPost",
    "homePage",
    "author",
    "category",
    "blockContent",
    "imageWithAlt",
    "table",
    "legacyComment",
    "seo",
    "homeSection",
    "homeLink",
    "homeProofPoint",
    "homeImageCard",
    "homeHero",
    "homeTestimonial",
    "homeFaqItem",
  ]);
});

test("schema types have Studio icons", () => {
  for (const schemaType of schemaTypes) {
    assert.ok(schemaType.icon, schemaType.name);
  }
});

test("blog post preview keeps slug and published date context", () => {
  assert.equal(blogPost?.preview?.select?.slug, "slug.current");
  assert.equal(blogPost?.preview?.select?.publishedAt, "publishedAt");
  assert.deepEqual(
    blogPost?.preview?.prepare?.({
      title: "Steeping guide",
      slug: "steeping-guide",
      publishedAt: "2026-05-29",
      media: "featured-image",
    }),
    {
      title: "Steeping guide",
      subtitle: "steeping-guide - 2026-05-29",
      media: "featured-image",
    },
  );
});

test("blog post preview omits empty subtitle parts", () => {
  assert.deepEqual(
    blogPost?.preview?.prepare?.({
      title: "Slug only",
      slug: "slug-only",
      publishedAt: undefined,
      media: undefined,
    }),
    {
      title: "Slug only",
      subtitle: "slug-only",
      media: undefined,
    },
  );
  assert.deepEqual(
    blogPost?.preview?.prepare?.({
      title: "Date only",
      slug: undefined,
      publishedAt: "2026-05-29",
      media: undefined,
    }),
    {
      title: "Date only",
      subtitle: "2026-05-29",
      media: undefined,
    },
  );
  assert.deepEqual(
    blogPost?.preview?.prepare?.({
      title: "No context",
      slug: undefined,
      publishedAt: undefined,
      media: undefined,
    }),
    {
      title: "No context",
      subtitle: undefined,
      media: undefined,
    },
  );
});

test("homepage fields match storefront section order", () => {
  assert.deepEqual(
    homePage.fields.map((field) => field.name),
    [
      "title",
      "slug",
      "hero",
      "productRange",
      "newsletter",
      "privateLabel",
      "organicHerbs",
      "supplyChain",
      "certificationCoverage",
      "supplyChainProtection",
      "testimonials",
      "teaJournal",
      "contact",
      "catalogueCta",
      "faq",
      "seo",
    ],
  );
});

test("SEO canonical validation accepts homepage and blog paths", () => {
  assert.equal(isSiteRelativeContentPath("/"), true);
  assert.equal(
    isSiteRelativeContentPath("/blogs/teavision-blogs/example"),
    true,
  );
  assert.match(
    String(isSiteRelativeContentPath("https://example.com")),
    /Use \/ for the homepage/,
  );
  assert.equal(isSiteRelativeContentPath(42), "Canonical path must be text.");
});
