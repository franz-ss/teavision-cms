import {
  BlockContentIcon,
  BookIcon,
  CommentIcon,
  DocumentTextIcon,
  ImageIcon,
  SearchIcon,
  ThListIcon,
  TagsIcon,
  UserIcon,
  type IconComponent,
} from "@sanity/icons";

export const typeIcons = {
  author: UserIcon,
  blog: BookIcon,
  blogPost: DocumentTextIcon,
  blockContent: BlockContentIcon,
  category: TagsIcon,
  imageWithAlt: ImageIcon,
  legacyComment: CommentIcon,
  seo: SearchIcon,
  table: ThListIcon,
} satisfies Record<string, IconComponent>;
