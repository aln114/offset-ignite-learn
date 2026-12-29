import { stops } from "@/data/flow";
import { glossary } from "@/data/glossary";
import { javaTasks } from "@/data/java-practice";
import { labs } from "@/data/labs";
import { paths } from "@/data/paths";
import { projectSteps } from "@/data/project";
import { smallProjects } from "@/data/projects";
import { fullSheets } from "@/data/sheets";
import { allLessons, tracks } from "@/data/tracks";
import { boardPaths, firstRoundOf } from "@/lib/board";
import type { SearchItem } from "@/lib/search";

export const dynamic = "force-static";

export function GET() {
  const early = new Set(boardPaths.slice(0, 1).flatMap((path) => firstRoundOf(path).flatMap((step) => step.lessons.map((lesson) => lesson.id))));
  const items: SearchItem[] = [
    ...tracks.map((track) => ({ title: track.title, detail: track.description, kind: "Track" as const, href: `/learn/${track.id}` })),
    ...allLessons.map(({ id, lesson, track, href }) => ({
      title: lesson.title, detail: `${track.title}. ${lesson.summary}`, kind: "Lesson" as const, href, ...(early.has(id) ? { first: true as const } : {}),
    })),
    ...labs.map((lab) => ({ title: lab.title, detail: lab.summary, kind: "Lab" as const, href: lab.href })),
    ...javaTasks.map((task) => ({ title: task.title, detail: "Java exercise with checks", kind: "Lab" as const, href: `/labs/java/${task.id}` })),
    ...tracks.flatMap((track) =>
      track.questions.map((question) => ({
        title: question.question.replaceAll("`", ""), detail: `${track.title} interview question`, kind: "Question" as const, href: `/interview#${question.id}`,
      })),
    ),
    ...glossary.map(({ term, meaning }) => ({ title: term, detail: meaning.replaceAll("`", ""), kind: "Word" as const, href: `/glossary#letter-${term.charAt(0).toUpperCase()}` })),
    ...stops.map((stop) => ({ title: stop.title, detail: stop.summary, kind: "Request flow" as const, href: `/flow/${stop.id}` })),
    ...projectSteps.map((step) => ({ title: step.title, detail: step.summary, kind: "Project" as const, href: `/project/${step.slug}` })),
    ...smallProjects.map((project) => ({ title: project.title, detail: project.summary, kind: "Project" as const, href: `/projects/${project.slug}` })),
    ...fullSheets.map((sheet) => ({ title: `${sheet.title} full cheat sheet`, detail: sheet.summary.replaceAll("`", ""), kind: "Cheat sheet" as const, href: `/cheat-sheets/full/${sheet.id}` })),
    ...tracks.map((track) => ({ title: `${track.title} cheat sheet`, detail: "One page to print", kind: "Cheat sheet" as const, href: `/cheat-sheets/${track.id}` })),
    ...paths.map((path) => ({ title: `${path.title} path`, detail: path.summary, kind: "Page" as const, href: `/paths/${path.id}` })),
    { title: "Study plan", detail: "Your streak, today and this week", kind: "Page", href: "/plan" },
    { title: "Review", detail: "Recall lessons you have read", kind: "Page", href: "/review" },
    { title: "Request flow", detail: "Follow one order from the browser to Kafka", kind: "Page", href: "/flow" },
    { title: "Projects", detail: "An order system step by step, and a small project for each stage", kind: "Page", href: "/project" },
    { title: "Mock interview", detail: "Random questions against the clock", kind: "Page", href: "/interview/mock" },
    { title: "Coding problems", detail: "Practice problems sorted by idea", kind: "Page", href: "/problems" },
    { title: "Glossary", detail: "Every word in one plain sentence", kind: "Page", href: "/glossary" },
    { title: "Your data", detail: "Backup, offline use and deleting your progress", kind: "Page", href: "/your-data" },
    { title: "My notes", detail: "Everything you have written", kind: "Page", href: "/notes" },
  ];
  return Response.json(items);
}
