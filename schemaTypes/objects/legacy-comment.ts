import { defineField, defineType } from "sanity";

export const legacyComment = defineType({
  name: "legacyComment",
  title: "Legacy Shopify comment",
  type: "object",
  readOnly: true,
  fields: [
    defineField({
      name: "id",
      title: "ID",
      type: "string",
    }),
    defineField({
      name: "authorName",
      title: "Author name",
      type: "string",
    }),
    defineField({
      name: "contentHtml",
      title: "Content HTML",
      type: "text",
      rows: 4,
    }),
  ],
});
