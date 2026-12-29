import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const sqlPerformanceLessons: Lesson[] = [
  {
    slug: "how-a-search-tree-is-built",
    title: "How a search tree is built",
    summary: "Build an index by hand, walk through it, and see why four or five steps are enough for millions of rows.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Most slow queries are repaired by an index. To know which one, you need a picture of what an index is. We build one with paper."),
      text("You need nothing but school arithmetic for this lesson. The numbers later in this track were measured with PostgreSQL 16 on a small Linux machine. Yours will differ, but the pattern will not."),
      heading("A table is a heap"),
      text("A database writes a new row wherever there is space. So the rows of a table lie in no useful order. This is called a heap. The rows are kept in blocks, also called pages, of a few kilobytes each. A block is the smallest amount that the database reads. If you need one row, you get its whole block."),
      heading("An index is a second, sorted copy"),
      text("An index holds the values of one or more columns, sorted, and next to each value the place of its row. It takes its own space on the disk, and it contains nothing new. Everything in it also stands in the table. Analogy: the index at the end of a school book. It has its own pages, it repeats words from the book, and it sends you to the right page."),
      code("Four leaf blocks of an index on the column \"age\"", `
block A          block B          block C          block D
12 -> row 7      21 -> row 2      35 -> row 9      50 -> row 4
14 -> row 1      21 -> row 8      38 -> row 3      57 -> row 11
18 -> row 5      29 -> row 6      44 -> row 10     61 -> row 12`),
      text("These blocks are called leaf nodes. Two entries with the same value, such as 21, are normal."),
      heading("Why the blocks are a chain"),
      text("A new person aged 20 must go between 18 and 21. If all entries stood in one long row on the disk, everything behind would have to move. Instead, each block knows its neighbour on the left and on the right. This is a doubly linked list, the same idea as `LinkedList` in Java. A new block can lie anywhere on the disk. Only the links of two neighbours change. The links go both ways, so the database can read the index forwards and backwards. You will need that later for sorting."),
      heading("Why a tree stands above"),
      text("The chain is sorted, but the blocks lie scattered. Where does the search for 57 begin? Another block helps. It holds the largest value of each leaf block:"),
      code("One branch block above the leaves", `
18 -> block A
29 -> block B
44 -> block C
61 -> block D`),
      text("With many leaves there are many such branch blocks, and above them a further layer, and so on, until everything fits into one block. That is the root. This tree is called a B-tree."),
      heading("Walking down"),
      text("Search for 44:"),
      steps(
        "Read the root or branch from the top until an entry is equal to or larger than 44. Here it is 44.",
        "Follow it to block C.",
        "Read block C until 44 is found.",
      ),
      text("Each layer costs one block. Every leaf is the same distance from the root, so every search takes the same number of steps. The B stands for balanced, not for \"binary\": a block has hundreds of children, not two."),
      heading("Why it stays so flat"),
      text("Suppose a block holds 4 entries. Each new layer multiplies by 4. Suppose it holds 300. Each layer multiplies by 300."),
      code("How many entries fit", `
layers    4 per block    300 per block
1         4              300
2         16             90,000
3         64             27,000,000
4         256            8,100,000,000`),
      text("We looked into real indexes. With 1,000 rows, the index had 2 layers. With 1,000,000 rows, it had 3. A thousand times more data costs one more block. This growth is called logarithmic, and it is the great strength of an index."),
      heading("A lookup has three parts"),
      steps(
        "Walk down the tree. At most a handful of blocks, always.",
        "Follow the chain of leaves while the entries match. One block, or a thousand.",
        "Fetch each row from the table. Perhaps one block for every single match.",
      ),
      text("Only the first part has an upper limit. When people say \"the index is broken, let us rebuild it\", the truth is nearly always in parts 2 and 3: the query reads a long stretch of leaves, or it fetches very many rows. A rebuild does not help with that."),
      heading("The database tells you which parts it uses"),
      text("The names differ, but the ideas are the same everywhere. A search for a unique value needs part 1 only and then one row. A search for a value that may occur often needs part 2 as well. Oracle calls the first `INDEX UNIQUE SCAN` and the second `INDEX RANGE SCAN`, and part 3 is `TABLE ACCESS BY INDEX ROWID`."),
      note("The database keeps the index correct by itself after every insert, update and delete. You never have to refresh it. You do pay for it at each write."),
    ],
    check: {
      question: "An index lookup uses the right index and is still slow. What is the usual reason?",
      options: ["The tree has become crooked", "The tree has too many layers", "It reads many leaf entries or fetches many rows", "The index was not refreshed"],
      answer: 2,
      why: "The walk down the tree is always short. The two other parts grow with the number of matches.",
    },
  },
  {
    slug: "the-day-the-phone-list-got-slow",
    title: "The day the phone list got slow",
    summary: "One story with real plans: a merger, a changed index, a query that suddenly crawls, and how the database chooses its way.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A company keeps its staff in one table. Then it buys 29 others. We follow what happens to three queries."),
      heading("Before"),
      code("sql", `
CREATE TABLE employee (
  employee_id int  NOT NULL,
  company_id  int  NOT NULL,
  last_name   text NOT NULL,
  first_name  text NOT NULL,
  born        date,
  phone       text,
  PRIMARY KEY (employee_id, company_id)
);`),
      text("Employee numbers overlap between the companies, so the key now has two columns. The database creates an index for every primary key on its own. This index is sorted by `employee_id` first, and by `company_id` only among equal employee numbers."),
      text("\"Employee 123 of company 20\" is found at once, since both columns are known and the pair is unique."),
      heading("Query one: all people of one company"),
      code("What PostgreSQL did with 100,000 people", `
SELECT * FROM employee WHERE company_id = 20;

Seq Scan on employee (rows=3138)
  Filter: (company_id = 20)
  Rows Removed by Filter: 96862
  Buffers: 815`),
      text("It read the whole table, all 815 blocks. The people of company 20 are spread over the entire index, because it is sorted by another column. Analogy: a phone book is sorted by last name. Try to find everybody called Mia."),
      text("An index on several columns helps only from its left end. An index on (a, b, c) serves searches on a, on a and b, and on all three."),
      note("PostgreSQL 18, Oracle and MySQL 8 can sometimes jump through an index whose first column is missing in the query (a \"skip scan\"). It pays off only if that first column has few different values. Do not plan with it."),
      heading("The repair: turn the order around"),
      text("A second index on `company_id` would work. But nobody ever searches for employee 123 without a company. So one index in the other order serves both questions:"),
      code("sql", `
CREATE UNIQUE INDEX employee_company ON employee (company_id, employee_id);`),
      code("The same query now", `
Bitmap Index Scan on employee_company
  Index Cond: (company_id = 20)
  11 blocks of the index, then 742 blocks of the table`),
      text("One index in place of two saves space, and every write becomes cheaper. To find such an order, you must know all the questions that the program asks. That is why choosing indexes is a task for developers and not only for administrators."),
      heading("Query two: the phone list"),
      text("A week later, somebody calls: \"The phone list was quick, and now it takes ages.\""),
      code("sql", `
SELECT first_name, last_name, phone
FROM employee
WHERE last_name = 'Rao' AND company_id = 30;`),
      text("Nobody touched this query. But the new index begins with `company_id`, so it can be used here, and it was not usable before. Company 30 is the old, large one with 9,000 people. The database finds 9,000 entries in the index, fetches 9,000 rows, and throws away nearly all of them, because the last name is not in the index:"),
      code("Look at the third line", `
Bitmap Heap Scan on employee
  Recheck Cond: (company_id = 30)
  Filter: (last_name = 'Rao')
  Rows Removed by Filter: 9000`),
      text("For a small company the same plan would be excellent. The time depends on the size of the company, not on the number of results."),
      text("The right repair is an index for this question:"),
      code("sql", `
CREATE INDEX employee_name ON employee (last_name);`),
      text("In our test, the query then read 2 blocks in place of 101."),
      heading("Who chooses the way?"),
      text("The optimizer, also called the query planner. It is the part of the database that turns your SQL into a plan. Nearly all of them today work with costs:"),
      steps(
        "Think of several ways: whole table, index 1, index 2.",
        "Guess how many rows each step delivers.",
        "Calculate a cost for each way. The cost is only a number for comparing, not seconds.",
        "Take the cheapest.",
      ),
      text("Old databases followed fixed rules instead, such as \"always use an index if there is one\". You will hardly meet that today."),
      heading("The guess needs statistics"),
      text("For step 2, the database keeps statistics: how many rows and blocks a table has, how many different values a column has, the smallest and largest, how many are NULL, and which values are especially frequent (a histogram). For an index, it knows the number of layers and leaves."),
      text("If statistics are missing or old, the guess is wrong. Suppose the planner believes that company 30 has 40 people. Then the index looks cheap. If it knows that there are 9,000, it may prefer to read the whole table."),
      code("PostgreSQL", `
ANALYZE employee;                                  -- collect new statistics
SELECT attname, n_distinct, most_common_vals
FROM pg_stats WHERE tablename = 'employee';        -- look at them`),
      text("Collect statistics after you load much data and after you create an index on an expression."),
      heading("Is reading the whole table always bad?"),
      text("No. An index is read block by block, each at another place. A whole table can be read in large pieces. If a query needs a big part of the table, reading everything is the quickest way. The danger is another one: with 200 rows on your laptop, reading everything is also quick, and you do not notice that an index is missing."),
      heading("Trying a plan without an index"),
      text("Sometimes you want to compare. Oracle, MySQL and SQL Server understand hints inside a query, for example `/*+ NO_INDEX(employee employee_company) */` in Oracle. In PostgreSQL, remove the index inside a transaction and undo it. Do this on a test system, because the table is locked meanwhile:"),
      code("sql", `
BEGIN;
DROP INDEX employee_company;
EXPLAIN ANALYZE SELECT * FROM employee WHERE last_name = 'Rao' AND company_id = 30;
ROLLBACK;`),
      note("A primary key does not always need a unique index. If the check is postponed to the end of the transaction (`DEFERRABLE`), some databases use an ordinary one. Postponed checks help when two tables point at each other and neither can be filled first."),
    ],
    check: {
      question: "Why did the phone list become slow although nobody changed its query?",
      options: ["The table was locked", "A changed index became usable for it and fetched thousands of rows", "The primary key was no longer unique", "The network was slower"],
      answer: 1,
      why: "Any change to an index can affect every query on that table. The planner chose the new index and had to throw away nearly all the rows.",
    },
  },
  {
    slug: "where-a-scan-begins-and-ends",
    title: "Where a scan begins and ends",
    summary: "Ranges, LIKE, and two conditions at once: how to see how much of an index is really read, and a famous rule that is wrong.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("There is one question behind every fast query: where does the walk along the leaves begin, and where does it end? Everything between those two points is read."),
      heading("One range"),
      code("sql", `
WHERE born >= DATE '1971-01-01' AND born <= DATE '1971-12-31'`),
      text("With an index on `born`, the walk begins at the first birthday in 1971 and ends after the last. It cannot be shorter. `BETWEEN` means the same as `>=` with `<=`: both ends are included."),
      heading("A range and an equal sign"),
      text("Now add `AND company_id = 27`. Which order is better, (born, company) or (company, born)?"),
      code("Order (born, company): the walk", `
1971-01-02  company 4     read, does not fit
1971-01-02  company 27    fits
1971-01-03  company 11    read, does not fit
1971-01-05  company 30    read, does not fit
...every birthday of the year, in all companies`),
      code("Order (company, born): the walk", `
company 27  1971-01-02    fits
company 27  1971-03-19    fits
company 27  1971-04-08    fits
...only what we look for`),
      text("In the second order, the company fixes one stretch, and inside this stretch the birthdays are sorted. Our test table read 9 blocks with the first order and 3 with the second. With a longer range, the gap grows."),
      note("Rule: first the columns with an equal sign, then the one with a range."),
      heading("Two kinds of conditions"),
      list(
        "An access predicate decides where the walk begins and ends.",
        "A filter predicate is checked on every entry during the walk. It removes results, but it saves no reading.",
      ),
      text("In the first order, `born` is the access predicate and the company is only a filter. In the second, both give access. \"The query uses an index\" says nothing about this. You must know which condition does what."),
      heading("\"The most selective column first\" is wrong"),
      text("You will hear this rule often. It says that the column with the most different values belongs on the left. In the example, `born` has far more different values than `company_id`, and yet the order with `born` first is the worse one. With equal signs on all columns, the order makes no difference for that query at all. Then choose the order that also serves other queries."),
      text("Where does the rule come from? There is one case in which it fits: two ranges."),
      heading("Two ranges"),
      code("sql", `
WHERE last_name < 'D' AND born < DATE '1960-01-01'`),
      text("An index is a chain, and a chain has one direction. You can cut out one stretch by name or one stretch by birthday, but not a corner of both. So one of the two conditions stays a filter. Put the one that leaves fewer rows on the left. Here, and only here, \"the more selective first\" is right."),
      heading("One index with two columns or two indexes?"),
      text("A database can read two indexes, mark the hits of each, and keep those marked twice. PostgreSQL does it with bitmaps in memory:"),
      code("Two single indexes, then one joint index", `
BitmapAnd                                 38 blocks
  Bitmap Index Scan (product_id = 17)     5,000 hits
  Bitmap Index Scan (company_id = 7)      33,333 hits

Index on (company_id, product_id)          3 blocks`),
      text("It works, but it is an emergency solution. One scan is quicker than two."),
      text("Data warehouses are different. There, people combine any filters they like, and nobody can prepare an index for each combination. Some databases, such as Oracle, offer a stored bitmap index for this. Its price is that several users can hardly write at the same time. For a shop or a bank, that makes it unusable."),
      heading("LIKE is a range in disguise"),
      text("The letters before the first wildcard give the beginning and the end of the walk. All the rest is a filter."),
      code("Names in the index: WIAW WIFMDW WIGLZX WIH WINAND WINBKY WIPOJ WISRGP ...", `
LIKE 'WI%ND'     reads all that begin with WI     many read, one fits
LIKE 'WIN%D'     reads all that begin with WIN    two read, one fits
LIKE 'WINA%'     reads all that begin with WINA   one read, one fits
LIKE '%AND'      no beginning known: reads everything`),
      text("In PostgreSQL, a normal index on text serves `LIKE` only if the database uses the simple \"C\" sort order. Otherwise, say so when you create it: `CREATE INDEX ON employee (last_name text_pattern_ops)`."),
      heading("Search at the end of a word"),
      text("`LIKE '%.pdf'` has one wildcard, at the beginning. Turn the text around, and the wildcard stands at the end:"),
      code("sql", `
CREATE INDEX file_reversed ON file (reverse(name) text_pattern_ops);
SELECT * FROM file WHERE reverse(name) LIKE reverse('%.pdf');`),
      text("In our test, the plan then showed a real access with a beginning and an end."),
      heading("Search inside a text"),
      text("For `LIKE '%apple%'`, a sorted chain is the wrong tool. Take a full-text index, which knows each word:"),
      code("The same wish in four products", `
MySQL        MATCH (body) AGAINST ('apple')
Oracle       CONTAINS(body, 'apple') > 0
PostgreSQL   to_tsvector('english', body) @@ to_tsquery('english', 'apple')
SQL Server   CONTAINS(body, 'apple')`),
      text("For parts of words, PostgreSQL has the extension `pg_trgm`, which indexes groups of three letters. Often there is a cheaper way: another condition in the same query, such as the company, that already leaves few rows."),
    ],
    check: {
      question: "An index covers (created_on, status). The query says `status = 'NEW' AND created_on > '2027-01-01'`. What does the index do?",
      options: ["Both conditions decide where the walk begins and ends", "The date decides, and the status is only checked on each entry", "The status decides, and the date is checked", "The index cannot be used"],
      answer: 1,
      why: "The entries are sorted by date first. The database reads every entry since that day. With (status, created_on), it would read only the new ones.",
    },
  },
  {
    slug: "conditions-in-disguise",
    title: "Conditions in disguise",
    summary: "Functions, dates, numbers stored as text, sums and split columns: how to say the same thing so that the index can help.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A database is a poor guesser. It does not know that `UPPER(name)` has something to do with `name`. For the planner, each function is a black box: something goes in, something else comes out. So replace the function with the word BOX in your head and ask whether the index still helps."),
      code("What you write, and what the planner sees", `
WHERE UPPER(last_name) = 'RAO'      WHERE BOX(...) = 'RAO'`),
      heading("Index the result of the function"),
      code("sql", `
CREATE INDEX employee_upper ON employee (UPPER(last_name));`),
      text("Now the index holds the names in capital letters, and the query must use exactly the same expression. Some notes per product:"),
      list(
        "PostgreSQL and Oracle can do this for any suitable expression.",
        "MySQL can do it since version 8.0.13. The expression needs its own brackets: `((UPPER(last_name)))`.",
        "In SQL Server, add a calculated column and index it. The query may still use the original expression.",
        "MySQL and SQL Server often compare text without regard to capital letters anyway, depending on the collation, which is the set of rules for comparing text. Then you need none of this.",
      ),
      note("Libraries add such functions without telling you. Hibernate, for example, may write `lower(...)` for a search that ignores case. Then an index on `UPPER` is worthless. Read the SQL that really arrives."),
      heading("Decide on one function"),
      text("If half of the program writes `UPPER` and the other half `LOWER`, you need two indexes for the same thing. Agree on one. And where possible, index the column itself. The plain value helps the largest number of queries."),
      heading("Some functions can never be indexed"),
      code("sql", `
CREATE FUNCTION age_in_years(d date) RETURNS int LANGUAGE sql
AS $$ SELECT extract(year FROM age(d))::int $$;

CREATE INDEX ON employee (age_in_years(born));
-- ERROR: functions in index expression must be marked IMMUTABLE`),
      text("The index stores the result on the day the row is written. Next year, everybody is one year older, but not in the index. Only functions that always give the same answer for the same input may be indexed. They are called deterministic. Oracle has the word `DETERMINISTIC`, and PostgreSQL has `IMMUTABLE`. Both believe you. If you mark the age function falsely, you get an index full of wrong ages and no warning. Random numbers and functions that read settings are out for the same reason."),
      text("How do you find everybody aged 42, then? Turn the question around. Do not calculate an age for each person. Calculate two birthdays once:"),
      code("sql", `
WHERE born >  CURRENT_DATE - INTERVAL '43 years'
  AND born <= CURRENT_DATE - INTERVAL '42 years'`),
      text("A normal index on `born` is enough. We compared both ways on 100,000 people, and both found the same 2,030."),
      heading("Days, months, quarters"),
      text("A column with a time makes people write `TRUNC(sold_at) = ...`, `DATE(sold_at) = ...` or `TO_CHAR(sold_at, 'YYYY-MM') = ...`. All three are boxes. Write a beginning and an end:"),
      code("A quarter as a range, in PostgreSQL", `
WHERE sold_at >= date_trunc('quarter', DATE '2027-05-17')
  AND sold_at <  date_trunc('quarter', DATE '2027-05-17') + INTERVAL '3 months'`),
      text("In our table of a million sales, asking for one month with a function read 876 blocks, and with a range 41."),
      text("Use `<` with the first moment of the next period. With `BETWEEN`, the end is included, so you would have to calculate \"the last moment of March\", and that depends on how exactly the database stores time."),
      text("Another trap is `sold_at LIKE '2027-03%'`. It has no visible function, but `LIKE` compares text, so the database must turn every date into text first."),
      text("Need to pass a date from Java? Pass a date as a parameter, for example a `LocalDate`, and not a text."),
      heading("Numbers stored as text"),
      code("sql", `
WHERE phone = 42        -- phone is a text column`),
      text("PostgreSQL refuses: \"operator does not exist: text = integer\". Many others convert silently, and they convert the column, so the index is lost. Why not the other side? Because a number can be written in many ways. `42`, `042` and `0042` are the same number but three texts. So `phone = 42` and `phone = '42'` can even give different results. Write what you mean, with quotes."),
      text("The other direction is harmless. `amount = '42'` with a number column converts the one value and not the column."),
      text("Better still: store numbers as numbers. One day a text column contains `n/a`, and a query that converts it stops with an error. (Phone numbers and postcodes are not numbers. Nobody adds them, and a leading zero matters. They belong in text columns.)"),
      heading("Sums"),
      text("Can an index on `price` help here?"),
      code("sql", `
WHERE price - 1000 > 500
WHERE 3 * a + 5 = b`),
      text("No. A database does not solve equations. You do it: `price > 1500`. For the second, bring the columns to one side and the constants to the other, `3 * a - b = -5`, and index that side:"),
      code("sql", `
CREATE INDEX ON sample ((3 * a - b));`),
      text("We tried both spellings. Only the second one used the index."),
      heading("A date in one column and a time in another"),
      code("sql", `
WHERE day + time > :since`),
      text("The best cure is one column with both. If you cannot change the table, add a second condition that says a little less but uses the column directly:"),
      code("sql", `
WHERE day + time > :since
  AND day >= CAST(:since AS date)`),
      text("The new line is superfluous for the result. It removes nothing that should stay. But it gives the walk a beginning. Leave a comment, or a tidy colleague will delete it. In PostgreSQL, there is a more elegant way: `(day, time) > (:day, :time)`."),
      heading("Disguise on purpose"),
      text("Very rarely, you want to forbid an index, because you know something that the planner cannot see. Then use the trick deliberately:"),
      code("sql", `
WHERE company_id = :c
  AND last_name || '' LIKE :pattern   -- the pattern always starts with %`),
      text("Adding an empty text, or `+ 0` to a number, changes nothing and hides the column. Treat it as the last resort, and write down why. In Oracle, an empty text is the same as NULL, and joining it still leaves the name as it was."),
    ],
    check: {
      question: "Why can the age of a person not be indexed?",
      options: ["Because it is a calculation", "Because it is a number", "Because the stored result becomes wrong as time passes", "Because several people have the same age"],
      answer: 2,
      why: "Calculations can be indexed if the same input always gives the same result. An age depends on today's date.",
    },
  },
  {
    slug: "null-and-very-small-indexes",
    title: "NULL and very small indexes",
    summary: "Index only the rows you search for, learn what Oracle does with NULL, and avoid indexes that nobody needs.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A table of messages has a million rows. Two thousand are waiting, and all others are done. Your program asks one question all day: what is waiting? Why should the index hold the other 998,000?"),
      heading("An index over some rows"),
      code("PostgreSQL. SQL Server has the same and calls it a filtered index", `
CREATE INDEX message_todo ON message (receiver) WHERE processed = 'N';`),
      text("We built both kinds. The full index on `(receiver, processed)` took 21 MB. This one took 32 kB. It also stays that small for years while the table grows, as long as the work gets done."),
      text("It became smaller in two ways: fewer rows, and one column less, since `processed` is always `N` here. The database uses it when the query contains the same condition:"),
      code("sql", `
SELECT body FROM message WHERE processed = 'N' AND receiver = 500;`),
      text("It can even serve `WHERE processed = 'N'` alone. Then every entry in the index is a hit."),
      text("A useful relative is a rule that applies only to some rows: \"each customer has at most one open basket\"."),
      code("sql", `
CREATE UNIQUE INDEX one_open_basket ON basket (customer_id) WHERE status = 'open';`),
      text("The condition may be complex, but again only with functions that always give the same answer. SQL Server allows less: simple comparisons with constants joined by `AND`, no functions and no `OR`. MySQL has no partial index."),
      note("MySQL uses a similar word for something else. `INDEX (last_name(10))` takes only the first ten letters of each value. That saves space for long texts. It is a prefix index, not a partial one."),
      heading("NULL is not a value"),
      text("`NULL` means \"unknown\". So `born = NULL` is never true, and you must write `born IS NULL`. PostgreSQL, MySQL and SQL Server put NULL into their indexes, and `IS NULL` can use them. Our test found 100 empty dates among 100,000 through the index."),
      heading("Oracle is different"),
      text("Oracle has two habits that surprise everybody:"),
      list(
        "An empty text is NULL. `'' IS NULL` is true. You cannot store an empty text.",
        "If all indexed columns of a row are NULL, the row is not in the index.",
      ),
      text("So with an index on `born` alone, the question `born IS NULL` must read the whole table. The people you look for are not in the index."),
      text("The cure is a second part that can never be NULL. A constant is enough:"),
      code("Oracle", `
CREATE INDEX employee_born ON employee (born, '1');`),
      text("Or take a real column that is declared `NOT NULL`. The declaration matters. It does not help that no NULL is there today. Without `NOT NULL`, the database must expect rows that are missing from the index, and it will not use it. The same holds for `COUNT(*)`: it can be answered from an index only if that index surely contains every row."),
      text("Your own function is a black box here, too. Even if it never returns NULL, Oracle does not know. A virtual column with the function and a `NOT NULL` solves it."),
      heading("Partial indexes in Oracle, with a trick"),
      text("Oracle leaves out rows that are completely NULL. So make the uninteresting rows NULL:"),
      code("Oracle: only waiting messages get an entry", `
CREATE INDEX message_todo
  ON message (CASE WHEN processed = 'N' THEN receiver END);

SELECT body FROM message
WHERE CASE WHEN processed = 'N' THEN receiver END = 500;`),
      text("The query must use the same expression. We have not run the Oracle examples here, because we tested with PostgreSQL."),
      heading("Do not index everything"),
      text("Once you know all these tools, it is tempting to create an index for each query. Every index must be kept up to date at each write, needs space in memory, and gives the planner more ways to compare. Before you create one, ask:"),
      steps(
        "Does an existing index begin with the same columns? Then extend it.",
        "Can I write the query like the others, so that one index serves all?",
        "Does this query run often enough, or is it a report once a month?",
      ),
    ],
    check: {
      question: "A queue table has millions of finished jobs and a few open ones. Which index fits \"find open jobs, oldest first\"?",
      options: ["An index on status", "An index on status and all other columns", "An index on created_at, only for rows with status open", "No index, because status has few values"],
      answer: 2,
      why: "It contains only the open jobs and holds them in the right order. It stays tiny while the table grows.",
    },
  },
  {
    slug: "parameters-and-kept-plans",
    title: "Parameters and kept plans",
    summary: "Why values belong in parameters, when a kept plan is wrong, and how each database deals with that.",
    level: "advanced",
    minutes: 12,
    body: [
      text("There are two ways to send a value to the database. You can write it into the SQL text, or you can put a mark there and send the value separately. The second is called a parameter, or bind variable."),
      code("java", `
// Wrong: the value becomes part of the SQL
var st = con.createStatement();
st.executeQuery("select last_name from employee where company_id = " + id);

// Right: the text never changes
var ps = con.prepareStatement("select last_name from employee where company_id = ?");
ps.setInt(1, id);
ps.executeQuery();`),
      heading("Two reasons"),
      steps(
        "Safety. A value sent separately can never be read as SQL. This is the best protection against SQL injection.",
        "Speed. Making a plan costs time. Oracle and SQL Server keep finished plans and look them up by the exact text of the query. If the text contains the value, each customer is a new query, and each time the plan is made again. It is like compiling a program anew for each run.",
      ),
      text("A side benefit: a parameter has a type. You can send a date as a date and need no conversion."),
      heading("The same in other languages"),
      code("The mark differs, the idea does not", `
C#        "... where company_id = @id"    cmd.Parameters.AddWithValue("@id", id);
Python    "... where company_id = %s"     cur.execute(sql, (id,))        (psycopg)
PHP       "... where company_id = ?"      $stmt->bind_param("i", $id);
Perl      "... where company_id = ?"      $sth->execute($id);
Ruby      "... where company_id = $1"     conn.exec_params(sql, [id])    (pg)`),
      text("The standard knows only `?`, counted from the left. With ten of them, counting becomes a source of mistakes, so many libraries allow names such as `:id`."),
      note("A parameter stands for a value. It can never stand for the name of a table or a column. `select * from ?` does not work. If a user chooses the column for sorting, compare the wish with a fixed list in your program, and put the name from your list into the text."),
      heading("The price: the planner does not see the value"),
      text("Company 7 has 40 people, and company 30 has 9,000. With the value in the text, the planner looks at its histogram and takes the index for 7 and the whole table for 30. With a parameter, it must make one plan for all. It assumes that every company has about the same size."),
      text("Usually that is fine. It goes wrong when values are spread very unevenly:"),
      list(
        "A status with 99 percent `DONE` and 1 percent `OPEN`. For `OPEN` the index is right, for `DONE` it is not.",
        "`LIKE :pattern`. The planner cannot see whether the pattern begins with `%`.",
        "Tables that are divided into partitions, for example by year. With the value, the planner can skip whole parts from the start.",
      ),
      text("In such a case, write the constant into the SQL. It is safe if it is a constant from your own program and never something a user typed. For everything else: parameters. When in doubt, parameters."),
      heading("How the databases handle it"),
      code("What happens to a plan", `
Oracle       Keeps plans for all users. Looks at the first value ("bind peeking").
             Since 11g it can keep several plans for different groups of values
             ("adaptive cursor sharing").
SQL Server   Keeps plans for all users. Also looks at the first value ("parameter sniffing").
PostgreSQL   Keeps plans per connection, for prepared statements. Plans the first five
             runs with the real values, then compares with a general plan.
MySQL        Keeps no plans between runs. It plans each time.`),
      text("Looking at the first value explains a famous riddle: \"On Monday the report was slow, and nobody changed anything.\" After a restart, the first caller happened to be company 7. Its plan was kept, and everybody else had to live with it."),
      heading("Tools for the exception"),
      list(
        "SQL Server: `OPTION (RECOMPILE)` makes a new plan for this run. `OPTION (OPTIMIZE FOR (@id = 30))` plans for a typical value.",
        "PostgreSQL: `SET plan_cache_mode = force_custom_plan` always plans with the real values.",
        "Oracle's `CURSOR_SHARING` and SQL Server's forced parameterisation replace values in the text by parameters automatically. They are crutches for programs that never use parameters. They also take away your chance to use a constant on purpose.",
      ),
      heading("The clever query for all cases"),
      text("A search form has three fields, and each may be empty. A tempting idea is one query for everything:"),
      code("One of the worst patterns for speed", `
WHERE (company_id  = :company OR :company IS NULL)
  AND (employee_id = :emp     OR :emp     IS NULL)
  AND (last_name   = :name    OR :name    IS NULL)`),
      text("The result is correct. But a kept plan must work even if all three are empty, and then the only safe way is to read the whole table. We forced PostgreSQL to use a general plan, and it read all 815 blocks and threw away 100,000 rows, although an index on the name existed."),
      text("Build the text from the fields that are filled, still with parameters:"),
      code("java", `
var sql = new StringBuilder("select * from employee where 1 = 1");
var values = new ArrayList<Object>();
if (company != null) { sql.append(" and company_id = ?"); values.add(company); }
if (name != null)    { sql.append(" and last_name = ?");  values.add(name); }

try (var ps = con.prepareStatement(sql.toString())) {
    for (int i = 0; i < values.size(); i++) ps.setObject(i + 1, values.get(i));
    try (var rows = ps.executeQuery()) { /* read the rows */ }
}`),
      text("\"SQL that is built while the program runs is slow\" is an old belief. It is true only for SQL with values in the text. Three fields give at most eight different texts, and each gets its own good plan."),
    ],
    check: {
      question: "A query is fast after some restarts of the database and slow after others. What is likely?",
      options: ["The index is broken", "A plan was made for the first value and kept for all others", "The disk is worn out", "Parameters are not allowed"],
      answer: 1,
      why: "The first value decides about the kept plan. With unevenly spread values, that plan suits some callers and harms others.",
    },
  },
  {
    slug: "fast-today-slow-tomorrow",
    title: "Fast today, slow tomorrow",
    summary: "Two indexes, one query, the same plan on paper: how data and visitors make one of them slow, and why a bigger server does not help.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("\"It works on my machine\" has a sister: \"it was fast on my machine\". One measurement is one point on a curve. You need the curve."),
      heading("An experiment"),
      text("A table has 100 sections. Section 1 has 300 rows, section 100 has 30,000. The query is always the same:"),
      code("sql", `
SELECT count(*) FROM scale WHERE section = ? AND id2 = ?;`),
      text("We tried two indexes, called \"slow\" and \"fast\". Both contain the same three columns and have the same size."),
      code("Average time in milliseconds, one user", `
section        1       50      100
slow index     0.07    0.30    0.48
fast index     0.06    0.07    0.08`),
      text("With little data, you see no difference. With a hundred times more, one index is almost as quick as before, and the other takes seven times as long. It keeps growing."),
      heading("Look for the reason in the plan"),
      text("Both plans look the same: an index-only scan, no table, no sorting, and the same condition below it. PostgreSQL shows one difference, the blocks:"),
      code("Section 100", `
slow    Index Only Scan   Index Cond: (section = 100) AND (id2 = 5)   119 blocks
fast    Index Only Scan   Index Cond: (section = 100) AND (id2 = 5)     5 blocks`),
      text("Now the definitions:"),
      code("sql", `
CREATE INDEX slow ON scale (section, id1, id2);
CREATE INDEX fast ON scale (section, id2, id1);`),
      text("In the slow index, `id1` stands between the two columns we search. So the database reads the whole section and checks `id2` on each entry. It is a filter, not an access. A filter is a mine in the ground. You can walk past it for years, until the data has grown."),
      note("The planner does not use an index because it is the right one. It uses it because it is better than reading the whole table. \"It uses an index\" is therefore not the end of your check."),
      heading("Add visitors"),
      text("The same query, now with 25 users at the same moment on a computer with 4 cores:"),
      code("Average time in milliseconds, section 100", `
users           1       25
slow index      0.48    3.69
fast index      0.08    0.38`),
      text("Work that seemed small multiplies. A copy of the production data on your laptop is good, but it does not show this effect. Nobody else is using your laptop. So read the plan carefully. This gives more certainty than a quick benchmark. A real load test is better still, but costs more."),
      heading("Why not a bigger server?"),
      text("Analogy: a motorway with more lanes carries more cars. No single car gets faster. For years, each new processor was much quicker than the last. That ended early in this century. Since then, computers gain more cores, so more lanes. A single query usually runs on one, or on a few."),
      text("The same is true for more servers. They answer more questions per second. They do not answer one question faster. Two words belong here:"),
      list(
        "Response time: how long one request takes.",
        "Throughput: how many requests are finished per second.",
      ),
      text("The search tree works by itself for response time, in every kind of database. MongoDB needs the right indexes just as PostgreSQL does."),
      heading("Production can be slower than your laptop"),
      text("On your laptop, the program and the database are neighbours. In a data centre, there is a network between them, often a firewall, a load balancer and more. Each adds a delay to each question. A page with 200 small queries feels every one of them."),
      text("Disks add another delay. A disk with a turning plate needs some milliseconds to move its arm. A solid-state disk has no arm and is far quicker. Databases also keep blocks that are used often in memory, and the root of an index is practically always there. So the first run of a query is often slower than the second. When you compare, compare second runs, and count blocks as well as time."),
      heading("A word on spreading data over many machines"),
      text("Some systems promise growth without limits, by placing copies on many machines. If all copies must agree at each write, a write waits for all, and it fails if one is unreachable. This strict agreement can be arranged across databases with a \"two-phase commit\": first everybody promises, then everybody does it."),
      text("The alternative is to write to some copies and let the others follow. This is called eventual consistency. It is quick and survives failures, but two copies may accept contradicting changes, and somebody must resolve that. In the end all copies are equal. That does not mean that they are right. The CAP theorem says it briefly: when the network between machines breaks, you can keep all copies equal or keep answering everyone, but not both."),
      text("None of this makes a badly indexed query fast."),
    ],
    check: {
      question: "Two plans are equal, but one query reads 119 blocks and the other 5. What does this tell you?",
      options: ["The first table is damaged", "The second query returns fewer rows", "One condition of the first is only a filter in the index", "The first query needs a sort"],
      answer: 2,
      why: "Both find the same rows. The first walks along a whole section because another column stands in between.",
    },
  },
  {
    slug: "joins-from-java-to-the-database",
    title: "Joins, from Java down to the database",
    summary: "The hidden loop of a mapping library, three ways to join, and which index helps which of them.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A join brings together what was stored apart. The database always joins two tables at a time. With four tables, it joins two, then the result with the third, and so on. The order does not change the result, but it changes the time, and the planner tries many orders. For 4 tables there are 24, for 10 there are 3,628,800, so with many tables databases stop trying all of them. The rows usually flow on at once from one join to the next, without storing the result between. This is called pipelining."),
      heading("The loop you did not write"),
      code("java", `
List<Employee> people = em.createQuery(
        "select e from Employee e where upper(e.lastName) like 'WIN%'", Employee.class)
    .getResultList();
for (Employee e : people) {
    for (Sale s : e.getSales()) {     // each time a new query!
        total = total.add(s.getAmount());
    }
}`),
      text("One query for the people, and then one more for the sales of each person. For 200 people, that is 201 queries. It is known as the N+1 problem. It is easy to miss, because every single query is quick."),
      text("What makes it slow is the way, not the work. Suppose the database needs 0.1 ms per query and the network 1 ms there and back. Then 201 queries take over 200 ms, nearly all of it waiting. One join carries more data, because the person's name is repeated for each sale, but it travels once. The number of trips counts more than the amount."),
      heading("Make it visible"),
      text("Switch on the log of SQL while you develop. In Spring Boot:"),
      code("application.properties", `
logging.level.org.hibernate.SQL=debug`),
      text("Open a page, and count the lines. Do not leave this on in production."),
      heading("Ask for the join"),
      code("java", `
List<Employee> people = em.createQuery("""
        select distinct e from Employee e
        left join fetch e.sales
        where upper(e.lastName) like 'WIN%'""", Employee.class)
    .getResultList();`),
      list(
        "`left join`, or people without sales disappear.",
        "`distinct`, because the join delivers a person once for each sale. Since Hibernate 6, the library removes these doubles by itself. In older versions, look at the SQL: the word may also go to the database and cause needless work there.",
        "Decide at the query and not at the class. If you mark `sales` as \"always load\" (eager), the phone list will load all sales, too.",
      ),
      heading("Way 1: nested loops"),
      text("For each row on the left, look up the partners on the right. This is exactly what your Java loop did, but inside the database without the trips. It suits a small left side. It needs:"),
      steps(
        "an index for the condition on the left, here on `UPPER(last_name)`,",
        "an index on the join columns on the right, here `sale (company_id, employee_id)`.",
      ),
      heading("Way 2: hash join"),
      text("If the left side is large, thousands of lookups are too many. The database reads one side completely and puts it into a hash table in memory, with the join columns as the key. Then it reads the other side once and looks into the hash table for each row."),
      code("Sales since June with their people", `
Hash Join
  Index Scan using sale_day on sale        276,201 rows
    Index Cond: (sold_on > '2026-06-01')
  Hash                                     memory: 7,478 kB
    Seq Scan on employee                   100,000 rows`),
      text("Three things follow, and they surprise people:"),
      list(
        "An index on the join columns does not help here. Nobody looks anything up in the table.",
        "An index on the other conditions does help. Here it is `sold_on`.",
        "The hash table should fit into memory. The database takes the smaller side for it. You can make it smaller with another condition, or with fewer columns.",
      ),
      text("We ran the same query with four named columns in place of `select *`. The memory fell from 7,478 to 5,712 kB. Our people have few columns. With long texts in the row, the gain is far larger."),
      heading("Load only the columns you need, from Java"),
      code("java", `
public record SaleLine(LocalDate soldOn, BigDecimal amount, String lastName) {}

List<SaleLine> lines = em.createQuery("""
        select new com.example.SaleLine(s.soldOn, s.amount, e.lastName)
        from Sale s join s.employee e
        where s.soldOn > :day""", SaleLine.class)
    .setParameter("day", day)
    .getResultList();`),
      text("For a list on a page, this is often the best answer: one trip, few columns, and no object that the library must watch for changes. JPA also knows \"lazy\" columns, but a library may ignore the wish. And if it follows it, a loop can load the column once for each row, which is the N+1 problem again."),
      heading("Way 3: merge join"),
      text("Both sides are sorted by the join columns. Then two fingers walk down the two lists, like the two sides of a zip. Neither side is preferred, so the order of the tables does not matter, and it can deliver the rows without partner of both sides (a full outer join). Sorting both sides is expensive. It pays off if an index already delivers them in order."),
      code("Which index helps?", `
              left side: condition     right side: join columns
nested loops  yes                      yes
hash join     yes                      no
merge join    yes                      only if it delivers the sorted order`),
      note("MySQL had only nested loops for many years. Hash joins came with version 8.0.18. Advice from older books may no longer fit."),
    ],
    check: {
      question: "A hash join of two large tables is slow. Which index is likely to help?",
      options: ["One on the join columns of the smaller table", "One on the join columns of both tables", "One on the date by which the larger table is filtered", "None can help"],
      answer: 2,
      why: "A hash join does not look anything up by the join columns. An index on an independent condition reduces the rows that must be read.",
    },
  },
  {
    slug: "rows-that-lie-together",
    title: "Rows that lie together",
    summary: "The clustering factor, filters in an index on purpose, queries that never touch the table, and tables that are an index.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Reading one block costs about the same whether you need one row of it or fifty. So it matters which rows are neighbours. This lesson has nothing to do with clusters of computers. Here, a cluster means rows that lie close together."),
      heading("Two indexes, one table, a big difference"),
      text("Our sales were stored day after day. An index on the day fits the order of the table: neighbours in the index are neighbours in the table. An index on (day, product) sorts the products within the day, and in the table they are mixed."),
      code("1,400 sales of one day", `
index (sold_on)               27 blocks
index (sold_on, product_id)   1,405 block visits`),
      text("How well both orders fit is called the clustering factor. PostgreSQL shows it as `correlation` in `pg_stats`: 1 for the day (perfect), nearly 0 for the product (no relation). The planner uses it when it guesses the cost of fetching rows. The 1,405 visits go to the same few blocks again and again, which then stand in memory. So it is less terrible than it looks."),
      text("You could sort the table to fit an index (`CLUSTER` in PostgreSQL). But a table can have only one order, and new rows do not keep to it."),
      heading("A filter in the index, on purpose"),
      text("You learned that a filter in an index is a warning sign. Sometimes it is a tool:"),
      code("sql", `
SELECT first_name, last_name, phone
FROM employee
WHERE company_id = 30 AND last_name LIKE '%an%';`),
      text("`LIKE '%an%'` can never narrow the walk. But with an index on `(company_id, last_name)`, the database can check the name in the index and fetch only the rows that fit. Without the name in the index, it fetches all 9,000 rows of the company first."),
      text("Extend an existing index like this. Do not create a new one only for a filter. Whether your database checks such a filter in the index depends on product and version, so look at the plan. PostgreSQL 16 did it in our test only when it could answer the whole query from the index."),
      heading("Never touching the table"),
      text("If the index contains every column that the query mentions, the table is not needed. This is an index-only scan, and such an index is called covering."),
      code("sql", `
CREATE INDEX sale_company_amount ON sale (company_id, amount);
SELECT SUM(amount) FROM sale WHERE company_id = 7;`),
      code("33,333 sales of one company, spread over the whole table", `
without this index    15,385 blocks (the whole table)
index-only            131 blocks`),
      text("The gain is large when you read many rows that lie scattered. For one row, you save one block, which is nothing."),
      text("Now a colleague adds a condition: only since June."),
      code("sql", `
SELECT SUM(amount) FROM sale WHERE company_id = 7 AND sold_on > DATE '2026-06-01';`),
      text("Fewer rows, so it should be quicker? It read 4,494 blocks instead of 131. The day is not in the index, so the trick is over, and the database took another way. What counts is not how many rows come out, but how many must be looked at."),
      note("Protect such a query with a comment: \"answered from index sale_company_amount only, check the plan before adding columns\". And never write `select *` out of habit."),
      text("An index on `UPPER(last_name)` does not contain `last_name`, so it cannot answer a query that shows the name. This is one more reason to index the plain column."),
      text("In PostgreSQL, the table is still visited for blocks that changed recently, until `VACUUM` has marked them as clean. The plan shows this as `Heap Fetches`."),
      heading("Passengers in an index"),
      text("Some columns are needed only to be shown, not to be searched. PostgreSQL (since 11) and SQL Server have a place for them:"),
      code("sql", `
CREATE INDEX employee_list ON employee (company_id, last_name) INCLUDE (first_name, phone);`),
      text("The extra columns stand only in the leaves. The tree above stays small. They cannot narrow a search. They also work with a unique index without changing what must be unique."),
      text("There are limits for the size of an entry:"),
      code("Limits (check the manual of your version)", `
PostgreSQL    about 2,700 bytes per entry, 32 columns
SQL Server    1,700 bytes of key, 900 for the clustered index, 32 columns; INCLUDE does not count
MySQL InnoDB  3,072 bytes with the usual row format, 16 columns
Oracle        about 6,400 bytes with 8 kB blocks, 32 columns`),
      text("In PostgreSQL, you notice the limit only when somebody saves a long value and the insert fails."),
      heading("Tables that are an index"),
      text("If an index can contain all columns, why keep a table at all? Some databases store the table inside its primary key index. The leaves hold the complete rows. MySQL (InnoDB) and SQL Server call this a clustered index, Oracle an index-organised table."),
      text("A search by the primary key becomes ideal: down the tree, and there is the row. A range of keys lies together."),
      text("The bill comes with the second index. In a normal table, a row stays where it is, so an index can note its place. In a tree, rows move when a block gets full. So the second index notes the primary key instead, and each hit needs another walk down the main tree:"),
      code("One search with a second index", `
normal table       second index -> row
clustered table    second index -> key -> walk down the main tree -> row`),
      text("It has a consequence for the primary key: in MySQL, it is repeated in every other index. Keep it short."),
      text("And one pleasant effect: the second index contains the key anyway. So \"ids of all sales on this day\" needs only the second index."),
      code("What the products do", `
MySQL InnoDB   always clustered by the primary key
SQL Server     clustered by default, NONCLUSTERED for a normal table
Oracle         normal by default, ORGANIZATION INDEX for the other kind
PostgreSQL     always a normal table; CLUSTER sorts it once`),
      text("A table with only one index is a good candidate for clustering. With many other indexes, and where you can choose, a normal table is often better."),
      heading("Columns side by side"),
      text("A row is itself a cluster: all its columns lie in one block. Reports often read two columns of millions of rows. For this, some databases store each column on its own. They are called column stores, and data warehouses use them."),
    ],
    check: {
      question: "A query was answered from the index alone. Somebody adds one more column to the SELECT. What can happen?",
      options: ["Nothing, one column is small", "The query fails", "Every row must now be fetched from the table", "The index grows by itself"],
      answer: 2,
      why: "The index does not contain the new column. The table is needed again, once for each matching row.",
    },
  },
  {
    slug: "sorted-without-sorting",
    title: "Sorted without sorting",
    summary: "How an index delivers rows in order, when the order breaks, and how groups, maximums and NULL fit in.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Sorting has a hidden weakness. The first row can appear only after the last one was read, because the last one might belong at the top. With a million rows, that means waiting and memory. An index is already sorted. If the database can use this order, the first row comes out at once."),
      heading("Extend the index by the sort column"),
      code("sql", `
SELECT sold_on, product_id, amount FROM sale
WHERE sold_on = DATE '2026-06-01'
ORDER BY product_id;`),
      text("With an index on `(sold_on)`, the plan has a step `Sort`. With `(sold_on, product_id)`, the step is gone. Inside one day, the index is sorted by product."),
      code("The index (sold_on, product_id)", `
31 May    3  8  15  90  170
1 June    1  4   9  88  199     one day: sorted by product
2 June    2  5  11  70  180`),
      text("Now ask for two days, still sorted by product. Look at the picture: after 199 comes 2. The order holds within a day but not across two. The database must sort. Our plans showed exactly this: no sort for one day, a sort for two."),
      note("With an equal sign on the first columns, the index is sorted by the next one. With a range, it is not."),
      heading("The plan still sorts. Why?"),
      text("There are two possible reasons. Either the index does not have the order you think, or the planner finds sorting cheaper. A small test tells you which: write the full definition of the index into `ORDER BY`, here `ORDER BY sold_on, product_id`."),
      list(
        "The sort is gone: your original order does not fit the index.",
        "The sort is still there: the planner prefers it. Often it is right, as in our test with a well-placed index on `(sold_on)` alone. Reading 27 blocks and sorting 1,400 rows is cheaper than 1,405 visits.",
      ),
      text("The planner thinks of the time to the last row. If you need only the first ten, tell it so. The next lesson is about that."),
      heading("Backwards and mixed"),
      text("The leaves are linked in both directions, so `ORDER BY sold_on DESC, product_id DESC` works with the same index, read from the end. The plan says `Index Scan Backward`."),
      text("But `ORDER BY sold_on ASC, product_id DESC` does not. After the largest product of 1 June, the reader would have to jump over 2 June and read it backwards. Define the index with the same mixture:"),
      code("sql", `
CREATE INDEX sale_mixed ON sale (sold_on ASC, product_id DESC);`),
      text("For `WHERE`, this index is as good as the other. MySQL ignored `DESC` in an index before version 8.0."),
      text("You need this only for mixed directions. For all columns turned around, reading backwards is enough."),
      note("Newer PostgreSQL versions know a middle way. If the rows are already sorted by the first column, only each small group is sorted by the second. The plan calls it `Incremental Sort`."),
      heading("Where does NULL go?"),
      text("The standard does not say whether NULL comes first or last. The products chose differently:"),
      code("Order with ascending sort", `
             NULL comes   NULLS FIRST / LAST in ORDER BY   in the index
PostgreSQL   last         yes                              yes
Oracle       last         yes                              no
MySQL        first        no                               no
SQL Server   first        no                               no`),
      text("If a list looks different after a move to another database, this may be the reason. With `ORDER BY due DESC NULLS LAST`, an index must have the same clause, or the database sorts."),
      heading("Groups"),
      text("`GROUP BY` can work in two ways:"),
      list(
        "Hash: a table in memory with one entry for each group. It needs memory for the groups only. The result appears at the end, in no order.",
        "Sorted: rows of a group arrive one after the other. When the next group begins, the last one is finished and can be delivered at once.",
      ),
      code("Sales per product on one day", `
index (sold_on)               HashAggregate
index (sold_on, product_id)   GroupAggregate, no sort`),
      text("With the sorted way, we asked for the first three products only. The database read 22 of 1,400 sales and stopped."),
      text("The rules are those of `ORDER BY`: one day works, two days do not. `ASC` or `DESC` does not matter for groups, although some products are choosy about it."),
      heading("What else profits?"),
      text("Everything that needs an order: `DISTINCT`, `UNION` (it removes doubles), window functions with `OVER (PARTITION BY ... ORDER BY ...)`, and the merge join. And the simplest of all:"),
      code("sql", `
SELECT MAX(sold_on) FROM sale;`),
      text("The database went to the end of the index and read one entry: 4 blocks for a million rows."),
    ],
    check: {
      question: "The index is `(shop, day)`. For which query must the database sort?",
      options: ["`WHERE shop = 5 ORDER BY day`", "`WHERE shop = 5 ORDER BY day DESC`", "`ORDER BY shop, day`", "`WHERE shop > 5 ORDER BY day`"],
      answer: 3,
      why: "With several shops, the days begin anew for each shop. With one shop, they are sorted, and they can be read in both directions.",
    },
  },
  {
    slug: "the-first-ten-and-the-next-ten",
    title: "The first ten and the next ten",
    summary: "Show the newest entries in the same time whether the table has a thousand rows or a billion, and turn pages without counting.",
    level: "advanced",
    minutes: 12,
    body: [
      text("\"The ten latest messages\" is one of the most frequent queries of all. It can cost four blocks or the whole table."),
      heading("Tell the database that you want only ten"),
      text("You could send the query without a limit, read ten rows in Java and close it. But then the planner prepares for all rows and may choose to sort everything. Say it in the SQL:"),
      code("The first ten in each product", `
Standard     SELECT * FROM sale ORDER BY sold_on DESC FETCH FIRST 10 ROWS ONLY
             (PostgreSQL, Oracle since 12c, DB2)
MySQL        ... ORDER BY sold_on DESC LIMIT 10          (PostgreSQL, too)
SQL Server   SELECT TOP 10 * FROM sale ORDER BY sold_on DESC
             ... ORDER BY sold_on DESC OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY
old Oracle   SELECT * FROM (SELECT * FROM sale ORDER BY sold_on DESC) WHERE rownum <= 10`),
      text("In old Oracle, the inner query is needed because `rownum` is counted before the sort."),
      heading("With and without an index"),
      text("With an index on `sold_on`, the database starts at the end, reads ten entries, and stops. This took 4 blocks for a million sales. It would take about the same for a hundred million. The time depends on the number of rows you want, not on the size of the table."),
      text("Without an index, it reads the whole table. The limit still helps a little: it must remember only the best ten at any moment, and not sort them all."),
      heading("A list needs one fixed order"),
      text("A thousand sales have the same day. In which order do they appear? The database may choose, and it may choose differently each time, for example when several processors work together. Then a sale appears on page 1 and again on page 2, and another is never shown."),
      text("So end every sorting for pages with something unique:"),
      code("sql", `
CREATE INDEX sale_page ON sale (sold_on, sale_id);
SELECT * FROM sale ORDER BY sold_on DESC, sale_id DESC FETCH FIRST 10 ROWS ONLY;`),
      heading("Page two, by counting"),
      code("sql", `
... ORDER BY sold_on DESC, sale_id DESC OFFSET 10 ROWS FETCH NEXT 10 ROWS ONLY;`),
      text("It is simple, and you can jump to any page. But the database must count from the start each time. At row 100,000, we measured 2,308 blocks in place of 4. And if a new sale arrives while you read page 1, everything moves down by one, and page 2 begins with a row you have already seen."),
      heading("Page two, by remembering"),
      text("Remember the last row of page 1, and ask for what comes after it:"),
      code("PostgreSQL", `
SELECT * FROM sale
WHERE (sold_on, sale_id) < (:last_day, :last_id)
ORDER BY sold_on DESC, sale_id DESC
FETCH FIRST 10 ROWS ONLY;`),
      text("At the same place in the table, this read 5 blocks. It is called keyset pagination, or the seek method. New rows at the top do not disturb it."),
      text("`(a, b) < (x, y)` compares like words in a dictionary: first `a` with `x`, and only if they are equal, `b` with `y`. It does not mean \"a smaller and b smaller\"."),
      heading("The same without that comparison"),
      text("PostgreSQL and DB2 use such pairs with an index. Others do not, or not for the index. There, write it out. But be careful how:"),
      code("Three ways to say the same", `
A   WHERE sold_on < :d OR (sold_on = :d AND sale_id < :id)
B   WHERE sold_on <= :d AND NOT (sold_on = :d AND sale_id >= :id)
C   WHERE sold_on <= :d AND (sold_on < :d OR (sold_on = :d AND sale_id < :id))`),
      text("All three are correct. But in A, there is no simple condition that holds for all rows, so the planner finds no starting point. Our test read 2,434 blocks for A and 5 for B. B and C begin with `sold_on <= :d`, which gives the walk its start. B is safer than C, because in C the first part looks superfluous, and somebody will remove it one day."),
      heading("What you give up"),
      list(
        "No jump to page 57. Often nobody needs it. Lists that load more while you scroll fit well.",
        "For \"back\", turn all comparisons and sort directions around, and reverse the ten rows in your program.",
        "The program must hand the last values to the browser and get them back. Pack them into one text, often called a cursor.",
      ),
      heading("By numbering the rows"),
      code("sql", `
SELECT * FROM (
  SELECT s.*, ROW_NUMBER() OVER (ORDER BY sold_on DESC, sale_id DESC) AS rn
  FROM sale s
) t WHERE rn BETWEEN 11 AND 20;`),
      text("Good databases notice that they can stop at 20. Oracle and SQL Server have done so for long, and PostgreSQL 16 did it in our test (`Run Condition` in the plan, 4 blocks). It is about as good as counting, so late pages stay slow. Window functions are made for calculations. For pages, the other two ways are clearer."),
    ],
    check: {
      question: "Why must the sort order of a paged list end with a unique column?",
      options: ["Otherwise the index cannot be created", "To make the query shorter", "Rows with equal values could change places between two pages", "Because OFFSET demands it"],
      answer: 2,
      why: "If several rows are equal for the sorting, the database may deliver them in any order. Then some appear twice and others never.",
    },
  },
  {
    slug: "what-writing-really-costs",
    title: "What writing really costs",
    summary: "Measured inserts, updates and deletes with none to five indexes, and why two databases can behave quite differently.",
    level: "advanced",
    minutes: 11,
    body: [
      text("An index is a copy. Each write must keep the copy correct. How much does it cost? We measured."),
      heading("Insert"),
      code("200,000 new rows with random values, PostgreSQL 16, first run, in milliseconds", `
indexes    0      1      2      3      4      5
time       149    444    657    1091   1345   1639`),
      text("The first index makes the biggest jump: three times as long. Without an index, the row goes into any free space. With one, the database must walk down the tree, find the exact leaf, and put the entry there. Each further index repeats the work. On other systems and with other data, the jump can be far bigger."),
      text("An `INSERT` has no `WHERE`, so an index cannot help it find anything. Or can it? There are two indirect ways: a foreign key must check that the customer exists, and `INSERT ... SELECT` has a query inside. Both are quicker with the right index, but on the other table or the source."),
      heading("When a leaf is full"),
      text("If there is no space in the leaf, the database splits it. Half of the entries move to a new block, and the branch above gets one more entry. If the branch is full too, it is split as well, and so on up to the root. When the root splits, the tree gets one more layer. This is the only way in which it grows."),
      text("Values that always increase, such as a running number, go to the right end. Random values, such as random UUIDs, go everywhere and touch many blocks. If you need UUIDs as keys, look at version 7, which begins with the time."),
      heading("Loading a lot"),
      text("For a large load into an empty table: load first, create the indexes afterwards. Sorting once is quicker than finding a place a million times. Do not do this while others need the table, because every query would read all of it."),
      heading("Delete"),
      text("A `DELETE` has a `WHERE`, so it first works like a `SELECT`. A good index makes it quick, and `EXPLAIN` works for it, too. Then the row must also leave the indexes."),
      text("Here the databases differ. In many, more indexes make deleting slower. In PostgreSQL, we measured about 57 ms for 200,000 rows with one index, and 67 ms with five. It only marks the rows as dead. The entries in the indexes are cleaned later by `VACUUM`. The work has not disappeared, it has moved."),
      text("The mark exists because of MVCC, multi-version concurrency control. Readers may still see the old version of a row while somebody changes it, so nobody waits."),
      heading("Everything at once"),
      code("sql", `
TRUNCATE TABLE event_import;`),
      text("This empties a table at one stroke, much faster than `DELETE` without `WHERE`. Know its side effects:"),
      list(
        "Triggers for deleted rows do not run.",
        "In Oracle and MySQL, it also commits: everything you did before becomes final. In PostgreSQL and SQL Server, you can still roll it back. We tried it in PostgreSQL, and the rows came back.",
      ),
      heading("Update"),
      text("An update is like a delete and an insert in the index: the old entry goes, and a new one comes at another place. In Oracle, SQL Server and MySQL, only indexes that contain a changed column are touched. So change only the columns that really changed."),
      text("Libraries often do not. Hibernate writes all columns by default. With `@DynamicUpdate` on the class, it writes only the changed ones, but then it must build the SQL anew each time. Use it for tables with many columns and indexes, and measure."),
      text("PostgreSQL surprises again:"),
      code("Update of all 200,000 rows, in milliseconds", `
indexes                 1      2      3      4      5
one column changed      525    1000   1753   2325   3091
five columns changed    512    920    1466   1964   2680`),
      text("Changing one indexed column is not cheaper than changing five. An update in PostgreSQL writes a new version of the whole row at a new place, and every index must point there. There is one exception. If no indexed column changes and the block has space left, no index is touched. This is called a HOT update. So in PostgreSQL, do not index columns that change all the time without a good reason, such as \"last seen\"."),
      note("The advice \"update only what changed\" is right for most databases, but the reason is not the same everywhere. Measure on yours."),
      heading("Can a write skip an index?"),
      text("Yes, if the row does not belong in it. A partial index over open jobs is not touched when a finished job is inserted. In Oracle, a row whose indexed columns are all NULL has no entry."),
    ],
    check: {
      question: "You must load 50 million rows into a new, empty table. What is a good order?",
      options: ["Create all indexes first, then load", "Load, then create the indexes, then collect statistics", "Load without ever creating indexes", "Create half of the indexes first"],
      answer: 1,
      why: "Building an index once over finished data is much quicker than 50 million single insertions. The statistics tell the planner about the new amount.",
    },
  },
  {
    slug: "asking-each-database-for-its-plan",
    title: "Asking each database for its plan",
    summary: "The commands, the names of the steps, and how to see in four products which condition finds and which only filters.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Keep this page open the next time a query is slow. We ran the PostgreSQL parts. The others follow the manuals of the products."),
      heading("PostgreSQL"),
      code("sql", `
EXPLAIN SELECT ...;                       -- plan with guesses, runs nothing
EXPLAIN (ANALYZE, BUFFERS) SELECT ...;    -- runs it, with real rows, times and blocks`),
      text("Since version 18, `ANALYZE` shows the blocks by itself. It really runs the statement, so for changes:"),
      code("sql", `
BEGIN;
EXPLAIN (ANALYZE, BUFFERS) UPDATE employee SET phone = NULL WHERE company_id = 20;
ROLLBACK;`),
      text("A query with parameters is prepared first:"),
      code("sql", `
PREPARE by_company (int) AS SELECT * FROM employee WHERE company_id = $1;
EXPLAIN (ANALYZE) EXECUTE by_company (20);
DEALLOCATE by_company;`),
      code("One line, part by part", `
Seq Scan on employee  (cost=0.00..2065.00 rows=3100 width=30) (actual time=0.7..7.7 rows=3138 loops=1)
cost         until the first row .. until the last row, in units without a name
rows         guessed; in the second bracket: real
width        average bytes per row
loops        how often this step ran; times and rows are averages per run`),
      heading("Oracle"),
      code("sql", `
EXPLAIN PLAN FOR SELECT ...;
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);`),
      text("The first command stores the plan, the second shows it. It can differ from the plan of the real run, above all with parameters. For the last statement that really ran, use `DBMS_XPLAN.DISPLAY_CURSOR`."),
      heading("SQL Server"),
      text("In Management Studio, one button shows the estimated plan as a picture, and another records the real one with the next run. Details appear when the mouse rests on a step, so a screenshot is a poor way to ask for help. This prints everything as text:"),
      code("sql", `
SET STATISTICS PROFILE ON;
SELECT ...;
SET STATISTICS PROFILE OFF;`),
      heading("MySQL"),
      code("sql", `
EXPLAIN SELECT ...;                  -- a table
EXPLAIN FORMAT=TREE SELECT ...;      -- steps as a tree, since 8.0.16
EXPLAIN ANALYZE SELECT ...;          -- runs it, since 8.0.18`),
      text("In the table, look at `type` first, not at `key`. The word `index` there sounds good and is not: it means that the whole index is read."),
      heading("Reaching the rows"),
      code("What it means            PostgreSQL          Oracle                    SQL Server            MySQL (type)", `
whole table              Seq Scan            TABLE ACCESS FULL         Table Scan            ALL
whole index, in order    Index Scan          INDEX FULL SCAN           Index Scan            index
whole index, any order   -                   INDEX FAST FULL SCAN      Index Scan            -
one unique entry         Index Scan          INDEX UNIQUE SCAN         Index Seek            const, eq_ref
a stretch                Index Scan          INDEX RANGE SCAN          Index Seek            ref, range
then the row             (inside it)         BY INDEX ROWID            RID / Key Lookup      (inside it)
table not needed         Index Only Scan     no table step follows     no lookup follows     Using index`),
      text("In SQL Server, remember: Seek is good, Scan reads everything. PostgreSQL has one more kind. `Bitmap Index Scan` first collects all places, sorts them, and then `Bitmap Heap Scan` reads each block of the table once."),
      heading("Joining, sorting, grouping, stopping"),
      code("What it means            PostgreSQL          Oracle                    SQL Server            MySQL", `
loop                     Nested Loop         NESTED LOOPS              Nested Loops          the normal case
hash table               Hash Join + Hash    HASH JOIN                 Hash Match            hash join (tree)
two sorted lists         Merge Join          MERGE JOIN                Merge Join            -
sorting                  Sort                SORT ORDER BY             Sort                  Using filesort
only the best N          top-N heapsort      SORT ORDER BY STOPKEY     Sort (Top N Sort)     -
groups, sorted           GroupAggregate      SORT GROUP BY NOSORT      Stream Aggregate      no Using temporary
groups, hashed           HashAggregate       HASH GROUP BY             Hash Match (Aggr.)    Using temporary
stop early               Limit               COUNT STOPKEY             Top                   LIMIT, no filesort
numbering rows           WindowAgg           WINDOW NOSORT STOPKEY     Segment, Sequence     Using temporary`),
      text("\"Using filesort\" has nothing to do with files. It means any sort, in memory or on disk."),
      text("Stopping early is worth much only if the step below delivers row by row. A `Limit` above a `Sort` still reads everything."),
      heading("Which condition finds, which only filters?"),
      text("This is the most important question, and each product answers in its own way:"),
      code("decides the walk          checked in the index        checked on the row", `
Oracle         access                    filter, at an index step    filter, at a table step
SQL Server     Seek Predicates / SEEK    Predicate / WHERE           Predicate at the table
MySQL          key_len tells how much    Using index condition       Using where
PostgreSQL     Index Cond                Index Cond (!)              Filter`),
      text("Two traps:"),
      list(
        "Oracle sometimes lists a condition under both. If it appears as a filter, treat it as a filter.",
        "PostgreSQL shows both kinds as `Index Cond`. You must compare with the definition of the index: columns from the left with an equal sign, and the first range after them, decide the walk. Everything behind only filters. The number of blocks in `Buffers` shows the truth.",
      ),
      heading("Reading key_len in MySQL"),
      code("sql", `
CREATE TABLE demo (id1 INT, id2 INT, id3 INT, val INT);
CREATE INDEX demo_i ON demo (id1, id2, id3);
EXPLAIN SELECT * FROM demo WHERE id1 = 1 AND id2 = 1;   -- key_len 10
EXPLAIN SELECT * FROM demo WHERE id1 = 1 AND id3 = 1;   -- key_len 5`),
      text("An `INT` needs 4 bytes, and one more if NULL is allowed. So 10 means two columns, and 5 means one. In the second query, `id3` is only a filter, because `id2` is missing."),
      heading("A plan for reading plans"),
      steps(
        "Start with the innermost step. What is fetched first?",
        "Compare guessed and real rows. A factor of ten or more points to statistics.",
        "Find the step where many rows go in and few come out. Can this condition go into the index, further to the left?",
        "Look for sorts and loops with high numbers.",
        "Change one thing. Measure again, twice, and compare blocks as well.",
      ),
    ],
    check: {
      question: "In PostgreSQL, the plan shows `Index Cond: ((section = 1) AND (id2 = 5))` and reads hundreds of blocks for four rows. What do you check?",
      options: ["Whether the table has a primary key", "Whether another column stands between section and id2 in the index", "Whether the query has a LIMIT", "Whether the server has enough memory"],
      answer: 1,
      why: "PostgreSQL shows filters inside the index under Index Cond, too. Only the definition of the index tells you whether id2 really narrows the walk.",
    },
  },
];
