import { parse, SqlError, type Expr, type OrderItem, type Query, type Source } from "./parse";

export type Value = string | number | boolean | null;
export type ColumnType = "int" | "decimal" | "text" | "bool" | "date";
type Type = ColumnType | "null";
export interface Table {
  name: string;
  /** `key` marks the primary key, which lets GROUP BY cover the table's other columns. */
  columns: readonly { name: string; type: ColumnType; key?: boolean }[];
  rows: readonly (readonly Value[])[];
}
export interface Result { columns: string[]; types: Type[]; rows: Value[][] }

const MAX_ROWS = 20_000;
const MAX_WORK = 2_000_000;
const aggregates = new Set(["count", "sum", "avg", "min", "max"]);

interface Column { table: string; name: string; type: Type; key?: boolean }
interface Relation { columns: Column[]; rows: Value[][] }
/** What a compiled expression can see while it runs. `group` is set after grouping. */
interface Env { row: readonly Value[]; group?: Env[]; windows: Value[]; outer?: Env }
interface Compiled { type: Type; run: (env: Env) => Value }
interface Grouping { keys: Set<string>; columns: Set<number> }
interface Scope {
  columns: Column[];
  outer?: Scope;
  steps: Map<string, Relation>;
  /** Set where only grouped values may be used. */
  grouping?: Grouping;
  /** The clause that forbids aggregates, if any. */
  noAggregates?: string;
  windows?: Expr[];
}

const numeric = (type: Type) => type === "int" || type === "decimal" || type === "null";
const typeNames: Record<Type, string> = { int: "a number", decimal: "a number", text: "text", bool: "true or false", date: "a date", null: "NULL" };
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const compare = (a: string | number | boolean, b: string | number | boolean) => (a < b ? -1 : a > b ? 1 : 0);
const rowKey = (values: readonly Value[]) => JSON.stringify(values);

/** Matches LIKE by hand. A regular expression with many % signs could freeze the page. */
function isLike(text: string, pattern: string): boolean {
  const wanted: { any?: "one" | "many"; character: string }[] = [];
  const parts = [...pattern];
  for (let index = 0; index < parts.length; index += 1) {
    const character = parts[index] ?? "";
    if (character === "%") wanted.push({ any: "many", character });
    else if (character === "_") wanted.push({ any: "one", character });
    else if (character === "\\" && index + 1 < parts.length) wanted.push({ character: parts[(index += 1)] ?? "" });
    else wanted.push({ character });
  }
  const characters = [...text];
  let at = 0;
  let next = 0;
  let lastMany = -1;
  let resume = 0;
  while (at < characters.length) {
    const part = wanted[next];
    if (part?.any === "many") { lastMany = next; resume = at; next += 1; }
    else if (part && (part.any === "one" || part.character === characters[at])) { at += 1; next += 1; }
    else if (lastMany >= 0) { next = lastMany + 1; resume += 1; at = resume; } // Let the last % take one more character.
    else return false;
  }
  return wanted.slice(next).every((part) => part.any === "many");
}

export function runSql(sql: string, tables: readonly Table[]): Result {
  let work = 0;
  const step = () => {
    work += 1;
    if (work > MAX_WORK) throw new SqlError("The query does too much work for this lab. Check for a join without a useful condition.");
  };

  // ---- Names

  function findColumn(scope: Scope, table: string | undefined, name: string): { index: number; level: number; scope: Scope } {
    let level = 0;
    let lostTable = table;
    for (let current: Scope | undefined = scope; current; current = current.outer, level += 1) {
      const matches = current.columns.flatMap((column, index) => (column.name === name && (!table || column.table === table) ? [index] : []));
      const [index] = matches;
      if (index !== undefined) {
        if (matches.length > 1) throw new SqlError(`The column ${name} exists in more than one table. Say which one, for example ${current.columns[index]?.table}.${name}.`);
        return { index, level, scope: current };
      }
      if (current.columns.some((column) => column.table === table)) lostTable = undefined;
    }
    if (table) {
      throw new SqlError(lostTable
        ? `There is no table or alias called ${table} in this query.${scope.columns.length > 0 ? ` You can use: ${[...new Set(scope.columns.map((column) => column.table))].join(", ")}.` : ""}`
        : `${table} has no column called ${name}.`);
    }
    const looksLikeText = name !== name.toLowerCase() || name.includes(" ");
    throw new SqlError(`There is no column called ${name}.${looksLikeText ? ` For text, use single quotes: '${name}'.` : ""}`);
  }

  /** A text form in which equal expressions look the same, however their columns were written. */
  function canonical(value: Expr, scope: Scope): string {
    return JSON.stringify(value, (key, part: unknown) => {
      if (typeof part === "object" && part !== null && "kind" in part && part.kind === "column" && "name" in part && typeof part.name === "string") {
        const table = "table" in part && typeof part.table === "string" ? part.table : undefined;
        try {
          const found = findColumn(scope, table, part.name);
          return `#${found.level}.${found.index}`;
        } catch {
          return `?${table}.${part.name}`; // Belongs to a subquery inside this expression.
        }
      }
      return part;
    });
  }

  // ---- Expressions

  /** Checks that two values can be compared, and lets text such as '2026-03-01' act as a date. */
  function comparable(left: Compiled, right: Compiled, leftExpr?: Expr, rightExpr?: Expr) {
    const fits = left.type === "null" || right.type === "null" || left.type === right.type || (numeric(left.type) && numeric(right.type));
    if (fits) return;
    for (const [date, other, source] of [[left, right, rightExpr], [right, left, leftExpr]] as const) {
      if (date.type === "date" && other.type === "text" && source?.kind === "literal") {
        if (typeof source.value === "string" && isDate(source.value)) return;
        throw new SqlError(`'${String(source.value)}' is not a date. Write dates like '2026-03-01'.`);
      }
    }
    throw new SqlError(`You cannot compare ${typeNames[left.type]} with ${typeNames[right.type]}.`);
  }

  function needBool(value: Compiled, where: string): Compiled {
    if (value.type !== "bool" && value.type !== "null") throw new SqlError(`${where} needs a condition that is true or false.`);
    return value;
  }

  function compile(expr: Expr, scope: Scope): Compiled {
    if (scope.grouping && expr.kind !== "literal" && expr.kind !== "column" && scope.grouping.keys.has(canonical(expr, scope))) {
      const plain = compile(expr, { ...scope, grouping: undefined });
      return plain;
    }
    switch (expr.kind) {
      case "literal": {
        if (expr.type === "date" && !isDate(String(expr.value))) throw new SqlError(`'${String(expr.value)}' is not a date. Write dates like '2026-03-01'.`);
        const { value } = expr;
        return { type: expr.type, run: () => value };
      }
      case "column": {
        const found = findColumn(scope, expr.table, expr.name);
        const column = found.scope.columns[found.index];
        if (!column) throw new SqlError(`There is no column called ${expr.name}.`);
        if (found.scope.grouping && !found.scope.grouping.columns.has(found.index)) {
          throw new SqlError(`${column.table}.${column.name} must be in GROUP BY or inside a function such as COUNT or SUM.`);
        }
        const { index, level } = found;
        return {
          type: column.type,
          run: (env) => {
            let current: Env | undefined = env;
            for (let up = 0; up < level; up += 1) current = current?.outer;
            return current?.row[index] ?? null;
          },
        };
      }
      case "unary": {
        const value = compile(expr.value, scope);
        if (expr.op === "not") {
          needBool(value, "NOT");
          return { type: "bool", run: (env) => { const result = value.run(env); return result === null ? null : !result; } };
        }
        if (!numeric(value.type)) throw new SqlError(`You cannot put a minus in front of ${typeNames[value.type]}.`);
        return { type: value.type, run: (env) => { const result = value.run(env); return typeof result === "number" ? -result : null; } };
      }
      case "binary": return binary(expr.op, expr.left, expr.right, scope);
      case "isNull": {
        const value = compile(expr.value, scope);
        return { type: "bool", run: (env) => (value.run(env) === null) !== expr.not };
      }
      case "between": {
        const inside: Expr = {
          kind: "binary", op: "and",
          left: { kind: "binary", op: ">=", left: expr.value, right: expr.low },
          right: { kind: "binary", op: "<=", left: expr.value, right: expr.high },
        };
        return compile(expr.not ? { kind: "unary", op: "not", value: inside } : inside, scope);
      }
      case "like": {
        const value = compile(expr.value, scope);
        const pattern = compile(expr.pattern, scope);
        for (const side of [value, pattern]) if (side.type !== "text" && side.type !== "null") throw new SqlError("LIKE works only with text.");
        return {
          type: "bool",
          run: (env) => {
            const text = value.run(env);
            const wanted = pattern.run(env);
            if (typeof text !== "string" || typeof wanted !== "string") return null;
            return (expr.anyCase ? isLike(text.toLowerCase(), wanted.toLowerCase()) : isLike(text, wanted)) !== expr.not;
          },
        };
      }
      case "in": return membership(expr.value, expr.list, expr.not, scope);
      case "exists": {
        const inner = compileQuery(expr.query, scope.steps, scope);
        return { type: "bool", run: (env) => inner.run(env).length > 0 };
      }
      case "scalar": {
        const inner = compileQuery(expr.query, scope.steps, scope);
        const [column] = inner.columns;
        if (!column || inner.columns.length > 1) throw new SqlError("A subquery used as a value must return exactly one column.");
        return {
          type: column.type,
          run: (env) => {
            const rows = inner.run(env);
            if (rows.length > 1) throw new SqlError("A subquery used as a value returned more than one row.");
            return rows[0]?.[0] ?? null;
          },
        };
      }
      case "case": {
        const branches = expr.branches.map((branch) => ({
          when: expr.subject ? binary("=", expr.subject, branch.when, scope) : needBool(compile(branch.when, scope), "WHEN"),
          then: compile(branch.then, scope),
        }));
        const otherwise = expr.otherwise ? compile(expr.otherwise, scope) : undefined;
        const type = commonType([...branches.map((branch) => branch.then), ...(otherwise ? [otherwise] : [])], "CASE");
        return {
          type,
          run: (env) => {
            const chosen = branches.find((branch) => branch.when.run(env) === true);
            return (chosen ? chosen.then : otherwise)?.run(env) ?? null;
          },
        };
      }
      case "window": {
        if (!scope.windows) throw new SqlError(`${expr.name.toUpperCase()} is allowed only in SELECT and ORDER BY. To filter by it, put the query in a subquery or a WITH step.`);
        const slot = scope.windows.push(expr) - 1;
        return { type: "int", run: (env) => env.windows[slot] ?? null };
      }
      case "call": return aggregates.has(expr.name) ? aggregate(expr, scope) : scalarFunction(expr, scope);
    }
  }

  function commonType(values: Compiled[], where: string): Type {
    let type: Type = "null";
    for (const value of values) {
      if (type === "null") type = value.type;
      else if (numeric(type) && numeric(value.type)) type = type === "decimal" || value.type === "decimal" ? "decimal" : "int";
      else if (value.type !== "null" && value.type !== type) throw new SqlError(`${where} must give the same kind of value each time, not ${typeNames[type]} and ${typeNames[value.type]}.`);
    }
    return type;
  }

  function binary(op: string, leftExpr: Expr, rightExpr: Expr, scope: Scope): Compiled {
    const left = compile(leftExpr, scope);
    const right = compile(rightExpr, scope);
    if (op === "and" || op === "or") {
      needBool(left, op.toUpperCase());
      needBool(right, op.toUpperCase());
      const decisive = op === "or";
      return {
        type: "bool",
        run: (env) => {
          const a = left.run(env);
          if (a === decisive) return decisive;
          const b = right.run(env);
          if (b === decisive) return decisive;
          return a === null || b === null ? null : !decisive;
        },
      };
    }
    if (op === "||") {
      if (left.type !== "text" && right.type !== "text" && left.type !== "null" && right.type !== "null") throw new SqlError("|| joins text. At least one side must be text.");
      return { type: "text", run: (env) => { const a = left.run(env); const b = right.run(env); return a === null || b === null ? null : `${a}${b}`; } };
    }
    if (["+", "-", "*", "/", "%"].includes(op)) {
      if (!numeric(left.type) || !numeric(right.type)) {
        throw new SqlError(`You cannot calculate ${typeNames[left.type]} ${op} ${typeNames[right.type]}.${op === "+" && (left.type === "text" || right.type === "text") ? " To join text, use ||." : ""}`);
      }
      const whole = left.type !== "decimal" && right.type !== "decimal";
      return {
        type: whole ? "int" : "decimal",
        run: (env) => {
          const a = left.run(env);
          const b = right.run(env);
          if (typeof a !== "number" || typeof b !== "number") return null;
          if (op === "+") return a + b;
          if (op === "-") return a - b;
          if (op === "*") return a * b;
          if (b === 0) throw new SqlError("The query divides by zero.");
          if (op === "%") return a % b;
          return whole ? Math.trunc(a / b) : a / b;
        },
      };
    }
    comparable(left, right, leftExpr, rightExpr);
    return {
      type: "bool",
      run: (env) => {
        const a = left.run(env);
        const b = right.run(env);
        if (a === null || b === null) return null;
        const order = compare(a, b);
        if (op === "=") return order === 0;
        if (op === "<>") return order !== 0;
        if (op === "<") return order < 0;
        if (op === ">") return order > 0;
        return op === "<=" ? order <= 0 : order >= 0;
      },
    };
  }

  function membership(valueExpr: Expr, list: Expr[] | Query, not: boolean, scope: Scope): Compiled {
    const value = compile(valueExpr, scope);
    let candidates: (env: Env) => Value[];
    if (Array.isArray(list)) {
      const items = list.map((item) => {
        const compiled = compile(item, scope);
        comparable(value, compiled, valueExpr, item);
        return compiled;
      });
      candidates = (env) => items.map((item) => item.run(env));
    } else {
      const inner = compileQuery(list, scope.steps, scope);
      const [column] = inner.columns;
      if (!column || inner.columns.length > 1) throw new SqlError("The subquery after IN must return exactly one column.");
      comparable(value, { type: column.type, run: () => null }, valueExpr);
      candidates = (env) => inner.run(env).map((row) => row[0] ?? null);
    }
    return {
      type: "bool",
      run: (env) => {
        const options = candidates(env);
        if (options.length === 0) return not;
        const wanted = value.run(env);
        if (wanted === null) return null;
        if (options.includes(wanted)) return !not;
        return options.includes(null) ? null : not;
      },
    };
  }

  function aggregate(expr: Extract<Expr, { kind: "call" }>, scope: Scope): Compiled {
    const name = expr.name.toUpperCase();
    if (scope.noAggregates) throw new SqlError(`${name} is not allowed in ${scope.noAggregates}.${scope.noAggregates === "WHERE" ? " Filter groups with HAVING." : ""}`);
    if (expr.star) {
      if (expr.name !== "count") throw new SqlError(`${name}(*) does not exist. Only COUNT accepts *.`);
      return { type: "int", run: (env) => env.group?.length ?? 0 };
    }
    const [argument] = expr.args;
    if (!argument || expr.args.length > 1) throw new SqlError(`${name} takes exactly one value.`);
    const value = compile(argument, { ...scope, grouping: undefined, noAggregates: `another function such as ${name}`, windows: undefined });
    if ((expr.name === "sum" || expr.name === "avg") && !numeric(value.type)) throw new SqlError(`${name} needs numbers, not ${typeNames[value.type]}.`);
    if ((expr.name === "min" || expr.name === "max") && value.type === "bool") throw new SqlError(`${name} does not work with true or false.`);
    const type: Type = expr.name === "count" ? "int" : expr.name === "avg" ? "decimal" : value.type;
    return {
      type,
      run: (env) => {
        const all: Exclude<Value, null>[] = [];
        for (const member of env.group ?? []) {
          step();
          const item = value.run(member);
          if (item !== null) all.push(item);
        }
        const values = expr.distinct ? [...new Set(all)] : all;
        if (expr.name === "count") return values.length;
        const [first] = values;
        if (first === undefined) return null;
        if (expr.name === "min") return values.reduce((best, item) => (compare(item, best) < 0 ? item : best), first);
        if (expr.name === "max") return values.reduce((best, item) => (compare(item, best) > 0 ? item : best), first);
        const sum = values.reduce<number>((total, item) => total + Number(item), 0);
        return expr.name === "avg" ? sum / values.length : sum;
      },
    };
  }

  function scalarFunction(expr: Extract<Expr, { kind: "call" }>, scope: Scope): Compiled {
    const name = expr.name.toUpperCase();
    if (expr.star || expr.distinct) throw new SqlError(`${name} does not accept ${expr.star ? "*" : "DISTINCT"}.`);
    const args = expr.args.map((argument) => compile(argument, scope));
    const [first, second] = args;
    const need = (least: number, most: number) => {
      if (args.length < least || args.length > most) throw new SqlError(`${name} takes ${least === most ? least : `${least} to ${most}`} value${most === 1 ? "" : "s"}.`);
    };
    const onText = (type: Type, change: (text: string) => Value): Compiled => {
      need(1, 1);
      if (!first || (first.type !== "text" && first.type !== "null")) throw new SqlError(`${name} works only with text.`);
      return { type, run: (env) => { const value = first.run(env); return typeof value === "string" ? change(value) : null; } };
    };
    switch (expr.name) {
      case "upper": return onText("text", (text) => text.toUpperCase());
      case "lower": return onText("text", (text) => text.toLowerCase());
      case "length": return onText("int", (text) => [...text].length);
      case "coalesce": {
        need(1, 20);
        const type = commonType(args, "COALESCE");
        return { type, run: (env) => { for (const argument of args) { const value = argument.run(env); if (value !== null) return value; } return null; } };
      }
      case "nullif": {
        need(2, 2);
        if (!first || !second) throw new SqlError("NULLIF takes 2 values.");
        comparable(first, second, expr.args[0], expr.args[1]);
        return { type: first.type, run: (env) => { const value = first.run(env); return value === second.run(env) ? null : value; } };
      }
      case "abs":
      case "round": {
        need(1, expr.name === "round" ? 2 : 1);
        if (!first || args.some((argument) => !numeric(argument.type))) throw new SqlError(`${name} needs numbers.`);
        if (expr.name === "abs") return { type: first.type, run: (env) => { const value = first.run(env); return typeof value === "number" ? Math.abs(value) : null; } };
        return {
          type: "decimal",
          run: (env) => {
            const value = first.run(env);
            const digits = second ? second.run(env) : 0;
            if (typeof value !== "number" || typeof digits !== "number") return null;
            const factor = 10 ** Math.max(-10, Math.min(10, Math.trunc(digits)));
            // Half away from zero, as PostgreSQL rounds exact numbers.
            return (Math.sign(value) * Math.round(Math.abs(value) * factor * (1 + Number.EPSILON))) / factor;
          },
        };
      }
      default: throw new SqlError(`The lab has no function called ${name}. You can use COUNT, SUM, AVG, MIN, MAX, ROUND, ABS, COALESCE, NULLIF, UPPER, LOWER and LENGTH.`);
    }
  }

  // ---- Queries

  interface CompiledQuery { columns: { name: string; type: Type }[]; run: (outer?: Env) => Value[][] }

  function loadSource(source: Source, steps: Map<string, Relation>): Relation {
    const rename = (relation: Relation): Relation => ({ ...relation, columns: relation.columns.map((column) => ({ ...column, table: source.alias })) });
    if ("query" in source) {
      const inner = compileQuery(source.query, steps);
      return { columns: inner.columns.map((column) => ({ ...column, table: source.alias })), rows: inner.run() };
    }
    const saved = steps.get(source.name);
    if (saved) return rename(saved);
    const table = tables.find((item) => item.name === source.name);
    if (!table) throw new SqlError(`There is no table called ${source.name}. The tables are ${tables.map((item) => item.name).join(" and ")}.`);
    return { columns: table.columns.map((column) => ({ ...column, table: source.alias })), rows: table.rows.map((row) => [...row]) };
  }

  function sorter(order: { value: Compiled; descending: boolean; nullsFirst: boolean }[]) {
    return (a: Env, b: Env): number => {
      for (const { value, descending, nullsFirst } of order) {
        step();
        const x = value.run(a);
        const y = value.run(b);
        if (x === null && y === null) continue;
        if (x === null) return nullsFirst ? -1 : 1;
        if (y === null) return nullsFirst ? 1 : -1;
        const result = compare(x, y);
        if (result !== 0) return descending ? -result : result;
      }
      return 0;
    };
  }

  function compileQuery(query: Query, outerSteps: Map<string, Relation>, outer?: Scope): CompiledQuery {
    const steps = new Map(outerSteps);
    for (const { name, query: inner } of query.steps) {
      if (query.steps.filter((item) => item.name === name).length > 1) throw new SqlError(`The name ${name} is used for two WITH steps.`);
      const compiled = compileQuery(inner, steps);
      steps.set(name, { columns: compiled.columns.map((column) => ({ ...column, table: name })), rows: compiled.run() });
    }

    // FROM and joins
    const columns: Column[] = [];
    const base: Scope = { columns, outer, steps };
    const parts: { rows: Value[][]; width: number; type: "inner" | "left" | "cross"; on?: Compiled }[] = [];
    const aliases = new Set<string>();
    const add = (source: Source, type: "inner" | "left" | "cross", on?: Expr) => {
      if (aliases.has(source.alias)) throw new SqlError(`The name ${source.alias} is used for two tables. Give one of them another alias.`);
      aliases.add(source.alias);
      const relation = loadSource(source, steps);
      columns.push(...relation.columns);
      const condition = on ? needBool(compile(on, { ...base, columns: [...columns], noAggregates: "ON" }), "ON") : undefined;
      parts.push({ rows: relation.rows, width: relation.columns.length, type, on: condition });
    };
    if (query.from) add(query.from, "cross");
    for (const join of query.joins) add(join.source, join.type, join.on);

    const where = query.where ? needBool(compile(query.where, { ...base, noAggregates: "WHERE" }), "WHERE") : undefined;

    // SELECT list, with * written out
    const items: { value: Expr; name: string }[] = [];
    for (const item of query.items) {
      if (!item.star) {
        const { value } = item;
        const fallback = value.kind === "column" || value.kind === "call" || value.kind === "window" ? value.name : value.kind === "case" ? "case" : "?column?";
        items.push({ value, name: item.alias ?? fallback });
        continue;
      }
      const chosen = columns.filter((column) => !item.table || column.table === item.table);
      if (!query.from) throw new SqlError("SELECT * needs a FROM clause.");
      if (chosen.length === 0) throw new SqlError(`There is no table or alias called ${item.table} in this query.`);
      items.push(...chosen.map((column) => ({ value: { kind: "column" as const, table: column.table, name: column.name }, name: column.name })));
    }

    /** GROUP BY 1 and ORDER BY 1 mean the first selected column. */
    const byPosition = (value: Expr, clause: string): Expr | undefined => {
      if (value.kind !== "literal") return undefined;
      const chosen = value.type === "int" ? items[Number(value.value) - 1] : undefined;
      if (!chosen) throw new SqlError(`${clause} ${String(value.value)} does not match a selected column.`);
      return chosen.value;
    };

    // GROUP BY
    const groupKeys = query.groupBy.map((value) => {
      const position = byPosition(value, "GROUP BY");
      if (position) return position;
      if (value.kind === "column" && !value.table && !columns.some((column) => column.name === value.name)) {
        const alias = items.find((item) => item.name === value.name);
        if (alias) return alias.value;
      }
      return value;
    });
    const hasAggregate = (value: Expr): boolean => {
      if (value.kind === "call" && aggregates.has(value.name)) return true;
      return childrenOf(value).some(hasAggregate);
    };
    const grouped = groupKeys.length > 0 || query.having !== undefined || items.some((item) => hasAggregate(item.value)) || query.orderBy.some((item) => hasAggregate(item.value));
    const compiledKeys = groupKeys.map((key) => compile(key, { ...base, noAggregates: "GROUP BY" }));
    let grouping: Grouping | undefined;
    if (grouped) {
      grouping = { keys: new Set(groupKeys.map((key) => canonical(key, base))), columns: new Set() };
      for (const key of groupKeys) {
        if (key.kind !== "column") continue;
        const found = findColumn(base, key.table, key.name);
        if (found.level > 0) continue;
        grouping.columns.add(found.index);
        const column = columns[found.index];
        if (column?.key) columns.forEach((other, index) => { if (other.table === column.table) grouping?.columns.add(index); });
      }
    }

    const windows: Expr[] = [];
    const after: Scope = { ...base, grouping, windows, noAggregates: undefined };
    const outputs = items.map((item) => ({ name: item.name, ...compile(item.value, after) }));
    const having = query.having ? needBool(compile(query.having, { ...after, windows: undefined }), "HAVING") : undefined;

    // ORDER BY may name an output column, a position, or any expression.
    const selected = new Set(items.map((item) => canonical(item.value, base)));
    const compileOrder = (item: OrderItem, scope: Scope) => ({ value: compile(item.value, scope), descending: item.descending, nullsFirst: item.nullsFirst });
    const orderBy = query.orderBy.map((item) => {
      const { value } = item;
      const alias = value.kind === "column" && !value.table ? items.filter((output) => output.name === value.name) : [];
      const target = byPosition(value, "ORDER BY") ?? alias[0]?.value ?? value;
      if (query.distinct && !selected.has(canonical(target, base))) throw new SqlError("With SELECT DISTINCT, you can only sort by columns that you select.");
      return compileOrder({ ...item, value: target }, after);
    });
    const windowPlans = windows.map((window) => {
      if (window.kind !== "window") throw new SqlError("Unexpected window function.");
      const inside: Scope = { ...after, windows: undefined };
      return { name: window.name, partition: window.partition.map((value) => compile(value, inside)), order: window.order.map((item) => compileOrder(item, inside)) };
    });

    const run = (outerEnv?: Env): Value[][] => {
      let rows: Value[][] = [[]];
      let width = 0;
      for (const part of parts) {
        const next: Value[][] = [];
        for (const left of rows) {
          let matched = false;
          for (const right of part.rows) {
            step();
            const row = [...left, ...right];
            if (part.on && part.on.run({ row, windows: [], outer: outerEnv }) !== true) continue;
            matched = true;
            next.push(row);
            if (next.length > MAX_ROWS) throw new SqlError("The join produces too many rows for this lab. Check the join condition.");
          }
          if (!matched && part.type === "left") next.push([...left, ...Array<Value>(part.width).fill(null)]);
        }
        rows = next;
        width += part.width;
      }
      let envs: Env[] = rows.map((row) => ({ row, windows: [], outer: outerEnv }));
      if (where) envs = envs.filter((env) => { step(); return where.run(env) === true; });

      if (grouped) {
        const groups = new Map<string, Env[]>();
        if (compiledKeys.length === 0) groups.set("", envs);
        for (const env of compiledKeys.length > 0 ? envs : []) {
          const key = rowKey(compiledKeys.map((value) => value.run(env)));
          const group = groups.get(key);
          if (group) group.push(env);
          else groups.set(key, [env]);
        }
        envs = [...groups.values()].map((group) => ({ row: group[0]?.row ?? Array<Value>(width).fill(null), group, windows: [], outer: outerEnv }));
        if (having) envs = envs.filter((env) => having.run(env) === true);
      }

      windowPlans.forEach((plan, slot) => {
        const partitions = new Map<string, Env[]>();
        for (const env of envs) {
          const key = rowKey(plan.partition.map((value) => value.run(env)));
          const members = partitions.get(key);
          if (members) members.push(env);
          else partitions.set(key, [env]);
        }
        const order = sorter(plan.order);
        for (const members of partitions.values()) {
          members.sort(order);
          let rank = 0;
          let dense = 0;
          members.forEach((env, index) => {
            const previous = members[index - 1];
            if (!previous || order(previous, env) !== 0) { rank = index + 1; dense += 1; }
            env.windows[slot] = plan.name === "row_number" ? index + 1 : plan.name === "rank" ? rank : dense;
          });
        }
      });

      if (orderBy.length > 0) envs = [...envs].sort(sorter(orderBy));
      let result = envs.map((env) => { step(); return outputs.map((output) => output.run(env)); });
      if (query.distinct) result = [...new Map(result.map((row) => [rowKey(row), row])).values()];
      return result.slice(query.offset, query.limit === undefined ? undefined : query.offset + query.limit);
    };
    return { columns: outputs.map(({ name, type }) => ({ name, type })), run };
  }

  const compiled = compileQuery(parse(sql), new Map());
  return { columns: compiled.columns.map((column) => column.name), types: compiled.columns.map((column) => column.type), rows: compiled.run() };
}

/** Direct parts of an expression. Subqueries are left out, because their aggregates are their own. */
function childrenOf(value: Expr): Expr[] {
  switch (value.kind) {
    case "unary": case "isNull": return [value.value];
    case "binary": return [value.left, value.right];
    case "between": return [value.value, value.low, value.high];
    case "like": return [value.value, value.pattern];
    case "in": return [value.value, ...(Array.isArray(value.list) ? value.list : [])];
    case "case": return [...(value.subject ? [value.subject] : []), ...value.branches.flatMap((branch) => [branch.when, branch.then]), ...(value.otherwise ? [value.otherwise] : [])];
    case "call": return value.args;
    case "window": return [...value.partition, ...value.order.map((item) => item.value)];
    default: return [];
  }
}

const normal = (row: readonly Value[]) => rowKey(row.map((value) => (typeof value === "number" ? Number(value.toFixed(6)) : value)));

/** Compares two results. Column names do not matter; row order matters only if `ordered` is set. */
export function sameResult(actual: Result, expected: Result, ordered: boolean): boolean {
  if (actual.columns.length !== expected.columns.length || actual.rows.length !== expected.rows.length) return false;
  const a = actual.rows.map(normal);
  const b = expected.rows.map(normal);
  if (!ordered) { a.sort(); b.sort(); }
  return a.every((row, index) => row === b[index]);
}
