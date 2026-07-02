import { defineField, defineType } from "sanity";

import { typeIcons } from "../../type-icons";

const proofPointIcons = [
  "Award",
  "CheckCircle",
  "Flag",
  "FlaskConical",
  "Globe",
  "Leaf",
  "Medal",
  "Shield",
  "Truck",
  "Users",
] as const;

export const homeProofPoint = defineType({
  name: "homeProofPoint",
  title: "Proof point",
  type: "object",
  icon: typeIcons.homeProofPoint,
  fields: [
    defineField({
      name: "iconKey",
      title: "Icon",
      type: "string",
      options: {
        list: proofPointIcons.map((icon) => ({ title: icon, value: icon })),
      },
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "imageWithAlt",
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "description",
      media: "image.image",
    },
  },
});
