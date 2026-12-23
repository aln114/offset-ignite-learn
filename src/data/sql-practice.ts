import type { Table, Value } from "../lib/sql/run";

const shop = (customers: Value[][], orders: Value[][]): Table[] => [
  {
    name: "customers",
    columns: [{ name: "id", type: "int", key: true }, { name: "name", type: "text" }, { name: "city", type: "text" }],
    rows: customers,
  },
  {
    name: "orders",
    columns: [
      { name: "id", type: "int", key: true }, { name: "customer_id", type: "int" }, { name: "total", type: "int" },
      { name: "status", type: "text" }, { name: "created_at", type: "date" },
    ],
    rows: orders,
  },
];

export const practiceTables = shop(
  [[1, "Ana", "Lisbon"], [2, "Ben", "Porto"], [3, "Chen", "Lisbon"], [4, "Dara", null], [5, "Emil", "Berlin"], [6, "Fatima", "Porto"]],
  [
    [101, 1, 120, "PAID", "2026-01-05"], [102, 2, 80, "PAID", "2026-01-09"], [103, 1, 45, "CANCELLED", "2026-01-20"],
    [104, 3, 200, "PAID", "2026-02-02"], [105, 3, 200, "OPEN", "2026-02-02"], [106, 6, 60, "CANCELLED", "2026-02-11"],
    [107, 1, 150, "PAID", "2026-02-14"], [108, 4, 95, "PAID", "2026-03-01"], [109, 2, 30, "OPEN", "2026-03-03"],
    [110, null, 70, "PAID", "2026-03-08"], [111, 6, 75, "OPEN", "2026-03-12"], [112, 2, 130, "PAID", "2026-03-15"],
  ],
);

/** A second set of rows. An answer must be right here too, so that a lucky query does not pass. */
export const hiddenTables = shop(
  [[1, "Maya", "Porto"], [2, "Maya", "Lisbon"], [3, "Noor", null], [4, "Omar", "Lisbon"], [5, "Pia", "Porto"], [7, "Quin", null], [8, "Rosa", "Berlin"], [9, "Tom", "Porto"]],
  [
    [201, 2, 90, "PAID", "2026-04-02"], [202, 2, 90, "PAID", "2026-04-01"], [203, 1, 100, "PAID", "2026-04-03"],
    [204, 1, 120, "PAID", "2026-04-03"], [205, 4, 310, "OPEN", "2026-04-04"], [206, 3, 260, "PAID", "2026-04-05"],
    [207, null, 310, "CANCELLED", "2026-04-06"], [208, 5, 220, "PAID", "2026-04-07"], [209, 5, 20, "CANCELLED", "2026-04-01"],
    [210, 9, 201, "PAID", "2026-04-09"], [211, 4, 15, "PAID", "2026-04-04"], [212, 3, 5, "OPEN", "2026-04-02"],
  ],
);

export interface Exercise {
  id: string;
  title: string;
  task: string;
  hint: string;
  /** Shown when the answer fits the visible rows but not the second set. */
  trap: string;
  solution: string;
  ordered: boolean;
}

export const exercises: readonly Exercise[] = [
  {
    id: "large-paid-orders", title: "Large paid orders", ordered: true,
    task: "Return the `id` and `total` of every paid order above 100. Put the largest first. If two totals are equal, the lower id comes first.",
    hint: "You need two conditions joined with `AND`, and two entries in `ORDER BY`.",
    trap: "Check the limit (above 100, not 100 itself) and what happens when two totals are equal.",
    solution: "SELECT id, total\nFROM orders\nWHERE status = 'PAID' AND total > 100\nORDER BY total DESC, id;",
  },
  {
    id: "unknown-city", title: "Customers without a city", ordered: false,
    task: "Return the `name` of every customer whose city is unknown.",
    hint: "Nothing is ever equal to `NULL`, so `=` does not help. There is a special test for it.",
    trap: "Filter by the missing city, not by a certain name or id.",
    solution: "SELECT name\nFROM customers\nWHERE city IS NULL;",
  },
  {
    id: "orders-with-names", title: "Orders with names", ordered: false,
    task: "Return each order's `id`, the customer's `name` and the `total`. Leave out orders without a customer.",
    hint: "Join `orders` to `customers`. The customer's `id` matches `customer_id` in the order.",
    trap: "Check the join condition.",
    solution: "SELECT o.id, c.name, o.total\nFROM orders o\nJOIN customers c ON c.id = o.customer_id;",
  },
  {
    id: "never-ordered", title: "Customers who never ordered", ordered: false,
    task: "Return the `name` of every customer who has no orders at all.",
    hint: "Use a `LEFT JOIN` and keep the rows without a match, or use `NOT EXISTS`. `NOT IN` finds nothing here. Can you see which order causes that?",
    trap: "Look for customers without a matching order, not for a certain name.",
    solution: "SELECT c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.id\n);",
  },
  {
    id: "orders-per-customer", title: "Orders per customer", ordered: false,
    task: "Return each customer's `name` and their number of orders. Customers without orders must appear with 0.",
    hint: "`COUNT(*)` counts rows, even one made only of `NULL` values. `COUNT(o.id)` counts orders.",
    trap: "Two customers can have the same name. Group by the customer's id.",
    solution: "SELECT c.name, COUNT(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.name;",
  },
  {
    id: "good-customers", title: "Good customers", ordered: false,
    task: "Return the `name` and the sum of paid orders for every customer whose paid orders add up to more than 200.",
    hint: "Filter single orders with `WHERE` and whole groups with `HAVING`.",
    trap: "Two customers can have the same name. Also check that only paid orders count.",
    solution: "SELECT c.name, SUM(o.total) AS spent\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nWHERE o.status = 'PAID'\nGROUP BY c.id, c.name\nHAVING SUM(o.total) > 200;",
  },
  {
    id: "above-average", title: "Above the average", ordered: false,
    task: "Return the `id` and `total` of every order whose total is above the average of all orders.",
    hint: "An aggregate cannot stand in `WHERE` by itself. Put the average in a subquery in brackets.",
    trap: "Calculate the average in the query. Do not type the number.",
    solution: "SELECT id, total\nFROM orders\nWHERE total > (SELECT AVG(total) FROM orders);",
  },
  {
    id: "paid-never-cancelled", title: "Paid and never cancelled", ordered: false,
    task: "Return the `name` of every customer who has at least one paid order and no cancelled order. List each customer once.",
    hint: "Two questions about matching rows: one `EXISTS` and one `NOT EXISTS`.",
    trap: "Two customers can have the same name, and both must appear. `DISTINCT` on the name would lose one.",
    solution: "SELECT c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = 'PAID'\n)\nAND NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = 'CANCELLED'\n);",
  },
  {
    id: "second-highest", title: "The second highest total", ordered: false,
    task: "Return the second highest order total, as one row. If several orders share the highest total, it still counts once.",
    hint: "Remove duplicate totals first, or take the largest total below the largest.",
    trap: "Check what happens when two orders share the highest total.",
    solution: "SELECT MAX(total) AS second_highest\nFROM orders\nWHERE total < (SELECT MAX(total) FROM orders);",
  },
  {
    id: "latest-order", title: "Each customer's latest order", ordered: false,
    task: "Return `customer_id`, `id` and `created_at` of the latest order of each customer. If two orders are from the same day, take the higher id. Leave out orders without a customer.",
    hint: "Number each customer's orders with `ROW_NUMBER`, newest first. Then keep number 1 in an outer query.",
    trap: "The highest id is not always the latest order. Sort by date first, then by id.",
    solution: "WITH ranked AS (\n  SELECT customer_id, id, created_at,\n    ROW_NUMBER() OVER (\n      PARTITION BY customer_id\n      ORDER BY created_at DESC, id DESC\n    ) AS position\n  FROM orders\n  WHERE customer_id IS NOT NULL\n)\nSELECT customer_id, id, created_at\nFROM ranked\nWHERE position = 1;",
  },
];
