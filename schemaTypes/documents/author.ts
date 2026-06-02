import { defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  icon: typeIcons.author,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "imageWithAlt",
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "text",
      rows: 4,
      validation: (Rule) => Rule.max(320),
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "bio",
      media: "image.image",
    },
  },
});
