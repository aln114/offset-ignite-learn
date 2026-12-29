# Ignite

A study site for students and Java backend developers: lessons, learning paths, a daily and weekly study plan, interview questions with a mock interview, a guided project and small projects for each stage, reviews that come back after a day, a week and a month, a request flow to click through, cheat sheets, a glossary, a sheet of coding problems, step-by-step animations, 30 SQL tasks, 22 Java exercises that check your code, and two more labs.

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
| Colours | `src/app/globals.css`. Blue is for actions, ember for progress, yellow for "you are here". Each group of topics has one colour |
| The two home pages | `src/app/page.tsx` for newcomers, `src/components/sections/dashboard.tsx` for returning learners. A small script in `src/app/layout.tsx` chooses before the page is drawn |
| Menu | `src/data/menu.ts` |
| Cards and levels on the Courses page | `src/data/courses.ts`. A new track needs a place there, and a colour in `globals.css` |
| "Code run with" labels | `src/data/ran-with.ts`, only for courses whose code was really run |
| Captions of pictures on phones | `src/data/diagrams/phone-captions.ts`. `phoneLayout` in `src/lib/diagram.ts` turns the pictures |
| Moving progress with a link | `src/lib/transfer.ts` |
| Lessons and interview questions | `src/data/tracks/` |
| More lessons of the larger tracks | `src/data/tracks/more/`, added to a track in its own file |
| Detail lessons | `src/data/tracks/detail/`, added to a track in its own file |
| Exercises with answers | `src/data/exercises/`, one file for each track, by lesson |
| Practice problems | `practice` in each lesson, in `src/data/tracks/dsa-*.ts` |
| Still pictures | `src/data/diagrams/`, boxes and arrows on a grid, placed after a heading. `src/lib/diagram.ts` finds the arrows' way, `src/components/ui/diagram.tsx` draws |
| Animations | `src/data/animations.ts` for the steps, `src/components/sections/step-player.tsx` for the look |
| Beginner and career paths | `src/data/paths.ts`. The button under a lesson that goes on follows the reader's path, and saves the lesson as read. A step with an `id` gets its own page with a project and a test |
| Small projects | `src/data/projects/`, linked to a stage by `project` in `src/data/paths.ts` |
| Days until a lesson comes back for review | `reviewWaits` in `src/lib/progress.ts` |
| Request flow: stops and stories | `src/data/flow.ts` |
| Guided project | `src/data/project.ts` |
| Cheat sheets | `src/data/cheat-sheets.ts` |
| Full cheat sheets | the text in `src/content/sheets/<id>.md`, the title and the courses that link to it in `src/data/sheets.ts`. `src/lib/sheet.ts` explains the format, also of the pictures |
| Glossary | `src/data/glossary.ts`. Lessons mark the first mention of each word by themselves, see `src/lib/terms.ts` |
| Code colours | `src/lib/highlight.ts` finds the parts, `src/components/ui/code-block.tsx` holds the colours |
| Tour | `src/components/sections/tour.tsx` |
| Labs list | `src/data/labs.ts` |
| SQL practice tasks and tables | `src/data/sql-practice.ts` |
| Java exercises and their checks | `src/data/java-practice.ts` |
| Security headers | `next.config.ts` |

The About page explains the name "Ignite", so update `src/app/about/page.tsx` if you rename the site. The home page picture used for share links is drawn in `src/app/opengraph-image.tsx`.

To add a lesson, add an entry to a file in `src/data/tracks/`. Its page, navigation, search entry, study plan item and sitemap entry follow from that. Keep existing slugs and question ids, because readers' saved progress uses them.

To add a Java exercise, add an entry to `src/data/java-practice.ts`. The site cannot run Java, so download the file from its page and check two things yourself: the start must compile and fail, and the solution must pass every check.

To add an animation, write a function in `src/data/animations.ts` that returns its steps, add it to the list at the end of that file, and place `animation("its-name")` in a lesson. Movement uses the Motion library, which is loaded only on pages that need it. Nothing moves until the reader asks for it, and readers who prefer less motion see the steps without movement.

The project was first called "Offset". A few names inside the code still begin with `offset-`, such as `offset-progress-v1`. Keep them: readers' saved progress and backup files depend on them.

## Before you publish

Set `NEXT_PUBLIC_SITE_URL` to the real address (see `.env.example`) before building. The sitemap, canonical links and share images depend on it.

To show "Report a mistake" on every lesson, set `NEXT_PUBLIC_REPORT_TO` to an email address or to the https address of a form, then build again. The link is hidden while this is empty. An email address set here is visible to everybody.

Add new kinds of pages to `src/lib/pages.ts`. The sitemap and the offline copy use that list.

The site works offline through `public/sw.js`, which browsers only allow on https addresses and on localhost. It is off during development.

Progress is stored in each reader's browser. There is no server, database or account system.
