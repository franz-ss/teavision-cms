import { defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";

export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "object",
  icon: typeIcons.imageWithAlt,
  fields: [
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Alternative text",
      type: "string",
      description:
        "Describe the image for people using assistive technology. Leave decorative images out of content instead of using empty alt text here.",
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      validation: (Rule) => Rule.max(180),
    }),
    defineField({
      name: "attribution",
      title: "Attribution",
      type: "string",
      validation: (Rule) => Rule.max(180),
    }),
  ],
  preview: {
    select: {
      title: "alt",
      subtitle: "caption",
      media: "image",
    },
  },
});
