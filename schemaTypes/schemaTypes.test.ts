import assert from "node:assert/strict";
import test from "node:test";

import sanityConfig from "../sanity.config";
import { blogPost } from "./documents/blog-post";
import { homePage } from "./documents/home-page";
import { schemaTypes } from "./index";
import { isSafeHomeHref } from "./objects/homepage/link";
import { isSiteRelativeContentPath } from "./objects/seo";

const schemaTypeByName = new Map(
  schemaTypes.map((schemaType) => [schemaType.name, schemaType]),
);

type StructureResolver = (builder: FakeStructureBuilder) => unknown;

class FakeDocumentBuilder {
  schemaTypeName: string | undefined;
  documentIdValue: string | undefined;

  schemaType(name: string): this {
    this.schemaTypeName = name;
    return this;
  }

  documentId(id: string): this {
    this.documentIdValue = id;
    return this;
  }
}

class FakeListItemBuilder {
  titleValue: string | undefined;
  schemaTypeName: string | undefined;
  childValue: unknown;

  title(title: string): this {
    this.titleValue = title;
    return this;
  }

  schemaType(name: string): this {
    this.schemaTypeName = name;
    return this;
  }

  child(child: unknown): this {
    this.childValue = child;
    return this;
  }
}

class FakeListBuilder {
  titleValue: string | undefined;
  itemsValue: unknown[] = [];

  title(title: string): this {
    this.titleValue = title;
    return this;
  }

  items(items: readonly unknown[]): this {
    this.itemsValue = [...items];
    return this;
  }
}

class FakeStructureBuilder {
  private readonly documentTypeItems = [
    documentTypeListItem("blog"),
    documentTypeListItem("homePage"),
    documentTypeListItem("blogPost"),
  ];

  list(): FakeListBuilder {
    return new FakeListBuilder();
  }

  listItem(): FakeListItemBuilder {
    return new FakeListItemBuilder();
  }

  document(): FakeDocumentBuilder {
    return new FakeDocumentBuilder();
  }

  divider() {
    return { type: "divider" as const };
  }

  documentTypeListItems() {
    return this.documentTypeItems;
  }
}

function documentTypeListItem(id: string) {
  return {
    id,
    getId: () => id,
  };
}

function getStructureResolver(): StructureResolver {
  const plugins = (sanityConfig as { plugins?: unknown }).plugins;
  assert.ok(Array.isArray(plugins));

  for (const plugin of plugins) {
    if (typeof plugin !== "object" || plugin === null) continue;

    const tools = (plugin as { tools?: unknown }).tools;
    if (!Array.isArray(tools)) continue;

    for (const tool of tools) {
      if (typeof tool !== "object" || tool === null) continue;

      const options = (tool as { options?: unknown }).options;
      if (typeof options !== "object" || options === null) continue;

      const structure = (options as { structure?: unknown }).structure;
      if (typeof structure === "function") {
        return structure as StructureResolver;
      }
    }
  }

  throw new Error("Expected Sanity structure resolver.");
}

function getDocumentTypeListItemId(item: unknown): string | undefined {
  if (typeof item !== "object" || item === null || !("getId" in item)) {
    return undefined;
  }

  const getId = (item as { getId?: unknown }).getId;
  return typeof getId === "function"
    ? (getId as () => string | undefined).call(item)
    : undefined;
}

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

test("Studio structure opens one homePage singleton and filters generic homePage entries", () => {
  const structure = getStructureResolver();
  const list = structure(new FakeStructureBuilder());

  assert.ok(list instanceof FakeListBuilder);
  assert.equal(list.titleValue, "Content");

  const [homepageItem, dividerItem, ...genericItems] = list.itemsValue;

  assert.ok(homepageItem instanceof FakeListItemBuilder);
  assert.equal(homepageItem.titleValue, "Homepage");
  assert.equal(homepageItem.schemaTypeName, "homePage");
  assert.ok(homepageItem.childValue instanceof FakeDocumentBuilder);
  assert.equal(homepageItem.childValue.schemaTypeName, "homePage");
  assert.equal(homepageItem.childValue.documentIdValue, "homePage");
  assert.deepEqual(dividerItem, { type: "divider" });
  assert.deepEqual(genericItems.map(getDocumentTypeListItemId), [
    "blog",
    "blogPost",
  ]);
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

test("homepage link validation accepts only approved URL schemes", () => {
  assert.equal(isSafeHomeHref("/collections"), true);
  assert.equal(isSafeHomeHref("https://example.com/catalogue"), true);
  assert.equal(isSafeHomeHref("mailto:info@teavision.com.au"), true);
  assert.equal(isSafeHomeHref("tel:1300729617"), true);
  assert.equal(isSafeHomeHref(" "), "Link URL is required.");
  assert.match(String(isSafeHomeHref("http://example.com")), /Use \//);
  assert.match(String(isSafeHomeHref("javascript:alert(1)")), /Use \//);
});
