import { defineArrayMember, defineField, defineType } from "sanity";

import { typeIcons } from "../type-icons";
import { isSafeHomeHref } from "../objects/homepage/link";

const certificationIconOptions = [
  "Flag",
  "FlaskConical",
  "Leaf",
  "Medal",
  "Shield",
  "Truck",
] as const;

function isHomepageSlug(value: unknown): true | string {
  if (value === undefined || value === null) return true;

  if (
    typeof value === "object" &&
    "current" in value &&
    (value as { current?: unknown }).current === "/"
  ) {
    return true;
  }

  return "Homepage slug must stay /.";
}

export const homePage = defineType({
  name: "homePage",
  title: "Homepage",
  type: "document",
  icon: typeIcons.homePage,
  initialValue: {
    title: "Homepage",
    slug: { _type: "slug", current: "/" },
  },
  fields: [
    defineField({
      name: "title",
      title: "Editor title",
      type: "string",
      initialValue: "Homepage",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      initialValue: { current: "/" },
      readOnly: true,
      validation: (Rule) => Rule.required().custom(isHomepageSlug),
    }),
    defineField({
      name: "hero",
      title: "Hero",
      type: "homeHero",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "productRange",
      title: "Product range",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "cards",
          title: "Cards",
          type: "array",
          of: [defineArrayMember({ type: "homeImageCard" })],
          validation: (Rule) => Rule.required().min(11).max(11),
        }),
      ],
    }),
    defineField({
      name: "newsletter",
      title: "Newsletter",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: "privateLabel",
      title: "Private label",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "cards",
          title: "Cards",
          type: "array",
          of: [defineArrayMember({ type: "homeImageCard" })],
          validation: (Rule) => Rule.required().min(3).max(3),
        }),
      ],
    }),
    defineField({
      name: "organicHerbs",
      title: "Organic herbs",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "image",
          title: "Image",
          type: "imageWithAlt",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "checklist",
          title: "Checklist",
          type: "array",
          of: [defineArrayMember({ type: "string" })],
          validation: (Rule) => Rule.required().min(3).max(3),
        }),
        defineField({
          name: "cta",
          title: "CTA",
          type: "homeLink",
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: "supplyChain",
      title: "Supply chain",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "cta",
          title: "CTA",
          type: "homeLink",
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: "certificationCoverage",
      title: "Certification coverage",
      type: "object",
      fields: [
        defineField({
          name: "items",
          title: "Items",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({
                  name: "label",
                  title: "Label",
                  type: "string",
                  validation: (Rule) => Rule.required().max(80),
                }),
                defineField({
                  name: "iconKey",
                  title: "Icon",
                  type: "string",
                  options: {
                    list: certificationIconOptions.map((icon) => ({
                      title: icon,
                      value: icon,
                    })),
                  },
                }),
              ],
              preview: {
                select: {
                  title: "label",
                  subtitle: "iconKey",
                },
              },
            }),
          ],
          validation: (Rule) => Rule.required().min(6).max(6),
        }),
      ],
    }),
    defineField({
      name: "supplyChainProtection",
      title: "Supply chain protection",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "marks",
          title: "Certification marks",
          type: "array",
          of: [defineArrayMember({ type: "imageWithAlt" })],
          validation: (Rule) => Rule.required().min(7).max(7),
        }),
      ],
    }),
    defineField({
      name: "testimonials",
      title: "Testimonials",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "items",
          title: "Items",
          type: "array",
          of: [defineArrayMember({ type: "homeTestimonial" })],
          validation: (Rule) => Rule.required().min(1),
        }),
      ],
    }),
    defineField({
      name: "teaJournal",
      title: "Tea Journal",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "blogHandle",
          title: "Blog handle",
          type: "string",
          initialValue: "teavision-blogs",
          validation: (Rule) => Rule.required().max(120),
        }),
        defineField({
          name: "linkLabel",
          title: "Link label",
          type: "string",
          initialValue: "View all",
          validation: (Rule) => Rule.required().max(40),
        }),
        defineField({
          name: "maxPosts",
          title: "Max posts",
          type: "number",
          initialValue: 3,
          validation: (Rule) => Rule.required().integer().min(1).max(3),
        }),
      ],
    }),
    defineField({
      name: "contact",
      title: "Contact",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "methods",
          title: "Methods",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({
                  name: "label",
                  title: "Label",
                  type: "string",
                  validation: (Rule) => Rule.required().max(40),
                }),
                defineField({
                  name: "value",
                  title: "Value",
                  type: "string",
                  validation: (Rule) => Rule.required().max(120),
                }),
                defineField({
                  name: "href",
                  title: "URL",
                  type: "string",
                  validation: (Rule) => Rule.custom(isSafeHomeHref),
                }),
              ],
              preview: {
                select: {
                  title: "label",
                  subtitle: "value",
                },
              },
            }),
          ],
          validation: (Rule) => Rule.required().min(2).max(2),
        }),
      ],
    }),
    defineField({
      name: "catalogueCta",
      title: "Catalogue CTA",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "cta",
          title: "Primary CTA",
          type: "homeLink",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "secondaryCta",
          title: "Secondary CTA",
          type: "homeLink",
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: "faq",
      title: "FAQ",
      type: "object",
      fields: [
        defineField({
          name: "intro",
          title: "Intro",
          type: "homeSection",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "items",
          title: "Items",
          type: "array",
          of: [defineArrayMember({ type: "homeFaqItem" })],
          validation: (Rule) => Rule.required().min(1),
        }),
      ],
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "slug.current",
    },
  },
});
