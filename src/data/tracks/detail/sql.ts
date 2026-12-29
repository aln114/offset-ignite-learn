import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const sqlDetail: Lesson[] = [
  {
    slug: "building-and-changing-tables",
    title: "Building and changing tables",
    summary: "Design tables step by step, pick exact types, load and change rows, and understand the errors a database gives you.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A database is only as good as its tables. Take a small library as an example: members borrow books."),
      heading("Where tables came from"),
      text("Early databases linked records like a chain or a tree, and a program had to walk along the links. In the relational model, everything is a table, and tables refer to each other through values. You say what you want, not how to find it. That is why SQL is called a declarative language."),
      list(
        "Schema statements create things: `create`, `alter`, `drop`.",
        "Data statements work with rows: `select`, `insert`, `update`, `delete`.",
        "Transaction statements begin, save and undo.",
      ),
      text("What you create is described in the database itself, in the data dictionary."),
      heading("From idea to table"),
      list(
        "Write down everything you want to know about a member: name, address, birthday, favourite subjects.",
        "Split what has parts: first name, last name, street, city.",
        "Move lists into a table of their own. Several favourite subjects need the table `favourite`, with one row each.",
        "Give every table a key.",
      ),
      code("The result", `
create table member (
  id        integer generated always as identity primary key,
  last_name varchar(60) not null,
  joined    date not null default current_date,
  status    char(1) not null check (status in ('A', 'P'))
);
create table favourite (
  member_id integer not null references member (id),
  subject   varchar(40) not null,
  primary key (member_id, subject)
);`),
      heading("Types in detail"),
      list(
        "`char(2)` always has two characters, `varchar(60)` up to sixty. Long texts have `text`.",
        "A character set says which letters are possible. UTF-8 covers all languages. A collation says how they are sorted and compared.",
        "`numeric(8, 2)`: eight digits, two of them after the point. Use it for money.",
        "`date`, `time`, `timestamp`, and an interval for a length of time. With time zones, store the moment and convert when showing.",
      ),
      heading("Rows in and out"),
      code("Four statements", `
insert into member (last_name, status) values ('Rao', 'A'), ('Mehta', 'A');
update member set status = 'P' where id = 2;
delete from favourite where member_id = 2;
insert into archive select * from member where status = 'P';`),
      text("Run the `where` part as a `select` first. Without `where`, all rows are meant."),
      heading("When it says no"),
      list(
        "Duplicate key: a row with this key exists.",
        "Foreign key: the member you refer to does not exist, or you delete one that others still use. `on delete cascade` deletes those too, `on delete set null` empties the link.",
        "Check or not null: the value breaks a rule.",
        "Invalid date: write `date '2027-02-28'`. A text such as '02/03/27' means different days in different countries.",
      ),
      note("`alter table member add column email varchar(120)` changes an existing table. On a large live table, first find out how long it locks."),
    ],
    check: {
      question: "A member can have several favourite subjects. Where do they go?",
      options: ["Into one text with commas", "Into columns subject1 to subject5", "Into a table with one row per member and subject", "Into the status"],
      answer: 2,
      why: "Each fact has its own row, so you can search, count and extend.",
    },
  },
  {
    slug: "filters-text-and-dates",
    title: "Filters, text and dates",
    summary: "Combine conditions safely, search in text, and calculate with numbers and dates.",
    level: "beginner",
    minutes: 9,
    body: [
      text("Most questions begin with a filter. Small mistakes in it give wrong answers without any error."),
      heading("and, or, not"),
      text("`and` binds more tightly than `or`. Use brackets whenever both appear."),
      code("Not the same", `
where city = 'Pune' or city = 'Delhi' and status = 'A'      -- everyone from Pune, active or not
where (city = 'Pune' or city = 'Delhi') and status = 'A'    -- active people from both`),
      heading("Kinds of condition"),
      list(
        "`between 10 and 20` includes both ends, and the smaller value must come first.",
        "For moments in time, write `at >= date '2027-01-01' and at < date '2027-02-01'`. With `between`, most of the last day would be missing.",
        "`in ('A', 'P')` for one of several.",
        "`like 'Ra%'` begins with, `like '_a%'` has an \"a\" in second place. `%` stands for any number of characters, `_` for one.",
        "Patterns: `~` in PostgreSQL, `regexp` in MySQL.",
        "`is null`. `= null` is never true, and `status <> 'A'` leaves out rows without a status.",
      ),
      heading("Text"),
      code("Useful functions (PostgreSQL)", `
select 'It''s late',                              -- two quotes for one
       last_name || ', ' || first_name,
       length(note), upper(code), trim(name),
       substring(code from 1 for 3),
       position('@' in email),
       replace(phone, ' ', '')
from member;`),
      text("In MySQL, use `concat(a, b)`, because `||` means \"or\" there by default."),
      heading("Numbers"),
      text("`round(x, 2)`, `ceil(x)`, `floor(x)`, `abs(x)`, `mod(a, b)`. In several databases, dividing two whole numbers cuts off the rest: `7 / 2` is 3. Write `7 / 2.0`."),
      heading("Dates"),
      code("PostgreSQL", `
select current_date + 14                                   as due,
       current_timestamp - interval '3 hours'              as earlier,
       date_trunc('month', current_date)                   as first_of_month,
       extract(year from joined)                           as year,
       age(current_date, birthday)                         as age,
       to_char(joined, 'DD Mon YYYY')                      as shown
from member;`),
      text("The names differ between products, so look them up. MySQL has `date_add`, `datediff` and `date_format`. Adding a month to 31 January gives the last day of February."),
      heading("Changing types"),
      text("`cast('42' as integer)` changes a type and fails if it does not fit. Convert the value you search for and not the column, or an index cannot help."),
      note("Sorting text that contains numbers gives 1, 10, 2. Store numbers as numbers."),
    ],
    check: {
      question: "Which rows does `where status <> 'A'` leave out besides 'A'?",
      options: ["None", "Rows in which the status is null", "Rows with an empty text", "Rows with 'P'"],
      answer: 1,
      why: "A comparison with null is unknown, and only true conditions let a row through.",
    },
  },
  {
    slug: "joins-sets-and-groups-in-detail",
    title: "Joins, sets and groups in detail",
    summary: "Join any number of tables, use a table twice, combine results, and build totals and subtotals.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Joins, sets and groups answer most real questions once you can combine them."),
      heading("Joins, one at a time"),
      text("Without a condition, every row meets every other: ten members and a hundred books give a thousand rows. This is a cross join. It is useful for making things, such as all days times all rooms."),
      code("Three tables and one of them twice", `
select m.last_name, b.title, h.last_name as helped_by
from loan l
join member m      on m.id = l.member_id
join book b        on b.id = l.book_id
left join staff h  on h.id = l.staff_id
where l.returned_on is null;`),
      list(
        "The order of inner joins does not change the result.",
        "A table used twice needs two different short names.",
        "A self join connects a table with itself: employee and boss.",
        "Conditions need not be \"equal\". Joining on `a.id < b.id` gives each pair once.",
        "With several outer joins, begin with the table whose rows must all stay.",
        "`natural join` picks columns with equal names by itself. Avoid it, because a new column silently changes the result.",
      ),
      heading("Sets"),
      text("Two results with the same number and kinds of columns can be combined."),
      list(
        "`union` removes doubles, `union all` keeps them and is faster.",
        "`intersect`: in both. `except`: in the first and not in the second.",
        "`order by` stands at the very end and uses the names of the first query.",
        "`intersect` binds more tightly than the others. Use brackets.",
      ),
      heading("Groups"),
      list(
        "`count(*)` counts rows, `count(x)` counts values that are not null, and `count(distinct x)` counts different ones.",
        "`sum`, `avg`, `min` and `max` skip null. The average of 10, null and 20 is 15.",
        "Every column in `select` is either in `group by` or inside an aggregate.",
        "You can group by an expression: `group by extract(year from lent_on)`.",
      ),
      code("Totals with subtotals", `
select city, status, count(*)
from member
group by rollup (city, status);     -- plus one row per city, plus one for all`),
      text("In the extra rows, the missing value is null. `grouping(city)` tells whether it is such a row. `cube` gives every combination."),
      text("`where` filters rows before grouping, and `having` filters groups afterwards."),
      note("Joining two detail tables to the same parent multiplies rows. Three loans and two fines give six rows, and every sum is wrong. Add up each one first, then join."),
    ],
    check: {
      question: "A parent has 3 loans and 2 fines. You join both and count. What do you get?",
      options: ["5", "6", "3", "2"],
      answer: 1,
      why: "Each loan meets each fine. Calculate each total in its own subquery.",
    },
  },
  {
    slug: "subqueries-and-case-in-detail",
    title: "Subqueries and conditions in detail",
    summary: "Place a query inside another in four ways, turn rows into columns, and avoid division by zero.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("A subquery is a question whose answer another question needs. Ask first: how many rows and columns does it return?"),
      heading("Shapes"),
      list(
        "One value: compare with `=` or `<`. If it returns several rows, you get an error.",
        "One column, many rows: `in`, `> all`, `= any`.",
        "Several columns: `where (book_id, lent_on) in (select ...)`.",
        "A whole table: in `from`, with a name.",
      ),
      text("`> all (...)` is true for an empty list, and `= any (...)` is false. A null in a list for `not in` removes every row."),
      heading("Dependent or not"),
      text("An independent subquery could run alone. A correlated one uses a value from the outer row."),
      code("Members with more than ten loans", `
select m.last_name
from member m
where 10 < (select count(*) from loan l where l.member_id = m.id);`),
      text("`exists` stops at the first match. The same works in `update` and `delete`:"),
      code("Keep a stored date up to date", `
update member m
set last_loan = (select max(l.lent_on) from loan l where l.member_id = m.id)
where exists (select 1 from loan l where l.member_id = m.id);`),
      heading("Making data"),
      text("Groups that exist nowhere can be written down, then joined:"),
      code("Classes of readers", `
select g.name, count(*)
from (select member_id, count(*) as n from loan group by member_id) c
join (values ('light', 1, 5), ('normal', 6, 20), ('heavy', 21, 100000)) as g (name, low, high)
  on c.n between g.low and g.high
group by g.name;`),
      heading("case"),
      code("Rows into columns", `
select book_id,
       sum(case when lent_on >= date '2027-01-01' then 1 else 0 end) as this_year,
       count(*) filter (where returned_on is null)                    as still_out
from loan
group by book_id;`),
      list(
        "The first condition that fits wins. Without `else`, the result is null.",
        "`coalesce(x, 0)` takes the first value that is not null.",
        "`x / nullif(n, 0)` gives null and no error if n is zero.",
        "`case` also works in `update`, for example to raise prices by different amounts in one statement, and in `order by` for an order of your own.",
      ),
      note("If a subquery gets hard to read, give it a name with `with`."),
    ],
    check: {
      question: "What does `price > all (select price from book where 1 = 0)` give?",
      options: ["False", "True for every price that is not null", "Null", "An error"],
      answer: 1,
      why: "Nothing in the empty list contradicts it.",
    },
  },
  {
    slug: "transactions-views-and-metadata",
    title: "Transactions, views and metadata",
    summary: "Save and undo in steps, hide complicated queries behind a view, and let the database describe itself.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("These tools turn a set of tables into something that many people can use safely."),
      heading("Transactions step by step"),
      code("Undo only a part", `
begin;
insert into loan (member_id, book_id) values (7, 31);
savepoint before_fine;
insert into fine (member_id, amount) values (7, 2.50);
rollback to savepoint before_fine;       -- the loan stays
commit;`),
      list(
        "Many tools commit after each statement. This is autocommit. Switch it off or write `begin` before a risky change.",
        "In several databases, a schema change such as `create table` commits by itself. PostgreSQL can undo it.",
        "Locks exist for a table, a page or a row. Smaller locks let more people work and cost more to manage.",
        "In some databases, readers and writers block each other. Others keep old versions, so that readers see the state from the beginning.",
        "If two transactions wait for each other, the database ends one of them. Your program should then try again.",
      ),
      heading("Constraints and indexes"),
      text("Primary keys and unique rules create an index by themselves. For foreign keys, some databases do not, although deleting a parent then has to search the whole child table. Other kinds of index are bitmap, for columns with few values in data warehouses, and full text, for words in documents."),
      heading("Views"),
      code("A window on tables", `
create view open_loan as
select l.id, m.last_name, b.title, l.lent_on
from loan l join member m on m.id = l.member_id join book b on b.id = l.book_id
where l.returned_on is null;`),
      list(
        "Security: people may read the view and not the tables. It can show only part of an email.",
        "Simplicity: the difficult join is written once.",
        "Freedom: the tables behind can be changed or split while the view stays the same.",
      ),
      text("You can change data through a simple view with one table and no groups, aggregates, `distinct` or `union`. With a join, only parts can be changed, if at all. `with check option` refuses rows that the view itself would not show. A materialized view stores its result and must be refreshed."),
      heading("Ask the database about itself"),
      code("Tables, columns and missing keys", `
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public'
order by table_name, ordinal_position;

select t.table_name
from information_schema.tables t
left join information_schema.table_constraints c
  on c.table_schema = t.table_schema and c.table_name = t.table_name and c.constraint_type = 'PRIMARY KEY'
where t.table_schema = 'public' and t.table_type = 'BASE TABLE' and c.constraint_name is null;`),
      text("This helps to check a release: are all columns, indexes and rules there? You can also build statements from it, such as one `count(*)` for each table. Building SQL from text is called dynamic SQL. Insert names only from the dictionary, and pass values as parameters."),
      heading("Extras in some products"),
      list(
        "`limit 10 offset 20`, or in the standard `offset 20 rows fetch next 10 rows only`. Always with `order by`.",
        "`insert ... on conflict (id) do update set ...` in PostgreSQL, `on duplicate key update` in MySQL.",
        "`copy` or `into outfile` writes a result to a file.",
      ),
    ],
    check: {
      question: "What does `with check option` do?",
      options: ["Checks the speed", "Refuses changes whose result the view would not show", "Allows only reading", "Creates an index"],
      answer: 1,
      why: "Otherwise, a row could disappear from the view at the moment you change it.",
    },
  },
  {
    slug: "reading-plans-in-several-databases",
    title: "Reading plans in several databases",
    summary: "Tell a condition that finds from one that only filters, and know the names that different products use.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A plan is a tree. Read it from the inside out: which rows are fetched, how, and what happens to them."),
      heading("Three uses of a condition"),
      list(
        "Access predicate: says where to begin and end in the index. This is what you want.",
        "Index filter predicate: checked while walking through the index. The walk stays long.",
        "Table filter predicate: checked only after the row was read from the table. The most expensive.",
      ),
      code("One index (company, name), two questions", `
where company = 7 and name > 'M'    both find: a short walk
where company > 7 and name = 'M'    only company finds, name filters`),
      text("So put columns with \"equal\" first and ranges after them. If a query gets slow as data grows although it uses an index, look for a filter in place of an access."),
      heading("Words in plans"),
      code("What it does          PostgreSQL              Oracle                          MySQL", `
whole table           Seq Scan                TABLE ACCESS FULL               type: ALL
one entry             Index Scan (unique)     INDEX UNIQUE SCAN               const, eq_ref
part of the index     Index Scan              INDEX RANGE SCAN + BY ROWID     ref, range
only the index        Index Only Scan         INDEX RANGE SCAN alone          Using index
sorts                 Sort                    SORT ORDER BY                   Using filesort
stops early           Limit                   COUNT STOPKEY                   LIMIT`),
      text("Oracle shows \"access\" and \"filter\" below the plan. PostgreSQL writes `Index Cond` and `Filter`. SQL Server says `Seek Predicates` and `Predicates`."),
      heading("How well does the table fit the index?"),
      text("If neighbours in the index also lie near each other in the table, one block serves many rows. This is the clustering factor. Statistics hold it, with the number of different values and histograms for uneven ones. Refresh them after large loads."),
      list(
        "An index with all needed columns avoids the table (index-only). Adding one column to `select` can end this, so say it in a comment.",
        "In an index-organised table, or a clustered index, the table itself is the tree. Second indexes then need two walks.",
        "Sorting in the same or exactly reversed order as the index needs no work. `order by a asc, b desc` needs an index with this mixture.",
      ),
      heading("Conditions that deceive"),
      list(
        "`where (:id is null or id = :id)`: one plan for all cases, often the whole table. Build the statement from what was really given, with parameters.",
        "`where a || b = 'xy'`, `where price * 1.2 > 100`, `where to_char(day) = ...`: calculate on the other side.",
        "`like '%term'` cannot find by a tree. `where number_text = 42` converts the column.",
        "Two single indexes are rarely as good as one joint one. For many free combinations, a data warehouse uses bitmap indexes, which suffer from changes.",
        "With parameters, the plan is reused, and it does not see the value. For very uneven values, such as a status, a fixed value can be better.",
      ),
    ],
    check: {
      question: "The plan shows `Index Cond: (day > ...)` and `Filter: (shop = 5)`. What would help?",
      options: ["A faster disk", "An index on `(shop, day)`", "Removing the index", "`select *`"],
      answer: 1,
      why: "Then both conditions limit the walk, because the equal one comes first.",
    },
  },
  {
    slug: "index-details-that-surprise",
    title: "Index details that surprise",
    summary: "Functions, types, dates, NULL, row values and optional filters: small changes in a condition that make an index useless.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The index exists, and the query is still slow. Usually one of these is the reason."),
      heading("A function on the column"),
      text("`where upper(name) = 'ASHA'` cannot use an index on `name`. The database sees only an unknown function. Make an index on the expression: `create index on person (upper(name))`. Such a function must be deterministic, which means that the same input always gives the same result. So an age calculated from today's date cannot be indexed."),
      heading("The wrong type"),
      text("`where phone = 4711` with a text column turns every phone number into a number first. Write `'4711'`. The other direction is harmless: a text compared with a number column is converted only once."),
      heading("Dates"),
      text("`where trunc(sold_at) = date '2026-03-01'` hides the column. Write a range:"),
      code("From, inclusive, to, exclusive", `
where sold_at >= date '2026-03-01'
  and sold_at <  date '2026-03-02'`),
      text("The same for months and years. Never compare dates as text. A date column that also has a time makes `= date '2026-03-01'` miss almost everything."),
      heading("Calculations"),
      text("`where price * 1.19 > 100` hides the column. `where price > 100 / 1.19` does not. `first || ' ' || last = 'Asha Rao'` should be two conditions."),
      heading("NULL"),
      text("Oracle does not put a row into an index if all its columns are NULL. So `where done_at is null` cannot use an index on `done_at` alone. Add a constant: `(done_at, 0)`. PostgreSQL stores NULL. Oracle also treats an empty text as NULL."),
      text("Sorting: `order by due desc nulls last` needs an index with the same order in databases that support it."),
      heading("Partial indexes"),
      text("`create index on job (created) where status = 'open'` holds only open jobs, so it stays small and quick, even with millions of finished ones."),
      heading("One index or two?"),
      text("Two separate indexes can be combined: the database reads both and joins the results, often with bitmaps. One index with both columns is usually better. With two ranges, such as \"between two days and between two prices\", no order is perfect. Put the one that leaves fewer rows first."),
      text("`like 'Ash%'` uses the letters before the first `%`. `like '%sha'` cannot be searched. For words inside texts, use a full-text or trigram index."),
      heading("The optional filter"),
      code("One query for every combination", `
where (:city is null or city = :city)
  and (:name is null or name = :name)`),
      text("The database must prepare a plan for all cases at once, and the only safe one is to read the whole table. Build the SQL from the filters that are really set, still with parameters."),
      heading("Values and plans"),
      text("With parameters, a plan is kept and used again. But for \"status = open\" with ten rows and \"status = done\" with ten million, the best plans differ. Some databases look at the first value and keep that plan. For such uneven columns, writing the constant into the SQL can be right."),
      heading("The next page"),
      code("Continue after the last row you have seen", `
select * from sale
where (sold_at, id) < (:last_date, :last_id)
order by sold_at desc, id desc
fetch first 10 rows only`),
      text("`(a, b) < (x, y)` is one comparison of the pair, not two. It needs an index on both columns and always takes the same time, but `offset 100000` reads and throws away 100,000 rows."),
      note("The clustering factor tells how well the order of the table fits the index. If it fits badly, each found row costs another block."),
    ],
    check: {
      question: "`where trunc(created) = date '2026-01-05'` is slow. What is the best repair?",
      options: ["A bigger server", "A range from that day to the next", "An index on `trunc`", "`like '2026-01-05%'`"],
      answer: 1,
      why: "The range uses the normal index and works for days, months and years.",
    },
  },
  {
    slug: "database-names-for-things-you-know",
    title: "What databases call things",
    summary: "Function-based indexes, merge joins, ROWNUM and more: the same ideas under the names of different products.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Every database has its own words. This table of names helps you to read other people's queries."),
      heading("Indexes"),
      list(
        "Function-based index (Oracle), expression index (PostgreSQL): an index on `upper(name)`.",
        "Index-only scan, covering index: all columns are in the index, so the table is not read. `INCLUDE (price)` adds a column only for this.",
        "Index merge, bitmap index scan: two indexes are combined.",
        "Clustered index (SQL Server), index-organized table (Oracle), every InnoDB table (MySQL): the table itself is the index. A second index then stores the key and not a place, and needs two searches.",
        "Partial index (PostgreSQL), filtered index (SQL Server): only rows with a condition.",
      ),
      heading("Joins"),
      list(
        "Nested loops: for each row, look in the other table. Good for few rows, with an index.",
        "Hash join: put the smaller side into a table in memory. Good for many rows with `=`. An index on the join columns does not help, but one on the filters does.",
        "Sort-merge join: sort both sides and walk along. Good if both are already in order.",
      ),
      heading("First rows"),
      code("The same question in four products", `
select * from sale order by sold_at desc fetch first 10 rows only;            -- standard, PostgreSQL, Oracle 12+, DB2
select * from sale order by sold_at desc limit 10;                            -- PostgreSQL, MySQL, SQLite
select top 10 * from sale order by sold_at desc;                              -- SQL Server
select * from (select * from sale order by sold_at desc) where rownum <= 10;  -- older Oracle`),
      text("`rownum` is given before sorting. So `where rownum <= 10 order by sold_at` takes any ten rows and sorts them."),
      heading("Parameters"),
      text("Bind parameter, prepared statement, placeholder: `?`, `:name`, `$1`, `@name`. The plan is kept and used again, and input cannot become a command. \"Peeking\" or \"sniffing\" means that the first value decides the plan for all."),
      heading("Constraints"),
      text("A deferrable constraint is checked at the commit, not at once: `deferrable initially deferred`. Useful when two rows point to each other, or when you swap two places in a list."),
      heading("Plans"),
      text("`explain` shows the plan, `explain (analyze, buffers)` in PostgreSQL runs it and measures. Oracle: `dbms_xplan.display_cursor`. SQL Server: the actual execution plan. MySQL: `explain analyze`. Look for a large difference between expected and real rows. If there is one, renew the statistics."),
    ],
    check: {
      question: "What does `select * from sale where rownum <= 5 order by price` return in Oracle?",
      options: ["The five cheapest", "Any five rows, sorted by price", "An error", "All rows"],
      answer: 1,
      why: "The rows are cut off before they are sorted. Sort in an inner query first.",
    },
  },
];
