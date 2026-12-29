import type { Diagram } from ".";

export const sql: Diagram[] = [
  {
    lesson: "tables-types-and-keys",
    after: "One fact in one place",
    caption: "Each arrow is a foreign key. An order knows its customer, and a line knows its order and product.",
    alt: "orders to customer; order_line to orders; order_line to product",
    nodes: [
      { id: "c", shape: "box", col: 0, row: 0, label: "customer" },
      { id: "o", shape: "box", col: 1, row: 0, label: "orders" },
      { id: "l", shape: "box", col: 2, row: 0, label: "order_line" },
      { id: "p", shape: "box", col: 3, row: 0, label: "product" },
    ],
    links: [
      { from: "o", to: "c" },
      { from: "l", to: "o" },
      { from: "l", to: "p" },
    ],
  },
  {
    lesson: "asking-a-table-questions",
    after: "The order in which it works",
    caption: "You write SELECT first, but the database begins with FROM.",
    alt: "1. FROM, JOIN to 2. WHERE; 2. WHERE to 3. GROUP BY; 3. GROUP BY to 4. HAVING; 4. HAVING to 5. SELECT; 5. SELECT to 6. ORDER BY, LIMIT",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "1. FROM, JOIN" },
      { id: "b", shape: "box", col: 1, row: 0, label: "2. WHERE" },
      { id: "c", shape: "box", col: 2, row: 0, label: "3. GROUP BY" },
      { id: "d", shape: "box", col: 2, row: 1, label: "4. HAVING" },
      { id: "e", shape: "strong", col: 1, row: 1, label: "5. SELECT" },
      { id: "f", shape: "box", col: 0, row: 1, label: "6. ORDER BY, LIMIT" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "d", to: "e" },
      { from: "e", to: "f" },
    ],
  },
  {
    lesson: "inside-an-index",
    after: "The shape",
    caption: "A search walks from the root down to one leaf. The leaves are joined, so a range goes on from there.",
    alt: "Root: up to 50, up to 99 to Up to 20, up to 50; Root: up to 50, up to 99 to Up to 70, up to 99; Up to 20, up to 50 to Leaf 1 to 20; Up to 20, up to 50 to Leaf 21 to 50; Up to 70, up to 99 to Leaf 51 to 70; Leaf 1 to 20 to Leaf 21 to 50; Leaf 21 to 50 to Leaf 51 to 70",
    nodes: [
      { id: "r", shape: "strong", col: 1, row: 0, label: "Root: up to 50, up to 99" },
      { id: "a", shape: "box", col: 0, row: 1, label: "Up to 20, up to 50" },
      { id: "b", shape: "box", col: 2, row: 1, label: "Up to 70, up to 99" },
      { id: "x", shape: "soft", col: 0, row: 2, label: "Leaf 1 to 20" },
      { id: "y", shape: "soft", col: 1, row: 2, label: "Leaf 21 to 50" },
      { id: "z", shape: "soft", col: 2, row: 2, label: "Leaf 51 to 70" },
    ],
    links: [
      { from: "r", to: "a" },
      { from: "r", to: "b" },
      { from: "a", to: "x" },
      { from: "a", to: "y" },
      { from: "b", to: "z" },
      { from: "x", to: "y", dashed: true },
      { from: "y", to: "z", dashed: true },
    ],
  },
  {
    lesson: "why-tables-won",
    after: "Tables",
    caption: "Read \"belongs to\". A payment holds the number of its membership, and a membership the number of its member.",
    alt: "payment to membership; membership to member",
    nodes: [
      { id: "p", shape: "db", col: 0, row: 0, label: "payment" },
      { id: "s", shape: "db", col: 1, row: 0, label: "membership" },
      { id: "m", shape: "db", col: 2, row: 0, label: "member" },
    ],
    links: [
      { from: "p", to: "s" },
      { from: "s", to: "m" },
    ],
  },
];
