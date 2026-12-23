import { projectSteps } from "@/data/project";
import { stops } from "@/data/flow";
import { labs } from "@/data/labs";
import { paths } from "@/data/paths";
import { allLessons, tracks } from "@/data/tracks";

/** Every page that visitors and search engines should find. */
export const publicPages: string[] = [
  "/", "/plan", "/paths", ...paths.map((path) => `/paths/${path.id}`),
  "/learn", ...tracks.map((track) => `/learn/${track.id}`), ...allLessons.map((ref) => ref.href),
  "/flow", ...stops.map((stop) => `/flow/${stop.id}`),
  "/interview", "/interview/mock", "/problems", "/labs", ...labs.map((lab) => lab.href),
  "/project", ...projectSteps.map((step) => `/project/${step.slug}`),
  "/cheat-sheets", ...tracks.map((track) => `/cheat-sheets/${track.id}`), "/glossary", "/about",
];

/** Pages that work with the visitor's own data. */
export const privatePages = ["/notes", "/your-data"];
