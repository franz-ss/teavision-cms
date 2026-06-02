# Teavision CMS

Sanity Studio for Teavision editorial content. The initial scope is the Tea
Journal blog that powers `/blogs/teavision-blogs` in the storefront.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`.
3. Run `pnpm install`.
4. Run `pnpm dev` to start Sanity Studio.
5. Run `pnpm schema:validate` after schema changes.

## Blog Import

Run a dry run first:

```bash
pnpm migrate:blog -- --blog teavision-blogs
```

Run the import:

```bash
pnpm migrate:blog -- --blog teavision-blogs --execute
```

The importer reads Shopify Storefront API articles, uploads featured and inline
images to Sanity, creates author/category documents, converts basic HTML
structure to Portable Text, and preserves original Shopify HTML plus approved
legacy comments on each post for audit and manual cleanup.

`--execute` requires write access to the configured Sanity project. Either set
`SANITY_API_WRITE_TOKEN` in `.env.local`, or run with
`sanity exec --with-user-token` while logged in as a member of the project.
The explicit `--execute` flag is always required for writes.

## Storefront Webhook

Configure a Sanity webhook to call:

```text
POST https://teavision.com.au/api/webhooks/sanity
```

Send `SANITY_REVALIDATE_SECRET` as either `x-sanity-webhook-secret` or
`Authorization: Bearer <secret>`.

Suggested webhook projection:

```groq
{
  "_type": _type,
  "slug": slug,
  "articleSlug": slug.current,
  "blogSlug": blog->slug.current
}
```
