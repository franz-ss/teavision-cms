import { defineArrayMember, defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";

function isSafeLink(value: unknown): true | string {
  if (typeof value !== "string" || value.trim().length === 0) {
    return "Link URL is required.";
  }

  const trimmed = value.trim();
  const allowed =
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:");

  return allowed ? true : "Use an internal path, http(s), mailto, or tel URL.";
}

export const blockContent = defineType({
  name: "blockContent",
  title: "Block content",
  type: "array",
  icon: typeIcons.blockContent,
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading 1", value: "h1" },
        { title: "Heading 2", value: "h2" },
        { title: "Heading 3", value: "h3" },
        { title: "Heading 4", value: "h4" },
        { title: "Heading 5", value: "h5" },
        { title: "Heading 6", value: "h6" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullet", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Strong", value: "strong" },
          { title: "Emphasis", value: "em" },
          { title: "Underline", value: "underline" },
        ],
        annotations: [
          defineField({
            name: "link",
            title: "Link",
            type: "object",
            fields: [
              defineField({
                name: "href",
                title: "URL",
                type: "string",
                validation: (Rule) => Rule.custom(isSafeLink),
              }),
              defineField({
                name: "openInNewTab",
                title: "Open in new tab",
                type: "boolean",
                initialValue: false,
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: "imageWithAlt",
    }),
    defineArrayMember({
      type: "table",
    }),
    defineArrayMember({
      name: "callout",
      title: "Callout",
      type: "object",
      fields: [
        defineField({
          name: "title",
          title: "Title",
          type: "string",
          validation: (Rule) => Rule.max(80),
        }),
        defineField({
          name: "body",
          title: "Body",
          type: "text",
          rows: 3,
          validation: (Rule) => Rule.required().max(320),
        }),
      ],
      preview: {
        select: {
          title: "title",
          subtitle: "body",
        },
      },
    }),
  ],
});
