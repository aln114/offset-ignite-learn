import type { NavIconName } from "@/components/ui/nav-icon";

export interface Section { label: string; href: string; icon: NavIconName; pages: { href: string; label: string }[]; also?: string[] }

/** The five parts of the site. The pages of a part are listed at the top of each of them. */
export const sections: Section[] = [
  { label: "Today", href: "/", icon: "today", pages: [{ href: "/", label: "Today" }, { href: "/plan", label: "Study plan" }, { href: "/review", label: "Review" }] },
  { label: "Learn", href: "/learn", icon: "lessons", pages: [{ href: "/learn", label: "Courses" }, { href: "/paths", label: "Paths" }] },
  {
    label: "Practise", href: "/labs", icon: "labs", also: ["/projects"],
    pages: [{ href: "/labs", label: "Labs and exercises" }, { href: "/project", label: "Projects" }, { href: "/problems", label: "Coding problems" }, { href: "/flow", label: "Request flow" }],
  },
  { label: "Interview", href: "/interview", icon: "interview", pages: [{ href: "/interview", label: "Questions" }, { href: "/interview/mock", label: "Mock interview" }] },
  {
    label: "Reference", href: "/cheat-sheets", icon: "sheets",
    pages: [{ href: "/cheat-sheets", label: "Cheat sheets" }, { href: "/glossary", label: "Glossary" }, { href: "/notes", label: "My notes" }, { href: "/your-data", label: "Your data" }],
  },
];

/** The part that a page belongs to. Lessons, stages and single sheets belong to the part of their list. */
export const sectionOf = (path: string): Section | undefined =>
  sections.find((section) => [...section.pages.map((page) => page.href), ...(section.also ?? [])].some((href) => path === href || (href !== "/" && path.startsWith(`${href}/`))));
