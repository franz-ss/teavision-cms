import { defineArrayMember, defineField, defineType } from "sanity";

import { typeIcons } from "../../type-icons";

export const homeHero = defineType({
  name: "homeHero",
  title: "Hero",
  type: "object",
  icon: typeIcons.homeHero,
  fields: [
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(90),
    }),
    defineField({
      name: "copy",
      title: "Copy",
      type: "text",
      rows: 4,
      validation: (Rule) => Rule.required().max(420),
    }),
    defineField({
      name: "cta",
      title: "CTA",
      type: "homeLink",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "imageWithAlt",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "trustMarks",
      title: "Trust marks",
      type: "imageWithAlt",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "proofPoints",
      title: "Proof points",
      type: "array",
      of: [defineArrayMember({ type: "homeProofPoint" })],
      validation: (Rule) => Rule.required().min(4).max(4),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "eyebrow",
      media: "image.image",
    },
  },
});
