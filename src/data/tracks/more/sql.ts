import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const sqlBasics: Lesson[] = [
  {
    slug: "tables-types-and-keys",
    title: "Tables, types and keys",
    summary: "Create tables that refuse bad data, choose column types, and add, change and delete rows without accidents.",
    level: "beginner",
    minutes: 8,
    body: [
      text("A relational database keeps data in tables. Each row is one thing, and each column is one fact about it. SQL is the language for describing and asking. You say what you want, and the database decides how to get it."),
      code("Two linked tables", `
CREATE TABLE customer (
  id     BIGINT PRIMARY KEY,
  name   VARCHAR(100) NOT NULL,
  email  VARCHAR(200) UNIQUE
);
CREATE TABLE orders (
  id           BIGINT PRIMARY KEY,
  customer_id  BIGINT NOT NULL REFERENCES customer (id),
  status       VARCHAR(20) NOT NULL CHECK (status IN ('NEW', 'PAID', 'SENT')),
  total        DECIMAL(10, 2) NOT NULL,
  created_at   TIMESTAMP NOT NULL
);`),
      heading("Rules that protect data"),
      list(
        "Primary key: identifies a row. It is unique and never empty.",
        "Foreign key: must point at an existing row in another table. An order cannot belong to a customer who does not exist.",
        "`UNIQUE`, `NOT NULL` and `CHECK`: refuse doubles, gaps and values that make no sense.",
      ),
      heading("Types"),
      list(
        "Text: `VARCHAR(n)` for most things, `CHAR(n)` for codes of a fixed length, `TEXT` for long pieces.",
        "Whole numbers: `INTEGER` and `BIGINT`. Exact decimals: `DECIMAL(10, 2)`, which is right for money.",
        "`REAL` and `DOUBLE PRECISION` store approximate values, for measurements.",
        "`DATE`, `TIME` and `TIMESTAMP`. Store moments in UTC, and convert them when you show them.",
      ),
      heading("One fact in one place"),
      text("If every order repeats the customer's address, a move means changing many rows, and one will be missed. Splitting data so that each fact is stored once is called normalization. Start normalized. Repeat data on purpose only when a measured query needs it."),
      heading("Changing data"),
      code("Insert, update, delete", `
INSERT INTO customer (id, name, email) VALUES (1, 'Asha', 'asha@example.com');
UPDATE orders SET status = 'SENT' WHERE id = 42;
DELETE FROM orders WHERE id = 42;`),
      note("Without a `WHERE`, an `UPDATE` or `DELETE` touches every row. Run the same condition in a `SELECT` first, and work inside a transaction so that you can roll back."),
    ],
    check: {
      question: "What does a foreign key guarantee?",
      options: ["The column is unique", "The value exists in the other table", "The query is fast", "The column is encrypted"],
      answer: 1,
      why: "The database refuses a value that does not point at an existing row.",
    },
  },
  {
    slug: "asking-a-table-questions",
    title: "Asking a table questions",
    summary: "Pick columns and rows, sort and group them, and learn why an unknown value behaves differently from an empty one.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Most database work is asking questions. One statement, `SELECT`, answers nearly all of them."),
      code("Every clause in one query", `
SELECT   status, COUNT(*) AS orders, SUM(total) AS revenue
FROM     orders
WHERE    created_at >= DATE '2026-01-01'
GROUP BY status
HAVING   COUNT(*) > 10
ORDER BY revenue DESC;`),
      heading("The order in which it works"),
      steps(
        "`FROM` finds the tables.",
        "`WHERE` keeps the rows that match.",
        "`GROUP BY` forms groups.",
        "`HAVING` keeps the groups that match.",
        "`SELECT` calculates the columns.",
        "`ORDER BY` sorts the result.",
      ),
      text("This explains two common errors. `WHERE` cannot use `COUNT(*)`, because groups do not exist yet. It also cannot use the name `revenue`, which is given later. Without `ORDER BY`, the order of rows is not promised, even if it looked right yesterday."),
      heading("Conditions"),
      list(
        "`=`, `<>`, `<` and `>=` compare. `BETWEEN 10 AND 20` includes both ends.",
        "`status IN ('NEW', 'PAID')` matches any item of the list.",
        "`name LIKE 'As%'` matches a pattern: `%` is any text, and `_` is one character.",
        "`AND` binds more tightly than `OR`. Use brackets whenever you mix them.",
      ),
      text("For a whole month, avoid `BETWEEN` with times. Write `created_at >= '2026-03-01' AND created_at < '2026-04-01'`, so that the last evening is not lost."),
      heading("NULL means unknown"),
      text("`NULL` is not zero and not empty text. Comparing anything with an unknown value gives unknown, so `email = NULL` matches nothing. Write `email IS NULL`. The condition `city <> 'Pune'` also leaves out rows without a city."),
      text("`COUNT(*)` counts rows, and `COUNT(email)` counts only known emails. `SUM` and `AVG` skip `NULL`. `COALESCE(phone, 'none')` replaces an unknown value."),
      heading("Remove doubles"),
      text("`SELECT DISTINCT city` shows each city once. If doubles surprise you, look for a missing join condition before you hide them with `DISTINCT`."),
      note("The site's SQL lab runs these queries on a small practice database, right in your browser."),
    ],
    check: {
      question: "How do you find customers without an email address?",
      options: ["`WHERE email = NULL`", "`WHERE email IS NULL`", "`WHERE email = ''`", "`WHERE NOT email`"],
      answer: 1,
      why: "A comparison with `NULL` is never true. `IS NULL` asks the question directly.",
    },
  },
  {
    slug: "sets-functions-and-case",
    title: "Sets, functions and CASE",
    summary: "Combine results, join a table to itself, work with text, numbers and dates, and put if-then logic into a query.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Reports rarely want raw columns. They want full names, months, totals by category and two lists put together."),
      heading("Combining whole results"),
      list(
        "`UNION` puts two results under each other and removes doubles. `UNION ALL` keeps them and is quicker.",
        "`INTERSECT` keeps rows that appear in both results.",
        "`EXCEPT` keeps rows of the first result that are missing from the second.",
      ),
      text("Both sides need the same number of columns with matching types. One `ORDER BY` at the very end sorts the whole."),
      heading("A table joined to itself"),
      code("Each employee with their manager", `
SELECT e.name, m.name AS manager
FROM employee e
LEFT JOIN employee m ON m.id = e.manager_id;`),
      text("A join without a condition pairs every row with every other. This is a cross join. It is useful to create all combinations, such as every day with every shop, and disastrous by accident."),
      heading("Subqueries"),
      text("A query can stand inside another one. If it gives one value, use it like a number. If it gives a list, use `IN`. If it refers to the outer row, it is correlated and works as if it ran once per row."),
      code("Orders above the average", `
SELECT id, total FROM orders
WHERE total > (SELECT AVG(total) FROM orders);`),
      heading("Everyday functions"),
      text("Names differ a little between databases. These run on PostgreSQL."),
      code("Text, numbers and dates", `
SELECT UPPER(name), LENGTH(name), SUBSTRING(name FROM 1 FOR 3),
       first_name || ' ' || last_name       AS full_name,
       ROUND(total, 1), CEIL(total), MOD(id, 10),
       CAST('2026-03-01' AS DATE)           AS day,
       EXTRACT(YEAR FROM created_at)        AS year,
       DATE_TRUNC('month', created_at)      AS month,
       created_at + INTERVAL '7 days'       AS due
FROM orders_with_names;`),
      heading("If, then, else"),
      code("Several totals in one pass", `
SELECT customer_id,
       SUM(CASE WHEN status = 'PAID' THEN total ELSE 0 END) AS paid,
       SUM(CASE WHEN status = 'NEW'  THEN total ELSE 0 END) AS open
FROM orders
GROUP BY customer_id;`),
      text("`CASE` takes the first condition that is true. Without an `ELSE`, the result is `NULL`. To avoid dividing by zero, write `total / NULLIF(count, 0)`."),
      heading("Views"),
      text("A view is a stored query with a name. It can hide private columns or a difficult join. An ordinary view stores no data. A materialized view does, and it must be refreshed."),
    ],
    check: {
      question: "You know that two results cannot overlap. Which operator combines them with the least work?",
      options: ["`UNION`", "`UNION ALL`", "`INTERSECT`", "`EXCEPT`"],
      answer: 1,
      why: "`UNION` must look for doubles. `UNION ALL` simply appends.",
    },
  },
];

export const sqlDeeper: Lesson[] = [
  {
    slug: "inside-an-index",
    title: "Inside an index",
    summary: "See how a B-tree finds one row among millions, why column order matters, and which conditions cannot use it.",
    level: "advanced",
    minutes: 10,
    body: [
      text("An index is a separate, sorted copy of some columns, with pointers to the full rows. Knowing its shape lets you predict which queries it can help."),
      heading("The shape"),
      text("The entries stand in order in small blocks called leaf nodes, and each block is linked to its neighbours. Above them sits a tree whose upper blocks say which lower block to open. One block points at hundreds of others, so four or five steps are enough for many millions of rows. The tree stays balanced, so every search has the same length."),
      text("A lookup has three parts: walk down the tree, follow the leaf blocks while entries match, and fetch each row from the table. The first is always cheap. The other two grow with the number of matches, and this is how a query can use an index and still be slow."),
      heading("Several columns"),
      text("An index on `(customer_id, created_at)` is sorted by customer, and by date within each customer. Analogy: a phone book is sorted by surname and then first name. It is useless if you know only the first name."),
      list(
        "It helps for `customer_id = 7`.",
        "It helps even more for `customer_id = 7 AND created_at >= '2026-03-01'`.",
        "It does little for `created_at >= '2026-03-01'` alone.",
      ),
      text("Put columns that you compare with `=` first and the range column after them. The range decides how much of the index is read. A column after the range can still filter entries, but it no longer narrows the part that is read."),
      heading("Conditions that hide the column"),
      text("The index stores `email`, not the result of a function on it. The same goes for sums and hidden type conversions."),
      code("Three rewrites", `
-- cannot use an index on email            -- index the expression instead
WHERE LOWER(email) = 'a@b.com'             CREATE INDEX ON customer (LOWER(email));

-- a function on the column                -- a range on the plain column
WHERE DATE(created_at) = '2026-03-01'      WHERE created_at >= '2026-03-01'
                                             AND created_at <  '2026-03-02'

-- text column compared with a number      -- same types
WHERE postcode = 411001                    WHERE postcode = '411001'`),
      text("`LIKE 'As%'` can use a suitable index, because the start is known. `LIKE '%sha'` cannot."),
      heading("Bind parameters"),
      text("Send values separately from the query text. This stops SQL injection, and the database can reuse its plan. The rare drawback is a value with very uneven spread. If 98 percent of orders are `DONE`, the best plan for `DONE` differs from the best one for `NEW`."),
      heading("Smaller and richer indexes"),
      list(
        "A partial index covers only some rows: `CREATE INDEX ON orders (created_at) WHERE status = 'NEW'`.",
        "If the index holds every column that the query needs, the table is not visited at all. This is an index-only scan.",
        "Some databases can store a whole table inside its primary key index. Rows are then found in one step, but every other index becomes a little slower.",
      ),
      note("One index with two columns usually beats two indexes with one column each. The database can combine two, but it has more work to do."),
    ],
    check: {
      question: "Queries use `status = ?` and `created_at > ?`. Which index order is best?",
      options: ["`(created_at, status)`", "`(status, created_at)`", "The order makes no difference", "Two separate indexes"],
      answer: 1,
      why: "With the equality first, the matching entries stand together and in date order, so only that stretch is read.",
    },
  },
  {
    slug: "how-joins-and-sorting-run",
    title: "How joins and sorting run",
    summary: "Compare nested loop, hash and merge joins, let an index do the sorting, and page through long lists quickly.",
    level: "advanced",
    minutes: 9,
    body: [
      text("You write one join, but the database can carry it out in three ways. Knowing them turns an execution plan into something you can read."),
      heading("Three ways to join"),
      list(
        "Nested loops: for each row on one side, look up matches on the other. Excellent for few rows with an index on the join column. Terrible for many.",
        "Hash join: load the smaller side into a hash table in memory, then read the larger side once. Good for large sets. It works only for equality. An index on the join column does not help it, but one on the other conditions does.",
        "Merge join: sort both sides, then walk through them together. Good when both are already sorted.",
      ),
      text("An object-relational mapper can run nested loops without your noticing: one query for the orders, and then one more for each customer. Ask for the join, and both sides arrive together."),
      heading("Let the index sort"),
      text("Sorting needs all rows before it can return the first. An index is already sorted. If it covers the `WHERE` and the `ORDER BY`, the database can start answering at once. It can also read an index backwards, so a mixed order such as `a ASC, b DESC` is the only case that needs an index defined that way."),
      code("The index delivers the order", `
CREATE INDEX orders_recent ON orders (customer_id, created_at DESC, id DESC);

SELECT id, total FROM orders
WHERE customer_id = 7
ORDER BY created_at DESC, id DESC
FETCH FIRST 20 ROWS ONLY;`),
      text("Grouping gains in the same way. If rows arrive in the order of the group, each group can be finished before the next begins."),
      heading("The next page"),
      text("`OFFSET 10000` makes the database count past 10,000 rows and throw them away, so each page is slower than the last. New rows also shift the pages, and readers see an item twice. Remember the last row shown and continue after it."),
      code("Continue where the page ended", `
SELECT id, total, created_at FROM orders
WHERE customer_id = 7
  AND (created_at, id) < (TIMESTAMP '2026-03-01 10:15:00', 981)
ORDER BY created_at DESC, id DESC
FETCH FIRST 20 ROWS ONLY;`),
      text("The unique `id` settles ties between equal times. The price is that readers cannot jump straight to page 57."),
      heading("Reading a plan"),
      text("`EXPLAIN ANALYZE` in PostgreSQL shows the steps with estimated and real numbers. It really runs the statement, so be careful with updates."),
      steps(
        "Find the step that takes most of the time.",
        "Compare estimated with real rows. A large gap points at old statistics, so run `ANALYZE`.",
        "Look for filters that throw away many rows. Those columns may belong in the index.",
        "Look for sorts and loops that run thousands of times.",
      ),
      note("A sequential scan is not a mistake in itself. If a query needs a third of the table, reading all of it is the quickest way."),
    ],
    check: {
      question: "Why does `OFFSET 100000` get slow?",
      options: ["The network is slow", "The database must produce and discard all earlier rows", "It locks the table", "It disables the cache"],
      answer: 1,
      why: "Skipped rows still have to be found. Continuing after the last seen key avoids that.",
    },
  },
  {
    slug: "the-cost-of-writing",
    title: "The cost of writing",
    summary: "Learn what each index costs on insert, update and delete, and how data volume and load change response times.",
    level: "advanced",
    minutes: 7,
    body: [
      text("Indexes make reading quicker and writing slower. Every change to a table must also be made in its indexes."),
      heading("Three kinds of change"),
      list(
        "Insert: the new row goes anywhere with space, but each index needs an entry in exactly the right place. The first index on a table is the largest jump in cost, and every further one adds more.",
        "Delete: the row must be found first, so a good index helps. Then its entry leaves each index.",
        "Update: only indexes that contain a changed column need work in principle. Update the columns that changed and not the whole row. Many mapping libraries write all columns by default.",
      ),
      text("For a large import, it is often quicker to load the data first and create the indexes afterwards. In PostgreSQL, `CREATE INDEX CONCURRENTLY` builds an index without stopping writes."),
      heading("Remove what nobody uses"),
      text("Databases count how often each index is used. An index that was not used for months, including the month end, only costs. Check replicas too, since queries may run there. Keep those that enforce uniqueness."),
      heading("It was fast on my computer"),
      text("A query on 1,000 rows is fast with any plan. With ten million, a good index makes hardly any difference and a poor one becomes unusable. Test with a realistic amount of data and a realistic spread of values."),
      text("Load matters as well. Twenty people running the same query compete for processor and disk. A query that reads few blocks keeps its speed under load, and one that reads many slows everyone. More servers raise the number of queries per second. They do not make a single slow query faster."),
      heading("Work in batches"),
      text("Deleting a million rows at once holds locks and fills logs. Delete a few thousand at a time and commit between batches."),
      code("A gentle clean-up, repeated until nothing is left", `
DELETE FROM event
WHERE id IN (SELECT id FROM event
             WHERE created_at < DATE '2025-01-01'
             ORDER BY id LIMIT 5000);`),
      note("Ask developers to think about indexes, not only administrators. The right index depends on how the application searches, and the developers know that best."),
    ],
    check: {
      question: "What does a further index on a busy table always do?",
      options: ["Speeds up every query", "Makes inserts slower", "Reduces disk use", "Prevents locks"],
      answer: 1,
      why: "Each inserted row needs an entry in every index, whether or not a query ever uses it.",
    },
  },
];
