import type { ExerciseSet } from "../types";

export const sqlPerformance: ExerciseSet = {
  "how-a-search-tree-is-built": [
    {
      task: "Draw an index for the values 5, 9, 9, 13, 20, 22, 31, 40, 41 with three entries per block. Write the branch block, too.",
      answer: "Leaves: (5, 9, 9), (13, 20, 22), (31, 40, 41). Branch: 9, 22, 41, the largest value of each leaf. One branch block is enough, so it is also the root.",
    },
    {
      task: "In your drawing, search for 9. Which blocks must be read, and why is one leaf not always enough?",
      answer: "The branch and the first leaf. Because 9 is the last entry there, the next leaf could begin with another 9, so the database looks there as well.",
    },
    {
      task: "A block holds 200 entries. How many layers are needed for 5 million entries?",
      answer: "200 × 200 = 40,000 is too few. 200 × 200 × 200 = 8,000,000 is enough. Three layers.",
    },
  ],
  "the-day-the-phone-list-got-slow": [
    {
      task: "An index covers (city, street, number). Which of these searches can use it well: city; city and street; street; city and number?",
      answer: "City, and city with street. For city and number, only the city narrows the search. For the street alone, it does not help.",
    },
    {
      task: "A shop has the indexes (customer), (customer, date) and (date). Which one can go?",
      answer: "(customer). Every search on the customer can use (customer, date), because the customer stands on the left there.",
    },
    {
      task: "The plan estimates 40 rows, and in reality there are 9,000. What is your first step, and why?",
      answer: "Collect the statistics again (`ANALYZE`). The planner calculates with these numbers, so a wrong guess leads to a wrong plan.",
    },
  ],
  "where-a-scan-begins-and-ends": [
    {
      task: "Give the best index for `WHERE country = 'IN' AND city = 'Pune' AND age BETWEEN 20 AND 30`.",
      answer: "(country, city, age) or (city, country, age). The equal signs come first in any order, then the range.",
    },
    {
      task: "How many entries are read for `LIKE 'AN%A'` in this index: ALMA, ANA, ANDREA, ANNA, ANTON, ARNE?",
      answer: "Four: ANA, ANDREA, ANNA and ANTON. ANTON is read and thrown away. ALMA and ARNE lie outside the walk.",
    },
    {
      task: "Somebody created five indexes with one column each for a query with five equal signs. What do you suggest?",
      answer: "One index with all five columns. It needs one walk in place of several, less space, and less work at each write.",
    },
  ],
  "conditions-in-disguise": [
    {
      task: "Rewrite `WHERE TO_CHAR(paid_at, 'YYYY') = '2026'` so that an index on `paid_at` helps.",
      answer: "`WHERE paid_at >= DATE '2026-01-01' AND paid_at < DATE '2027-01-01'`.",
    },
    {
      task: "A table has text article numbers such as `007`. A program searches with `article = 7`. Name two dangers.",
      answer: "The index is lost, because each article number is converted, or the query fails with an error. And it may find `7`, `07` and `007` together, which are different articles.",
    },
    {
      task: "Rewrite `WHERE amount * 1.19 >= 100` for an index on `amount`.",
      answer: "`WHERE amount >= 100 / 1.19`. The calculation on the constant is done once.",
    },
  ],
  "null-and-very-small-indexes": [
    {
      task: "Write a rule for PostgreSQL: a car can have at most one rental that has not ended (`ended_at` is NULL).",
      answer: "`CREATE UNIQUE INDEX one_running_rental ON rental (car_id) WHERE ended_at IS NULL;`",
    },
    {
      task: "In Oracle, a table has an index on `(done_at)`, and \"all that are not done\" is slow. Give two ways out.",
      answer: "An index on `(done_at, '1')`, or on `(done_at, id)` with `id` declared `NOT NULL`. Then every row has an entry.",
    },
    {
      task: "What is special about the smallest possible index for `SELECT body FROM message WHERE processed = 'N'`?",
      answer: "Its condition does all the work, so it does not matter which column it holds. Any short one will do. Every entry is a hit, and no value in it is searched.",
    },
  ],
  "parameters-and-kept-plans": [
    {
      task: "A colleague writes `\"... order by \" + request.getParameter(\"sort\")`. What do you say?",
      answer: "That is open to injection, and a parameter cannot help because it is a column name. Use a fixed list, for example a map from \"name\" to `last_name`, and reject everything else.",
    },
    {
      task: "How many different SQL texts can come out of a form with four optional fields, and is that a problem?",
      answer: "2 × 2 × 2 × 2 = 16. That is no problem for the plan cache. The values are parameters, so the number does not grow with the users.",
    },
    {
      task: "Why may you write `status = 'OPEN'` directly into the SQL, but not a name from a form?",
      answer: "OPEN is a constant in your code. Nobody outside can change it, the text stays the same, and the planner can use its histogram. The name comes from outside and could contain SQL.",
    },
  ],
  "fast-today-slow-tomorrow": [
    {
      task: "A query takes 2 ms on your laptop with 1,000 rows. Name three things that differ in production.",
      answer: "Much more data, many users at once, and more distance on the network between program and database. Unevenly spread values are another.",
    },
    {
      task: "Your team wants to double the number of database cores because one report takes 40 seconds. What do you expect?",
      answer: "More users can work at the same time, but the report hardly changes. Read its plan first and look for filters, many fetched rows and sorts.",
    },
    {
      task: "Repeat the experiment. Fill a table with `generate_series`, create both indexes one after the other, and compare the `Buffers` lines.",
      answer: "With (section, id1, id2), the number of blocks grows with the section. With (section, id2, id1), it stays nearly the same. If yours are equal, check that only one of the two indexes exists.",
    },
  ],
  "joins-from-java-to-the-database": [
    {
      task: "A page shows 50 orders with the name of the customer and runs 51 queries. Explain and repair.",
      answer: "One query for the orders, then one for the customer of each. Use `join fetch o.customer`, or select only the needed columns into a record.",
    },
    {
      task: "The trip to the database takes 2 ms, and each query itself 0.2 ms. Compare 101 queries with one join that takes 5 ms.",
      answer: "101 × 2.2 ms is about 222 ms. The join takes about 7 ms, trip included.",
    },
    {
      task: "Why can `select *` make a join slower even if an index exists for everything?",
      answer: "All columns go into the hash table and over the network. More memory is needed. If it is not enough, the database writes parts to the disk.",
    },
  ],
  "rows-that-lie-together": [
    {
      task: "`SELECT COUNT(*) FROM sale WHERE sold_on = ?` has an index on `sold_on`. Is the table needed?",
      answer: "No. The query shows no column, so the index alone is enough. Counting is a typical case for this.",
    },
    {
      task: "In MySQL, a table has a primary key of 200 bytes and six further indexes. What is the problem, and what would you do?",
      answer: "Those 200 bytes stand in every entry of all six indexes. Take a short number as the primary key, and protect the long value with `UNIQUE`.",
    },
    {
      task: "Which columns belong in the key and which in INCLUDE for `SELECT total, note FROM invoice WHERE customer_id = ? AND issued > ?`?",
      answer: "Key `(customer_id, issued)`, `INCLUDE (total)`. Whether `note` belongs there depends on its length. A long text makes the index big, and then fetching the rows may be cheaper.",
    },
  ],
  "sorted-without-sorting": [
    {
      task: "Which index serves `WHERE customer_id = ? AND status = 'open' ORDER BY created_at DESC` without a sort?",
      answer: "`(customer_id, status, created_at)`. Both equal signs come first, in any order. No `DESC` is needed, because the index can be read backwards.",
    },
    {
      task: "A sort in a plan takes most of the time. How do you find out whether your index has the wrong order or the planner prefers to sort?",
      answer: "Put all columns of the index into `ORDER BY` exactly as they are defined. If the sort disappears, the order was wrong. If it stays, the planner prefers it because of the cost.",
    },
    {
      task: "Which index makes `SELECT MIN(price) FROM product WHERE category = ?` nearly free?",
      answer: "`(category, price)`. The first entry of the category is the answer.",
    },
  ],
  "the-first-ten-and-the-next-ten": [
    {
      task: "A user on page 3 of a list sees an entry that was on page 2. The list uses OFFSET. What happened?",
      answer: "A new row came in at the top in the meantime. All others moved down by one, so the last of page 2 became the first of page 3.",
    },
    {
      task: "Write the \"next page\" for a list sorted by `price` ascending and then `id` ascending. The last row shown was price 20, id 7.",
      answer: "`WHERE (price, id) > (20, 7) ORDER BY price, id FETCH FIRST 10 ROWS ONLY`, with an index on `(price, id)`. It is `>` because the order is ascending.",
    },
    {
      task: "Is (2027-03-01, 5) smaller than (2027-03-02, 1)?",
      answer: "Yes. The first values differ, and they decide. The 5 and the 1 are never compared.",
    },
  ],
  "what-writing-really-costs": [
    {
      task: "A log table has nine indexes, and writing is too slow. Nobody knows which are needed. How do you proceed?",
      answer: "Read the usage statistics of the database over at least a month, on all servers. Remove first those that are the beginning of another index, then those that are never used. Keep the unique ones. Remove one at a time and watch.",
    },
    {
      task: "Which is safer before you test a dangerous command in PostgreSQL: `EXPLAIN DELETE ...` or `EXPLAIN ANALYZE DELETE ...`?",
      answer: "The first. It only plans. `EXPLAIN ANALYZE` really deletes. If you need the real numbers, write `BEGIN` before and `ROLLBACK` after it.",
    },
    {
      task: "Repeat the insert measurement with 0 to 5 indexes on your computer, three times each. What do you notice between the first and the third run?",
      answer: "With indexes, the later runs are slower, because the indexes have grown and more blocks are touched. In our test with five indexes, it went from 1.6 to 3.0 seconds. Without indexes, it stayed the same.",
    },
  ],
  "asking-each-database-for-its-plan": [
    {
      task: "MySQL shows type `index` and key `PRIMARY`. Is that good?",
      answer: "No. It reads the whole primary key index, and in InnoDB this is the whole table. Good types are const, eq_ref, ref and range.",
    },
    {
      task: "A plan shows a guess of 10 rows and 80,000 real ones below a nested loop. What went wrong?",
      answer: "The planner chose a loop because it expected 10 lookups. In fact, there are 80,000. Refresh the statistics. If the guess stays wrong, look for functions on columns, or for conditions that depend on each other.",
    },
    {
      task: "Translate into the other three: Oracle shows `INDEX RANGE SCAN` followed by `TABLE ACCESS BY INDEX ROWID`.",
      answer: "PostgreSQL: `Index Scan` alone. SQL Server: `Index Seek` with a `RID Lookup` or `Key Lookup`. MySQL: type `ref` or `range` without \"Using index\".",
    },
  ],
};
