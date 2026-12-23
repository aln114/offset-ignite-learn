"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NavIcon, type NavIconName } from "@/components/ui/nav-icon";
import { site } from "@/data/site";
import { Search } from "./search";

const links: { href: string; label: string; icon: NavIconName }[] = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/plan", label: "Study plan", icon: "plan" },
  { href: "/paths", label: "Paths", icon: "paths" },
  { href: "/learn", label: "Lessons", icon: "lessons" },
  { href: "/flow", label: "Request flow", icon: "flow" },
  { href: "/interview", label: "Interview", icon: "interview" },
  { href: "/problems", label: "Problems", icon: "problems" },
  { href: "/labs", label: "Labs", icon: "labs" },
  { href: "/project", label: "Project", icon: "project" },
  { href: "/cheat-sheets", label: "Cheat sheets", icon: "sheets" },
  { href: "/notes", label: "My notes", icon: "notes" },
];

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("offset-theme", next);
  } catch {
    // The choice still applies to this page.
  }
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-sheet print:hidden">
      <div className="flex flex-wrap items-center gap-x-2 px-4 py-2.5 sm:px-6 lg:pl-7">
        <Link href="/" onClick={() => setOpen(false)} className="mr-auto flex min-h-11 items-center gap-2.5 text-xl font-extrabold tracking-tight lg:mr-10">
          <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
            <path d="M12 2c.6 3.600 6.500 6.400 6.500 12.300A6.600 6.600 0 0 1 12 21a6.600 6.600 0 0 1-6.500-6.700c0-2.700 1.300-4.700 2.700-6 .2 1.600.9 2.600 1.900 3C9.700 7.600 10.600 4.300 12 2z" fill="currentColor" />
            <path d="M12 12.300c.4 1.700 3 2.700 3 5.200A3 3 0 0 1 12 20.300a3 3 0 0 1-3-2.800c0-2.100 2.400-3.100 3-5.200z" className="fill-marker" />
          </svg>
          {site.name}
        </Link>
        <nav
          id="site-nav"
          aria-label="Main"
          className={`${open ? "block" : "hidden"} order-last w-full border-t border-line pt-2 lg:fixed lg:top-[4.0625rem] lg:bottom-0 lg:left-0 lg:block lg:w-24 lg:overflow-y-auto lg:border-t-0 lg:border-r lg:bg-sheet lg:p-2`}
        >
          <ul className="flex flex-col gap-1 lg:gap-0.5">
            {links.map(({ href, label, icon }) => {
              const current = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={current ? "page" : undefined}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-soft hover:bg-page hover:text-ink aria-[current=page]:bg-tint aria-[current=page]:font-bold aria-[current=page]:text-action lg:min-h-14 lg:flex-col lg:justify-center lg:gap-0.5 lg:px-1 lg:text-center lg:text-[0.8125rem] lg:leading-tight"
                  >
                    <NavIcon name={icon} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Search />
        <button type="button" onClick={toggleTheme} aria-label="Switch between light and dark" className="grid size-11 place-items-center rounded-lg hover:bg-page">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
          </svg>
        </button>
        <button ref={menuButton} type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)} className="min-h-11 rounded-lg px-3 font-bold hover:bg-page lg:hidden">
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
