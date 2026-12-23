import type { Rating } from "./progress";

export interface MockTopic { id: string; title: string; questionIds: string[] }
export interface MockResult { topicId: string; title: string; ratings: Rating[]; weak: boolean }

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other]!, copy[index]!];
  }
  return copy;
}

/** Random questions, spread over as many topics as possible. */
export function pickQuestions(topics: MockTopic[], count: number, random: () => number = Math.random): string[] {
  const piles = shuffle(topics, random).map((topic) => shuffle(topic.questionIds, random));
  const picked: string[] = [];
  while (picked.length < count && piles.some((pile) => pile.length > 0)) {
    for (const pile of piles) {
      const id = pile.pop();
      if (id && picked.length < count) picked.push(id);
    }
  }
  return picked;
}

const points: Record<Rating, number> = { shaky: 0, okay: 1, solid: 2 };
const average = (ratings: Rating[]) => ratings.reduce((total, rating) => total + points[rating], 0) / ratings.length;

/** Topics of the interview, weakest first. A topic is weak when its average is below "okay". */
export function summarize(topics: MockTopic[], answers: Record<string, Rating>): MockResult[] {
  return topics
    .map((topic) => ({ topicId: topic.id, title: topic.title, ratings: topic.questionIds.flatMap((id) => answers[id] ?? []) }))
    .filter((result) => result.ratings.length > 0)
    .map((result) => ({ ...result, weak: average(result.ratings) < 1 }))
    .sort((a, b) => average(a.ratings) - average(b.ratings) || a.title.localeCompare(b.title));
}
