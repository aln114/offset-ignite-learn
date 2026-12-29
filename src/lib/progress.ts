export const ratings = ["shaky", "okay", "solid"] as const;
export type Rating = (typeof ratings)[number];

export interface Progress {
  read: string[];
  /** Days with activity, as local YYYY-MM-DD. */
  days: string[];
  notes: Record<string, string>;
  ratings: Record<string, Rating>;
  /** Ids of solved SQL and Java practice tasks. The Java ones begin with "java-". */
  solved: string[];
  /** Day each lesson was marked as read, each question rated, and each quick check missed. */
  readOn: Record<string, string>;
  ratedOn: Record<string, string>;
  missedOn: Record<string, string>;
  /** How often each read lesson was recalled at the right time, from 0 to 3, and the day of its last review. */
  recalled: Record<string, number>;
  reviewedOn: Record<string, string>;
  /** Best result of each stage test, in percent. */
  tests: Record<string, number>;
  /** Finished steps of the guided project, and finished small projects. */
  steps: string[];
  /** Chosen learning path, or empty for the full course. */
  path: string;
  /** Reading minutes for one study day. */
  goal: number;
  weekends: boolean;
  /** The tour was finished or declined. */
  toured: boolean;
}

/** Days until a read lesson comes back: after reading it, after the first good review, and after the second. */
export const reviewWaits = [1, 7, 30] as const;

export const goals = [10, 20, 30, 45, 60] as const;

export const emptyProgress: Progress = {
  read: [], days: [], notes: {}, ratings: {}, solved: [], readOn: {}, ratedOn: {}, missedOn: {}, recalled: {}, reviewedOn: {}, tests: {}, steps: [], path: "", goal: 20, weekends: true, toured: false,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string"))] : [];

const dates = (value: unknown): Record<string, string> =>
  Object.fromEntries(Object.entries(isRecord(value) ? value : {}).filter((entry): entry is [string, string] =>
    typeof entry[1] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry[1])));

const numbers = (value: unknown, max: number): Record<string, number> =>
  Object.fromEntries(Object.entries(isRecord(value) ? value : {}).filter((entry): entry is [string, number] =>
    typeof entry[1] === "number" && Number.isInteger(entry[1]) && entry[1] >= 0 && entry[1] <= max));

const isRating = (value: unknown): value is Rating => ratings.some((rating) => rating === value);

/** Reads saved data without trusting it: anything malformed is dropped. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptyProgress;
  }
  if (!isRecord(data)) return emptyProgress;
  const notes: Progress["notes"] = {};
  for (const [id, note] of Object.entries(isRecord(data.notes) ? data.notes : {})) {
    if (typeof note === "string" && note.trim()) notes[id] = note;
  }
  const saved: Progress["ratings"] = {};
  for (const [id, rating] of Object.entries(isRecord(data.ratings) ? data.ratings : {})) {
    if (isRating(rating)) saved[id] = rating;
  }
  return {
    read: strings(data.read), days: strings(data.days), notes, ratings: saved, solved: strings(data.solved),
    readOn: dates(data.readOn), ratedOn: dates(data.ratedOn), missedOn: dates(data.missedOn), steps: strings(data.steps),
    recalled: numbers(data.recalled, reviewWaits.length), reviewedOn: dates(data.reviewedOn), tests: numbers(data.tests, 100),
    path: typeof data.path === "string" ? data.path : "",
    goal: goals.find((goal) => goal === data.goal) ?? emptyProgress.goal,
    weekends: data.weekends !== false,
    toured: data.toured === true,
  };
}

const later = (a: string | undefined, b: string | undefined) => ((a ?? "") > (b ?? "") ? a : b);

/** Adds a backup to what is already here. Nothing is removed; for a question rated in both, the newer rating wins. */
export function mergeProgress(here: Progress, backup: Progress): Progress {
  const join = (a: string[], b: string[]) => [...new Set([...a, ...b])];
  const newest = (a: Record<string, string>, b: Record<string, string>) =>
    Object.fromEntries(join(Object.keys(a), Object.keys(b)).map((id) => [id, later(a[id], b[id]) ?? ""]));
  const ratings = { ...backup.ratings, ...here.ratings };
  for (const [id, rating] of Object.entries(backup.ratings)) {
    if ((backup.ratedOn[id] ?? "") > (here.ratedOn[id] ?? "")) ratings[id] = rating;
  }
  const notes = { ...backup.notes, ...here.notes };
  for (const [id, note] of Object.entries(backup.notes)) {
    const mine = here.notes[id];
    if (mine && !mine.includes(note)) notes[id] = `${mine}\n\n${note}`;
  }
  const recalled = { ...backup.recalled, ...here.recalled };
  for (const [id, count] of Object.entries(backup.recalled)) {
    if ((backup.reviewedOn[id] ?? "") > (here.reviewedOn[id] ?? "")) recalled[id] = count;
  }
  const tests = Object.fromEntries(join(Object.keys(here.tests), Object.keys(backup.tests)).map((id) => [id, Math.max(here.tests[id] ?? 0, backup.tests[id] ?? 0)]));
  return {
    ...here, notes, ratings, recalled, tests, reviewedOn: newest(here.reviewedOn, backup.reviewedOn), path: here.path || backup.path,
    read: join(here.read, backup.read), days: join(here.days, backup.days).sort(), solved: join(here.solved, backup.solved), steps: join(here.steps, backup.steps),
    readOn: newest(here.readOn, backup.readOn), ratedOn: newest(here.ratedOn, backup.ratedOn), missedOn: newest(here.missedOn, backup.missedOn),
  };
}

export function dayKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const withDay = (progress: Progress, today: Date): string[] => {
  const key = dayKey(today);
  return progress.days.includes(key) ? progress.days : [...progress.days, key];
};

export function setRead(progress: Progress, id: string, read: boolean, today: Date): Progress {
  const others = progress.read.filter((item) => item !== id);
  const readOn = { ...progress.readOn };
  const recalled = { ...progress.recalled };
  const reviewedOn = { ...progress.reviewedOn };
  delete readOn[id];
  delete recalled[id];
  delete reviewedOn[id];
  if (!read) return { ...progress, read: others, readOn, recalled, reviewedOn };
  return { ...progress, recalled, reviewedOn, read: [...others, id], readOn: { ...readOn, [id]: dayKey(today) }, days: withDay(progress, today) };
}

export function setRating(progress: Progress, id: string, rating: Rating, today: Date): Progress {
  return { ...progress, ratings: { ...progress.ratings, [id]: rating }, ratedOn: { ...progress.ratedOn, [id]: dayKey(today) }, days: withDay(progress, today) };
}

/** The day on which a read lesson should be recalled next, or null when it is not read or was recalled often enough. */
export function reviewDay(progress: Progress, id: string): string | null {
  const wait = reviewWaits[progress.recalled[id] ?? 0];
  const last = later(progress.reviewedOn[id], progress.readOn[id]);
  return wait && last && progress.readOn[id] ? dayKey(addDays(parseDay(last), wait)) : null;
}

/** An answer to a lesson's question. When a review is due, it also moves the next review: further away if right, back to tomorrow if wrong. */
export function answerCheck(progress: Progress, id: string, correct: boolean, today: Date): Progress {
  const checked = setChecked(progress, id, correct, today);
  const due = reviewDay(progress, id);
  if (!due || due > dayKey(today)) return checked;
  return {
    ...checked, days: withDay(progress, today),
    recalled: { ...progress.recalled, [id]: correct ? (progress.recalled[id] ?? 0) + 1 : 0 },
    reviewedOn: { ...progress.reviewedOn, [id]: dayKey(today) },
  };
}

export function setTested(progress: Progress, id: string, percent: number, today: Date): Progress {
  return { ...progress, tests: { ...progress.tests, [id]: Math.max(progress.tests[id] ?? 0, percent) }, days: withDay(progress, today) };
}

/** Remembers a missed quick check, and forgets it once it is answered correctly on a later day. */
export function setChecked(progress: Progress, id: string, correct: boolean, today: Date): Progress {
  const key = dayKey(today);
  const missedOn = { ...progress.missedOn };
  if (!correct) missedOn[id] = key;
  else if (missedOn[id] && missedOn[id] < key) delete missedOn[id];
  else return progress;
  return { ...progress, missedOn };
}

export function toggleStep(progress: Progress, id: string, today: Date): Progress {
  return progress.steps.includes(id)
    ? { ...progress, steps: progress.steps.filter((step) => step !== id) }
    : { ...progress, steps: [...progress.steps, id], days: withDay(progress, today) };
}

export function toggleSolved(progress: Progress, id: string, today: Date): Progress {
  if (!progress.solved.includes(id)) return setSolved(progress, id, today);
  return { ...progress, solved: progress.solved.filter((item) => item !== id) };
}

export function setSolved(progress: Progress, id: string, today: Date): Progress {
  return { ...progress, solved: [...new Set([...progress.solved, id])], days: withDay(progress, today) };
}

export function setNote(progress: Progress, id: string, note: string): Progress {
  const notes = { ...progress.notes };
  if (note.trim()) notes[id] = note;
  else delete notes[id];
  return { ...progress, notes };
}

/** Consecutive active days ending today, or yesterday if today has no activity yet. */
export function streak(days: string[], today: Date): number {
  const active = new Set(days);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!active.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (active.has(dayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function longestStreak(days: string[]): number {
  return days.reduce((best, day) => Math.max(best, streak(days, parseDay(day))), 0);
}

/** A saved YYYY-MM-DD as a local date. */
export function parseDay(key: string): Date {
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export const addDays = (date: Date, count: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);

/** From the site's first name. Changing it would make older backup files unreadable. */
const APP = "offset-study-site";
export const toBackup = (progress: Progress): string => JSON.stringify({ app: APP, version: 1, progress }, null, 1);

/** Reads a backup file, or returns null when it is something else. */
export function parseBackup(text: string): Progress | null {
  try {
    const data: unknown = JSON.parse(text);
    return isRecord(data) && data.app === APP && isRecord(data.progress) ? parseProgress(JSON.stringify(data.progress)) : null;
  } catch {
    return null;
  }
}

/** True for a returning learner: something was read, rated or chosen before. */
export const hasStarted = (progress: Progress): boolean =>
  progress.read.length > 0 || Object.keys(progress.ratings).length > 0 || progress.path !== "";
