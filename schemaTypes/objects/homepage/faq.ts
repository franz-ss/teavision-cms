import { defineField, defineType } from "sanity";

import { typeIcons } from "../../type-icons";

export const homeFaqItem = defineType({
  name: "homeFaqItem",
  title: "FAQ item",
  type: "object",
  icon: typeIcons.homeFaqItem,
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "text",
      rows: 4,
      validation: (Rule) => Rule.required().max(600),
    }),
  ],
  preview: {
    select: {
      title: "question",
      subtitle: "answer",
    },
  },
});
