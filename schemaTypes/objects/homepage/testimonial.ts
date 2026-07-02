import { defineField, defineType } from "sanity";

import { typeIcons } from "../../type-icons";

export const homeTestimonial = defineType({
  name: "homeTestimonial",
  title: "Testimonial",
  type: "object",
  icon: typeIcons.homeTestimonial,
  fields: [
    defineField({
      name: "logo",
      title: "Logo",
      type: "imageWithAlt",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required().max(90),
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: "brand",
      title: "Brand",
      type: "string",
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: "quote",
      title: "Quote",
      type: "text",
      rows: 6,
      validation: (Rule) => Rule.required().max(1600),
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "brand",
      media: "logo.image",
    },
  },
});
