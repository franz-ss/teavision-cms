import { defineField, defineType } from "sanity";

import { typeIcons } from "../../type-icons";

export const homeSection = defineType({
  name: "homeSection",
  title: "Section intro",
  type: "object",
  icon: typeIcons.homeSection,
  fields: [
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      validation: (Rule) => Rule.max(80),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "copy",
      title: "Copy",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(360),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "eyebrow",
    },
  },
});
