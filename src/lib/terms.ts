import type { Term } from "@/data/glossary";
import type { Block } from "@/data/types";

/** Everyday words, or words with another meaning elsewhere. They are explained only inside their own track. */
const onlyAtHome = new Set([
  "Array", "Artifact", "Aspect", "Bean", "Commit", "Compose", "Congestion", "Deployment", "Endpoint", "Entity", "Entropy", "Filter", "Graph", "Hash", "Heap",
  "Image", "Immutable", "Incident", "Index", "Join", "Lock", "Merge", "Mock", "Namespace", "Offset", "Packet", "Partition", "Perplexity", "Pipe", "Polling",
  "Port", "Process", "Producer", "Consumer", "Broker", "Record", "Region", "Retry", "Router", "Sampling", "Secret", "Sprint", "Stack", "Temperature",
  "Thread", "Timeout", "Token", "Topic", "Transformer", "Watermark", "Shard", "Lambda", "Segment", "Capability", "Choreography", "Orchestration", "Provenance", "Component test", "Steady state", "Recurrence",
  "Advice", "Backend", "Blob", "Bootstrap", "Bundle", "Candidate", "Capacity", "Cleaner", "Collector", "Compensation", "Contamination", "Correlation", "Deadline", "Digest", "Dimension", "Drift",
  "Event", "Gradient", "Impulse", "Lease", "Pivot", "Principal", "Projection", "Provider", "Qualifier", "Resolver", "Salt", "Scope", "Signal", "Starter", "Strain", "Supervisor", "Symmetry", "Validator", "Vocabulary", "Workspace",
  "Analyzer", "Branch", "Cluster", "Container", "In place", "Layer", "Mapping", "Node", "Pipeline", "Repository", "Role", "Root", "Set", "Trace", "TTL", "Volume",
]);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Names such as TLS or gRPC must match exactly. Ordinary words may start with a small or a capital letter. */
const isName = (term: string) => /[A-Z].*[A-Z]|[a-z][A-Z]|\d/.test(term);

/** Also finds the plural, except of "trie", because "tries" is mostly a verb. */
function pattern(term: string) {
  const first = term.charAt(0);
  const start = isName(term) ? escape(first) : `[${first.toUpperCase()}${first.toLowerCase()}]`;
  return new RegExp(`(?<![\\w-])${start}${escape(term.slice(1))}${term === "Trie" ? "" : "s?"}(?![\\w-])`);
}

const patterns = new Map<string, RegExp>();
function patternOf(term: string) {
  const known = patterns.get(term) ?? pattern(term);
  patterns.set(term, known);
  return known;
}

export interface FoundTerm { term: Term; /** The words as written in the text. */ words: string; at: number }
/** For each text of a lesson, the terms to explain there, in reading order. */
export type TermMap = Map<string, FoundTerm[]>;

/** Finds the first mention of each glossary word in a lesson. Code, and words that this lesson explains itself, are left out. */
export function findTerms(blocks: Block[], glossary: Term[], currentId: string): TermMap {
  const track = currentId.split("/")[0];
  const waiting = glossary
    .filter(({ term, lesson }) => lesson !== currentId && (!onlyAtHome.has(term) || lesson.split("/")[0] === track))
    .sort((a, b) => b.term.length - a.term.length)
    .map((term) => ({ term, plain: term.term.toLowerCase(), search: patternOf(term.term) }));
  const texts = blocks.flatMap((block) => (block.type === "text" || block.type === "note" ? [block.text] : block.type === "list" ? block.items : []));
  const result: TermMap = new Map();
  for (const text of texts) {
    if (result.has(text)) continue;
    // Same length as the original, so positions stay right.
    let free = text.replace(/`[^`]*`/g, (part) => "`".repeat(part.length));
    const lower = free.toLowerCase();
    const found: FoundTerm[] = [];
    for (let index = 0; index < waiting.length; index++) {
      const entry = waiting[index];
      // The plain search is quick and rules out nearly all words.
      if (!entry || !lower.includes(entry.plain)) continue;
      const match = entry.search.exec(free);
      if (!match) continue;
      found.push({ term: entry.term, words: match[0], at: match.index });
      free = free.slice(0, match.index) + "`".repeat(match[0].length) + free.slice(match.index + match[0].length);
      waiting.splice(index--, 1);
    }
    if (found.length) result.set(text, found.sort((a, b) => a.at - b.at));
  }
  return result;
}
