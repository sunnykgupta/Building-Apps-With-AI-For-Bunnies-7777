import bookContent from "../book-content.json";

export interface Chapter {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  chapterLabel?: string;
  chapterNum: number | null;
  part: number;
  partTitle: string;
  content: string;
}

export const chapters: Chapter[] = bookContent as Chapter[];

export const parts = [
  { num: 1, title: "What Even Is AI?", color: "#5a9e4a" },
  { num: 2, title: "Tools of the Trade", color: "#d4a853" },
  { num: 3, title: "Building Your First App", color: "#e07830" },
  { num: 4, title: "Deploying & Scaling", color: "#5878d8" },
  { num: 5, title: "Where Do You Go From Here?", color: "#9858c8" },
];

export const partChapters = parts.map(p => ({
  ...p,
  chapters: chapters.filter(c => c.part === p.num)
}));

export function getChapterBySlug(slug: string): Chapter | undefined {
  return chapters.find(c => c.slug === slug);
}

export function getNextChapter(current: Chapter): Chapter | undefined {
  const allReadable = chapters.filter(c => c.part !== 0 || c.id === 'introduction');
  const idx = allReadable.findIndex(c => c.id === current.id);
  return allReadable[idx + 1];
}

export function getPrevChapter(current: Chapter): Chapter | undefined {
  const allReadable = chapters.filter(c => c.part !== 0 || c.id === 'introduction');
  const idx = allReadable.findIndex(c => c.id === current.id);
  return idx > 0 ? allReadable[idx - 1] : undefined;
}
