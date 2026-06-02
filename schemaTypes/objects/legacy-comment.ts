import { defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";

export const legacyComment = defineType({
  name: "legacyComment",
  title: "Legacy Shopify comment",
  type: "object",
  icon: typeIcons.legacyComment,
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
