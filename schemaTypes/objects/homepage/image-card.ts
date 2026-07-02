import { defineField, defineType } from "sanity";

import { typeIcons } from "../../type-icons";
import { isSafeHomeHref } from "./link";

export const homeImageCard = defineType({
  name: "homeImageCard",
  title: "Image card",
  type: "object",
  icon: typeIcons.homeImageCard,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(90),
    }),
    defineField({
      name: "href",
      title: "URL",
      type: "string",
      validation: (Rule) => Rule.custom(isSafeHomeHref),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "imageWithAlt",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "action",
      title: "Action label",
      type: "string",
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: "badge",
      title: "Badge",
      type: "imageWithAlt",
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(240),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "href",
      media: "image.image",
    },
  },
});
