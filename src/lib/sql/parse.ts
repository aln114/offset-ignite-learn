/** Turns SELECT statements into a tree. It covers the part of PostgreSQL that the practice lab teaches. */

export type Expr =
  | { kind: "literal"; value: string | number | boolean | null; type: "int" | "decimal" | "text" | "bool" | "date" | "null" }
  | { kind: "column"; table?: string; name: string }
  | { kind: "unary"; op: "-" | "not"; value: Expr }
  | { kind: "binary"; op: string; left: Expr; right: Expr }
  | { kind: "isNull"; value: Expr; not: boolean }
  | { kind: "between"; value: Expr; low: Expr; high: Expr; not: boolean }
  | { kind: "like"; value: Expr; pattern: Expr; not: boolean; anyCase: boolean }
  | { kind: "in"; value: Expr; list: Expr[] | Query; not: boolean }
  | { kind: "exists"; query: Query }
  | { kind: "scalar"; query: Query }
  | { kind: "case"; subject?: Expr; branches: { when: Expr; then: Expr }[]; otherwise?: Expr }
  | { kind: "call"; name: string; args: Expr[]; star: boolean; distinct: boolean }
  | { kind: "window"; name: string; partition: Expr[]; order: OrderItem[] };

export interface OrderItem { value: Expr; descending: boolean; nullsFirst: boolean }
export type SelectItem = { star: true; table?: string } | { star: false; value: Expr; alias?: string };
export type Source = { name: string; alias: string } | { query: Query; alias: string };
export interface Join { type: "inner" | "left" | "cross"; source: Source; on?: Expr }
export interface Query {
  steps: { name: string; query: Query }[];
  distinct: boolean;
  items: SelectItem[];
  from?: Source;
  joins: Join[];
  where?: Expr;
  groupBy: Expr[];
  having?: Expr;
  orderBy: OrderItem[];
  limit?: number;
  offset: number;
}

/** A problem with the query, written for the person who typed it. */
export class SqlError extends Error {}

type Token = { kind: "word" | "name" | "number" | "text" | "symbol" | "end"; value: string };

const MAX_LENGTH = 4000;
const MAX_DEPTH = 40;
const ranking = ["row_number", "rank", "dense_rank"];
const reserved = new Set(
  "select from where group having order limit offset join left right full inner outer cross on as and or not in is null like ilike between exists case when then else end distinct union intersect except by asc desc with using true false".split(" "),
);

function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /\s+|--[^\n]*|\/\*[\s\S]*?\*\/|'((?:[^']|'')*)'|"((?:[^"]|"")+)"|(\d+(?:\.\d+)?|\.\d+)|([\p{L}_][\p{L}\p{N}_$]*)|(<=|>=|<>|!=|\|\||[-+*/%=<>(),.;])/uy;
  let position = 0;
  while (position < sql.length) {
    pattern.lastIndex = position;
    const match = pattern.exec(sql);
    if (!match) {
      const character = String.fromCodePoint(sql.codePointAt(position) ?? 0);
      if (character === "'") throw new SqlError("A text value is not closed. Add the missing single quote.");
      if (character === "\"") throw new SqlError("A quoted name is not closed. Add the missing double quote.");
      if (/[‘’“”`]/.test(character)) throw new SqlError(`Use a plain single quote (') around text, not ${character}.`);
      throw new SqlError(`The character ${character} has no meaning here.`);
    }
    position = pattern.lastIndex;
    const [, text, name, number, word, symbol] = match;
    if (text !== undefined) tokens.push({ kind: "text", value: text.replaceAll("''", "'") });
    else if (name !== undefined) tokens.push({ kind: "name", value: name.replaceAll("\"\"", "\"") });
    else if (number !== undefined) tokens.push({ kind: "number", value: number });
    else if (word !== undefined) tokens.push({ kind: "word", value: word.toLowerCase() });
    else if (symbol !== undefined) tokens.push({ kind: "symbol", value: symbol });
  }
  return tokens;
}

export function parse(sql: string): Query {
  if (sql.length > MAX_LENGTH) throw new SqlError(`The query is too long. The limit is ${MAX_LENGTH} characters.`);
  const tokens = tokenize(sql);
  let at = 0;
  let depth = 0;
  const end: Token = { kind: "end", value: "" };

  const peek = (ahead = 0): Token => tokens[at + ahead] ?? end;
  const isWord = (value: string, ahead = 0) => peek(ahead).kind === "word" && peek(ahead).value === value;
  const isSymbol = (value: string, ahead = 0) => peek(ahead).kind === "symbol" && peek(ahead).value === value;
  const show = (token: Token) => (token.kind === "end" ? "the end of the query" : `"${token.value}"`);
  const fail = (expected: string): never => {
    throw new SqlError(`Expected ${expected}, but found ${show(peek())}.`);
  };
  const word = (value: string) => (isWord(value) ? (at += 1, true) : false);
  const symbol = (value: string) => (isSymbol(value) ? (at += 1, true) : false);
  const needWord = (value: string) => { if (!word(value)) fail(value.toUpperCase()); };
  const needSymbol = (value: string) => { if (!symbol(value)) fail(`"${value}"`); };
  const identifier = (what: string): string => {
    const token = peek();
    if (token.kind === "name" || (token.kind === "word" && !reserved.has(token.value))) {
      at += 1;
      return token.value;
    }
    return fail(what);
  };
  const nested = <T>(read: () => T): T => {
    depth += 1;
    if (depth > MAX_DEPTH) throw new SqlError("The query is nested too deeply.");
    const value = read();
    depth -= 1;
    return value;
  };
  const commaList = <T>(read: () => T): T[] => {
    const items = [read()];
    while (symbol(",")) items.push(read());
    return items;
  };
  const startsQuery = (ahead = 0) => isWord("select", ahead) || isWord("with", ahead);

  function query(): Query {
    const steps: Query["steps"] = [];
    if (word("with")) {
      if (isWord("recursive")) throw new SqlError("The lab does not support WITH RECURSIVE.");
      steps.push(...commaList(() => {
        const name = identifier("a name for this step");
        needWord("as");
        needSymbol("(");
        const inner = nested(query);
        needSymbol(")");
        return { name, query: inner };
      }));
    }
    needWord("select");
    const distinct = word("distinct");
    if (!distinct) word("all");
    if (isWord("from")) fail("at least one column after SELECT");
    const items = commaList(selectItem);
    const result: Query = { steps, distinct, items, joins: [], groupBy: [], orderBy: [], offset: 0 };
    if (word("from")) {
      result.from = source();
      for (;;) {
        const join = joinPart();
        if (!join) break;
        result.joins.push(join);
      }
    }
    if (word("where")) result.where = expression();
    if (word("group")) { needWord("by"); result.groupBy = commaList(expression); }
    if (word("having")) result.having = expression();
    if (word("order")) { needWord("by"); result.orderBy = commaList(orderItem); }
    if (word("limit")) result.limit = wholeNumber("LIMIT");
    if (word("offset")) result.offset = wholeNumber("OFFSET");
    for (const other of ["union", "intersect", "except"]) {
      if (isWord(other)) throw new SqlError(`The lab does not support ${other.toUpperCase()}.`);
    }
    return result;
  }

  function wholeNumber(clause: string): number {
    const token = peek();
    if (token.kind !== "number" || token.value.includes(".")) return fail(`a whole number after ${clause}`);
    at += 1;
    return Number(token.value);
  }

  function selectItem(): SelectItem {
    if (symbol("*")) return { star: true };
    if ((peek().kind === "word" || peek().kind === "name") && isSymbol(".", 1) && isSymbol("*", 2)) {
      const table = identifier("a table name");
      at += 2;
      return { star: true, table };
    }
    const value = expression();
    const token = peek();
    if (word("as")) {
      // After AS, PostgreSQL accepts any word as a name.
      if (peek().kind !== "word" && peek().kind !== "name") fail("a name after AS");
      const alias = peek().value;
      at += 1;
      return { star: false, value, alias };
    }
    if (token.kind === "name" || (token.kind === "word" && !reserved.has(token.value))) {
      at += 1;
      return { star: false, value, alias: token.value };
    }
    return { star: false, value };
  }

  function source(): Source {
    const alias = (fallback?: string): string => {
      if (word("as")) return identifier("a name after AS");
      const token = peek();
      if (token.kind === "name" || (token.kind === "word" && !reserved.has(token.value))) return identifier("a name");
      return fallback ?? fail("a name for the subquery");
    };
    if (symbol("(")) {
      if (!startsQuery()) fail("SELECT");
      const inner = nested(query);
      needSymbol(")");
      return { query: inner, alias: alias() };
    }
    const name = identifier("a table name");
    return { name, alias: alias(name) };
  }

  function joinPart(): Join | undefined {
    if (symbol(",")) return { type: "cross", source: source() };
    if (word("cross")) { needWord("join"); return { type: "cross", source: source() }; }
    for (const other of ["right", "full"]) {
      if (isWord(other)) throw new SqlError(`The lab does not support ${other.toUpperCase()} JOIN. Use LEFT JOIN with the tables the other way round.`);
    }
    let type: Join["type"] = "inner";
    if (word("left")) { word("outer"); type = "left"; needWord("join"); }
    else if (word("inner")) needWord("join");
    else if (!word("join")) return undefined;
    const joined = source();
    if (isWord("using")) throw new SqlError("The lab does not support USING. Write the condition with ON.");
    if (!word("on")) fail("ON with a join condition");
    return { type, source: joined, on: expression() };
  }

  function orderItem(): OrderItem {
    const value = expression();
    const descending = word("desc");
    if (!descending) word("asc");
    let nullsFirst = descending; // PostgreSQL treats NULL as larger than every value.
    if (word("nulls")) {
      if (word("first")) nullsFirst = true;
      else if (word("last")) nullsFirst = false;
      else fail("FIRST or LAST");
    }
    return { value, descending, nullsFirst };
  }

  const expression = (): Expr => nested(orExpression);

  function orExpression(): Expr {
    let left = andExpression();
    while (word("or")) left = { kind: "binary", op: "or", left, right: andExpression() };
    return left;
  }

  function andExpression(): Expr {
    let left = notExpression();
    while (word("and")) left = { kind: "binary", op: "and", left, right: notExpression() };
    return left;
  }

  function notExpression(): Expr {
    if (word("not")) return { kind: "unary", op: "not", value: nested(notExpression) };
    return comparison();
  }

  function comparison(): Expr {
    const left = additive();
    const token = peek();
    if (token.kind === "symbol" && ["=", "<>", "!=", "<", ">", "<=", ">="].includes(token.value)) {
      at += 1;
      if (isWord("any") || isWord("all")) throw new SqlError(`The lab does not support ${peek().value.toUpperCase()}. Use IN or EXISTS.`);
      return { kind: "binary", op: token.value === "!=" ? "<>" : token.value, left, right: additive() };
    }
    if (word("is")) {
      const not = word("not");
      if (word("null")) return { kind: "isNull", value: left, not };
      return fail("NULL after IS");
    }
    const not = word("not");
    if (word("between")) {
      const low = additive();
      needWord("and");
      return { kind: "between", value: left, low, high: additive(), not };
    }
    if (isWord("like") || isWord("ilike")) {
      const anyCase = word("ilike") || !word("like");
      return { kind: "like", value: left, pattern: additive(), not, anyCase };
    }
    if (word("in")) {
      needSymbol("(");
      const list = startsQuery() ? nested(query) : commaList(expression);
      needSymbol(")");
      return { kind: "in", value: left, list, not };
    }
    return not ? fail("IN, LIKE or BETWEEN after NOT") : left;
  }

  function additive(): Expr {
    let left = multiplicative();
    while (isSymbol("+") || isSymbol("-") || isSymbol("||")) {
      const op = peek().value;
      at += 1;
      left = { kind: "binary", op, left, right: multiplicative() };
    }
    return left;
  }

  function multiplicative(): Expr {
    let left = unary();
    while (isSymbol("*") || isSymbol("/") || isSymbol("%")) {
      const op = peek().value;
      at += 1;
      left = { kind: "binary", op, left, right: unary() };
    }
    return left;
  }

  function unary(): Expr {
    if (symbol("-")) return { kind: "unary", op: "-", value: nested(unary) };
    if (symbol("+")) return nested(unary);
    return primary();
  }

  function primary(): Expr {
    const token = peek();
    if (token.kind === "number") {
      at += 1;
      return { kind: "literal", value: Number(token.value), type: token.value.includes(".") ? "decimal" : "int" };
    }
    if (token.kind === "text") {
      at += 1;
      return { kind: "literal", value: token.value, type: "text" };
    }
    if (symbol("(")) {
      if (startsQuery()) {
        const inner = nested(query);
        needSymbol(")");
        return { kind: "scalar", query: inner };
      }
      const value = expression();
      needSymbol(")");
      return value;
    }
    if (word("null")) return { kind: "literal", value: null, type: "null" };
    if (word("true")) return { kind: "literal", value: true, type: "bool" };
    if (word("false")) return { kind: "literal", value: false, type: "bool" };
    if (word("case")) return caseExpression();
    if (word("exists")) {
      needSymbol("(");
      if (!startsQuery()) fail("SELECT");
      const inner = nested(query);
      needSymbol(")");
      return { kind: "exists", query: inner };
    }
    if (isWord("date") && peek(1).kind === "text") {
      at += 1;
      const { value } = peek();
      at += 1;
      return { kind: "literal", value, type: "date" };
    }
    if (token.kind === "word" && !reserved.has(token.value) && isSymbol("(", 1)) return call();
    const name = identifier("a column, a value or an expression");
    if (symbol(".")) return { kind: "column", table: name, name: identifier("a column name after the dot") };
    return { kind: "column", name };
  }

  function caseExpression(): Expr {
    const subject = isWord("when") ? undefined : expression();
    const branches: { when: Expr; then: Expr }[] = [];
    while (word("when")) {
      const when = expression();
      needWord("then");
      branches.push({ when, then: expression() });
    }
    if (branches.length === 0) fail("WHEN");
    const otherwise = word("else") ? expression() : undefined;
    needWord("end");
    return { kind: "case", subject, branches, otherwise };
  }

  function call(): Expr {
    const name = peek().value;
    at += 2;
    let args: Expr[] = [];
    let star = false;
    let distinct = false;
    if (symbol("*")) star = true;
    else if (!isSymbol(")")) {
      distinct = word("distinct");
      args = commaList(expression);
    }
    needSymbol(")");
    if (isWord("filter") && isSymbol("(", 1)) throw new SqlError("The lab does not support FILTER. Use CASE inside the function.");
    if (!ranking.includes(name)) {
      if (isWord("over")) throw new SqlError("The lab supports OVER only with ROW_NUMBER, RANK and DENSE_RANK.");
      return { kind: "call", name, args, star, distinct };
    }
    if (args.length > 0 || star) throw new SqlError(`${name.toUpperCase()} takes no arguments.`);
    if (!word("over")) throw new SqlError(`${name.toUpperCase()} needs an OVER clause.`);
    needSymbol("(");
    let partition: Expr[] = [];
    let order: OrderItem[] = [];
    if (word("partition")) { needWord("by"); partition = commaList(expression); }
    if (word("order")) { needWord("by"); order = commaList(orderItem); }
    needSymbol(")");
    return { kind: "window", name, partition, order };
  }

  if (tokens.length === 0) throw new SqlError("Write a query first.");
  if (!startsQuery()) {
    const first = peek();
    if (first.kind === "word" && ["insert", "update", "delete", "drop", "create", "alter", "truncate"].includes(first.value)) {
      throw new SqlError("This lab only reads data. Start your query with SELECT.");
    }
    fail("SELECT at the start");
  }
  const result = query();
  while (symbol(";"));
  if (peek().kind !== "end") {
    if (startsQuery()) throw new SqlError("Run one query at a time.");
    throw new SqlError(`${show(peek())} is not expected here. Check the order of the clauses: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.`);
  }
  return result;
}
