import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";
import { sqlBasics, sqlDeeper } from "./more/sql";
import { sqlDetail } from "./detail/sql";
import { sqlFirstDetail } from "./detail/sql-first";

export const sql: Track = {
  id: "sql",
  title: "SQL",
  description: "Joins, grouping, indexes and locks: the database knowledge that backend work and interviews both lean on.",
  lessons: [
    ...sqlFirstDetail,
    ...sqlBasics,
    {
      slug: "joins-without-guessing",
      title: "Joins without guessing",
      summary: "Understand what a join produces, when rows vanish or multiply, and how to find rows with no match.",
      level: "beginner",
      minutes: 8,
      body: [
        text("A join pairs rows from two tables using a condition. Picture every row on the left being held up against every row on the right. Pairs that satisfy the condition go into the result."),
        text("The examples use a `customers` table and an `orders` table, where `orders.customer_id` points at a customer."),
        code("Customers with their orders", `
SELECT c.name, o.total
FROM customers c
JOIN orders o ON o.customer_id = c.id;`),
        text("A customer with three orders appears three times. A customer with none does not appear at all. Both facts surprise people when they start adding things up."),
        heading("Keeping rows with no match"),
        text("A `LEFT JOIN` keeps every row from the left table. Where there is no match, the columns from the right table are `NULL`. That gives you a neat way to find what is missing."),
        code("Customers who never ordered", `
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`),
        heading("The filter that undoes a left join"),
        text("Suppose you want every customer, plus their large orders if they have any. Putting the condition in `WHERE` removes customers with no orders, because `NULL > 100` is not true. The condition belongs in `ON`."),
        code("Condition in the right place", `
SELECT c.name, o.total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.total > 100;`),
        note("If a total looks too large, check for a join that multiplies rows. Joining orders to both payments and shipments repeats each payment once per shipment."),
      ],
      check: {
        question: "Ana has no orders. Which query still lists Ana?",
        options: ["JOIN orders ON the customer id", "LEFT JOIN orders, with WHERE o.total > 0", "LEFT JOIN orders, with the total condition inside ON", "None of them"],
        answer: 2,
        why: "The left join keeps Ana with NULL order columns, and no later WHERE removes that row.",
      },
    },
    {
      slug: "grouping-and-window-functions",
      title: "Grouping and window functions",
      summary: "Summarise rows with GROUP BY, filter groups with HAVING, and rank rows with window functions without losing detail.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("`GROUP BY` folds many rows into one row per group. After that, you can only select the grouping columns and calculations over each group."),
        code("Customers who spent over 200", `
SELECT customer_id, COUNT(*) AS orders, SUM(total) AS spent
FROM orders
WHERE status = 'PAID'
GROUP BY customer_id
HAVING SUM(total) > 200;`),
        text("`WHERE` removes rows before grouping. `HAVING` removes groups afterwards. A condition on a sum or a count has to go in `HAVING`, because the sum does not exist earlier."),
        heading("Keeping the detail"),
        text("Sometimes you want a calculation over a group and the individual rows as well. A window function adds the calculation as a new column and folds nothing."),
        code("Each customer's most recent order", `
SELECT customer_id, id, total
FROM (
  SELECT o.*, ROW_NUMBER() OVER (
    PARTITION BY customer_id ORDER BY created_at DESC, id DESC
  ) AS position
  FROM orders o
) ranked
WHERE position = 1;`),
        text("`PARTITION BY` restarts the numbering for each customer. `ORDER BY` decides who is first. The outer query is needed because `WHERE` runs before window functions are calculated."),
        list(
          "`ROW_NUMBER` gives 1, 2, 3 even when values tie.",
          "`RANK` gives tied rows the same number and then skips: 1, 1, 3.",
          "`DENSE_RANK` gives tied rows the same number and does not skip: 1, 1, 2.",
        ),
        note("For \"the second highest salary\", ask what should happen with ties. If two people share the top salary, `DENSE_RANK` finds the next distinct amount and `ROW_NUMBER` does not."),
      ],
      check: {
        question: "Three products sell 50, 50 and 40 units. Which function gives the third one the number 2?",
        options: ["ROW_NUMBER", "RANK", "DENSE_RANK", "COUNT"],
        answer: 2,
        why: "DENSE_RANK gives both ties a 1 and continues with 2. RANK would skip to 3, and so would ROW_NUMBER.",
      },
    },
    {
      slug: "subqueries-and-ctes",
      title: "Subqueries and CTEs",
      summary: "Put one query inside another, name the steps with WITH, and choose between IN, EXISTS and a join.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Some questions need an answer before they can be asked. To find orders above the average, you first need the average. A subquery supplies it."),
        code("Orders above the average", `
SELECT id, total
FROM orders
WHERE total > (SELECT AVG(total) FROM orders);`),
        text("A subquery used as a single value must return one row and one column. If it returns more rows, the database reports an error. If it returns none, the value is `NULL`."),
        heading("Is there a match?"),
        text("`EXISTS` asks whether the inner query finds anything. The inner query may refer to the row outside, and is then called correlated."),
        code("Customers with at least one large order", `
SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.total > 100
);`),
        text("A join would answer this too, but a customer with three large orders would appear three times. `EXISTS` never multiplies rows, so it says what you mean."),
        heading("The trap in NOT IN"),
        text("`NOT IN` finds nothing at all if the inner query returns a single `NULL`, because comparing with an unknown value is itself unknown. `NOT EXISTS` does not have this problem. Prefer it for \"has none\" questions."),
        heading("Name the steps"),
        text("Nested queries are read from the inside out, which soon becomes hard. `WITH` gives each step a name, so the query reads from top to bottom. Such a step is called a common table expression, or CTE."),
        code("Two steps with names", `
WITH spent AS (
  SELECT customer_id, SUM(total) AS amount
  FROM orders
  WHERE status = 'PAID'
  GROUP BY customer_id
)
SELECT c.name, s.amount
FROM spent s
JOIN customers c ON c.id = s.customer_id
WHERE s.amount > (SELECT AVG(amount) FROM spent)
ORDER BY s.amount DESC;`),
        text("The name `spent` is used twice and written once. While you develop the query, you can also run each step alone and look at its rows."),
        note("Do not assume that one form is faster. Databases often turn `IN`, `EXISTS` and a join into the same plan. Write the clearest one, then check with `EXPLAIN` if it is slow."),
      ],
      check: {
        question: "`SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)` returns no rows, although some customers never ordered. Why?",
        options: ["`NOT IN` works only with numbers", "An order has a `NULL` customer_id", "The orders table is empty", "The query needs `DISTINCT`"],
        answer: 1,
        why: "One NULL in the list makes every NOT IN comparison unknown, so no row passes. NOT EXISTS gives the expected answer.",
      },
    },
    {
      slug: "indexes-and-slow-queries",
      title: "Indexes and slow queries",
      summary: "Learn how an index speeds up a query, why column order matters, and what stops the database from using one.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Without an index, finding one customer's orders means reading the whole table. An index is a sorted copy of chosen columns with a pointer back to each row. The database can jump to the right place, much as you would in a dictionary."),
        code("One index for a common question", `
CREATE INDEX idx_orders_customer_date
  ON orders (customer_id, created_at);`),
        heading("Order matters"),
        text("This index is sorted by customer first, and by date within each customer. It helps with questions about a customer, and with questions about a customer and a date range. It is little help for a date range alone, because matching dates are scattered across every customer."),
        text("A useful rule: put columns compared with `=` first, then the column used for a range or for sorting."),
        heading("What gets in the way"),
        list(
          "A function around the column. `WHERE lower(email) = ?` cannot use a plain index on `email`. Index the expression, or store the value in lower case.",
          "A wildcard at the start. `LIKE '%son'` gives no starting point, while `LIKE 'son%'` can.",
          "A condition that matches most rows. Reading the table directly is cheaper, so the database rightly ignores the index.",
        ),
        heading("Look, do not guess"),
        text("Ask the database how it plans to run a query. In PostgreSQL, `EXPLAIN ANALYZE` runs it and reports what happened. Look for a sequential scan over a large table that returns only a few rows."),
        code("PostgreSQL", `
EXPLAIN ANALYZE
SELECT * FROM orders
WHERE customer_id = 42 AND created_at >= DATE '2026-01-01';`),
        note("Indexes are not free. Every insert, and many updates, must maintain each one. Remove those that no query uses."),
      ],
      check: {
        question: "An index covers (customer_id, created_at). Which query benefits least?",
        options: ["All orders for customer 42", "Orders for customer 42 since January", "All orders since January, for every customer", "The latest order for customer 42"],
        answer: 2,
        why: "The index is sorted by customer first, so rows from one date range are spread all over it.",
      },
    },
    {
      slug: "isolation-and-locks",
      title: "Isolation and locks",
      summary: "See how two correct transactions can produce a wrong result together, and three ways to prevent it.",
      level: "advanced",
      minutes: 9,
      body: [
        text("One seat is left. Two people press \"book\" at the same moment. Each request reads that a seat is free, and each one books it. Both transactions were correct on their own. The problem is what happened between the read and the write."),
        code("Both transactions do this at once", `
SELECT seats_left FROM shows WHERE id = 7;          -- both see 1
UPDATE shows SET seats_left = 0 WHERE id = 7;       -- both succeed`),
        heading("Fix one: decide inside the update"),
        text("Put the condition in the write itself. The database lets only one transaction change the row at a time, so the second finds no seat and updates zero rows. Check the number of rows changed."),
        code("The simplest answer", `
UPDATE shows SET seats_left = seats_left - 1
WHERE id = 7 AND seats_left > 0;`),
        heading("Fix two: lock the row first"),
        text("When the decision is too complex for one statement, use `SELECT ... FOR UPDATE`. Anyone else asking for the same lock waits until you commit. Keep the transaction short, and always lock rows in the same order so that two transactions cannot wait for each other forever."),
        heading("Fix three: check a version"),
        text("Add a `version` column. Read it, and require it to be unchanged when you write. If someone else got there first, nothing is updated and you start again. JPA does this for you with `@Version`. It works best when conflicts are rare."),
        heading("Isolation levels"),
        text("The level controls what a transaction can see of others. `READ COMMITTED`, the default in PostgreSQL and Oracle, shows only committed data, but two reads in one transaction may differ. `REPEATABLE READ` keeps your view steady. `SERIALIZABLE` behaves as if transactions ran one at a time, and may ask you to retry."),
        note("The default level does not prevent the double booking above. Raising the level or locking is your decision, not something the database does for you."),
      ],
      check: {
        question: "An UPDATE with a condition on seats_left changes zero rows. What does it mean?",
        options: ["The database is down", "There was no seat left, so the booking should be refused", "The update will be applied later", "The table has no index"],
        answer: 1,
        why: "The condition did not match, so nothing was booked. The application must check the row count and tell the user.",
      },
    },
    ...sqlDeeper,
    ...sqlDetail,
  ],
  questions: [
    { id: "sql-1", question: "In what order does a SELECT statement logically run?", answer: ["`FROM` and joins first, then `WHERE`, `GROUP BY`, `HAVING`, `SELECT` with its window functions, then `ORDER BY` and finally `LIMIT`.", "This explains two common errors: an alias from `SELECT` is not available in `WHERE`, and a window function cannot be filtered without an outer query."], followUp: "Why can `ORDER BY` use an alias when `WHERE` cannot?" },
    { id: "sql-2", question: "What is the difference between `UNION` and `UNION ALL`?", answer: ["`UNION` removes duplicate rows from the combined result, which needs extra work to find them. `UNION ALL` keeps everything.", "Use `UNION ALL` unless you need duplicates removed. It is faster, and it does not hide rows that happen to be identical."], followUp: "How do the two queries' columns have to line up?" },
    { id: "sql-3", question: "How does `NULL` behave in comparisons?", answer: ["Any comparison with `NULL` gives unknown, not true or false, so `x = NULL` never matches. Use `IS NULL`.", "The nastiest case is `NOT IN` with a list that contains a `NULL`: it returns no rows at all. `NOT EXISTS` avoids the problem."], followUp: "What does `COUNT(column)` do with nulls, compared with `COUNT(*)`?" },
    { id: "sql-4", question: "What is normalisation, and when would you go against it?", answer: ["Store each fact in one place, so that an update cannot leave two copies disagreeing. A customer's address belongs in the customers table, not on every order.", "Copy data on purpose when you need a snapshot or a faster read. The address an order was shipped to is a real example: it should not change when the customer moves."], followUp: "How would you keep a copied total correct?" },
    { id: "sql-5", question: "Why is `OFFSET` slow for deep pages, and what is the alternative?", answer: ["The database still has to read and discard every skipped row, so page 5,000 costs far more than page 1. Rows can also shift between pages as data changes.", "Remember the last row seen and ask for what follows it, for example `WHERE id > 1200 ORDER BY id LIMIT 20`. With an index, every page costs about the same. You give up jumping to an arbitrary page."], followUp: "How does this work when you sort by a column with duplicate values?" },
    { id: "sql-6", question: "What is a deadlock, and how do you prevent one?", answer: ["Two transactions each hold a lock that the other needs, so neither can move. The database notices and cancels one of them.", "Take locks in the same order everywhere, keep transactions short, and be ready to retry the one that was cancelled."], followUp: "Two transfers run in opposite directions between the same accounts. How do you order the locks?" },
    { id: "sql-7", question: "How would you delete duplicate rows but keep one of each?", answer: ["Number the rows within each set of duplicates using `ROW_NUMBER` partitioned by the columns that should be unique, then delete those numbered above 1.", "Afterwards, add a unique constraint. Without it the duplicates will come back."], followUp: "How would you do this on a very large table without blocking other users?" },
    { id: "sql-8", question: "When would you choose a document database over a relational one?", answer: ["When data is read and written as whole documents, its shape varies a lot, and you rarely need to combine it with other data.", "Relational databases are the safer default. They handle relationships and transactions well, and PostgreSQL can also store and index JSON for the parts that vary."], followUp: "What becomes harder when there are no joins?" },
    { id: "sql-9", question: "What is the difference between `IN`, `EXISTS` and a join when you filter rows?", answer: ["All three can answer \"customers who have orders\". A join repeats a customer for each order, so it needs `DISTINCT`. `IN` and `EXISTS` do not multiply rows.", "For the opposite question, use `NOT EXISTS`. `NOT IN` returns nothing if the list contains a `NULL`. Speed is often the same, because the database may choose one plan for all of them."], followUp: "When would you still prefer the join?" },
    { id: "sql-10", question: "What does ACID stand for?", answer: ["Atomicity: all steps of a transaction happen, or none do. Consistency: the rules of the database hold before and after. Isolation: transactions running together do not disturb each other, to the level you choose. Durability: once committed, data survives a crash.", "Isolation is the one that is adjustable, and the source of most surprises."], followUp: "Which of the four does a unique constraint help with?" },
    { id: "sql-11", question: "An ORM makes one query for a list and then one more for each row. How do you notice and fix it?", answer: ["This is the N+1 problem. You notice it by counting queries per request, in a log or a trace: many equal queries that differ only in the id.", "Load the related rows together, with a join or with one second query for all ids. In JPA, use a fetch join or an entity graph for that use case, and do not make every relation eager."], followUp: "What goes wrong when a fetch join is combined with paging?" },
    { id: "sql-12", question: "How do you add a column to a large table without stopping the application?", answer: ["Add it so that existing code still works, which means allowing `NULL` or giving a constant default. Then let the new version write it, fill old rows in small batches, and add the `NOT NULL` rule at the end.", "Check how your database locks the table for each step. Even a quick change can block everyone while it waits behind a long query, so set a lock timeout."], followUp: "How would you rename a column in the same way?" },
  ],
};
