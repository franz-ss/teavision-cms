import { defineField, defineType } from "sanity";

import { typeIcons } from "../../type-icons";

export function isSafeHomeHref(value: unknown): true | string {
  if (typeof value !== "string" || value.trim().length === 0) {
    return "Link URL is required.";
  }

  const trimmed = value.trim();
  const allowed =
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:");

  return allowed ? true : "Use /, https://, mailto:, or tel: URLs.";
}

export const homeLink = defineType({
  name: "homeLink",
  title: "Link",
  type: "object",
  icon: typeIcons.homeLink,
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "href",
      title: "URL",
      type: "string",
      validation: (Rule) => Rule.custom(isSafeHomeHref),
    }),
  ],
  preview: {
    select: {
      title: "label",
      subtitle: "href",
    },
  },
});
