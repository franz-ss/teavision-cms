import { pathToFileURL } from "node:url";

import {
  htmlToBlocks,
  type DeserializerRule,
  type PortableTextBlock,
} from "@portabletext/block-tools";
import { createClient, type SanityClient } from "@sanity/client";
import { Schema } from "@sanity/schema";
import { DomUtils, parseDOM } from "htmlparser2";
import { JSDOM } from "jsdom";

import { blockContent } from "../schemaTypes/objects/block-content";
import { imageWithAlt } from "../schemaTypes/objects/image-with-alt";
import { table } from "../schemaTypes/objects/table";
import {
  getBlogHandle,
  loadMigrationEnv,
  getSanityWriteToken,
  requireEnv,
  shouldExecute,
} from "./migrate-shopify-blog/config";

const SHOPIFY_API_VERSION = "2026-04";
const DEFAULT_BLOG_DESCRIPTION =
  "Expert insights on bulk tea purchasing, supplier guides, and cost-effective solutions for Australian businesses.";

type ShopifyImage = {
  url: string;
  altText: string | null;
};

type ShopifyComment = {
  id: string;
  author: {
    name: string | null;
  };
  contentHtml: string;
};

type ShopifyArticle = {
  id: string;
  handle: string;
  title: string;
  excerpt: string | null;
  content: string;
  contentHtml: string;
  publishedAt: string;
  tags: string[];
  image: ShopifyImage | null;
  authorV2: {
    name: string | null;
  } | null;
  seo: {
    title: string | null;
    description: string | null;
  } | null;
  comments: {
    nodes: ShopifyComment[];
  };
};

type ShopifyBlog = {
  id: string;
  handle: string;
  title: string;
  seo: {
    title: string | null;
    description: string | null;
  } | null;
  articles: {
    edges: Array<{ node: ShopifyArticle }>;
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
};

type ShopifyBlogData = {
  blog: ShopifyBlog | null;
};

type ShopifyResponse<T> = {
  data?: T;
  errors?: Array<{ message: string }>;
};

type SanityReference = {
  _type: "reference";
  _ref: string;
};

type SanityImageValue = {
  _type: "imageWithAlt";
  _key?: string;
  alt?: string;
  image?: {
    _type: "image";
    asset: SanityReference;
  };
};

type TableValue = {
  _type: "table";
  _key?: string;
  rows: Array<{
    _type: "tableRow";
    cells: TableCellValue[];
  }>;
};

type TableCellValue = {
  _type: "tableCell";
  text?: string;
  image?: {
    _type: "image";
    asset: SanityReference;
  };
  alt?: string;
  sourceUrl?: string;
};

type BodyBlock = PortableTextBlock | SanityImageValue | TableValue;

type SanityDocumentInput = Record<string, unknown> & {
  _id: string;
  _type: string;
};

type MigrationLogger = Pick<typeof console, "log" | "table">;

type RunMigrationOptions = {
  argv?: readonly string[];
  env?: NodeJS.ProcessEnv;
  logger?: MigrationLogger;
  fetchBlog?: typeof fetchShopifyBlog;
  getClient?: (env: NodeJS.ProcessEnv) => SanityClient;
  writeDocument?: typeof createOrReplace;
  convertHtml?: typeof htmlToPortableText;
  buildImage?: typeof imageWithAltFromShopify;
  now?: () => Date;
};

const BLOG_ARTICLES_QUERY = `
  query BlogArticles($handle: String!, $first: Int!, $after: String) {
    blog(handle: $handle) {
      id
      handle
      title
      seo {
        title
        description
      }
      articles(first: $first, after: $after, sortKey: PUBLISHED_AT, reverse: true) {
        edges {
          node {
            id
            handle
            title
            excerpt
            content
            contentHtml
            publishedAt
            tags
            image {
              url
              altText
            }
            authorV2 {
              name
            }
            seo {
              title
              description
            }
            comments(first: 250) {
              nodes {
                id
                author {
                  name
                }
                contentHtml
              }
            }
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`;

const migrationSchema = Schema.compile({
  name: "teavisionBlogMigration",
  types: [imageWithAlt, table, blockContent],
});
const blockContentType = migrationSchema.get("blockContent");

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function documentId(prefix: string, value: string): string {
  return `${prefix}.${slugify(value) || "untitled"}`;
}

function plainTextFromHtml(html: string): string {
  return DomUtils.getText(parseDOM(html)).replace(/\s+/g, " ").trim();
}

async function fetchShopify<T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<T> {
  const domain = requireEnv("SHOPIFY_STORE_DOMAIN");
  const token = requireEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  const response = await fetch(
    `https://${domain}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": token,
      },
      body: JSON.stringify({ query, variables }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Shopify API error: ${response.status} ${response.statusText}`,
    );
  }

  const json = (await response.json()) as ShopifyResponse<T>;
  if (json.errors?.length) {
    throw new Error(json.errors.map((error) => error.message).join("\n"));
  }
  if (!json.data) throw new Error("Shopify response did not include data.");

  return json.data;
}

async function fetchShopifyBlog(blogHandle: string): Promise<{
  blog: ShopifyBlog;
  articles: ShopifyArticle[];
}> {
  const articles: ShopifyArticle[] = [];
  let blog: ShopifyBlog | null = null;
  let after: string | null = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const data: ShopifyBlogData = await fetchShopify<ShopifyBlogData>(
      BLOG_ARTICLES_QUERY,
      {
        handle: blogHandle,
        first: 50,
        after,
      },
    );

    if (!data.blog) throw new Error(`Shopify blog not found: ${blogHandle}`);

    blog = data.blog;
    articles.push(
      ...data.blog.articles.edges.map(
        (edge: { node: ShopifyArticle }) => edge.node,
      ),
    );
    hasNextPage = data.blog.articles.pageInfo.hasNextPage;
    after = data.blog.articles.pageInfo.endCursor;
  }

  if (!blog) throw new Error(`Shopify blog not found: ${blogHandle}`);

  return { blog, articles };
}

function getSanityWriteClient(env: NodeJS.ProcessEnv = process.env): SanityClient {
  const token = getSanityWriteToken(env);
  const apiVersion = env.SANITY_STUDIO_API_VERSION ?? "2026-05-28";

  if (!token) {
    throw new Error(
      "Missing Sanity write token. Set SANITY_API_WRITE_TOKEN, or run the import with `sanity exec --with-user-token` so SANITY_AUTH_TOKEN is available.",
    );
  }

  return createClient({
    projectId: requireEnv("SANITY_STUDIO_PROJECT_ID", env),
    dataset: requireEnv("SANITY_STUDIO_DATASET", env),
    apiVersion,
    token,
    useCdn: false,
  });
}

async function uploadImageAsset(
  client: SanityClient,
  image: ShopifyImage,
): Promise<SanityReference> {
  const response = await fetch(image.url);
  if (!response.ok) {
    throw new Error(`Image download failed: ${response.status} ${image.url}`);
  }

  const pathname = new URL(image.url).pathname;
  const filename = pathname.split("/").filter(Boolean).pop() ?? "shopify-image";
  const buffer = Buffer.from(await response.arrayBuffer());
  let asset: { _id: string };
  try {
    asset = await client.assets.upload("image", buffer, { filename });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Image upload failed for ${filename}: ${message}`);
  }

  return {
    _type: "reference",
    _ref: asset._id,
  };
}

async function imageWithAltFromShopify(
  client: SanityClient,
  image: ShopifyImage | null,
): Promise<SanityImageValue | undefined> {
  if (!image) return undefined;

  const asset = await uploadImageAsset(client, image);
  return {
    _type: "imageWithAlt",
    alt: image.altText ?? undefined,
    image: {
      _type: "image",
      asset,
    },
  };
}

function getElementName(node: Node): string | null {
  if (node.nodeType !== 1) return null;

  return (node as Element).tagName.toLowerCase();
}

function textFromElement(element: Element): string {
  return (element.textContent ?? "").replace(/\s+/g, " ").trim();
}

function tableCellFromElement(
  element: Element,
  imageAssets: Map<string, SanityReference>,
): TableCellValue | null {
  const text = textFromElement(element);
  const image = element.querySelector("img");
  const src = image?.getAttribute("src")?.trim();
  const sourceUrl = src ? normalizeImageUrl(src) : undefined;
  const asset = sourceUrl ? imageAssets.get(sourceUrl) : undefined;
  const cell: TableCellValue = { _type: "tableCell" };

  if (text) cell.text = text;
  if (asset) {
    cell.image = {
      _type: "image",
      asset,
    };
  }
  if (image?.getAttribute("alt")) cell.alt = image.getAttribute("alt") ?? undefined;
  if (sourceUrl) cell.sourceUrl = sourceUrl;

  return cell.text || cell.image || cell.sourceUrl ? cell : null;
}

function tableFromElement(
  element: Element,
  imageAssets: Map<string, SanityReference>,
): TableValue | undefined {
  const rows = Array.from(element.querySelectorAll("tr"))
    .map((row) => {
      const cells = Array.from(row.querySelectorAll("th,td"))
        .map((cell) => tableCellFromElement(cell, imageAssets))
        .filter((cell): cell is TableCellValue => Boolean(cell));

      return cells.length > 0 ? { _type: "tableRow" as const, cells } : null;
    })
    .filter((row): row is { _type: "tableRow"; cells: TableCellValue[] } =>
      Boolean(row),
    );

  return rows.length > 0 ? { _type: "table", rows } : undefined;
}

function normalizeImageUrl(src: string): string {
  return new URL(src, "https://www.teavision.com.au").toString();
}

function collectImageSources(html: string): Array<{ altText: string | null; url: string }> {
  const document = new JSDOM(html).window.document;

  return Array.from(document.querySelectorAll("img"))
    .map((image) => {
      const src = image.getAttribute("src")?.trim();
      if (!src) return null;

      return {
        altText: image.getAttribute("alt"),
        url: normalizeImageUrl(src),
      };
    })
    .filter((image): image is { altText: string | null; url: string } =>
      Boolean(image),
    );
}

async function uploadInlineImages(
  html: string,
  client?: SanityClient,
): Promise<Map<string, SanityReference>> {
  const imageAssets = new Map<string, SanityReference>();
  if (!client) return imageAssets;

  for (const image of collectImageSources(html)) {
    if (imageAssets.has(image.url)) continue;

    try {
      imageAssets.set(image.url, await uploadImageAsset(client, image));
    } catch {
      // Some legacy Shopify inline images are already gone from the CDN.
      // Keep importing the article body and omit only that unavailable image.
    }
  }

  return imageAssets;
}

function createFallbackBlock(text: string): PortableTextBlock {
  return {
    _type: "block",
    _key: "block-fallback",
    style: "normal",
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: "block-fallback-span",
        text,
        marks: [],
      },
    ],
  };
}

function createHtmlRules(imageAssets: Map<string, SanityReference>): DeserializerRule[] {
  return [
    {
      deserialize(node) {
        const name = getElementName(node);
        if (name === "script") return [];
        if (name !== "table") return undefined;

        return tableFromElement(node as Element, imageAssets);
      },
    },
  ];
}

async function htmlToPortableText(
  html: string,
  client?: SanityClient,
): Promise<BodyBlock[]> {
  const imageAssets = await uploadInlineImages(html, client);
  let keyIndex = 0;
  const blocks = htmlToBlocks(html, blockContentType, {
    keyGenerator: () => `migrated-${keyIndex++}`,
    parseHtml: (value) => new JSDOM(value).window.document,
    rules: createHtmlRules(imageAssets),
    matchers: {
      image: ({ context, props }) => {
        const src = props.src?.trim();
        if (!src) return undefined;

        const asset = imageAssets.get(normalizeImageUrl(src));
        if (!asset) return undefined;

        return {
          _type: "imageWithAlt",
          _key: context.keyGenerator(),
          alt: props.alt?.trim() || "Article image",
          image: {
            _type: "image",
            asset,
          },
        };
      },
    },
  }) as BodyBlock[];

  if (blocks.length > 0) return blocks;

  const fallback = plainTextFromHtml(html);
  return [createFallbackBlock(fallback || "Migrated Shopify article body.")];
}

function legacyComments(article: ShopifyArticle) {
  return article.comments.nodes.map((comment, index) => ({
    _type: "legacyComment",
    _key: `comment-${index}-${slugify(comment.id)}`,
    id: comment.id,
    authorName: comment.author.name ?? "Reader",
    contentHtml: comment.contentHtml,
  }));
}

async function createOrReplace(
  client: SanityClient,
  document: SanityDocumentInput,
): Promise<void> {
  await client.createOrReplace(document);
}

export async function runMigration({
  argv = process.argv,
  env = process.env,
  logger = console,
  fetchBlog = fetchShopifyBlog,
  getClient = getSanityWriteClient,
  writeDocument = createOrReplace,
  convertHtml = htmlToPortableText,
  buildImage = imageWithAltFromShopify,
  now = () => new Date(),
}: RunMigrationOptions = {}): Promise<void> {
  const execute = shouldExecute(argv);
  const blogHandle = getBlogHandle(env, argv);
  const { blog, articles } = await fetchBlog(blogHandle);

  logger.log(
    `${execute ? "Importing" : "Dry run"} ${articles.length} articles from ${blog.handle}`,
  );

  if (!execute) {
    logger.table(
      articles.map((article) => ({
        handle: article.handle,
        title: article.title,
        tags: article.tags.length,
        comments: article.comments.nodes.length,
        hasImage: Boolean(article.image),
      })),
    );
    logger.log("Run with --execute to write documents and upload images.");
    return;
  }

  const client = getClient(env);
  const blogId = documentId("blog", blog.handle);

  await writeDocument(client, {
    _id: blogId,
    _type: "blog",
    title: blog.title,
    slug: { _type: "slug", current: blog.handle },
    description: blog.seo?.description ?? DEFAULT_BLOG_DESCRIPTION,
    seo: {
      _type: "seo",
      metaTitle: blog.seo?.title ?? blog.title,
      metaDescription: blog.seo?.description ?? DEFAULT_BLOG_DESCRIPTION,
    },
  });

  const authors = new Set(
    articles
      .map((article) => article.authorV2?.name?.trim())
      .filter((name): name is string => Boolean(name)),
  );
  const tags = new Set(
    articles.flatMap((article) => article.tags.filter((tag) => tag.trim())),
  );

  for (const authorName of authors) {
    await writeDocument(client, {
      _id: documentId("author", authorName),
      _type: "author",
      name: authorName,
      slug: { _type: "slug", current: slugify(authorName) },
    });
  }

  for (const tag of tags) {
    await writeDocument(client, {
      _id: documentId("category", tag),
      _type: "category",
      title: tag,
      slug: { _type: "slug", current: slugify(tag) },
    });
  }

  for (const article of articles) {
    try {
      const authorName = article.authorV2?.name?.trim();
      const body = await convertHtml(article.contentHtml, client);
      const featuredImage = await buildImage(client, article.image);
      const excerpt =
        article.excerpt?.trim() ||
        plainTextFromHtml(article.contentHtml).slice(0, 220);

      await writeDocument(client, {
        _id: documentId("blogPost", article.handle),
        _type: "blogPost",
        blog: { _type: "reference", _ref: blogId },
        title: article.title,
        slug: { _type: "slug", current: article.handle },
        excerpt,
        ...(featuredImage ? { featuredImage } : {}),
        ...(authorName
          ? {
              author: {
                _type: "reference",
                _ref: documentId("author", authorName),
              },
            }
          : {}),
        categories: article.tags.map((tag) => ({
          _type: "reference",
          _key: slugify(tag),
          _ref: documentId("category", tag),
        })),
        tags: article.tags,
        publishedAt: article.publishedAt,
        body,
        seo: {
          _type: "seo",
          metaTitle: article.seo?.title ?? article.title,
          metaDescription: article.seo?.description ?? excerpt,
        },
        legacyComments: legacyComments(article),
        legacy: {
          shopifyArticleId: article.id,
          blogHandle: blog.handle,
          articleHandle: article.handle,
          sourceUrl: `${env.NEXT_PUBLIC_SITE_URL ?? "https://teavision.com.au"}/blogs/${blog.handle}/${article.handle}`,
          importedAt: now().toISOString(),
          contentHtml: article.contentHtml,
        },
      });

      logger.log(`Imported ${article.handle}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to import ${article.handle}: ${message}`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  loadMigrationEnv();
  runMigration().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
  });
}
