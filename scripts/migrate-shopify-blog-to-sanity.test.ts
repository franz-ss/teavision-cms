import assert from "node:assert/strict";
import test from "node:test";

import type { SanityClient } from "@sanity/client";

type CapturedDocument = Record<string, unknown> & {
  _id: string;
  _type: string;
};

type PortableTextBlock = {
  _type?: string;
  style?: string;
  listItem?: string;
  markDefs?: Array<Record<string, unknown>>;
  children?: Array<{ text?: string; marks?: string[] }>;
};

type PortableTextTableBlock = {
  _type: "table";
  rows: unknown;
};

function createShopifyArticle({
  contentHtml,
  handle = "portable-text-post",
  title = "Portable Text post",
}: {
  contentHtml: string;
  handle?: string;
  title?: string;
}) {
  return {
    id: `gid://shopify/Article/${handle}`,
    handle,
    title,
    excerpt: "",
    content: "",
    contentHtml,
    publishedAt: "2026-05-29T00:00:00Z",
    tags: ["Tea"],
    image: null,
    authorV2: { name: "Teavision Team" },
    seo: { title, description: null },
    comments: { nodes: [] },
  };
}

function createShopifyBlog(article: ReturnType<typeof createShopifyArticle>) {
  return {
    blog: {
      id: "gid://shopify/Blog/1",
      handle: "teavision-blogs",
      title: "Tea Journal",
      seo: null,
      articles: {
        edges: [{ node: article }],
        pageInfo: { hasNextPage: false, endCursor: null },
      },
    },
    articles: [article],
  };
}

async function captureMigratedArticle(
  contentHtml: string,
): Promise<CapturedDocument> {
  const originalEnv = { ...process.env };
  const documents: CapturedDocument[] = [];

  process.env.SHOPIFY_STORE_DOMAIN = "shop.example";
  process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = "shop-token";

  try {
    const { runMigration } = await import("./migrate-shopify-blog-to-sanity");

    await runMigration({
      argv: ["node", "script", "--execute"],
      fetchBlog: async () => createShopifyBlog(createShopifyArticle({ contentHtml })),
      getClient: () =>
        ({
          assets: {
            upload: async () => ({ _id: "image-asset" }),
          },
        }) as unknown as SanityClient,
      logger: { log: () => undefined, table: () => undefined },
      writeDocument: async (_client, document) => {
        documents.push(document);
      },
      now: () => new Date("2026-05-29T00:00:00Z"),
    });

    const article = documents.find((document) => document._type === "blogPost");
    assert.ok(article, "expected blogPost document to be written");

    return article;
  } finally {
    process.env = originalEnv;
  }
}

test("runMigration dry run does not create a Sanity client or write documents", async () => {
  const originalFetch = globalThis.fetch;
  const originalEnv = { ...process.env };
  const logLines: string[] = [];
  const tables: unknown[] = [];

  process.env.SHOPIFY_STORE_DOMAIN = "shop.example";
  process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = "shop-token";

  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        data: {
          blog: {
            id: "gid://shopify/Blog/1",
            handle: "teavision-blogs",
            title: "Tea Journal",
            seo: null,
            articles: {
              edges: [
                {
                  node: {
                    handle: "dry-run-post",
                    title: "Dry run post",
                    tags: ["Tea"],
                    comments: { nodes: [] },
                    image: null,
                  },
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
            },
          },
        },
      }),
    );

  try {
    const { runMigration } = await import("./migrate-shopify-blog-to-sanity");

    await runMigration({
      argv: ["node", "script"],
      getClient: () => {
        throw new Error("dry run should not create a Sanity client");
      },
      logger: {
        log: (message: string) => logLines.push(message),
        table: (rows: unknown) => tables.push(rows),
      },
    });

    assert.deepEqual(logLines, [
      "Dry run 1 articles from teavision-blogs",
      "Run with --execute to write documents and upload images.",
    ]);
    assert.equal(tables.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
    process.env = originalEnv;
  }
});

test("runMigration converts links and inline decorators into Portable Text marks", async () => {
  const article = await captureMigratedArticle(
    [
      "<h2>Blending guide</h2>",
      "<p>Use <strong>bold</strong>, <em>soft</em>, <u>underlined</u>, and <a href=\"/collections/herbs\">herbs</a>.</p>",
      "<ul><li>Keep the blend balanced.</li></ul>",
    ].join(""),
  );
  const body = article.body as PortableTextBlock[];
  const heading = body.find((block) => block.style === "h2");
  const linkedBlock = body.find((block) =>
    block.markDefs?.some((markDef) => markDef._type === "link"),
  );
  const linkMark = linkedBlock?.markDefs?.find(
    (markDef) => markDef._type === "link",
  );
  const childMarks = body.flatMap((block) =>
    (block.children ?? []).flatMap((child) => child.marks ?? []),
  );

  assert.equal(heading?.children?.[0]?.text, "Blending guide");
  assert.equal(linkMark?.href, "/collections/herbs");
  assert.ok(childMarks.includes("strong"));
  assert.ok(childMarks.includes("em"));
  assert.ok(childMarks.includes("underline"));
  assert.ok(
    body.some((block) => block.listItem === "bullet"),
    "expected bullet list item",
  );
});

test("runMigration converts HTML tables into structured Portable Text table blocks", async () => {
  const article = await captureMigratedArticle(
    [
      "<p>Tea grades:</p>",
      "<table>",
      "<thead><tr><th>Grade</th><th>Use</th></tr></thead>",
      "<tbody><tr><td>OP</td><td>Whole leaf</td></tr></tbody>",
      "</table>",
    ].join(""),
  );
  const body = article.body as Array<
    PortableTextBlock | { _type?: string; rows?: unknown }
  >;
  const table = body.find(
    (block): block is PortableTextTableBlock => block._type === "table",
  );

  assert.deepEqual(table?.rows, [
    {
      _type: "tableRow",
      cells: [
        { _type: "tableCell", text: "Grade" },
        { _type: "tableCell", text: "Use" },
      ],
    },
    {
      _type: "tableRow",
      cells: [
        { _type: "tableCell", text: "OP" },
        { _type: "tableCell", text: "Whole leaf" },
      ],
    },
  ]);
});

test("runMigration preserves uploaded images inside table cells", async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () => new Response("image-bytes");

  try {
    const article = await captureMigratedArticle(
      '<table><tbody><tr><td><img src="https://cdn.example/grade.png" alt="Assam grade">Assam</td></tr></tbody></table>',
    );
    const body = article.body as Array<PortableTextBlock | PortableTextTableBlock>;
    const table = body.find(
      (block): block is PortableTextTableBlock => block._type === "table",
    );

    assert.deepEqual(table?.rows, [
      {
        _type: "tableRow",
        cells: [
          {
            _type: "tableCell",
            text: "Assam",
            image: {
              _type: "image",
              asset: { _type: "reference", _ref: "image-asset" },
            },
            alt: "Assam grade",
            sourceUrl: "https://cdn.example/grade.png",
          },
        ],
      },
    ]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("runMigration preserves uncommon heading levels as Portable Text styles", async () => {
  const article = await captureMigratedArticle(
    "<h1>Primary note</h1><h5>Fine detail</h5><h6>Footnote</h6>",
  );
  const body = article.body as PortableTextBlock[];

  assert.deepEqual(
    body.map((block) => block.style),
    ["h1", "h5", "h6"],
  );
});

test("runMigration skips dead inline images without blocking the article import", async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () => new Response("missing", { status: 404 });

  try {
    const article = await captureMigratedArticle(
      '<p>Before image.</p><img src="https://cdn.example/missing.png" alt="Missing"><p>After image.</p>',
    );
    const body = article.body as PortableTextBlock[];
    const text = body
      .flatMap((block) => block.children ?? [])
      .map((child) => child.text)
      .join(" ");

    assert.match(text, /Before image/);
    assert.match(text, /After image/);
    assert.equal(body.some((block) => block._type === "imageWithAlt"), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
