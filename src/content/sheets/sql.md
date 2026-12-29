The commands are for PostgreSQL. The section "Where MySQL is different" shows what changes there. Every line was run on PostgreSQL 16, with the tables from the first section.

## The tables in the examples

::: flow | An arrow is a foreign key. An employee knows a department, and also a manager, who is another employee.
e 0,0 box employees
d 1,0 box departments
s 0,1 box sales
e > d : department_id
s > e
:::

```sql Copy this first to try the examples
CREATE TABLE departments (
  department_id   INT PRIMARY KEY,
  department_name VARCHAR(50) NOT NULL
);

CREATE TABLE employees (
  employee_id   INT PRIMARY KEY,
  first_name    VARCHAR(50) NOT NULL,
  last_name     VARCHAR(50) NOT NULL,
  email         VARCHAR(100) UNIQUE,
  salary        NUMERIC(10, 2) CHECK (salary >= 0),
  department_id INT REFERENCES departments (department_id),
  manager_id    INT REFERENCES employees (employee_id)
);

CREATE TABLE sales (
  sale_id     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  employee_id INT REFERENCES employees (employee_id),
  sold_on     DATE NOT NULL DEFAULT CURRENT_DATE,
  amount      NUMERIC(10, 2) NOT NULL
);
```
```sql Some rows
INSERT INTO departments (department_id, department_name)
VALUES (1, 'HR'), (2, 'IT'), (3, 'Finance');

INSERT INTO employees
  (employee_id, first_name, last_name, email,
   salary, department_id, manager_id)
VALUES
  (1, 'Mina',  'Berg',  'mina@example.com',  64000, 2, NULL),
  (2, 'Jonas', 'Lind',  'jonas@example.com', 52000, 2, 1),
  (3, 'Asha',  'Rao',   NULL,                58000, 1, 1),
  (4, 'Tom',   'Weber', 'tom@example.com',   49000, NULL, 3);

INSERT INTO sales (employee_id, sold_on, amount)
VALUES (1, '2026-01-05', 120), (2, '2026-01-06', 80),
       (1, '2026-01-07', 200), (2, '2026-01-09', 150);
```

## Read data

SELECT * FROM employees; :: All columns. In a program, name the columns that you need
SELECT first_name, email FROM employees; :: Two columns
SELECT first_name AS name FROM employees; :: Another heading for the column
SELECT DISTINCT department_id FROM employees; :: Each value only once
SELECT * FROM employees ORDER BY salary DESC, last_name; :: Largest first. `ASC`, smallest first, is the default
SELECT * FROM employees ORDER BY employee_id LIMIT 2 OFFSET 1; :: Skip one row, then take two. Without `ORDER BY`, you get any rows
SELECT * FROM employees ORDER BY employee_id FETCH FIRST 2 ROWS ONLY; :: The same as `LIMIT 2`, in standard SQL

### Conditions

SELECT * FROM employees WHERE salary > 55000; :: Also `=`, `<>`, `<`, `<=` and `>=`
SELECT * FROM employees WHERE department_id = 2 AND salary > 60000; :: Both must be true
SELECT * FROM employees WHERE department_id = 1 OR department_id = 3; :: One is enough. Use brackets when you mix `OR` with `AND`
SELECT * FROM employees WHERE NOT department_id = 2; :: The opposite. Rows with `NULL` do not appear
SELECT * FROM employees WHERE department_id IN (1, 3); :: One of a list
SELECT * FROM employees WHERE salary BETWEEN 50000 AND 60000; :: Both ends count
SELECT * FROM employees WHERE first_name LIKE 'J%'; :: `%` is any text, `_` is exactly one character
SELECT * FROM employees WHERE first_name ILIKE 'j%'; :: The same, but capital letters do not matter

### Missing values

SELECT * FROM employees WHERE email IS NULL; :: No value. `= NULL` is never true
SELECT * FROM employees WHERE email IS NOT NULL; :: There is a value
SELECT COALESCE(email, 'no address') FROM employees; :: The first value that is not `NULL`
SELECT 100 / NULLIF(0, 0); :: `NULLIF(a, b)` is `NULL` if both are equal. So this gives `NULL` instead of an error

## The order in which a query runs

::: flow | You write SELECT first, but the database starts with FROM. This is why WHERE cannot use a name that you give in SELECT.
a 0,0 box 1. FROM, JOIN
b 1,0 box 2. WHERE
c 2,0 box 3. GROUP BY
d 2,1 box 4. HAVING
e 1,1 strong 5. SELECT
f 0,1 box 6. ORDER BY, LIMIT
a > b
b > c
c > d
d > e
e > f
:::

## Count and add up

SELECT COUNT(*) FROM employees; :: Number of rows
SELECT COUNT(email) FROM employees; :: Number of rows that have an email
SELECT SUM(salary), ROUND(AVG(salary), 2) FROM employees; :: Total and average. `NULL` is left out
SELECT MIN(salary), MAX(salary) FROM employees; :: Smallest and largest
SELECT department_id, COUNT(*) FROM employees GROUP BY department_id; :: One line for each department
SELECT department_id, AVG(salary) FROM employees GROUP BY department_id HAVING AVG(salary) > 55000; :: `WHERE` removes rows before the grouping. `HAVING` removes groups after it

## Joins

::: cells | Each cell is one row of the result, as employee and department. A dash means NULL.
JOIN = Mina+IT Jonas+IT Asha+HR
LEFT JOIN = Mina+IT Jonas+IT Asha+HR Tom+–*
RIGHT JOIN = Mina+IT Jonas+IT Asha+HR –+Finance*
FULL JOIN = Mina+IT Jonas+IT Asha+HR Tom+–* –+Finance*
:::

SELECT e.first_name, d.department_name FROM employees e JOIN departments d ON d.department_id = e.department_id; :: Only rows with a partner. `INNER JOIN` is the same
SELECT e.first_name, d.department_name FROM employees e LEFT JOIN departments d ON d.department_id = e.department_id; :: All employees, also those without a department
SELECT e.first_name, d.department_name FROM employees e RIGHT JOIN departments d ON d.department_id = e.department_id; :: All departments, also the empty ones
SELECT e.first_name, d.department_name FROM employees e FULL JOIN departments d ON d.department_id = e.department_id; :: Everything from both sides
SELECT e.first_name, d.department_name FROM employees e CROSS JOIN departments d; :: Each with each: 4 times 3 rows
SELECT e.first_name, m.first_name AS manager FROM employees e JOIN employees m ON m.employee_id = e.manager_id; :: Self join: the same table under two names
SELECT e.first_name FROM employees e LEFT JOIN departments d ON d.department_id = e.department_id WHERE d.department_id IS NULL; :: Only the rows without a partner

## CASE: decide inside a query

```sql Compare one value
SELECT first_name,
  CASE department_id
    WHEN 1 THEN 'People'
    WHEN 2 THEN 'Computers'
    ELSE 'Other'
  END AS area
FROM employees;
```
```sql Any conditions. The first that is true wins
SELECT first_name, salary,
  CASE
    WHEN salary > 60000 THEN 'high'
    WHEN salary > 50000 THEN 'medium'
    ELSE 'low'
  END AS band
FROM employees;
```
```sql In ORDER BY: IT first, then by name
SELECT first_name, department_id
FROM employees
ORDER BY
  CASE WHEN department_id = 2 THEN 0 ELSE 1 END,
  first_name;
```
```sql Count two things in one query
SELECT
  COUNT(*) FILTER (WHERE salary > 55000)  AS above,
  COUNT(*) FILTER (WHERE salary <= 55000) AS below
FROM employees;
```

## Queries inside queries

SELECT first_name FROM employees WHERE salary = (SELECT MAX(salary) FROM employees); :: The inner query gives one value
SELECT department_name FROM departments WHERE department_id IN (SELECT department_id FROM employees); :: It gives a list. With `NOT IN`, one `NULL` in the list makes the result empty
SELECT department_name FROM departments d WHERE EXISTS (SELECT 1 FROM employees e WHERE e.department_id = d.department_id); :: There is at least one. `NOT EXISTS` is safe with `NULL`
SELECT first_name FROM employees e WHERE salary > (SELECT AVG(salary) FROM employees WHERE department_id = e.department_id); :: Correlated: the inner query looks at the present outer row. Here: above the average of the own department

```sql WITH gives a part of the query a name (a CTE)
WITH well_paid AS (
  SELECT * FROM employees WHERE salary > 50000
)
SELECT department_id, COUNT(*)
FROM well_paid
GROUP BY department_id;
```
```sql WITH RECURSIVE walks down a tree
WITH RECURSIVE team AS (
  SELECT employee_id, first_name, 1 AS level
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.first_name, t.level + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.employee_id
)
SELECT * FROM team ORDER BY level;
```

### Put results together

SELECT first_name FROM employees UNION SELECT department_name FROM departments; :: Both lists, without doubles. `UNION ALL` keeps doubles and is faster
SELECT employee_id FROM employees INTERSECT SELECT employee_id FROM sales; :: In both lists
SELECT employee_id FROM employees EXCEPT SELECT employee_id FROM sales; :: In the first list, but not in the second

## Window functions

A window function looks at other rows, but keeps every row in the result.

::: cells | Four salaries, largest first. Two people earn the same.
salary = 64 58* 58* 49
ROW_NUMBER = 1 2 3 4
RANK = 1 2 2 4
DENSE_RANK = 1 2 2 3
:::

SELECT first_name, ROW_NUMBER() OVER (ORDER BY salary DESC) AS place FROM employees; :: 1, 2, 3, 4, also for equal values
SELECT first_name, RANK() OVER (ORDER BY salary DESC) AS place, DENSE_RANK() OVER (ORDER BY salary DESC) AS level FROM employees; :: Equal values share a place. `RANK` then leaves a gap, `DENSE_RANK` does not
SELECT first_name, NTILE(4) OVER (ORDER BY salary) AS quarter FROM employees; :: Cuts the rows into four parts

```sql Best paid person of each department
SELECT * FROM (
  SELECT first_name, department_id, salary,
    ROW_NUMBER() OVER (
      PARTITION BY department_id
      ORDER BY salary DESC
    ) AS place
  FROM employees
) ranked
WHERE place = 1;
```
```sql Running total, and the row before and after
SELECT sold_on, amount,
  SUM(amount) OVER (
    ORDER BY sold_on
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total,
  LAG(amount)  OVER (ORDER BY sold_on) AS previous,
  LEAD(amount) OVER (ORDER BY sold_on) AS next
FROM sales;
```

## Text, numbers and dates

SELECT CONCAT(first_name, ' ', last_name) FROM employees; :: Join text. `NULL` counts as empty
SELECT first_name || ' ' || last_name FROM employees; :: Join text. One `NULL` makes everything `NULL`
SELECT UPPER(first_name), LOWER(last_name), INITCAP('new york') FROM employees; :: Capital letters, small letters, first letters
SELECT first_name, LENGTH(first_name) AS name_length FROM employees; :: Number of characters
SELECT SUBSTRING('postgres' FROM 3 FOR 3), LEFT('postgres', 4), RIGHT('postgres', 3); :: `stg`, `post`, `res`. Counting starts at 1
SELECT POSITION('pan' IN 'japan'); :: 3: where the text begins. 0 means it is not there
SELECT REPLACE('040-12-34', '-', ''); :: `0401234`
SELECT TRIM('  hi  '), LTRIM('  hi'), RTRIM('hi  '); :: Remove spaces at both ends, on the left, on the right
SELECT OVERLAY('Mina Berg' PLACING 'von ' FROM 6 FOR 0); :: `Mina von Berg`: put text in at place 6
SELECT $$Maria's dogs$$, E'two\nlines'; :: Between `$$`, a `'` may stand in the text. Elsewhere, write it twice: `''`. `E` in front allows `\n`
SELECT ROUND(12.345, 2), CEIL(4.1), FLOOR(4.9), ABS(-3), SQRT(25), MOD(7, 3); :: 12.35, 5, 4, 3, 5, 1
SELECT |/ 25, ||/ 125, factorial(5), ~60; :: Square root, cube root, factorial, all bits turned round: 5, 5, 120, -61
SELECT CURRENT_DATE, CURRENT_TIMESTAMP; :: Today, and now
SELECT CURRENT_DATE - INTERVAL '7 days'; :: A week ago
SELECT EXTRACT(YEAR FROM sold_on), DATE_TRUNC('month', sold_on) FROM sales; :: Only the year, and the first day of the month
SELECT TO_CHAR(sold_on, 'DD.MM.YYYY') FROM sales; :: A date as text
SELECT CAST('42' AS INT), '42'::int; :: Text to number. The second form is only PostgreSQL

## Change data

INSERT INTO departments (department_id, department_name) VALUES (4, 'Sales'); :: Add a row. Always name the columns
INSERT INTO departments (department_id, department_name) VALUES (5, 'Law'), (6, 'Art'); :: Add several rows at once
INSERT INTO departments VALUES (4, 'Shop') ON CONFLICT (department_id) DO UPDATE SET department_name = EXCLUDED.department_name; :: Add it, or change it if the key is there already
UPDATE employees SET salary = 53000 WHERE employee_id = 2; :: Change the rows that fit. Without `WHERE`, all rows change
UPDATE employees SET salary = salary * 1.02 RETURNING employee_id, salary; :: Change, and see the result at once
DELETE FROM departments WHERE department_id = 6; :: Remove the rows that fit. Without `WHERE`, all rows go

> Before `UPDATE` or `DELETE`, run a `SELECT` with the same `WHERE` and look at the rows.

## Tables

CREATE TABLE IF NOT EXISTS notes (note_id INT PRIMARY KEY, body TEXT); :: A new table. No error if it is there
ALTER TABLE notes ADD COLUMN author VARCHAR(30); :: One more column. Old rows get `NULL` there
ALTER TABLE notes RENAME COLUMN author TO writer; :: Another name for a column
ALTER TABLE notes ALTER COLUMN writer SET NOT NULL; :: From now on, a value is needed
ALTER TABLE notes ALTER COLUMN writer TYPE TEXT; :: Another type
ALTER TABLE notes DROP COLUMN writer; :: Remove a column and its data
ALTER TABLE notes RENAME TO remarks; :: Another name for the table
COMMENT ON TABLE remarks IS 'Short remarks about a customer'; :: Explain a table to others. `COMMENT ON COLUMN remarks.body IS '...'` does it for a column
CREATE TABLE sales_copy AS SELECT * FROM sales; :: Copy the data into a new table, without keys and indexes
TRUNCATE remarks; :: Empty the table, but keep it
DROP TABLE IF EXISTS remarks; :: Remove the table and its data

### Rules for columns

PRIMARY KEY :: Identifies a row. Never empty, never twice
GENERATED ALWAYS AS IDENTITY :: The database counts by itself. The older short form is `SERIAL`
REFERENCES departments (department_id) :: Foreign key: the value must exist in the other table
ON DELETE CASCADE :: Behind `REFERENCES`: if the other row goes, this one goes too
UNIQUE :: No value twice. Several `NULL` values are allowed
NOT NULL :: A value is needed
CHECK (amount > 0) :: The condition must not be false. `NULL` passes
DEFAULT CURRENT_DATE :: Used when an insert gives no value

### Useful types

| Type | For |
| `INT`, `BIGINT` | Whole numbers up to 2 billion, and much larger ones |
| `NUMERIC(10, 2)` | Money: exact, 10 digits, 2 of them after the point |
| `DOUBLE PRECISION` | Measured values. Not exact, so never for money |
| `TEXT`, `VARCHAR(50)` | Text, and text with a limit |
| `BOOLEAN` | `TRUE` or `FALSE` |
| `DATE`, `TIMESTAMPTZ` | A day, and a moment with time zone |
| `UUID` | A random key, from `gen_random_uuid()` |
| `JSONB` | JSON that you can search |

## Views and indexes

CREATE VIEW well_paid AS SELECT * FROM employees WHERE salary > 55000; :: A saved query that you read like a table. It holds no data
DROP VIEW IF EXISTS well_paid; :: Remove it
CREATE INDEX idx_name ON employees (last_name); :: Finds a name faster, and makes writing a little slower
CREATE UNIQUE INDEX idx_department_name ON departments (department_name); :: Also refuses a second equal value
CREATE INDEX idx_department_salary ON employees (department_id, salary); :: Helps with department, and with department plus salary. It does not help much with salary alone
CREATE INDEX CONCURRENTLY idx_sold_on ON sales (sold_on); :: Others can go on writing meanwhile. Not inside a transaction
DROP INDEX IF EXISTS idx_name; :: Remove it
SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'employees'; :: All indexes of a table
EXPLAIN SELECT * FROM employees WHERE department_id = 2; :: The plan of the database, without running the query
EXPLAIN ANALYZE SELECT * FROM employees WHERE department_id = 2; :: Runs the query, and shows the real times. `Seq Scan` on a big table: an index may be missing

## Transactions

::: flow | A transaction is all or nothing.
a 0,0 box BEGIN
b 1,0 box Change A
c 2,0 box Change B
d 3,0 strong COMMIT keeps both
e 2,1 soft ROLLBACK keeps nothing
a > b
b > c
c > d
c ..> e : error
:::

```sql Both changes, or none
BEGIN;
UPDATE employees SET salary = salary - 100 WHERE employee_id = 1;
UPDATE employees SET salary = salary + 100 WHERE employee_id = 2;
COMMIT;
```
```sql Go back only a part of the way
BEGIN;
INSERT INTO sales (employee_id, amount) VALUES (1, 75);
SAVEPOINT after_first;
INSERT INTO sales (employee_id, amount) VALUES (1, 9999);
ROLLBACK TO SAVEPOINT after_first;
COMMIT;
```

SELECT * FROM employees WHERE employee_id = 1 FOR UPDATE; :: Inside a transaction: lock the rows that you are about to change
BEGIN ISOLATION LEVEL REPEATABLE READ; :: Start with another level. End it with `COMMIT;` or `ROLLBACK;`

| Level | What you see |
| `READ COMMITTED` | The default. Each statement sees what others have saved until then |
| `REPEATABLE READ` | The whole transaction sees the state from its start |
| `SERIALIZABLE` | As if the transactions ran one after the other. Be ready to try again |

## Who may do what

CREATE ROLE reporter LOGIN; :: A new user. `CREATE USER reporter;` is the same
GRANT CONNECT ON DATABASE company TO reporter; :: May open this database
GRANT USAGE ON SCHEMA public TO reporter; :: May look into this schema
GRANT SELECT ON ALL TABLES IN SCHEMA public TO reporter; :: May read all tables that exist now
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO reporter; :: And also the tables that you create later
GRANT INSERT, UPDATE ON sales TO reporter; :: May also add and change rows in one table
REVOKE INSERT, UPDATE ON sales FROM reporter; :: Take rights away again
\password reporter :: In `psql`: set the password. So it does not stand in a file or in the log

## The tool psql

psql -V :: Version of the tool
psql -h localhost -p 5432 -U postgres -d company :: Connect: server, port, user, database
sudo -u postgres psql :: On a Linux server: work as the main user `postgres`
SELECT version(); :: Version of the server

| Command | What it shows or does |
| `\?` | Help for these commands |
| `\h CREATE TABLE` | Help for an SQL command |
| `\l`, `\l+` | All databases, and also their size |
| `\c company` | Go to another database |
| `\dt`, `\dt *.*` | Tables of this schema, and of all schemas |
| `\d employees`, `\d+ employees` | Columns, indexes and rules of a table, and also size and comments |
| `\di`, `\dv`, `\df`, `\dn` | Indexes, views, functions, schemas |
| `\du` | Users and their rights |
| `\dx` | Installed extensions |
| `\ef bonus` | Edit a function in your editor |
| `\x` | One column per line. Good for wide rows. Again: off |
| `\timing` | Show how long each query takes. Again: off |
| `\i file.sql` | Run a file |
| `\copy (SELECT * FROM sales) TO 'sales.csv' WITH CSV HEADER` | Write a CSV file on your own computer |
| `\q` | Leave |

## Look after a PostgreSQL server

SELECT pid, usename, state, query FROM pg_stat_activity WHERE state = 'active'; :: What runs at the moment
SELECT pg_cancel_backend(12345); :: Stop one query, by its `pid`. The connection stays
SELECT pg_terminate_backend(12345); :: Cut the connection as well
SELECT pg_size_pretty(pg_database_size(current_database())); :: Size of this database
SELECT relname, pg_size_pretty(pg_total_relation_size(oid)) FROM pg_class WHERE relkind = 'r' AND relnamespace = 'public'::regnamespace ORDER BY pg_total_relation_size(oid) DESC LIMIT 20; :: The largest tables, with their indexes
SELECT reltuples FROM pg_class WHERE relname = 'sales'; :: A quick guess at the number of rows. -1 means: never counted yet
VACUUM sales; :: Makes the room of deleted rows free for new ones. PostgreSQL also does this by itself
ANALYZE sales; :: Counts again what the planner needs to choose a good plan
VACUUM (VERBOSE, ANALYZE) sales; :: Both, with a report
SHOW max_connections; :: One setting. `SHOW ALL;` shows all of them
SHOW config_file; :: Where the settings file is. `SHOW hba_file;`: the file that says who may connect
sudo systemctl restart postgresql :: Restart the server on Linux. Also `start`, `stop` and `status`

> Each connection costs the server memory. If an application needs hundreds, put a connection pooler such as PgBouncer in between.

## Backup and restore

pg_dump company > company.sql :: Save one database as SQL text
pg_dump -Fc -f company.dump company :: Save it in the compressed format of PostgreSQL. This is the better choice for large databases
pg_dump --clean --create -f company.sql company :: The file also deletes and creates the database
pg_dump -h db.example.com -p 5432 -U postgres -f company.sql company :: Save a database from another computer
pg_dumpall > all.sql :: All databases, and also the users
psql -d company -f company.sql :: Read SQL text back in. The database must exist, unless the file creates it
pg_restore -d company --clean --if-exists company.dump :: Read the compressed format back in

> A backup counts only when you have restored it once.

## Code inside the database

```sql A function gives a value back
CREATE FUNCTION bonus(salary NUMERIC) RETURNS NUMERIC
LANGUAGE sql IMMUTABLE
RETURN salary * 0.1;

SELECT first_name, bonus(salary) FROM employees;
```
```sql A procedure does something
CREATE PROCEDURE raise_all(percent NUMERIC)
LANGUAGE sql
AS $$
  UPDATE employees SET salary = salary * (1 + percent / 100);
$$;

CALL raise_all(2);
```
```sql A trigger runs by itself, here before each change
ALTER TABLE employees ADD COLUMN changed_at TIMESTAMPTZ;

CREATE FUNCTION set_changed_at() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.changed_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER employees_changed
BEFORE INSERT OR UPDATE ON employees
FOR EACH ROW EXECUTE FUNCTION set_changed_at();
```

`IMMUTABLE` is a promise: the same input always gives the same result. Then the database may calculate it only once.

## Databases

CREATE DATABASE firm; :: A new, empty database
ALTER DATABASE firm RENAME TO old_firm; :: Another name. Nobody may be connected to it
DROP DATABASE old_firm; :: Delete it with everything inside. There is no undo

## Where MySQL is different

| Topic | PostgreSQL | MySQL |
| Go to a database | `\c company` in `psql` | `USE company;` |
| A key that counts by itself | `INT GENERATED ALWAYS AS IDENTITY` | `INT AUTO_INCREMENT` |
| Remove an index | `DROP INDEX idx_name;` | `DROP INDEX idx_name ON employees;` |
| Join text | `a || b` or `CONCAT(a, b)` | `CONCAT(a, b)`. There, `||` means "or" |
| Put text in | `OVERLAY('Mina Berg' PLACING 'von ' FROM 6 FOR 0)` | `INSERT('Mina Berg', 6, 0, 'von ')` |
| Replace `NULL` | `COALESCE(email, '-')` | `COALESCE` or `IFNULL(email, '-')`. Oracle: `NVL` |
| A week ago | `CURRENT_DATE - INTERVAL '7 days'` | `CURRENT_DATE - INTERVAL 7 DAY` |
| Add, or change | `ON CONFLICT (id) DO UPDATE SET ...` | `ON DUPLICATE KEY UPDATE ...` |
| See what changed | `RETURNING` | Not there. Ask with a second query |
| Both sides | `FULL JOIN` | Not there. Use `LEFT JOIN`, `UNION`, `RIGHT JOIN` |
| Capital letters in `LIKE` | They matter. Use `ILIKE` if they should not | They normally do not matter |
| Names in quotes | `"my table"` | The name between two backticks |
| Trigger | Calls a function | Holds its own code between `BEGIN` and `END` |

> `FROM dual` belongs to Oracle. PostgreSQL does not know it and does not need it: `SELECT CURRENT_DATE;` is complete.

## Avoid

- `= NULL`. Write `IS NULL`.
- `NOT IN` with a list that can contain `NULL`. Use `NOT EXISTS`.
- A condition on the right table in `WHERE` after a `LEFT JOIN`. It throws away the rows without a partner. Put it into `ON`.
- A function on an indexed column in `WHERE`, such as `UPPER(last_name) = 'RAO'`. The normal index cannot help then.
- `LIMIT` without `ORDER BY`. Next time, the rows can be others.
- SQL text that you glue together with input from a user. Use parameters, or an attacker writes your query.
