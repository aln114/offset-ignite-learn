export interface SearchItem {
  title: string;
  detail: string;
  kind: "Track" | "Lesson" | "Question" | "Lab" | "Word" | "Project" | "Request flow" | "Cheat sheet" | "Page";
  href: string;
}

const isItem = (value: unknown): value is SearchItem =>
  typeof value === "object" && value !== null && "title" in value && "detail" in value && "href" in value && "kind" in value;

export const parseItems = (value: unknown): SearchItem[] => (Array.isArray(value) ? value.filter(isItem) : []);

/** Every word must match; matches in the title come first. */
export function searchItems(items: SearchItem[], query: string, limit = 12): SearchItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return items
    .map((item) => {
      const title = item.title.toLowerCase();
      const all = `${title} ${item.detail.toLowerCase()} ${item.kind.toLowerCase()}`;
      if (!words.every((word) => all.includes(word))) return { item, score: 0 };
      return { item, score: 1 + words.filter((word) => title.includes(word)).length };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);
}
