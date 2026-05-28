import { createClient, type SanityClient } from "@sanity/client";
import { DomUtils, parseDOM } from "htmlparser2";

const SHOPIFY_API_VERSION = "2026-04";
const DEFAULT_BLOG_HANDLE = "teavision-blogs";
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

type HtmlNode = {
  type?: string;
  name?: string;
  data?: string;
  attribs?: Record<string, string | undefined>;
  children?: HtmlNode[];
};

type PortableSpan = {
  _type: "span";
  _key: string;
  text: string;
  marks: string[];
};

type PortableBlock = {
  _type: "block";
  _key: string;
  style: "normal" | "h2" | "h3" | "h4" | "blockquote";
  markDefs: [];
  children: PortableSpan[];
  listItem?: "bullet" | "number";
  level?: number;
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

type BodyBlock = PortableBlock | SanityImageValue;

type SanityDocumentInput = Record<string, unknown> & {
  _id: string;
  _type: string;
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

function getArgValue(name: string, fallback: string): string {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;

  return process.argv[index + 1] ?? fallback;
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);

  return value;
}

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

function createSpan(text: string, key: string): PortableSpan {
  return {
    _type: "span",
    _key: key,
    text,
    marks: [],
  };
}

function createTextBlock({
  key,
  listItem,
  style,
  text,
}: {
  key: string;
  listItem?: "bullet" | "number";
  style: PortableBlock["style"];
  text: string;
}): PortableBlock {
  return {
    _type: "block",
    _key: key,
    style,
    markDefs: [],
    children: [createSpan(text, `${key}-span`)],
    ...(listItem ? { listItem, level: 1 } : {}),
  };
}

function blockStyleFromName(name: string): PortableBlock["style"] {
  switch (name) {
    case "h2":
    case "h3":
    case "h4":
    case "blockquote":
      return name;
    default:
      return "normal";
  }
}

function textFromNodes(nodes: HtmlNode[] | undefined): string {
  if (!nodes) return "";

  return nodes
    .map((node) => {
      if (node.type === "text") return node.data ?? "";
      return textFromNodes(node.children);
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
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

function getSanityClient(): SanityClient {
  return createClient({
    projectId: requireEnv("SANITY_STUDIO_PROJECT_ID"),
    dataset: requireEnv("SANITY_STUDIO_DATASET"),
    apiVersion: process.env.SANITY_STUDIO_API_VERSION ?? "2026-05-28",
    token: requireEnv("SANITY_API_WRITE_TOKEN"),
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
  const asset = await client.assets.upload("image", buffer, { filename });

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

async function htmlToPortableText(
  html: string,
  client?: SanityClient,
): Promise<BodyBlock[]> {
  const nodes = parseDOM(html, { decodeEntities: true }) as HtmlNode[];
  const blocks: BodyBlock[] = [];
  let counter = 0;

  async function visit(nodeList: HtmlNode[] | undefined): Promise<void> {
    if (!nodeList) return;

    for (const node of nodeList) {
      const name = node.name?.toLowerCase();

      if (node.type === "text") {
        const text = node.data?.replace(/\s+/g, " ").trim();
        if (text) {
          counter += 1;
          blocks.push(
            createTextBlock({
              key: `block-${counter}`,
              style: "normal",
              text,
            }),
          );
        }
        continue;
      }

      if (name === "img" && client) {
        const src = node.attribs?.src;
        if (src) {
          counter += 1;
          const asset = await uploadImageAsset(client, {
            url: src,
            altText: node.attribs?.alt ?? null,
          });
          blocks.push({
            _type: "imageWithAlt",
            _key: `image-${counter}`,
            alt: node.attribs?.alt,
            image: {
              _type: "image",
              asset,
            },
          });
        }
        continue;
      }

      if (name === "ul" || name === "ol") {
        const listItem = name === "ul" ? "bullet" : "number";
        for (const child of node.children ?? []) {
          if (child.name?.toLowerCase() !== "li") continue;

          const text = textFromNodes(child.children);
          if (!text) continue;

          counter += 1;
          blocks.push(
            createTextBlock({
              key: `block-${counter}`,
              listItem,
              style: "normal",
              text,
            }),
          );
        }
        continue;
      }

      if (
        name === "p" ||
        name === "h2" ||
        name === "h3" ||
        name === "h4" ||
        name === "blockquote"
      ) {
        const text = textFromNodes(node.children);
        if (!text) continue;

        counter += 1;
        blocks.push(
          createTextBlock({
            key: `block-${counter}`,
            style: blockStyleFromName(name),
            text,
          }),
        );
        continue;
      }

      await visit(node.children);
    }
  }

  await visit(nodes);

  if (blocks.length > 0) return blocks;

  const fallback = plainTextFromHtml(html);
  return [
    createTextBlock({
      key: "block-fallback",
      style: "normal",
      text: fallback || "Migrated Shopify article body.",
    }),
  ];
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

async function main() {
  const execute = process.argv.includes("--execute");
  const blogHandle = getArgValue("--blog", DEFAULT_BLOG_HANDLE);
  const { blog, articles } = await fetchShopifyBlog(blogHandle);

  console.log(
    `${execute ? "Importing" : "Dry run"} ${articles.length} articles from ${blog.handle}`,
  );

  if (!execute) {
    console.table(
      articles.map((article) => ({
        handle: article.handle,
        title: article.title,
        tags: article.tags.length,
        comments: article.comments.nodes.length,
        hasImage: Boolean(article.image),
      })),
    );
    console.log("Run with --execute to write documents and upload images.");
    return;
  }

  const client = getSanityClient();
  const blogId = documentId("blog", blog.handle);

  await createOrReplace(client, {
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
    await createOrReplace(client, {
      _id: documentId("author", authorName),
      _type: "author",
      name: authorName,
      slug: { _type: "slug", current: slugify(authorName) },
    });
  }

  for (const tag of tags) {
    await createOrReplace(client, {
      _id: documentId("category", tag),
      _type: "category",
      title: tag,
      slug: { _type: "slug", current: slugify(tag) },
    });
  }

  for (const article of articles) {
    const authorName = article.authorV2?.name?.trim();
    const body = await htmlToPortableText(article.contentHtml, client);
    const featuredImage = await imageWithAltFromShopify(client, article.image);
    const excerpt =
      article.excerpt?.trim() ||
      plainTextFromHtml(article.contentHtml).slice(0, 220);

    await createOrReplace(client, {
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
        sourceUrl: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://teavision.com.au"}/blogs/${blog.handle}/${article.handle}`,
        importedAt: new Date().toISOString(),
        contentHtml: article.contentHtml,
      },
    });

    console.log(`Imported ${article.handle}`);
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
