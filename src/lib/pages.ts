import { projectSteps } from "@/data/project";
import { smallProjects } from "@/data/projects";
import { stops } from "@/data/flow";
import { javaTasks } from "@/data/java-practice";
import { labs } from "@/data/labs";
import { paths } from "@/data/paths";
import { fullSheets } from "@/data/sheets";
import { allLessons, tracks } from "@/data/tracks";

const stagePages = paths.flatMap((path) => path.steps.flatMap((step) => (step.id ? [`/paths/${path.id}/${step.id}`] : [])));

/** Every page that visitors and search engines should find. */
export const publicPages: string[] = [
  "/", "/plan", "/paths", ...paths.map((path) => `/paths/${path.id}`), ...stagePages,
  "/learn", ...tracks.map((track) => `/learn/${track.id}`), ...allLessons.map((ref) => ref.href),
  "/flow", ...stops.map((stop) => `/flow/${stop.id}`),
  "/interview", "/interview/mock", "/problems", "/labs", ...labs.map((lab) => lab.href), ...javaTasks.map((task) => `/labs/java/${task.id}`),
  "/project", ...projectSteps.map((step) => `/project/${step.slug}`),
  ...smallProjects.map((project) => `/projects/${project.slug}`),
  "/cheat-sheets", ...fullSheets.map((sheet) => `/cheat-sheets/full/${sheet.id}`), ...tracks.map((track) => `/cheat-sheets/${track.id}`), "/glossary", "/about",
];

/** Pages that work with the visitor's own data. */
export const privatePages = ["/review", "/notes", "/your-data"];
