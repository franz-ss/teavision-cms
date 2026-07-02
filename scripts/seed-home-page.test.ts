import assert from "node:assert/strict";
import test from "node:test";

import type { SanityClient } from "@sanity/client";

import { HOME_PAGE_DOCUMENT_ID } from "./seed-home-page/data";
import { runSeedHomePage } from "./seed-home-page";

type CapturedDocument = Record<string, unknown> & {
  _id: string;
  _type: string;
};

function fakeClient(): SanityClient {
  return {
    assets: {
      upload: async () => ({ _id: "asset-from-client" }),
    },
    createOrReplace: async () => undefined,
  } as unknown as SanityClient;
}

test("runSeedHomePage dry run does not create a client or write documents", async () => {
  const logLines: string[] = [];

  await runSeedHomePage({
    argv: ["node", "script"],
    logger: {
      log: (message: string) => logLines.push(message),
    },
    getClient: () => {
      throw new Error("dry run should not create a Sanity client");
    },
    writeDocument: async () => {
      throw new Error("dry run should not write documents");
    },
  });

  assert.equal(logLines.length, 1);
  assert.match(logLines[0], /Dry run homePage seed for homePage/);
  assert.match(logLines[0], /Run with --execute/);
});

test("runSeedHomePage execute writes one homePage document", async () => {
  const documents: CapturedDocument[] = [];

  await runSeedHomePage({
    argv: ["node", "script", "--execute"],
    getClient: () => fakeClient(),
    logger: { log: () => undefined },
    readFile: async () => Buffer.from("image-bytes"),
    uploadImage: async (_client, image) => ({
      _type: "reference",
      _ref: `asset-${image.src.split("/").pop() ?? "image"}`,
    }),
    writeDocument: async (_client, document) => {
      documents.push(document);
    },
    now: () => new Date("2026-07-02T00:00:00Z"),
  });

  assert.equal(documents.length, 1);
  assert.equal(documents[0]?._id, HOME_PAGE_DOCUMENT_ID);
  assert.equal(documents[0]?._type, "homePage");
  assert.equal(
    (documents[0]?.hero as { title?: string } | undefined)?.title,
    "Australia's #1 tea company",
  );
  assert.equal(
    (
      documents[0]?.teaJournal as
        | { intro?: { _type?: string }; maxPosts?: number }
        | undefined
    )?.intro?._type,
    "homeSection",
  );
});

test("runSeedHomePage converts local images into Sanity image references", async () => {
  const documents: CapturedDocument[] = [];

  await runSeedHomePage({
    argv: ["node", "script", "--execute"],
    getClient: () => fakeClient(),
    logger: { log: () => undefined },
    readFile: async () => Buffer.from("image-bytes"),
    uploadImage: async (_client, image) => ({
      _type: "reference",
      _ref: `asset-${image.src.split("/").pop() ?? "image"}`,
    }),
    writeDocument: async (_client, document) => {
      documents.push(document);
    },
  });

  const hero = documents[0]?.hero as
    | {
        image?: { image?: { asset?: { _ref?: string } } };
        trustMarks?: { image?: { asset?: { _ref?: string } } };
      }
    | undefined;

  assert.equal(
    hero?.image?.image?.asset?._ref,
    "asset-homepage-hero-tea-harvest-lcp.avif",
  );
  assert.equal(hero?.trustMarks?.image?.asset?._ref, "asset-homepage-trust-marks.webp");
});

test("runSeedHomePage fails when a required image is missing", async () => {
  await assert.rejects(
    runSeedHomePage({
      argv: ["node", "script", "--execute"],
      getClient: () => fakeClient(),
      logger: { log: () => undefined },
      readFile: async () => {
        throw new Error("missing");
      },
      writeDocument: async () => {
        throw new Error("missing images should block writes");
      },
    }),
    /Missing required image/,
  );
});
