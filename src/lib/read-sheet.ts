import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseSheet } from "./sheet";

/** Runs only while the site is being built. */
export const readSheet = (id: string) => parseSheet(readFileSync(join(process.cwd(), "src/content/sheets", `${id}.md`), "utf8"));
