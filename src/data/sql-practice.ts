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

/** From easy to hard. Keep ids, because saved progress uses them. */
export const exercises: readonly Exercise[] = [
  {
    id: "every-customer", title: "Every customer", ordered: true,
    task: "Return the `name` and `city` of every customer, sorted by `name`. If two names are equal, the lower id comes first.",
    hint: "Name the columns after `SELECT` and the table after `FROM`. `ORDER BY` can take two entries.",
    trap: "Two customers can have the same name. Then the id decides.",
    solution: "SELECT name, city\nFROM customers\nORDER BY name, id;",
  },
  {
    id: "customers-in-porto", title: "Customers in Porto", ordered: false,
    task: "Return the `name` of every customer who lives in Porto.",
    hint: "`WHERE` keeps only the rows for which a condition is true. Text stands in single quotes.",
    trap: "Filter by the city, not by names or ids.",
    solution: "SELECT name\nFROM customers\nWHERE city = 'Porto';",
  },
  {
    id: "order-states", title: "Which states exist?", ordered: true,
    task: "Return each `status` that occurs in the orders, once, in the order of the alphabet.",
    hint: "`DISTINCT` after `SELECT` removes rows that are equal.",
    trap: "Read the states from the table. Do not type them.",
    solution: "SELECT DISTINCT status\nFROM orders\nORDER BY status;",
  },
  {
    id: "middle-totals", title: "Between 75 and 150", ordered: false,
    task: "Return the `id` and `total` of every order with a total from 75 to 150. Both ends count.",
    hint: "`BETWEEN low AND high` includes both ends. Two comparisons with `AND` do the same.",
    trap: "Check both ends: 75 and 150 belong to the answer.",
    solution: "SELECT id, total\nFROM orders\nWHERE total BETWEEN 75 AND 150;",
  },
  {
    id: "names-with-an-a", title: "Names with an a", ordered: false,
    task: "Return the `name` of every customer whose name contains the letter a, small or large.",
    hint: "`LIKE '%a%'` finds a small a at any place. `LOWER(name)` turns all letters into small ones first.",
    trap: "A large A at the start counts as well.",
    solution: "SELECT name\nFROM customers\nWHERE LOWER(name) LIKE '%a%';",
  },
  {
    id: "three-newest", title: "The three newest orders", ordered: true,
    task: "Return the `id` and `created_at` of the three newest orders, the newest first. If two are from the same day, the higher id comes first.",
    hint: "Sort first, then take three rows with `LIMIT`.",
    trap: "The highest id is not always the newest order. Sort by the date first.",
    solution: "SELECT id, created_at\nFROM orders\nORDER BY created_at DESC, id DESC\nLIMIT 3;",
  },
  {
    id: "city-or-unknown", title: "A word for the missing city", ordered: false,
    task: "Return the `name` and the city of every customer. Where the city is missing, show the text `unknown`.",
    hint: "`COALESCE(a, b)` gives `a`, or `b` if `a` is `NULL`.",
    trap: "Every customer without a city needs the word, not only one of them.",
    solution: "SELECT name, COALESCE(city, 'unknown') AS city\nFROM customers;",
  },
  {
    id: "not-from-lisbon", title: "Not from Lisbon", ordered: false,
    task: "Return the `name` of every customer who does not live in Lisbon. Customers without a city belong to the answer.",
    hint: "`city <> 'Lisbon'` is not true for `NULL`, so those rows get lost. Add them with a second condition and `OR`.",
    trap: "Check the customers without a city.",
    solution: "SELECT name\nFROM customers\nWHERE city <> 'Lisbon' OR city IS NULL;",
  },
  {
    id: "count-and-sum", title: "Paid orders in one line", ordered: false,
    task: "Return one row with the number of paid orders and the sum of their totals.",
    hint: "`COUNT(*)` counts rows, and `SUM(total)` adds the values. Without `GROUP BY`, you get one row for the whole table.",
    trap: "Only paid orders count.",
    solution: "SELECT COUNT(*) AS orders, SUM(total) AS money\nFROM orders\nWHERE status = 'PAID';",
  },
  {
    id: "orders-per-status", title: "Orders per state", ordered: false,
    task: "Return each `status`, the number of its orders and their largest total.",
    hint: "`GROUP BY status` makes one group for each state. Aggregates such as `COUNT` and `MAX` work on each group.",
    trap: "Let the query find the states. Do not type them.",
    solution: "SELECT status, COUNT(*) AS orders, MAX(total) AS largest\nFROM orders\nGROUP BY status;",
  },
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
  {
    id: "cities-with-two", title: "Cities with several customers", ordered: false,
    task: "Return each `city` with at least two customers, and their number. Leave out the missing city.",
    hint: "`GROUP BY` puts all `NULL` values into one group. Remove them with `WHERE` before the grouping.",
    trap: "Several customers without a city would form a group of their own.",
    solution: "SELECT city, COUNT(*) AS customers\nFROM customers\nWHERE city IS NOT NULL\nGROUP BY city\nHAVING COUNT(*) >= 2;",
  },
  {
    id: "share-of-status", title: "Paid and open side by side", ordered: false,
    task: "Return each customer's `id`, the number of their paid orders and the number of their open orders, in one row. Leave out customers without any order.",
    hint: "`COUNT` ignores `NULL`. `CASE WHEN status = 'PAID' THEN 1 END` gives `NULL` for all other states.",
    trap: "A customer who only has a cancelled order still gets a row, with 0 and 0.",
    solution: "SELECT c.id,\n  COUNT(CASE WHEN o.status = 'PAID' THEN 1 END) AS paid,\n  COUNT(CASE WHEN o.status = 'OPEN' THEN 1 END) AS open\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nGROUP BY c.id;",
  },
  {
    id: "all-with-paid-sum", title: "Every customer with the paid sum", ordered: false,
    task: "Return each customer's `id`, `name` and the sum of their paid orders. Customers without a paid order appear with 0.",
    hint: "The condition on the state belongs into the `ON` part of a `LEFT JOIN`. In `WHERE`, it would remove customers. `SUM` over nothing is `NULL`, so use `COALESCE`.",
    trap: "A customer with only open or cancelled orders must appear with 0.",
    solution: "SELECT c.id, c.name, COALESCE(SUM(o.total), 0) AS paid\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'PAID'\nGROUP BY c.id, c.name;",
  },
  {
    id: "same-city-pairs", title: "Neighbours", ordered: false,
    task: "Return the ids of each pair of customers who live in the same city, as two columns. Each pair appears once, with the lower id first.",
    hint: "Join the table to itself under two names. The condition `a.id < b.id` keeps each pair once and nobody with themselves.",
    trap: "Each pair appears once, and nobody is their own neighbour.",
    solution: "SELECT a.id, b.id AS neighbour\nFROM customers a\nJOIN customers b ON b.city = a.city AND a.id < b.id;",
  },
  {
    id: "above-own-average", title: "Above their own average", ordered: false,
    task: "Return the `id` of every order whose total is above the average of the same customer's orders. Leave out orders without a customer.",
    hint: "The subquery may use a column of the outer query: `WHERE i.customer_id = o.customer_id`.",
    trap: "Compare with the average of this customer, not of all orders.",
    solution: "SELECT o.id\nFROM orders o\nWHERE o.total > (\n  SELECT AVG(i.total) FROM orders i WHERE i.customer_id = o.customer_id\n);",
  },
  {
    id: "size-classes", title: "Small, medium, large", ordered: false,
    task: "Sort the orders into classes: `small` below 80, `medium` from 80 to 150, `large` above 150. Return each class and the number of its orders.",
    hint: "Build the class with `CASE` in a `WITH` query. Then group by it outside.",
    trap: "Check the borders: 80 and 150 are both medium.",
    solution: "WITH sized AS (\n  SELECT CASE\n      WHEN total < 80 THEN 'small'\n      WHEN total <= 150 THEN 'medium'\n      ELSE 'large'\n    END AS size\n  FROM orders\n)\nSELECT size, COUNT(*) AS orders\nFROM sized\nGROUP BY size;",
  },
  {
    id: "running-total", title: "Paid money, day by day", ordered: true,
    task: "Return the `id`, the `total` and the running sum of all paid orders, from the oldest to the newest. On the same day, the lower id comes first. The running sum adds up all paid orders up to and including this one.",
    hint: "A subquery after `SELECT` can add up the paid orders that came earlier, or on the same day with an id that is not higher. In PostgreSQL, `SUM(total) OVER (ORDER BY created_at, id)` does the same. This lab does not know that form.",
    trap: "Two orders from the same day must not get the same sum. Compare the ids there.",
    solution: "SELECT o.id, o.total,\n  (SELECT SUM(i.total) FROM orders i\n   WHERE i.status = 'PAID'\n     AND (i.created_at < o.created_at\n       OR (i.created_at = o.created_at AND i.id <= o.id))) AS so_far\nFROM orders o\nWHERE o.status = 'PAID'\nORDER BY o.created_at, o.id;",
  },
  {
    id: "two-largest-each", title: "The two largest per customer", ordered: false,
    task: "Return `customer_id`, `id` and `total` of the two largest orders of each customer. If totals are equal, the lower id wins. Leave out orders without a customer.",
    hint: "Number the orders of each customer with `ROW_NUMBER`, the largest first. Then keep the numbers 1 and 2 in an outer query.",
    trap: "A customer with one order appears once. With equal totals, the lower id wins.",
    solution: "WITH ranked AS (\n  SELECT customer_id, id, total,\n    ROW_NUMBER() OVER (\n      PARTITION BY customer_id\n      ORDER BY total DESC, id\n    ) AS place\n  FROM orders\n  WHERE customer_id IS NOT NULL\n)\nSELECT customer_id, id, total\nFROM ranked\nWHERE place <= 2;",
  },
  {
    id: "since-the-last", title: "Larger than the one before", ordered: false,
    task: "Return the `id` of every order that is larger than the order just before it. The order goes by `created_at`, then by `id`, over all orders.",
    hint: "Number all orders with `ROW_NUMBER` in a `WITH` query. Then join it to itself: number 5 meets number 4. In PostgreSQL, `LAG` does the same in one step. This lab does not know it.",
    trap: "Sort by the date first and then by the id. The first order has none before it.",
    solution: "WITH steps AS (\n  SELECT id, total,\n    ROW_NUMBER() OVER (ORDER BY created_at, id) AS place\n  FROM orders\n)\nSELECT later.id\nFROM steps later\nJOIN steps earlier ON earlier.place = later.place - 1\nWHERE later.total > earlier.total;",
  },
  {
    id: "best-customer-of-city", title: "The best customer of each city", ordered: false,
    task: "For each city, return the `city`, the `name` of the customer with the largest sum of paid orders, and this sum. If two are equal, the lower id wins. Leave out customers without a city and those without a paid order.",
    hint: "Two steps with `WITH`: first the sum for each customer, then a rank inside each city.",
    trap: "Two customers can share a name, so group by the id. A city can have several customers.",
    solution: "WITH sums AS (\n  SELECT c.id, c.name, c.city, SUM(o.total) AS paid\n  FROM customers c\n  JOIN orders o ON o.customer_id = c.id\n  WHERE o.status = 'PAID' AND c.city IS NOT NULL\n  GROUP BY c.id, c.name, c.city\n), ranked AS (\n  SELECT city, name, paid,\n    ROW_NUMBER() OVER (PARTITION BY city ORDER BY paid DESC, id) AS place\n  FROM sums\n)\nSELECT city, name, paid\nFROM ranked\nWHERE place = 1;",
  },
];
