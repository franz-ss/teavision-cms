import { author } from "./documents/author";
import { blog } from "./documents/blog";
import { blogPost } from "./documents/blog-post";
import { category } from "./documents/category";
import { homePage } from "./documents/home-page";
import { blockContent } from "./objects/block-content";
import { homeFaqItem } from "./objects/homepage/faq";
import { homeHero } from "./objects/homepage/hero";
import { homeImageCard } from "./objects/homepage/image-card";
import { homeLink } from "./objects/homepage/link";
import { homeProofPoint } from "./objects/homepage/proof-point";
import { homeSection } from "./objects/homepage/section";
import { homeTestimonial } from "./objects/homepage/testimonial";
import { imageWithAlt } from "./objects/image-with-alt";
import { legacyComment } from "./objects/legacy-comment";
import { seo } from "./objects/seo";
import { table } from "./objects/table";

export const schemaTypes = [
  blog,
  blogPost,
  homePage,
  author,
  category,
  blockContent,
  imageWithAlt,
  table,
  legacyComment,
  seo,
  homeSection,
  homeLink,
  homeProofPoint,
  homeImageCard,
  homeHero,
  homeTestimonial,
  homeFaqItem,
];
