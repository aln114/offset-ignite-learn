import type { ExerciseSet } from "../types";

export const sql: ExerciseSet = {
  "building-and-changing-tables": [
    {
      task: "Create a table `loan` for borrowed books. Each loan belongs to one member and one book and may still be open.",
      answer: "Columns `id`, `member_id` and `book_id` with references, `lent_on date not null default current_date`, and `returned_on date`, which may be empty. A check says `returned_on >= lent_on`.",
    },
    {
      task: "`delete from member where id = 7` fails. Give two reasons to keep it that way, and two ways to go on.",
      answer: "Loans of that member still exist, and their history would lose its owner. Set the status to \"past\", or delete or anonymise the loans first and on purpose.",
    },
  ],
  "filters-text-and-dates": [
    {
      task: "Find members who joined in March of any year and whose last name has an \"e\" in second place.",
      answer: "`where extract(month from joined) = 3 and last_name like '_e%'`.",
    },
    {
      task: "From 'asha@example.com', get the part after the @.",
      answer: "`substring(email from position('@' in email) + 1)`. Check before that an @ exists, or the whole text comes back.",
    },
    {
      task: "List the loans from yesterday, although `lent_at` also holds the time.",
      answer: "`where lent_at >= current_date - 1 and lent_at < current_date`.",
    },
  ],
  "joins-sets-and-groups-in-detail": [
    {
      task: "List all pairs of members from the same city, each pair once.",
      answer: "`select a.last_name, b.last_name from member a join member b on a.city = b.city and a.id < b.id`.",
    },
    {
      task: "Which books have never been borrowed? Write it with `except` and with a left join.",
      answer: "`select id from book except select book_id from loan`. Or `select b.id from book b left join loan l on l.book_id = b.id where l.id is null`.",
    },
    {
      task: "Show how many books were lent per year, only for years with more than 100.",
      answer: "`select extract(year from lent_on) as y, count(*) from loan group by 1 having count(*) > 100 order by y`.",
    },
  ],
  "subqueries-and-case-in-detail": [
    {
      task: "Find the last loan of each member without a window function.",
      answer: "`where (member_id, lent_on) in (select member_id, max(lent_on) from loan group by member_id)`. Two loans on the last day would both appear.",
    },
    {
      task: "Return the share of open loans per member, without an error for members who have none.",
      answer: "From a left join of member and loan: `count(l.id) filter (where l.returned_on is null)::numeric / nullif(count(l.id), 0)`.",
    },
    {
      task: "Sort members so that active ones come first and past ones last.",
      answer: "`order by case status when 'A' then 1 when 'P' then 3 else 2 end, last_name`.",
    },
  ],
  "transactions-views-and-metadata": [
    {
      task: "Give the front desk names and the last four digits of phone numbers, and nothing else.",
      answer: "`create view desk_member as select id, last_name, right(phone, 4) as phone_end from member;`, then `grant select on desk_member to desk;` and no rights on the table.",
    },
    {
      task: "Write a query that lists all tables with a column named `email`.",
      answer: "`select table_name from information_schema.columns where column_name = 'email' and table_schema = 'public'`.",
    },
    {
      task: "Transfer 50 from account 1 to 2 so that nothing is lost if the program stops in the middle.",
      answer: "`begin`, one `update` that subtracts with the condition `balance >= 50`, a check that one row changed, one that adds, and `commit`. If it stops before the end, the database undoes both.",
    },
  ],
  "reading-plans-in-several-databases": [
    {
      task: "Query: `where status = 'NEW' and created_at < :x order by created_at limit 10`. Which index is ideal, and what does the plan no longer contain?",
      answer: "`(status, created_at)`, or a partial one on `created_at` for NEW. No sort step: it reads ten entries and stops.",
    },
    {
      task: "Test volume: a query needs 5 ms with 10,000 rows and 500 ms with a million. What do you suspect?",
      answer: "The time grows with the data, so a filter reads far too much. A good access would hardly grow.",
    },
    {
      task: "Rewrite `where year(created_at) = 2027`.",
      answer: "`where created_at >= '2027-01-01' and created_at < '2028-01-01'`.",
    },
  ],
  "index-details-that-surprise": [
    {
      task: "Rewrite `where extract(year from paid) = 2025`.",
      answer: "`where paid >= date '2025-01-01' and paid < date '2026-01-01'`.",
    },
    {
      task: "A table has an index on `(company, employee)`. Which of these can use it well: by both, by company, by employee?",
      answer: "The first two. For the employee alone, the entries are scattered over the whole index, as first names are in a phone book sorted by last name.",
    },
  ],
  "database-names-for-things-you-know": [
    {
      task: "Swap the places 1 and 2 in a table with a unique column `place`.",
      answer: "One statement changes both. In PostgreSQL, the constraint must be deferrable, because it is otherwise checked row by row.",
      code: `
alter table song add constraint one_place unique (place) deferrable initially deferred;
update song set place = 3 - place where place in (1, 2);`,
    },
    {
      task: "A hash join of two large tables is slow. Which index helps?",
      answer: "One on the columns of the `where` conditions, so that fewer rows enter the join.",
    },
  ],
  "why-tables-won": [
    {
      task: "Natural or invented key? (a) countries with their two-letter code, (b) patients, (c) products with a number from the supplier.",
      answer: "(a) The code is short, official and hardly ever changes, so it is fine. (b) Invented. Names change and are not unique. (c) Invented, with the supplier and their number together as `UNIQUE`, because suppliers reuse or change numbers.",
    },
    {
      task: "Write the query \"Which payments did Mia make for tennis?\" for the tables above.",
      answer: "Two joins follow the keys, and the conditions pick the person and the sport.",
      code: `
SELECT p.paid_on, p.amount
FROM member m
JOIN membership s ON s.member_id = m.id
JOIN payment p ON p.membership_id = s.id
WHERE m.name = 'Mia' AND s.sport = 'Tennis'
ORDER BY p.paid_on;`,
    },
    {
      task: "Which family: `ALTER TABLE member ADD phone VARCHAR(30)`, `UPDATE member SET name = 'Mia B.' WHERE id = 1`, `ROLLBACK`?",
      answer: "Structure, data, transaction.",
    },
    {
      task: "Find three signs of a missing step in this table: `orders(id, customer_name, customer_phone, items)` where `items` holds \"2 pens, 1 pad\".",
      answer: "Name and phone are repeated in every order of the same customer. `items` holds several facts in one column. Nothing connects the order to a customer. Better: `customer`, `orders`, `order_line`.",
    },
  ],
  "your-first-hour-with-a-database": [
    {
      task: "Add a member \"Lea\" and a payment of 30 for her on 1 April 2026. In which order, and why?",
      answer: "The member first. The foreign key refuses a payment for somebody who does not exist.",
      code: `
INSERT INTO member (id, name) VALUES (3, 'Lea');
INSERT INTO payment (id, member_id, amount, paid_on) VALUES (93, 3, 30.00, '2026-04-01');`,
    },
    {
      task: "Change every payment of Mia by adding 5, but look first and keep a way back.",
      answer: "Look, open a transaction, change, compare the number of rows, and only then keep it.",
      code: `
SELECT * FROM payment WHERE member_id = 1;
START TRANSACTION;
UPDATE payment SET amount = amount + 5 WHERE member_id = 1;
SELECT * FROM payment WHERE member_id = 1;
COMMIT;`,
    },
    {
      task: "The prompt shows `'>` and nothing works. What happened?",
      answer: "A text was opened with a quote and never closed. Type `'` and then `\\c` to give up the statement, and write it again.",
    },
  ],
  "tables-types-and-keys": [
    {
      task: "Which type for: a price, a birthday, \"is active\", a phone number?",
      answer: "`DECIMAL(10,2)`, `DATE`, `BOOLEAN`, `VARCHAR`. A phone number is not for calculating and may begin with 0 or +.",
    },
    {
      task: "The table `order_line` repeats the product's name in each row. What goes wrong, and what is better?",
      answer: "After renaming, old and new names mix. Store `product_id`. If the name at the time of sale matters, store it on purpose under a clear name.",
    },
  ],
  "asking-a-table-questions": [
    {
      task: "Name customers without an email, sorted by name, only the first ten.",
      answer: "`SELECT name FROM customer WHERE email IS NULL ORDER BY name LIMIT 10`.",
    },
    {
      task: "Why does `WHERE total_with_tax > 100` fail if you named the column in `SELECT ... AS total_with_tax`?",
      answer: "`WHERE` is worked out before `SELECT`, so the name does not exist yet. Repeat the expression or use a subquery.",
    },
  ],
  "sets-functions-and-case": [
    {
      task: "Give each order the word \"small\" under 50, \"medium\" under 200, otherwise \"large\".",
      answer: "`CASE WHEN total < 50 THEN 'small' WHEN total < 200 THEN 'medium' ELSE 'large' END`.",
    },
    {
      task: "`UNION` or `UNION ALL`: joining the orders of this year's and last year's tables?",
      answer: "`UNION ALL`. No double exists, and the database need not search for one.",
    },
  ],
  "inside-an-index": [
    {
      task: "An index covers `(country, city, name)`. Which conditions use it well: only country; country and city; only city?",
      answer: "The first two. For only city, the beginning is missing.",
    },
    {
      task: "Rewrite so that an index on `created_at` helps: `WHERE date(created_at) = '2027-03-01'`.",
      answer: "`WHERE created_at >= '2027-03-01' AND created_at < '2027-03-02'`.",
    },
  ],
  "how-joins-and-sorting-run": [
    {
      task: "Which kind of join is likely: 10 rows with an indexed large table; two large tables without an index; two already sorted ones?",
      answer: "Nested loop, hash join, merge join.",
    },
    {
      task: "Page 5,000 with `OFFSET 100000` is slow. Write the next page by the last seen value.",
      answer: "`WHERE (created_at, id) < (:lastTime, :lastId) ORDER BY created_at DESC, id DESC LIMIT 20`, with an index on both columns.",
    },
  ],
  "the-cost-of-writing": [
    {
      task: "A table has nine indexes, and inserting is slow. How do you decide which may go?",
      answer: "Look at the usage statistics over a full business cycle, find ones never used or covered by a longer one, and remove one at a time.",
    },
    {
      task: "How do you load a million rows quickly?",
      answer: "In batches of some thousand per transaction or with the bulk command, and create the indexes afterwards.",
    },
  ],
  "joins-without-guessing": [
    {
      task: "List all customers with their number of orders, also those with none.",
      answer: "`SELECT c.name, COUNT(o.id) FROM customer c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name`. `COUNT(*)` would show 1 for them.",
    },
    {
      task: "All customers and only their paid orders. Where does `status = 'PAID'` belong?",
      answer: "Into the `ON` part. In `WHERE`, customers without a paid order would vanish.",
    },
  ],
  "grouping-and-window-functions": [
    {
      task: "Show for each order its share of its customer's total.",
      answer: "`total / SUM(total) OVER (PARTITION BY customer_id)`.",
    },
    {
      task: "Find the newest order of each customer.",
      answer: "Number them with `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC)` in a subquery, and keep number 1.",
    },
  ],
  "subqueries-and-ctes": [
    {
      task: "Which customers have never ordered? Avoid the trap with `NULL`.",
      answer: "`WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`.",
    },
    {
      task: "Name the steps with `WITH`: total for each month, then only months above the average.",
      answer: "`WITH m AS (SELECT month, SUM(total) AS s FROM orders_by_month GROUP BY month) SELECT * FROM m WHERE s > (SELECT AVG(s) FROM m)`.",
    },
  ],
  "indexes-and-slow-queries": [
    {
      task: "Create a table with 100,000 rows, and compare `EXPLAIN ANALYZE` before and after an index on the searched column.",
      answer: "Before, there is a scan of the whole table. After, an index scan with far less time, if the condition fits only few rows.",
    },
    {
      task: "Why does the database ignore an index on `active` when 95 % are active?",
      answer: "Reading nearly all rows through the index costs more than reading the table in one go.",
    },
  ],
  "isolation-and-locks": [
    {
      task: "Two people buy the last ticket at the same time. Write one statement that sells it only once.",
      answer: "`UPDATE ticket SET sold = true WHERE id = 7 AND sold = false`, then check that exactly one row changed.",
    },
    {
      task: "Transaction A locks row 1, then wants 2. B does it the other way round. What happens, and how do you avoid it?",
      answer: "A deadlock, and the database ends one. Always lock in the same order.",
    },
  ],
};
