import type { ApiBlog } from "./studentApi";
import {
  BLOG_CATEGORIES,
  type BlogCategory,
  type BlogPost,
  type BlogSection,
} from "@/app/data/blogs";

const FALLBACK_CATEGORIES: BlogCategory[] = ["Meditation"];

function parseContent(content: string): BlogSection[] {
  if (!content.trim()) return [{ heading: "", paragraphs: [""] }];

  const sections: BlogSection[] = [];
  let current: BlogSection = { heading: "", paragraphs: [] };

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    const headingMatch = line.match(/^#{1,3}\s+(.*)$/);
    if (headingMatch) {
      if (current.heading || current.paragraphs.length) sections.push(current);
      current = { heading: headingMatch[1].trim(), paragraphs: [] };
      continue;
    }
    if (!line) continue;
    // Paragraphs are separated by blank lines; keep lines within a block together.
    const last = current.paragraphs[current.paragraphs.length - 1];
    if (last !== undefined && !last.endsWith("\n\n")) {
      current.paragraphs[current.paragraphs.length - 1] = `${last}\n${line}`;
    } else {
      current.paragraphs.push(line);
    }
  }
  if (current.heading || current.paragraphs.length) sections.push(current);
  return sections.length ? sections : [{ heading: "", paragraphs: [content] }];
}

function computeReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function toBlogPost(api: ApiBlog): BlogPost {
  const category = (BLOG_CATEGORIES as string[]).includes(api.category)
    ? (api.category as BlogCategory)
    : FALLBACK_CATEGORIES[0];
  const date = api.publishedAt || api.createdAt;
  return {
    id: api.id,
    slug: api.slug,
    title: api.title,
    excerpt: api.excerpt,
    content: parseContent(api.content),
    coverImage: api.thumbnail,
    category,
    author: api.authorName || "AYM Yoga School",
    authorImage: api.authorImage,
    authorBio: api.authorBio || "AYM Yoga School instructor",
    date,
    readTime: computeReadTime(api.content),
    tags: api.tags || [],
  };
}
