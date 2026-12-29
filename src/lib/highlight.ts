export type TokenKind = "plain" | "comment" | "string" | "keyword" | "number" | "name";
export interface Token { kind: TokenKind; text: string }

const words = (list: string) => new Set(list.split(" "));
const keywords = {
  java: words("abstract assert boolean break byte case catch char class continue default do double else enum extends false final finally float for if implements import instanceof int interface long native new null package permits private protected public record return sealed short static super switch synchronized this throw throws transient true try var void volatile when while yield"),
  sql: words("add all alter and any as asc begin between by cascade case check column commit constraint create cross default delete desc distinct drop else end except exists explain analyze for foreign from full group having if in index inner insert intersect into is join key lateral left like limit not null offset on or order outer over partition primary recursive references returning right rollback select set table then transaction union unique update using values view when where with"),
  shell: words("case do done elif else esac export fi for function if in local return set shift then trap until while"),
  data: words("true false null"),
  python: words("and as assert async await break class continue def del elif else except False finally for from if import in is lambda None not or pass raise return True try while with yield"),
};
type Language = keyof typeof keywords;

/** Guesses from the code itself, because lessons only carry a label. Unknown text, such as a drawing, stays plain. */
export function guessLanguage(code: string): Language | null {
  if (/^\s*(select|insert into|update \w+\s+set|delete from|create (table|index|unique|view)|alter table|with \w+ as|explain|begin;)/im.test(code) && !/[{}]\s*$/m.test(code)) return "sql";
  if (/;\s*(\/\/.*)?$/m.test(code) && /[({]/.test(code)) return "java";
  if (/^\s*(@\w+|public |private |record |class |interface |enum |sealed |static )/m.test(code)) return "java";
  if (/^(#!|\$ |(sudo|git|docker|kubectl|curl|dig|ls|cd|cat|grep|find|awk|sed|ssh|systemctl|journalctl|helm|terraform|mvn|npm|jcmd|echo|if|for|while|set|ps|df|du|tar|chmod|kafka-[\w-]+\.sh)\b[ .-])/m.test(code)) return "shell";
  if (/^\s*(- )?["\w./-]+"?:(\s|$)/m.test(code) || /^\s*[[{]/.test(code) || /^\s*(resource|variable|module|FROM|RUN|COPY)\b/m.test(code)) return "data";
  return null;
}

const comment: Record<Language, string> = {
  java: String.raw`(?<![^\s;{}(),])\/\/[^\n]*|\/\*[\s\S]*?\*\/`,
  sql: String.raw`--[^\n]*`,
  shell: String.raw`(?<![^\s])#[^\n]*`,
  data: String.raw`(?<![^\s])#[^\n]*`,
  python: String.raw`(?<![^\s])#[^\n]*`,
};
const rest = String.raw`("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|(?<!\w)'(?:\\.|[^'\\\n])*'(?!\w))|(@\w+)|(?<![\w.-])(\d[\d_]*(?:\.\d+)?[LlFfDd]?)(?![\w-])|([A-Za-z_]\w*)`;

/** Names that a sheet may use for its code. Everything else stays plain. */
const named: Record<string, Language> = { java: "java", sql: "sql", bash: "shell", python: "python", yaml: "data", json: "data", properties: "data", dockerfile: "data" };

/** Cuts code into coloured pieces. Joined together, they are always the original text. Without a name for the language, it guesses. */
export function highlight(code: string, name?: string): Token[] {
  const language = name === undefined ? guessLanguage(code) : named[name];
  if (!language) return [{ kind: "plain", text: code }];
  const known = keywords[language];
  const tokens: Token[] = [];
  const add = (kind: TokenKind, text: string) => {
    const last = tokens.at(-1);
    if (last?.kind === kind) last.text += text;
    else if (text) tokens.push({ kind, text });
  };
  let end = 0;
  for (const match of code.matchAll(new RegExp(`(${comment[language]})|${rest}`, "g"))) {
    const [all, remark, quoted, annotation, digits, word = ""] = match;
    add("plain", code.slice(end, match.index));
    // `record` is also a common name for a variable. It is a keyword only in front of a type name.
    const isKeyword = known.has(language === "sql" ? word.toLowerCase() : word) && (word !== "record" || /^ [A-Z]/.test(code.slice(match.index + all.length)));
    add(remark ? "comment" : quoted ? "string" : annotation ? "name" : digits ? "number" : isKeyword ? "keyword" : "plain", all);
    end = match.index + all.length;
  }
  add("plain", code.slice(end));
  return tokens;
}
