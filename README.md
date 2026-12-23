# Ignite

A study site for students and Java backend developers: lessons, learning paths, a daily and weekly study plan, interview questions with a mock interview, a guided project, a request flow to click through, cheat sheets, a glossary, a sheet of coding problems, step-by-step animations and three labs.

## Run it

Needs Node.js 20.9 or newer. The first build needs an internet connection to download the fonts, which are then served from the site itself.

```
npm install
npm run dev
```

Open http://localhost:3000. For the production version, run `npm run build` and then `npm start`.

## Check it

```
npm run typecheck
npm run lint
npm test
npm run build
```

## Where things are

| To change | Edit |
|---|---|
| Site name, tagline and description | `src/data/site.ts` |
| Logo | `src/app/icon.svg` and the small SVG in `src/components/sections/site-header.tsx` |
| Colours | `src/app/globals.css` |
| Lessons and interview questions | `src/data/tracks/` |
| Practice problems | `practice` in each lesson, in `src/data/tracks/dsa-*.ts` |
| Story, guess and simulation at the start of a lesson | `src/data/openers.ts`; the simulations are in `src/components/toys/`, and their rules in `src/lib/toys.ts` |
| Animations | `src/data/animations.ts` for the steps, `src/components/sections/step-player.tsx` for the look |
| Beginner and career paths | `src/data/paths.ts` |
| Request flow: stops and stories | `src/data/flow.ts` |
| Guided project | `src/data/project.ts` |
| Cheat sheets | `src/data/cheat-sheets.ts` |
| Glossary | `src/data/glossary.ts` |
| Tour | `src/components/sections/tour.tsx` |
| Labs list | `src/data/labs.ts` |
| SQL practice tasks and tables | `src/data/sql-practice.ts` |
| Security headers | `next.config.ts` |

The About page explains the name "Ignite", so update `src/app/about/page.tsx` if you rename the site. The home page picture used for share links is drawn in `src/app/opengraph-image.tsx`.

To add a lesson, add an entry to a file in `src/data/tracks/`. Its page, navigation, search entry, study plan item and sitemap entry follow from that. Keep existing slugs and question ids, because readers' saved progress uses them.

To add an animation, write a function in `src/data/animations.ts` that returns its steps, add it to the list at the end of that file, and place `animation("its-name")` in a lesson. Movement uses the Motion library, which is loaded only on pages that need it. Nothing moves until the reader asks for it, and readers who prefer less motion see the steps without movement.

The project was first called "Offset". A few names inside the code still begin with `offset-`, such as `offset-progress-v1`. Keep them: readers' saved progress and backup files depend on them.

## Before you publish

Set `NEXT_PUBLIC_SITE_URL` to the real address (see `.env.example`) before building. The sitemap, canonical links and share images depend on it.

To show "Report a mistake" on every lesson, set `NEXT_PUBLIC_REPORT_TO` to an email address or to the https address of a form, then build again. The link is hidden while this is empty. An email address set here is visible to everybody.

Add new kinds of pages to `src/lib/pages.ts`. The sitemap and the offline copy use that list.

The site works offline through `public/sw.js`, which browsers only allow on https addresses and on localhost. It is off during development.

Progress is stored in each reader's browser. There is no server, database or account system.
