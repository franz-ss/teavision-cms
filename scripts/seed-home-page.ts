import { readFile as readLocalFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { createClient, type SanityClient } from "@sanity/client";

import {
  HOME_PAGE_DOCUMENT_ID,
  HOME_PAGE_SEED,
  type SeedHomePage,
  type SeedImage,
  type SeedImageCard,
  type SeedLink,
  type SeedProofPoint,
  type SeedSection,
  type SeedTestimonial,
} from "./seed-home-page/data";
import {
  getSanityWriteToken,
  loadMigrationEnv,
  requireEnv,
  shouldExecute,
} from "./migrate-shopify-blog/config";

type SanityReference = {
  _type: "reference";
  _ref: string;
};

type SanityImageValue = {
  _type: "imageWithAlt";
  _key?: string;
  alt: string;
  image: {
    _type: "image";
    asset: SanityReference;
  };
};

type SanityDocumentInput = Record<string, unknown> & {
  _id: string;
  _type: "homePage";
};

type SeedLogger = Pick<typeof console, "log">;
type ReadFile = (filePath: string) => Promise<Buffer>;
type UploadImage = (
  client: SanityClient,
  image: SeedImage,
  bytes: Buffer,
  filename: string,
) => Promise<SanityReference>;

type ImageContext = {
  readFile: ReadFile;
  uploadImage: UploadImage;
  cache: Map<string, Promise<SanityImageValue>>;
};

type RunSeedHomePageOptions = {
  argv?: readonly string[];
  env?: NodeJS.ProcessEnv;
  logger?: SeedLogger;
  getClient?: (env: NodeJS.ProcessEnv) => SanityClient;
  writeDocument?: typeof createOrReplace;
  uploadImage?: UploadImage;
  readFile?: ReadFile;
  now?: () => Date;
};

function getSanityWriteClient(
  env: NodeJS.ProcessEnv = process.env,
): SanityClient {
  const token = getSanityWriteToken(env);
  const apiVersion = env.SANITY_STUDIO_API_VERSION ?? "2026-05-28";

  if (!token) {
    throw new Error(
      "Missing Sanity write token. Set SANITY_API_WRITE_TOKEN, or run the seed with `sanity exec --with-user-token` so SANITY_AUTH_TOKEN is available.",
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

async function uploadLocalImage(
  client: SanityClient,
  _image: SeedImage,
  bytes: Buffer,
  filename: string,
): Promise<SanityReference> {
  const asset = await client.assets.upload("image", bytes, { filename });

  return {
    _type: "reference",
    _ref: asset._id,
  };
}

async function createOrReplace(
  client: SanityClient,
  document: SanityDocumentInput,
): Promise<void> {
  await client.createOrReplace(document);
}

function siteImagePath(src: string): string {
  if (!src.startsWith("/")) {
    throw new Error(`Seed image must use a site-relative path: ${src}`);
  }

  return resolve(
    process.cwd(),
    "..",
    "teavision.com.au",
    "public",
    src.slice(1),
  );
}

function keyFrom(prefix: string, index: number, value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return `${prefix}-${index + 1}-${slug || "item"}`;
}

async function imageValue(
  client: SanityClient,
  image: SeedImage,
  context: ImageContext,
  key?: string,
): Promise<SanityImageValue> {
  const cached =
    context.cache.get(image.src) ??
    (async () => {
      const filePath = siteImagePath(image.src);
      let bytes: Buffer;

      try {
        bytes = await context.readFile(filePath);
      } catch {
        throw new Error(`Missing required image: ${image.src} (${filePath})`);
      }

      const asset = await context.uploadImage(
        client,
        image,
        bytes,
        basename(filePath),
      );

      return {
        _type: "imageWithAlt" as const,
        alt: image.alt,
        image: {
          _type: "image" as const,
          asset,
        },
      };
    })();

  context.cache.set(image.src, cached);

  return {
    ...(await cached),
    ...(key ? { _key: key } : {}),
  };
}

function sectionValue(section: SeedSection) {
  return {
    _type: "homeSection",
    ...section,
  };
}

function linkValue(link: SeedLink) {
  return {
    _type: "homeLink",
    label: link.label,
    href: link.href,
  };
}

async function proofPointValue(
  client: SanityClient,
  point: SeedProofPoint,
  index: number,
  context: ImageContext,
) {
  return {
    _type: "homeProofPoint",
    _key: keyFrom("proof", index, point.title),
    ...(point.iconKey ? { iconKey: point.iconKey } : {}),
    ...(point.image
      ? {
          image: await imageValue(
            client,
            point.image,
            context,
            keyFrom("proof-image", index, point.title),
          ),
        }
      : {}),
    title: point.title,
    description: point.description,
  };
}

async function imageCardValue(
  client: SanityClient,
  card: SeedImageCard,
  index: number,
  context: ImageContext,
) {
  return {
    _type: "homeImageCard",
    _key: keyFrom("card", index, card.title),
    title: card.title,
    href: card.href,
    image: await imageValue(client, card.image, context),
    action: card.action,
    ...(card.badge
      ? { badge: await imageValue(client, card.badge, context) }
      : {}),
    ...(card.body ? { body: card.body } : {}),
  };
}

async function testimonialValue(
  client: SanityClient,
  testimonial: SeedTestimonial,
  index: number,
  context: ImageContext,
) {
  return {
    _type: "homeTestimonial",
    _key: keyFrom("testimonial", index, testimonial.name),
    logo: await imageValue(client, testimonial.logo, context),
    name: testimonial.name,
    ...(testimonial.role ? { role: testimonial.role } : {}),
    ...(testimonial.brand ? { brand: testimonial.brand } : {}),
    quote: testimonial.quote,
  };
}

async function buildHomePageDocument(
  client: SanityClient,
  seed: SeedHomePage,
  context: ImageContext,
): Promise<SanityDocumentInput> {
  return {
    _id: HOME_PAGE_DOCUMENT_ID,
    _type: "homePage",
    title: seed.title,
    slug: { _type: "slug", current: "/" },
    hero: {
      _type: "homeHero",
      eyebrow: seed.hero.eyebrow,
      title: seed.hero.title,
      copy: seed.hero.copy,
      cta: linkValue(seed.hero.cta),
      image: await imageValue(client, seed.hero.image, context),
      trustMarks: await imageValue(client, seed.hero.trustMarks, context),
      proofPoints: await Promise.all(
        seed.hero.proofPoints.map((point, index) =>
          proofPointValue(client, point, index, context),
        ),
      ),
    },
    productRange: {
      intro: sectionValue(seed.productRange.intro),
      cards: await Promise.all(
        seed.productRange.cards.map((card, index) =>
          imageCardValue(client, card, index, context),
        ),
      ),
    },
    newsletter: {
      intro: sectionValue(seed.newsletter.intro),
    },
    privateLabel: {
      intro: sectionValue(seed.privateLabel.intro),
      cards: await Promise.all(
        seed.privateLabel.cards.map((card, index) =>
          imageCardValue(client, card, index, context),
        ),
      ),
    },
    organicHerbs: {
      intro: sectionValue(seed.organicHerbs.intro),
      image: await imageValue(client, seed.organicHerbs.image, context),
      checklist: seed.organicHerbs.checklist,
      cta: linkValue(seed.organicHerbs.cta),
    },
    supplyChain: {
      intro: sectionValue(seed.supplyChain.intro),
      cta: linkValue(seed.supplyChain.cta),
    },
    certificationCoverage: {
      items: seed.certificationCoverage.items.map((item, index) => ({
        _type: "object",
        _key: keyFrom("cert", index, item.label),
        label: item.label,
        iconKey: item.iconKey,
      })),
    },
    supplyChainProtection: {
      intro: sectionValue(seed.supplyChainProtection.intro),
      marks: await Promise.all(
        seed.supplyChainProtection.marks.map((mark, index) =>
          imageValue(client, mark, context, keyFrom("mark", index, mark.alt)),
        ),
      ),
    },
    testimonials: {
      intro: sectionValue(seed.testimonials.intro),
      items: await Promise.all(
        seed.testimonials.items.map((testimonial, index) =>
          testimonialValue(client, testimonial, index, context),
        ),
      ),
    },
    teaJournal: {
      intro: sectionValue(seed.teaJournal.intro),
      blogHandle: seed.teaJournal.blogHandle,
      linkLabel: seed.teaJournal.linkLabel,
      maxPosts: seed.teaJournal.maxPosts,
    },
    contact: {
      intro: sectionValue(seed.contact.intro),
      methods: seed.contact.methods.map((method, index) => ({
        _type: "object",
        _key: keyFrom("contact", index, method.label),
        ...method,
      })),
    },
    catalogueCta: {
      intro: sectionValue(seed.catalogueCta.intro),
      cta: linkValue(seed.catalogueCta.cta),
      secondaryCta: linkValue(seed.catalogueCta.secondaryCta),
    },
    faq: {
      intro: sectionValue(seed.faq.intro),
      items: seed.faq.items.map((item, index) => ({
        _type: "homeFaqItem",
        _key: keyFrom("faq", index, item.question),
        question: item.question,
        answer: item.answer,
      })),
    },
    seo: {
      _type: "seo",
      ...seed.seo,
    },
  };
}

function dryRunMessage(seed: SeedHomePage): string {
  return [
    `Dry run homePage seed for ${HOME_PAGE_DOCUMENT_ID}`,
    `Cards: ${seed.productRange.cards.length} product, ${seed.privateLabel.cards.length} service`,
    `Content: ${seed.testimonials.items.length} testimonials, ${seed.faq.items.length} FAQs`,
    "Run with --execute to write documents and upload images.",
  ].join("\n");
}

export async function runSeedHomePage({
  argv = process.argv,
  env = process.env,
  logger = console,
  getClient = getSanityWriteClient,
  writeDocument = createOrReplace,
  uploadImage = uploadLocalImage,
  readFile = readLocalFile,
  now = () => new Date(),
}: RunSeedHomePageOptions = {}): Promise<void> {
  const execute = shouldExecute(argv);

  if (!execute) {
    logger.log(dryRunMessage(HOME_PAGE_SEED));
    return;
  }

  const client = getClient(env);
  const context: ImageContext = {
    readFile,
    uploadImage,
    cache: new Map(),
  };
  const document = await buildHomePageDocument(client, HOME_PAGE_SEED, context);

  await writeDocument(client, document);

  logger.log(
    `Seeded ${document._id} at ${now().toISOString()} (${HOME_PAGE_SEED.productRange.cards.length} product cards).`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  loadMigrationEnv();
  runSeedHomePage().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
  });
}
