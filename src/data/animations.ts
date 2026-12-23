/**
 * Step-by-step pictures for lessons. The frames come from really running each algorithm on a small example,
 * so the pictures cannot disagree with the code. Every caption says in words what the picture shows.
 */
export type Tone = "plain" | "look" | "done" | "off";
export interface Item { id: string; value: string; tone: Tone; tag?: string }
export interface Row { label: string; items: Item[] }
export interface RowsFrame { say: string; rows: Row[] }
export interface GridFrame { say: string; cells: { value: string; tone: Tone }[][] }
export interface GraphNode { id: string; label: string; x: number; y: number; box?: boolean }
export interface GraphFrame {
  say: string;
  /** Nodes that differ from their plain look. */
  nodes: Record<string, { tone?: Tone; label?: string; note?: string }>;
  /** The node where the moving dot is. */
  at?: string;
  /** Replaces the usual lines when they change. */
  edges?: Edge[];
}
export type Edge = readonly [from: string, to: string, label?: string];
export type Animation =
  | { kind: "rows"; title: string; frames: RowsFrame[] }
  | { kind: "grid"; title: string; frames: GridFrame[] }
  | { kind: "graph"; title: string; height: number; arrows: boolean; nodes: GraphNode[]; edges: Edge[]; frames: GraphFrame[] };

type Pick = (index: number) => { tone?: Tone; tag?: string };
const items = (name: string, values: readonly (string | number)[], pick: Pick = () => ({})): Item[] =>
  values.map((value, index) => ({ id: `${name}${index}`, value: String(value), tone: "plain", ...pick(index) }));
const at = <T>(list: readonly T[], index: number): T => {
  const value = list[index];
  if (value === undefined) throw new Error(`No item at ${index}`);
  return value;
};

function insertionSort(): Animation {
  const cards = [5, 2, 4, 1, 3].map((value, index) => ({ id: `c${index}`, value }));
  const frames: RowsFrame[] = [];
  const show = (say: string, sorted: number, held?: string) => frames.push({
    say, rows: [{ label: "Your hand", items: cards.map((card, index) => ({ id: card.id, value: String(card.value), tone: card.id === held ? "look" : index < sorted ? "done" : "plain" })) }],
  });
  show("One card alone is always sorted. So 5 is fine.", 1);
  for (let i = 1; i < cards.length; i++) {
    const held = at(cards, i);
    show(`Take the next card, ${held.value}.`, i, held.id);
    let place = i;
    while (place > 0 && at(cards, place - 1).value > held.value) {
      const larger = at(cards, place - 1);
      cards[place - 1] = held;
      cards[place] = larger;
      place--;
      show(`${larger.value} is larger than ${held.value}, so ${larger.value} moves one place to the right.`, i + 1, held.id);
    }
    show(place === 0 ? `Nothing is left of ${held.value}. It stays here.` : `${at(cards, place - 1).value} is smaller than ${held.value}. It stays here.`, i + 1);
  }
  return { kind: "rows", title: "Insertion sort", frames };
}

function mergeSort(): Animation {
  let cards = [6, 3, 8, 1, 7, 2, 5, 4].map((value, index) => ({ id: `m${index}`, value }));
  const frames: RowsFrame[] = [];
  const show = (say: string, from: number, to: number, tone: Tone) => frames.push({
    say, rows: [{ label: "The row", items: cards.map((card, index) => ({ id: card.id, value: String(card.value), tone: index >= from && index < to ? tone : "plain" })) }],
  });
  show("Eight numbers. Cut the row in half, again and again, until each piece has one number.", 0, 0, "plain");
  const sort = (from: number, to: number) => {
    if (to - from < 2) return;
    const middle = (from + to) / 2;
    sort(from, middle);
    sort(middle, to);
    const name = (a: number, b: number) => cards.slice(a, b).map((card) => card.value).join(", ");
    show(`Two sorted pieces: ${name(from, middle)} and ${name(middle, to)}. Compare the front numbers and always take the smaller one.`, from, to, "look");
    cards = [...cards.slice(0, from), ...cards.slice(from, to).sort((a, b) => a.value - b.value), ...cards.slice(to)];
    show(`Together: ${name(from, to)}.`, from, to, "done");
  };
  sort(0, 8);
  return { kind: "rows", title: "Merge sort", frames };
}

function binarySearch(): Animation {
  const values = [2, 5, 8, 12, 16, 23, 38, 56];
  const wanted = 23;
  const frames: RowsFrame[] = [];
  let low = 0, high = values.length - 1;
  const show = (say: string, middle = -1, tone: Tone = "look") => frames.push({
    say, rows: [{ label: "Sorted numbers", items: items("b", values, (i) => (i === middle ? { tone, tag: "middle" } : { tone: i < low || i > high ? "off" : "plain" })) }],
  });
  show(`Where is ${wanted}? It can be anywhere in these ${values.length} numbers.`);
  while (low <= high) {
    const middle = Math.floor((low + high) / 2), value = at(values, middle);
    show(`Look at the middle: ${value}.`, middle);
    if (value === wanted) { show(`Found it at place ${middle}, after looking at only ${frames.filter((frame) => frame.say.startsWith("Look")).length} numbers.`, middle, "done"); break; }
    if (value < wanted) { low = middle + 1; show(`${value} is too small. Everything to its left is even smaller, so half of the numbers are out.`); }
    else { high = middle - 1; show(`${value} is too large. Everything to its right is even larger, so throw it away.`); }
  }
  return { kind: "rows", title: "Binary search", frames };
}

function twoPointers(): Animation {
  const values = [1, 3, 4, 6, 8, 11], wanted = 10;
  const frames: RowsFrame[] = [];
  let left = 0, right = values.length - 1;
  const show = (say: string, tone: Tone) => frames.push({
    say, rows: [{ label: "Sorted numbers", items: items("p", values, (i) => (i === left ? { tone, tag: "left" } : i === right ? { tone, tag: "right" } : { tone: i < left || i > right ? "off" : "plain" })) }],
  });
  while (left < right) {
    const a = at(values, left), b = at(values, right), sum = a + b;
    if (sum === wanted) { show(`${a} + ${b} = ${sum}. That is the pair.`, "done"); break; }
    show(`${a} + ${b} = ${sum}. We want ${wanted}, so this is ${sum < wanted ? "too small. Move left to a larger number" : "too large. Move right to a smaller number"}.`, "look");
    if (sum < wanted) left++; else right--;
  }
  return { kind: "rows", title: `Two pointers looking for a sum of ${wanted}`, frames };
}

function slidingWindow(): Animation {
  const trees = ["A", "B", "A", "C", "C", "A", "C", "B"];
  const frames: RowsFrame[] = [];
  let start = 0, best = 0;
  const show = (say: string, end: number, tone: Tone) => frames.push({
    say, rows: [{ label: "Trees", items: items("t", trees, (i) => ({ tone: i >= start && i <= end ? tone : "plain", ...(i === start ? { tag: "start" } : i === end ? { tag: "end" } : {}) })) }],
  });
  trees.forEach((tree, end) => {
    const kinds = () => new Set(trees.slice(start, end + 1)).size;
    if (kinds() > 2) {
      show(`${tree} is a third kind of fruit. That is too much for two baskets.`, end, "off");
      while (kinds() > 2) start++;
      show(`Move the start until only two kinds are left. The window now has ${end - start + 1} trees.`, end, "look");
    } else {
      best = Math.max(best, end - start + 1);
      show(`Take in ${tree}. The window has ${end - start + 1} ${end === start ? "tree" : "trees"}, and the best so far is ${best}.`, end, "look");
    }
    best = Math.max(best, end - start + 1);
  });
  frames.push({ say: `The end is reached. The longest stretch with two kinds has ${best} trees.`, rows: [{ label: "Trees", items: items("t", trees, (i) => ({ tone: i >= 2 && i < 2 + best ? "done" : "plain" })) }] });
  return { kind: "rows", title: "A window that grows and shrinks", frames };
}

function bestStretch(): Animation {
  const values = [3, -5, 4, -1, 2, -6, 3];
  const frames: RowsFrame[] = [];
  let here = 0, from = 0, best = -Infinity, bestFrom = 0, bestTo = 0;
  values.forEach((value, i) => {
    const fresh = i === 0 || here < 0;
    if (fresh) from = i;
    here = fresh ? value : here + value;
    if (here > best) { best = here; bestFrom = from; bestTo = i; }
    frames.push({
      say: i === 0 ? `Begin with ${value}.` : fresh ? `What we carry is below zero and only pulls us down. Begin again with ${value}.` : `Go on: the sum is now ${here}. The best so far is ${best}.`,
      rows: [{ label: "Good and bad days", items: items("k", values, (j) => ({ tone: j >= from && j <= i ? "look" : "plain" })) }],
    });
  });
  frames.push({ say: `The best stretch has the sum ${best}.`, rows: [{ label: "Good and bad days", items: items("k", values, (j) => ({ tone: j >= bestFrom && j <= bestTo ? "done" : "plain" })) }] });
  return { kind: "rows", title: "The best stretch", frames };
}

function brackets(): Animation {
  const input = [..."{[()]}"], partner: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const frames: RowsFrame[] = [];
  const pile: { id: string; value: string }[] = [];
  const show = (say: string, now: number) => frames.push({
    say,
    rows: [
      { label: "Text", items: items("x", input, (i) => ({ tone: i === now ? "look" : i < now ? "off" : "plain" })) },
      { label: "Pile, top on the right", items: pile.map((item) => ({ ...item, tone: "done" as const })) },
    ],
  });
  show("The pile is empty. Read the text from left to right.", -1);
  input.forEach((sign, i) => {
    const wanted = partner[sign];
    if (wanted === undefined) { pile.push({ id: `s${i}`, value: sign }); show(`${sign} opens. Put it on the pile.`, i); }
    else { pile.pop(); show(`${sign} closes. On top of the pile is ${wanted}, which fits. Take it away.`, i); }
  });
  show("The text is finished and the pile is empty, so all brackets fit.", input.length);
  return { kind: "rows", title: "A pile that checks brackets", frames };
}

function nextTaller(): Animation {
  const people = [4, 2, 3, 1, 5];
  const answers = people.map(() => "?");
  const waiting: number[] = [];
  const frames: RowsFrame[] = [];
  const show = (say: string, now: number) => frames.push({
    say,
    rows: [
      { label: "People", items: items("h", people, (i) => ({ tone: i === now ? "look" : waiting.includes(i) ? "plain" : i < now ? "off" : "plain", ...(waiting.includes(i) ? { tag: "waits" } : {}) })) },
      { label: "Next taller person", items: items("a", answers, (i) => ({ tone: answers[i] === "?" ? "plain" : "done" })) },
    ],
  });
  people.forEach((height, i) => {
    let top = waiting.at(-1);
    if (top === undefined || at(people, top) >= height) { waiting.push(i); show(`${height} arrives. Nobody waiting is smaller, so ${height} waits too.`, i); return; }
    while (top !== undefined && at(people, top) < height) {
      waiting.pop();
      answers[top] = String(height);
      show(`${height} arrives and is taller than ${at(people, top)}. So ${at(people, top)} has an answer and stops waiting.`, i);
      top = waiting.at(-1);
    }
    waiting.push(i);
    show(`Now ${height} waits.`, i);
  });
  waiting.forEach((i) => { answers[i] = "-"; });
  waiting.length = 0;
  show("The row ends. Whoever still waits has nobody taller behind.", people.length);
  return { kind: "rows", title: "Who is the next taller person?", frames };
}

function recursion(): Animation {
  const frames: RowsFrame[] = [];
  const calls: Item[] = [];
  const show = (say: string) => frames.push({ say, rows: [{ label: "Waiting calls, newest on the right", items: calls.map((call) => ({ ...call })) }] });
  const sum = (n: number): number => {
    const mine: Item = { id: `r${n}`, value: `sum(${n})`, tone: "look" };
    calls.forEach((call) => { call.tone = "plain"; });
    calls.push(mine);
    if (n === 1) { mine.tone = "done"; show("sum(1) is the smallest case. The answer is 1, with no more questions."); calls.pop(); return 1; }
    show(`sum(${n}) needs sum(${n - 1}) first. It waits and asks.`);
    const rest = sum(n - 1);
    mine.tone = "done";
    show(`sum(${n}) gets ${rest} back, adds ${n}, and answers ${rest + n}.`);
    calls.pop();
    return rest + n;
  };
  const result = sum(4);
  show(`Nobody waits any more. The result is ${result}.`);
  return { kind: "rows", title: "How calls wait for each other", frames };
}

function stairs(): Animation {
  const table: (number | string)[] = [1, 1, "", "", "", ""];
  const frames: RowsFrame[] = [];
  const show = (say: string, now: number, done = 1) => frames.push({ say, rows: [{ label: "Ways to each stair", items: items("w", table, (i) => ({ tone: i === now || (now > 1 && (i === now - 1 || i === now - 2)) ? (i === now ? "done" : "look") : i > done ? "off" : "plain", tag: String(i) })) }] });
  show("Stair 0 and stair 1: only one way each. Write that down.", -1);
  for (let i = 2; i < table.length; i++) {
    const a = Number(table[i - 1]), b = Number(table[i - 2]);
    table[i] = a + b;
    show(`To stair ${i} you come from ${i - 1} or from ${i - 2}. So ${a} + ${b} = ${a + b} ways.`, i, i);
  }
  return { kind: "rows", title: "Filling the table for the stairs", frames };
}

function commonLetters(): Animation {
  const a = "cat", b = "cart";
  const table = Array.from({ length: a.length + 1 }, () => Array.from({ length: b.length + 1 }, () => 0));
  const cell = (i: number, j: number) => at(at(table, i), j);
  const frames: GridFrame[] = [];
  const show = (say: string, row: number, column: number, from: [number, number][], tone: Tone = "done") => frames.push({
    say,
    cells: [
      ["", "", ...b].map((value) => ({ value, tone: "plain" as const })),
      ...table.map((values, i) => [
        { value: i === 0 ? "" : a.charAt(i - 1), tone: "plain" as const },
        ...values.map((value, j) => {
          const filled = i === 0 || j === 0 || i < row || (i === row && j <= column);
          return { value: filled ? String(value) : "", tone: i === row && j === column ? tone : from.some(([x, y]) => x === i && y === j) ? ("look" as const) : filled ? ("plain" as const) : ("off" as const) };
        }),
      ]),
    ],
  });
  show("Compared with an empty word, nothing is in common. So the first row and column are 0.", 0, 0, [], "plain");
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const x = a.charAt(i - 1), y = b.charAt(j - 1), same = x === y;
      at(table, i)[j] = same ? cell(i - 1, j - 1) + 1 : Math.max(cell(i - 1, j), cell(i, j - 1));
      show(same ? `${x} and ${y} are equal: the diagonal neighbour plus 1 is ${cell(i, j)}.` : `${x} and ${y} differ: take the larger one of above and left, ${cell(i, j)}.`, i, j, same ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]]);
    }
  }
  return { kind: "grid", title: "What do \"cat\" and \"cart\" have in common?", frames };
}

function islands(): Animation {
  const map = ["##...", "#..#.", "...##", "#...."];
  const seen = new Map<string, number>();
  const frames: GridFrame[] = [];
  let count = 0;
  const show = (say: string, now?: string) => frames.push({
    say,
    cells: map.map((line, r) => [...line].map((sign, c) => {
      const key = `${r},${c}`, island = seen.get(key);
      return { value: sign === "." ? "" : String(island ?? "?"), tone: key === now ? "look" : sign === "." ? "off" : island ? "done" : "plain" };
    })),
  });
  show("Empty squares are water, and a question mark is land. How many islands are there?");
  const flood = (r: number, c: number) => {
    if (map[r]?.[c] !== "#" || seen.has(`${r},${c}`)) return;
    seen.set(`${r},${c}`, count);
    show(`This square belongs to island ${count}. Mark it, and look at its four neighbours.`, `${r},${c}`);
    flood(r + 1, c); flood(r - 1, c); flood(r, c + 1); flood(r, c - 1);
  };
  map.forEach((line, r) => [...line].forEach((sign, c) => {
    if (sign === "#" && !seen.has(`${r},${c}`)) { count++; flood(r, c); }
  }));
  show(`No land without a number is left. There are ${count} islands.`);
  return { kind: "grid", title: "Counting islands", frames };
}

const family: GraphNode[] = [
  { id: "8", label: "8", x: 160, y: 30 }, { id: "3", label: "3", x: 90, y: 95 }, { id: "10", label: "10", x: 230, y: 95 },
  { id: "1", label: "1", x: 50, y: 160 }, { id: "6", label: "6", x: 130, y: 160 }, { id: "14", label: "14", x: 270, y: 160 },
];
const familyEdges: Edge[] = [["8", "3"], ["8", "10"], ["3", "1"], ["3", "6"], ["10", "14"]];
const childrenOf: Record<string, [string?, string?]> = { "8": ["3", "10"], "3": ["1", "6"], "10": [undefined, "14"] };

function treeWalk(): Animation {
  const frames: GraphFrame[] = [];
  const out: string[] = [];
  const show = (say: string, now?: string) => frames.push({ say, ...(now ? { at: now } : {}), nodes: Object.fromEntries([...out.map((id): [string, { tone: Tone }] => [id, { tone: "done" }]), ...(now && !out.includes(now) ? [[now, { tone: "look" as const }] as [string, { tone: Tone }]] : [])]) });
  const walk = (id: string) => {
    const [left, right] = childrenOf[id] ?? [];
    if (left) { show(`At ${id}. First go to the left.`, id); walk(left); }
    out.push(id);
    show(`${left ? "The left side is done" : "Nothing on the left"}, so write down ${id}. So far: ${out.join(", ")}.`, id);
    if (right) walk(right);
  };
  walk("8");
  show(`Finished: ${out.join(", ")}. In a search tree, left, node, right gives the numbers in sorted order.`);
  return { kind: "graph", title: "Left, node, right", height: 195, arrows: false, nodes: family, edges: familyEdges, frames };
}

function searchTree(): Animation {
  const frames: GraphFrame[] = [];
  const wanted = 6;
  let id: string | undefined = "8";
  const gone: Record<string, { tone: Tone }> = {};
  const fade = (from?: string) => { if (!from) return; gone[from] = { tone: "off" }; (childrenOf[from] ?? []).forEach(fade); };
  while (id) {
    const value: number = Number(id), [left, right] = (childrenOf[id] ?? []) as [string?, string?];
    if (value === wanted) { frames.push({ say: `Here is ${wanted}. We looked at ${frames.length + 1} of ${family.length} numbers.`, at: id, nodes: { ...gone, [id]: { tone: "done" } } }); break; }
    const smaller: boolean = wanted < value;
    fade(smaller ? right : left);
    frames.push({ say: `${wanted} is ${smaller ? "smaller" : "larger"} than ${value}, so go ${smaller ? "left" : "right"}. The other side does not matter any more.`, at: id, nodes: { ...gone, [id]: { tone: "look" } } });
    gone[id] = { tone: "off" };
    id = smaller ? left : right;
  }
  return { kind: "graph", title: `Looking for ${wanted} in a search tree`, height: 195, arrows: false, nodes: family, edges: familyEdges, frames };
}

function heapAdd(): Animation {
  const values = [2, 5, 4, 9, 7, 8];
  const spots: GraphNode[] = [[160, 30], [90, 95], [230, 95], [50, 160], [130, 160], [190, 160], [270, 160]].map(([x = 0, y = 0], i) => ({ id: `n${i}`, label: "", x, y }));
  const frames: GraphFrame[] = [];
  const show = (say: string, now = -1, other = -1) => frames.push({ say, nodes: Object.fromEntries(spots.map((spot, i) => [spot.id, { label: values[i] === undefined ? "" : String(values[i]), tone: values[i] === undefined ? "off" : i === now ? "look" : i === other ? "done" : "plain" }])) });
  show("Each parent is smaller than its children, so the smallest is at the top. One place is free.");
  values.push(1);
  let i = values.length - 1;
  show("A new number, 1. Put it into the next free place.", i);
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2), above = at(values, parent), mine = at(values, i);
    if (above <= mine) break;
    show(`Its parent is ${above}. That is larger than ${mine}, so the two swap.`, i, parent);
    values[parent] = mine; values[i] = above; i = parent;
    show(`Now ${mine} is one floor higher.`, i);
  }
  show("It has reached the top. Only one place on each floor was touched.", i);
  return { kind: "graph", title: "Adding a number to a heap", height: 195, arrows: false, nodes: spots, edges: [["n0", "n1"], ["n0", "n2"], ["n1", "n3"], ["n1", "n4"], ["n2", "n5"], ["n2", "n6"]], frames };
}

function wideSearch(): Animation {
  const nodes: GraphNode[] = [["Ann", 40, 95], ["Ben", 120, 40], ["Cem", 120, 150], ["Dia", 205, 40], ["Eli", 205, 150], ["Fay", 285, 95]].map(([label, x, y]) => ({ id: String(label), label: String(label), x: Number(x), y: Number(y) }));
  const edges: Edge[] = [["Ann", "Ben"], ["Ann", "Cem"], ["Ben", "Cem"], ["Ben", "Dia"], ["Cem", "Eli"], ["Dia", "Fay"], ["Eli", "Fay"]];
  const frames: GraphFrame[] = [];
  const steps = new Map([["Ann", 0]]), queue = ["Ann"], done: string[] = [];
  const show = (say: string, now?: string) => frames.push({ say, ...(now ? { at: now } : {}), nodes: Object.fromEntries([...steps].map(([id, n]) => [id, { note: String(n), tone: id === now ? "look" : done.includes(id) ? "done" : "plain" }])) });
  show("Ann knows a secret. She is 0 steps away. She stands in the queue.");
  for (let now = queue.shift(); now; now = queue.shift()) {
    const person = now, distance = steps.get(person) ?? 0;
    const fresh = edges.flatMap(([a, b]) => (a === person ? [b] : b === person ? [a] : [])).filter((id) => !steps.has(id));
    fresh.forEach((id) => { steps.set(id, distance + 1); queue.push(id); });
    show(fresh.length ? `${person} is next in the queue and tells ${fresh.join(" and ")}. ${fresh.length === 1 ? "That is" : "They are"} ${distance + 1} ${distance === 0 ? "step" : "steps"} from Ann.` : `${person} is next. All the friends know it already.`, person);
    done.push(person);
  }
  show("Everybody knows. The small numbers are the fewest steps from Ann.");
  return { kind: "graph", title: "A secret spreads: wide search", height: 200, arrows: false, nodes, edges, frames };
}

function dijkstra(): Animation {
  const nodes: GraphNode[] = [["Home", 45, 95], ["Park", 140, 35], ["Shop", 140, 155], ["Pool", 220, 35], ["Zoo", 290, 120]].map(([label, x, y]) => ({ id: String(label), label: String(label), x: Number(x), y: Number(y), box: label === "Home" }));
  const roads: [string, string, number][] = [["Home", "Park", 4], ["Home", "Shop", 1], ["Shop", "Park", 2], ["Park", "Pool", 5], ["Shop", "Zoo", 9], ["Pool", "Zoo", 1]];
  const frames: GraphFrame[] = [];
  const minutes = new Map([["Home", 0]]), done: string[] = [];
  const show = (say: string, now?: string) => frames.push({ say, ...(now ? { at: now } : {}), nodes: Object.fromEntries([...minutes].map(([id, n]) => [id, { note: `${n} min`, tone: id === now ? "look" : done.includes(id) ? "done" : "plain" }])) });
  show("We are at home. That takes 0 minutes. All other places are still unknown.");
  for (;;) {
    const [place, soFar] = [...minutes].filter(([id]) => !done.includes(id)).sort((a, b) => a[1] - b[1])[0] ?? [];
    if (place === undefined || soFar === undefined) break;
    const news: string[] = [];
    for (const [a, b, length] of roads) {
      const other = a === place ? b : b === place ? a : undefined;
      if (!other || done.includes(other)) continue;
      const old = minutes.get(other);
      if (old === undefined || soFar + length < old) { minutes.set(other, soFar + length); news.push(`${other} in ${soFar + length}${old === undefined ? "" : ` instead of ${old}`}`); }
    }
    show(`${place} is the closest open place, at ${soFar}. This is final.${news.length ? ` From here you reach ${news.join(" and ")}.` : ""}`, place);
    done.push(place);
  }
  show("All places are final. Each has its shortest time from home.");
  return { kind: "graph", title: "Dijkstra: always the closest place first", height: 200, arrows: false, nodes, edges: roads.map(([a, b, n]) => [a, b, String(n)] as const), frames };
}

function reverseList(): Animation {
  const names = ["A", "B", "C", "D"];
  const nodes = names.map((id, i) => ({ id, label: id, x: 40 + i * 80, y: 40 }));
  const edges = (turned: number): Edge[] => names.slice(1).map((id, i) => (i < turned ? [id, at(names, i)] as const : [at(names, i), id] as const));
  const frames: GraphFrame[] = [{ say: "Each wagon points to the next one. A is the front.", nodes: { A: { note: "front" } }, edges: edges(0) }];
  names.forEach((id, i) => {
    frames.push({
      say: i === 0 ? "A was the front, so nothing comes after it now." : `Remember what follows ${id}. Then turn its arrow round, so that it points to ${at(names, i - 1)}.`,
      nodes: { ...Object.fromEntries(names.slice(0, i).map((done) => [done, { tone: "done" as const }])), [id]: { tone: "look", note: "here" } }, edges: edges(i),
    });
  });
  frames.push({ say: "The list is over. D is the new front.", nodes: { ...Object.fromEntries(names.map((id) => [id, { tone: "done" as const }])), D: { tone: "done", note: "front" } }, edges: edges(3) });
  return { kind: "graph", title: "Turning a linked list round", height: 80, arrows: true, nodes, edges: edges(0), frames };
}

function slowAndFast(): Animation {
  const nodes: GraphNode[] = [["A", 35, 100], ["B", 105, 100], ["C", 170, 45], ["D", 245, 45], ["E", 298, 105], ["F", 225, 155], ["G", 150, 150]].map(([label, x, y]) => ({ id: String(label), label: String(label), x: Number(x), y: Number(y) }));
  const next: Record<string, string> = { A: "B", B: "C", C: "D", D: "E", E: "F", F: "G", G: "C" };
  const go = (id: string) => next[id] ?? id;
  const frames: GraphFrame[] = [{ say: "Two runners start at A. The slow one takes one step at a time, the fast one takes two.", nodes: { A: { tone: "look", note: "both" } } }];
  let slow = "A", fast = "A";
  do {
    slow = go(slow); fast = go(go(fast));
    frames.push(slow === fast
      ? { say: `Both are at ${slow}. On a straight road the fast one would never be caught, so there is a circle.`, nodes: { [slow]: { tone: "done", note: "both" } } }
      : { say: `Slow goes to ${slow}, fast goes to ${fast}.`, nodes: { [slow]: { tone: "plain", note: "slow" }, [fast]: { tone: "look", note: "fast" } } });
  } while (slow !== fast);
  return { kind: "graph", title: "Slow and fast in a circle", height: 200, arrows: true, nodes, edges: Object.entries(next), frames };
}

function loadBalancer(): Animation {
  const nodes: GraphNode[] = [
    { id: "user", label: "Visitor", x: 45, y: 100, box: true }, { id: "lb", label: "Balancer", x: 150, y: 100, box: true },
    { id: "a", label: "Server A", x: 270, y: 35, box: true }, { id: "b", label: "Server B", x: 270, y: 100, box: true }, { id: "c", label: "Server C", x: 270, y: 165, box: true },
  ];
  const broken = { b: { tone: "off" as const, note: "no answer" } };
  return {
    kind: "graph", title: "A load balancer shares the work", height: 205, arrows: false, nodes, edges: [["user", "lb"], ["lb", "a"], ["lb", "b"], ["lb", "c"]],
    frames: [
      { say: "A request leaves the visitor.", at: "user", nodes: {} },
      { say: "It reaches the balancer. The visitor knows only this one address.", at: "lb", nodes: { lb: { tone: "look" } } },
      { say: "The first request goes to server A.", at: "a", nodes: { a: { tone: "done" } } },
      { say: "The next request arrives.", at: "lb", nodes: { lb: { tone: "look" } } },
      { say: "It is B's turn.", at: "b", nodes: { b: { tone: "done" } } },
      { say: "Now server B stops. The balancer asks each server regularly if it is well, and B does not answer.", at: "lb", nodes: { lb: { tone: "look" }, ...broken } },
      { say: "The next request goes to C.", at: "c", nodes: { c: { tone: "done" }, ...broken } },
      { say: "And the one after that goes to A again. B is left out, and visitors notice nothing.", at: "a", nodes: { a: { tone: "done" }, ...broken } },
    ],
  };
}

function cache(): Animation {
  const nodes: GraphNode[] = [
    { id: "app", label: "Shop", x: 50, y: 100, box: true }, { id: "cache", label: "Cache", x: 180, y: 40, box: true }, { id: "db", label: "Database", x: 260, y: 150, box: true },
  ];
  const full = { cache: { note: "holds shoe 7" } };
  return {
    kind: "graph", title: "First visit slow, second visit quick", height: 195, arrows: false, nodes, edges: [["app", "cache"], ["app", "db"]],
    frames: [
      { say: "Somebody opens the page of shoe 7. The shop needs the price.", at: "app", nodes: { app: { tone: "look" }, cache: { note: "empty" } } },
      { say: "It looks into the cache first. Nothing is there. This is called a miss.", at: "cache", nodes: { cache: { tone: "off", note: "empty" } } },
      { say: "So it asks the database, which takes longer.", at: "db", nodes: { db: { tone: "look" }, cache: { note: "empty" } } },
      { say: "It puts a copy into the cache, with a time after which the copy is thrown away.", at: "cache", nodes: { cache: { tone: "look", note: "holds shoe 7" } } },
      { say: "The next visitor opens the same page.", at: "app", nodes: { app: { tone: "look" }, ...full } },
      { say: "This time the answer is in the cache. This is a hit. The database has nothing to do.", at: "cache", nodes: { cache: { tone: "done", note: "holds shoe 7" } } },
    ],
  };
}

function queue(): Animation {
  const film = (n: number, tone: Tone = "plain"): Item => ({ id: `film${n}`, value: `Film ${n}`, tone });
  const frame = (say: string, waiting: number[], working: number[], done: number[]): RowsFrame => ({
    say, rows: [{ label: "Queue", items: waiting.map((n) => film(n)) }, { label: "Workers", items: working.map((n) => film(n, "look")) }, { label: "Ready", items: done.map((n) => film(n, "done")) }],
  });
  return {
    kind: "rows", title: "A queue for slow work",
    frames: [
      frame("Nobody has uploaded anything yet.", [], [], []),
      frame("Somebody uploads film 1. The site answers at once: \"We are working on it.\"", [1], [], []),
      frame("A worker takes film 1. Meanwhile, two more films arrive.", [2, 3], [1], []),
      frame("Two more! The queue grows, but the site stays quick for everybody.", [2, 3, 4, 5], [1], []),
      frame("The queue is long, so a second worker starts and takes film 2.", [3, 4, 5], [1, 2], []),
      frame("Film 1 is ready. Its worker takes the next one.", [4, 5], [2, 3], [1]),
      frame("Film 2 is ready too.", [5], [3, 4], [1, 2]),
      frame("The queue is empty again.", [], [5], [1, 2, 3, 4]),
      frame("Everything is ready, and the second worker can go home.", [], [], [1, 2, 3, 4, 5]),
    ],
  };
}

export const animations = {
  "insertion-sort": insertionSort(), "merge-sort": mergeSort(), "binary-search": binarySearch(), "two-pointers": twoPointers(),
  "sliding-window": slidingWindow(), "best-stretch": bestStretch(), brackets: brackets(), "next-taller": nextTaller(), recursion: recursion(),
  stairs: stairs(), "common-letters": commonLetters(), islands: islands(), "tree-walk": treeWalk(), "search-tree": searchTree(), "heap-add": heapAdd(),
  "wide-search": wideSearch(), dijkstra: dijkstra(), "reverse-list": reverseList(), "slow-and-fast": slowAndFast(),
  "load-balancer": loadBalancer(), cache: cache(), queue: queue(),
} satisfies Record<string, Animation>;
export type AnimationId = keyof typeof animations;
