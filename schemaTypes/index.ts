import { author } from "./documents/author";
import { blog } from "./documents/blog";
import { blogPost } from "./documents/blog-post";
import { category } from "./documents/category";
import { blockContent } from "./objects/block-content";
import { imageWithAlt } from "./objects/image-with-alt";
import { legacyComment } from "./objects/legacy-comment";
import { seo } from "./objects/seo";
import { table } from "./objects/table";

export const schemaTypes = [
  blog,
  blogPost,
  author,
  category,
  blockContent,
  imageWithAlt,
  table,
  legacyComment,
  seo,
];
