export interface SearchItem {
  title: string;
  detail: string;
  kind: "Track" | "Lesson" | "Question" | "Lab" | "Word" | "Project" | "Request flow" | "Cheat sheet" | "Page";
  href: string;
  /** In the first round, so a good place for a beginner. */
  first?: true;
}

const isItem = (value: unknown): value is SearchItem =>
  typeof value === "object" && value !== null && "title" in value && "detail" in value && "href" in value && "kind" in value;

export const parseItems = (value: unknown): SearchItem[] => (Array.isArray(value) ? value.filter(isItem) : []);

const wordsOf = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);
const QUESTION = /^(?:what(?:'s|’s| is| are| does)|explain|define|(?:the )?meaning of)\s+(?:(?:a|an|the)\s+)?/;

/** The words to look for, without "what is a" around them. */
function read(query: string) {
  const typed = query.toLowerCase().trim().replace(/[?!.]+$/, "");
  const topic = typed.replace(QUESTION, "").replace(/\s+mean$/, "").trim();
  const asked = topic !== typed && topic !== "";
  const text = asked ? topic : typed;
  return { asked, text, words: text.split(/\s+/).filter(Boolean) };
}

/** Every word must match. A title counts more than a mention, a lesson of the first round more than a later one, and a question gets its glossary word first. */
export function searchItems(items: SearchItem[], query: string, limit = 12): SearchItem[] {
  const { asked, text, words } = read(query);
  if (words.length === 0) return [];
  return items
    .map((item) => {
      const title = item.title.toLowerCase();
      const all = `${title} ${item.detail.toLowerCase()} ${item.kind.toLowerCase()}`;
      if (!words.every((word) => all.includes(word))) return { item, score: 0 };
      const whole = new Set(wordsOf(title));
      const inTitle = words.reduce((sum, word) => sum + (whole.has(word) ? 6 : title.includes(word) ? 4 : 0), 0);
      const exact = title === text || title === `${text}s` || `${title}s` === text;
      return { item, score: 1 + inTitle + (item.first ? 3 : 0) + (exact ? 3 : 0) + (asked && exact && item.kind === "Word" ? 100 : 0) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);
}

/** One letter wrong, missing, extra, or two neighbours swapped. */
function close(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start += 1;
  const [restA, restB] = [a.slice(start), b.slice(start)];
  return restA.slice(1) === restB.slice(1) || restA.slice(1) === restB || restA === restB.slice(1)
    || (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2));
}

/** The query with its mistyped words replaced by the most common close word in a title, or null when there is nothing to correct. */
export function suggestQuery(items: SearchItem[], query: string): string | null {
  const { words } = read(query);
  const known = new Map<string, number>();
  for (const word of items.flatMap((item) => wordsOf(item.title))) known.set(word, (known.get(word) ?? 0) + 1);
  const better = words.map((word) => {
    if (word.length < 4 || known.has(word)) return word;
    return [...known].filter(([other]) => other.length >= 4 && close(word, other)).sort((a, b) => b[1] - a[1])[0]?.[0] ?? word;
  });
  return better.some((word, index) => word !== words[index]) ? better.join(" ") : null;
}
