import { defineArrayMember, defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";

export const blogPost = defineType({
  name: "blogPost",
  title: "Blog post",
  type: "document",
  icon: typeIcons.blogPost,
  fields: [
    defineField({
      name: "blog",
      title: "Blog",
      type: "reference",
      to: [{ type: "blog" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 200 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(240),
    }),
    defineField({
      name: "featuredImage",
      title: "Featured image",
      type: "imageWithAlt",
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
    }),
    defineField({
      name: "categories",
      title: "Categories",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "category" }],
        }),
      ],
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "blockContent",
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
    }),
    defineField({
      name: "legacyComments",
      title: "Legacy Shopify comments",
      type: "array",
      readOnly: true,
      of: [defineArrayMember({ type: "legacyComment" })],
    }),
    defineField({
      name: "legacy",
      title: "Legacy Shopify import metadata",
      type: "object",
      readOnly: true,
      fields: [
        defineField({ name: "shopifyArticleId", type: "string" }),
        defineField({ name: "blogHandle", type: "string" }),
        defineField({ name: "articleHandle", type: "string" }),
        defineField({ name: "sourceUrl", type: "url" }),
        defineField({ name: "importedAt", type: "datetime" }),
        defineField({ name: "contentHtml", type: "text", rows: 6 }),
      ],
    }),
  ],
  orderings: [
    {
      title: "Published date, newest first",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      slug: "slug.current",
      publishedAt: "publishedAt",
      media: "featuredImage.image",
    },
    prepare({ title, slug, publishedAt, media }) {
      const subtitle = [slug, publishedAt].filter(Boolean).join(" - ");

      return {
        title,
        subtitle: subtitle || undefined,
        media,
      };
    },
  },
});
