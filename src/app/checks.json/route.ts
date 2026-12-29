import { lessonChecks } from "@/lib/board";

export const dynamic = "force-static";

/** The question of every lesson, for the review page. */
export const GET = () => Response.json(lessonChecks);
