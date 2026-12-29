import { privatePages, publicPages } from "@/lib/pages";

export const dynamic = "force-static";

/** The list that "Save the whole site" works through. */
export const GET = () => Response.json([...publicPages, ...privatePages, "/offline", "/search.json", "/checks.json"]);
