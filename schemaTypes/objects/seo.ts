import { defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";

export function isSiteRelativeContentPath(value: unknown): true | string {
  if (value === undefined || value === null || value === "") return true;
  if (typeof value !== "string") return "Canonical path must be text.";
  return value === "/" || value.startsWith("/blogs/")
    ? true
    : "Use / for the homepage or a site-relative blog path such as /blogs/teavision-blogs/article.";
}

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  icon: typeIcons.seo,
  fields: [
    defineField({
      name: "metaTitle",
      title: "Meta title",
      type: "string",
      validation: (Rule) =>
        Rule.max(70).warning("Aim for 60 characters or fewer where possible."),
    }),
    defineField({
      name: "metaDescription",
      title: "Meta description",
      type: "text",
      rows: 3,
      validation: (Rule) =>
        Rule.max(170).warning(
          "Aim for 155 characters or fewer where possible.",
        ),
    }),
    defineField({
      name: "noIndex",
      title: "No index",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "canonicalPath",
      title: "Canonical path",
      type: "string",
      validation: (Rule) => Rule.custom(isSiteRelativeContentPath),
    }),
    defineField({
      name: "ogImage",
      title: "Open Graph image",
      type: "imageWithAlt",
    }),
  ],
});
