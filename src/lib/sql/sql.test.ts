import { describe, expect, it } from "vitest";
import { exercises, hiddenTables, practiceTables } from "../../data/sql-practice";
import { runSql, sameResult } from "./run";

const rows = (sql: string) => runSql(sql, practiceTables).rows;
const fails = (sql: string, message: RegExp) => expect(() => runSql(sql, practiceTables), sql).toThrow(message);

describe("practice tasks", () => {
  it.each(exercises.map((item) => [item.title, item] as const))("%s has a solution that finds rows in both data sets", (_, item) => {
    for (const tables of [practiceTables, hiddenTables]) expect(runSql(item.solution, tables).rows.length).toBeGreaterThan(0);
  });

  // Each query looks right on the visible rows. The hidden rows must catch it.
  it.each([
    ["orders-per-customer", "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name"],
    ["good-customers", "SELECT c.name, SUM(o.total) FROM customers c JOIN orders o ON o.customer_id = c.id WHERE status = 'PAID' GROUP BY c.name HAVING SUM(o.total) > 200"],
    ["above-average", "SELECT id, total FROM orders WHERE total > 105"],
    ["never-ordered", "SELECT name FROM customers WHERE name = 'Emil'"],
    ["paid-never-cancelled", "SELECT DISTINCT c.name FROM customers c JOIN orders o ON o.customer_id = c.id AND o.status = 'PAID' WHERE NOT EXISTS (SELECT 1 FROM orders x WHERE x.customer_id = c.id AND x.status = 'CANCELLED')"],
    ["latest-order", "SELECT customer_id, id, created_at FROM orders WHERE id IN (SELECT MAX(id) FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id)"],
    ["cities-with-two", "SELECT city, COUNT(id) FROM customers GROUP BY city HAVING COUNT(id) >= 2"],
    ["since-the-last", "SELECT b.id FROM orders a JOIN orders b ON b.id = a.id + 1 WHERE b.total > a.total"],
    ["running-total", "SELECT o.id, o.total, (SELECT SUM(i.total) FROM orders i WHERE i.status = 'PAID' AND i.id <= o.id) FROM orders o WHERE o.status = 'PAID' ORDER BY o.id"],
    ["two-largest-each", "SELECT customer_id, id, total FROM orders WHERE id IN (101, 107, 112, 102, 104, 105, 111, 106, 108)"],
    ["not-from-lisbon", "SELECT name FROM customers WHERE city <> 'Lisbon' OR id = 4"],
    ["three-newest", "SELECT id, created_at FROM orders ORDER BY id DESC LIMIT 3"],
  ])("%s rejects a query that is right only by luck", (id, sql) => {
    const solution = exercises.find((item) => item.id === id)?.solution ?? "";
    expect(sameResult(runSql(sql, practiceTables), runSql(solution, practiceTables), false)).toBe(true);
    expect(sameResult(runSql(sql, hiddenTables), runSql(solution, hiddenTables), false)).toBe(false);
  });
});

describe("SQL evaluator", () => {
  it("treats NULL as unknown", () => {
    expect(rows("SELECT name FROM customers WHERE city = NULL")).toEqual([]);
    expect(rows("SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)")).toEqual([]);
    expect(rows("SELECT NULL AND FALSE, NULL OR TRUE, NOT NULL")).toEqual([[false, true, null]]);
  });
  it("sorts NULL the way PostgreSQL does", () => {
    expect(rows("SELECT city FROM customers ORDER BY city").at(-1)).toEqual([null]);
    expect(rows("SELECT city FROM customers ORDER BY city DESC")[0]).toEqual([null]);
  });
  it("divides whole numbers without a fraction, and averages with one", () => {
    expect(rows("SELECT 7 / 2, -7 / 2, 7 / 2.0")).toEqual([[3, -3, 3.5]]);
    expect(rows("SELECT AVG(id) / 2 FROM customers WHERE id < 3")).toEqual([[0.75]]);
  });
  it("numbers ties differently for each ranking function", () => {
    expect(rows("SELECT id, ROW_NUMBER() OVER (ORDER BY total DESC, id), RANK() OVER (ORDER BY total DESC), DENSE_RANK() OVER (ORDER BY total DESC) FROM orders ORDER BY total DESC, id LIMIT 3"))
      .toEqual([[104, 1, 1, 1], [105, 2, 1, 1], [107, 3, 3, 2]]);
  });
  it("returns one row for an aggregate over nothing", () => {
    expect(rows("SELECT COUNT(*), SUM(total) FROM orders WHERE total > 999")).toEqual([[0, null]]);
  });
  it("lets a primary key stand for the table's other columns in GROUP BY", () => {
    expect(rows("SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY 1 LIMIT 1")).toEqual([["Ana", 3]]);
  });
  it("matches patterns with LIKE", () => {
    expect(rows("SELECT 'Lisbon' LIKE 'L%n', 'Lisbon' LIKE '_is%', 'Lisbon' LIKE 'l%', 'Lisbon' ILIKE 'l%', '' LIKE '%', 'a%b' LIKE 'a\\%b', 'axb' LIKE 'a\\%b', 'abab' LIKE '%ab'"))
      .toEqual([[true, true, false, true, true, true, false, true]]);
  });
  it("explains mistakes", () => {
    fails("", /Write a query first/);
    fails("DELETE FROM orders", /only reads data/);
    fails("SELECT nme FROM customers", /no column called nme/);
    fails("SELECT id FROM customers c JOIN orders o ON o.customer_id = c.id", /more than one table/);
    fails("SELECT * FROM orders WHERE status = \"PAID\"", /use single quotes: 'PAID'/);
    fails("SELECT * FROM orders WHERE status = 'PAID", /not closed/);
    fails("SELECT status, total FROM orders GROUP BY status", /orders\.total must be in GROUP BY/);
    fails("SELECT id FROM orders WHERE SUM(total) > 5", /HAVING/);
    fails("SELECT id FROM orders WHERE ROW_NUMBER() OVER (ORDER BY id) = 1", /subquery or a WITH step/);
    fails("SELECT id FROM orders WHERE total = 'PAID'", /cannot compare a number with text/);
    fails("SELECT id FROM orders WHERE created_at > 'yesterday'", /not a date/);
    fails("SELECT id FROM orders WHERE total = (SELECT total FROM orders)", /more than one row/);
    fails("SELECT id FROM orders ORDER BY id WHERE id = 1", /order of the clauses/);
    fails("SELECT id FROM orderz", /tables are customers and orders/);
  });
  it("stops queries that would freeze the page", () => {
    fails("SELECT COUNT(*) FROM orders a, orders b, orders c, orders d, orders e, orders f, orders g", /too many rows/);
    fails(`SELECT ${"(".repeat(500)}1${")".repeat(500)}`, /nested too deeply/);
    expect(rows(`SELECT '${"a".repeat(1500)}' LIKE '${"%a".repeat(300)}%b'`)).toEqual([[false]]);
  });
});
