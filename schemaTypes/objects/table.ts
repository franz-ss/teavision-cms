import { defineArrayMember, defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";

export const table = defineType({
  name: "table",
  title: "Table",
  type: "object",
  icon: typeIcons.table,
  fields: [
    defineField({
      name: "rows",
      title: "Rows",
      type: "array",
      of: [
        defineArrayMember({
          name: "tableRow",
          title: "Row",
          type: "object",
          fields: [
            defineField({
              name: "cells",
              title: "Cells",
              type: "array",
              of: [
                defineArrayMember({
                  name: "tableCell",
                  title: "Cell",
                  type: "object",
                  fields: [
                    defineField({
                      name: "text",
                      title: "Text",
                      type: "string",
                    }),
                    defineField({
                      name: "image",
                      title: "Image",
                      type: "image",
                    }),
                    defineField({
                      name: "alt",
                      title: "Alternative text",
                      type: "string",
                      validation: (Rule) => Rule.max(160),
                    }),
                    defineField({
                      name: "sourceUrl",
                      title: "Original image URL",
                      type: "url",
                      readOnly: true,
                    }),
                  ],
                  preview: {
                    select: {
                      text: "text",
                      sourceUrl: "sourceUrl",
                    },
                    prepare({
                      text,
                      sourceUrl,
                    }: {
                      text?: string;
                      sourceUrl?: string;
                    }) {
                      return {
                        title: text || sourceUrl || "Empty cell",
                      };
                    },
                  },
                }),
              ],
              validation: (Rule) => Rule.required().min(1),
            }),
          ],
          preview: {
            select: {
              cells: "cells",
            },
            prepare({ cells }: { cells?: string[] }) {
              return {
                title:
                  cells
                    ?.map((cell) =>
                      typeof cell === "string"
                        ? cell
                        : (cell as { text?: string }).text,
                    )
                    .filter(Boolean)
                    .join(" | ") || "Empty row",
              };
            },
          },
        }),
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      rows: "rows",
    },
    prepare({ rows }: { rows?: Array<{ cells?: Array<{ text?: string }> }> }) {
      const firstRow = rows?.[0]?.cells
        ?.map((cell) => cell.text)
        .filter(Boolean)
        .join(" | ");

      return {
        title: "Table",
        subtitle: firstRow,
      };
    },
  },
});
