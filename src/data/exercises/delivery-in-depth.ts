import type { ExerciseSet } from "../types";

export const deliveryInDepth: ExerciseSet = {
  "one-line-to-the-users": [
    {
      task: "Take the last change that you or your team brought to users. Draw the table with waiting and work, and find the longest wait.",
      answer: "Take the dates from the version control, the tickets and the release notes, not from memory. Typical longest waits are a fixed release date, a shared test environment that is occupied, and an approval. If you work alone, the longest wait is often \"until I dare to install it\".",
    },
    {
      task: "The program works in the test environment. The same package fails in the live environment. Name three things that you compare, in a sensible order.",
      answer: "The program is the same, so compare the rest: first the settings (addresses, limits, passwords), then the environment (versions of the operating system and the database, firewall, rights), then the data (old rows, a missing change of the structure).",
    },
    {
      task: "A colleague says: \"We release only every three months because releasing is so painful.\" What do you answer?",
      answer: "The pain comes from the size. Three months of changes meet the real system at once, and every manual step was last done three months ago. Release a small change more often, at first perhaps only to an environment like the real one. The painful steps become visible, and you automate them one after the other.",
    },
  ],
  "a-skeleton-that-walks": [
    {
      task: "Build the skeleton. Then change the fee to 50 cents, run `./go.sh`, and find out which test tells you what.",
      answer: "`test_three_late_days_cost_120_cents` fails with `120 != 150`, because three days now cost 150. This is right: the rule changed, so the test must change, too. Change both in the same commit. The test for the border stays green, since zero days times 50 is still zero.",
    },
    {
      task: "Remove the line `set -euo pipefail`, break the rule again, and run the script. What happens, and why is it dangerous?",
      answer: "The test fails, and the script goes on: it builds, installs and prints OK. The last line then looks like a success, and the exit code is 0. Every script needs this protection, or a check after each command.",
    },
    {
      task: "Someone starts your script a second time while the first run is still going. What can go wrong, and what helps?",
      answer: "Both remove and create the container `cd-shed`, so one may delete the other's work and the last check may ask the wrong version. Let only one run at a time touch an environment, for example with `exec 9> /tmp/shed.lock; flock 9` at the top, or with a group for concurrency in the pipeline.",
    },
  ],
  "settings-under-control": [
    {
      task: "Compare the files of two environments and find names that exist in only one of them. Use the command line.",
      answer: "Only the names count, not the values. No output means that both have the same names.",
      code: `
diff <(cut -d= -f1 env/test.env | sort) <(cut -d= -f1 env/prod.env | sort)`,
    },
    {
      task: "Extend `load` so that `TOOLSHED_CLOCK` accepts only `system` and `test`.",
      answer: "The type may be any function that raises `ValueError`. Write `def clock_kind(text): if text not in (\"system\", \"test\"): raise ValueError; return text` on proper lines, and use `clock_kind` in place of `str`. The message then says that the value is not a valid `clock_kind`.",
    },
    {
      task: "The live system has a limit of 120 connections, the test system 100, and nobody knows why. What do you do?",
      answer: "Find out who changed it and when, if there is any trace. Decide on one value with a reason, write the value into the file for each environment and the reason into the commit message. Then install both again from the files, so that you know the files are true.",
    },
  ],
  "integrate-every-day": [
    {
      task: "Three branches wait. `reminder` is green, then `rename-fee` is red behind it. In our first example the order was the other way round, and `reminder` was red. Which branch is \"guilty\"?",
      answer: "Neither. They only do not fit together. The queue has to pick an order, and the second one must adapt. The person whose branch comes second fetches the new main, which now contains the first change, and repairs the difference there.",
    },
    {
      task: "A project has 60 skipped tests. The team wants to get rid of them without stopping its work. Give a plan with a ratchet.",
      answer: "Write 60 into the file and let the check fail at 61. Then take three tests each week and ask: is the function gone, has the rule changed, or is the program broken? Delete or repair them. The file follows to 57, 54 and so on, and nobody can go back.",
    },
    {
      task: "The build server is red, but the same commit is green on your laptop. Name three causes, and one command that finds the first of them.",
      answer: "A file is not in Git, somebody pushed before you, or your machine has something installed that the server lacks. `git status --short` shows forgotten files with `??`. A fresh clone in an empty folder finds the first cause for sure, and often the third.",
    },
  ],
  "what-is-worth-a-test": [
    {
      task: "The club wants a new rule: members under 18 pay half the fee. Which cases do you test, and why so few?",
      answer: "The happy path with a member of 15 years, and the border: on the 18th birthday and the day before. Then the fee for one late day, because half of 50 is 25 and rounding matters if the price becomes odd. The other ages behave like one of these.",
    },
    {
      task: "Take a small function of your own, write down five changes that would hurt, and run the tests against each.",
      answer: "Good candidates are: remove a minimum or maximum, turn a condition round, change `<` to `<=`, return an empty list, leave out a call that stores something. For each one that is missed, write the test first and see it fail on the broken copy. Then you know that it can fail.",
    },
    {
      task: "A tester says: \"We have 300 automatic tests, we no longer need to look at the pages by hand.\" What do you answer?",
      answer: "The 300 tests repeat what somebody already thought of. They free the tester from repeating, so that there is time for looking at things nobody thought of: strange orders of clicks, a confusing text, a page that is ugly on a phone. What the tester finds often becomes test 301.",
    },
  ],
  "one-package-one-identity": [
    {
      task: "Start a registry, push any small image under two names, and find out if they have the same digest. Then change one file and push again under the first name.",
      answer: "Two names for the same content show the same digest, because names are stickers. After the change, the first name shows a new digest, and the second name still shows the old one. The old package has not disappeared: you can still pull it with `@sha256:...`.",
    },
    {
      task: "A tester reports an error in the test environment and says \"it is the newest version\". What do you ask the program, and what do you do with the answer?",
      answer: "Ask `/about`. It gives the version and the commit. With the commit you find the line in the ledger, the digest and the exact source. `git log <last good>..<this commit>` then lists the changes that can be guilty.",
    },
    {
      task: "The registry is full. Which packages do you delete, and which ones never?",
      answer: "Delete candidates that failed a stage, and old ones that were never installed. Keep everything that runs somewhere, the version before it, and everything that was in production as long as your rules demand. Never delete the lines of the ledger; they are small.",
    },
  ],
  "one-script-for-every-place": [
    {
      task: "Take a list of steps for an installation from your own work, or invent one with six steps. Mark each step: what happens when it runs twice?",
      answer: "Typical troublemakers: \"add a line to the file\" gives two lines, \"create the user\" fails the second time, \"insert the start data\" doubles rows. Repair them with \"write the whole file\", \"create if it is missing\", and \"insert, but do nothing if the key exists\" (`on conflict do nothing` in PostgreSQL).",
    },
    {
      task: "A colleague wants `if [ \"$env\" = prod ]; then sleep 30; fi` in the script, because production starts slowly. Give a better answer.",
      answer: "The real need is \"wait until it answers\", and this is true everywhere. A loop with a limit does this, like `curl --retry` in step 4. If production really needs a longer limit, put a number into the settings file, so that the steps stay the same.",
    },
    {
      task: "Why does step 2, the change of the database, come before step 3 and not after it?",
      answer: "The new program expects the new form of the database from its first second on. The price: for a short time, the old program works with the new form. So each change must be made in a way that the old program survives. Lesson 16 shows how.",
    },
  ],
  "the-first-five-minutes": [
    {
      task: "Run each step of your own pipeline and write down the times. Which question do you ask about the slowest one?",
      answer: "\"What would we lose if this ran one stage later?\" If it finds something every week, keep it and make it faster. If it has not failed for a year, move it. Creating a report that nobody reads can be removed.",
    },
    {
      task: "A test needs the date 29 February. The program calls `date.today()` deep inside a function. How do you change it?",
      answer: "Give the function the day as a parameter, or hand a clock to the class, as `Desk` does. The test then passes `date(2028, 2, 29)`. Do not change the time of the build machine; other programs on it need the real time.",
    },
    {
      task: "Add a fourth check to the stage, which refuses files larger than 1 MB in Git, but not those in `vendor`. Where does it go?",
      answer: "Next to the guards, since it is quick and does not depend on the tests.",
      code: `
large() { ! git ls-files -z -- ':!vendor' | xargs -0 -r du -k | awk '$1 > 1024' | grep . ; }
check large large`,
    },
  ],
  "tests-that-speak-club": [
    {
      task: "Write the agreement and the test for this wish: \"If Mina brings the drill back late and her card is refused, the loan is marked as unpaid.\"",
      answer: "Given Mina has a drill and a card that will be refused. When she brings it back after 8 days. Then the fee is 0.50 and the loan is unpaid.",
      code: `
def test_refused_card_leaves_the_loan_unpaid(self):
    self.club.cash_desk_will("refuse")
    self.club.lend()
    self.club.days_pass(8)
    self.club.bring_back()
    self.club.expect_fee(50)
    self.club.expect_state("unpaid")`,
    },
    {
      task: "Find the problem in this test: \"log in as `admin`, open the list of loans, check that the third row shows the drill\".",
      answer: "It depends on what others have left in the list. Create a loan with a fresh tool name, search for this name, and check the row that contains it. The word \"third\" must go.",
    },
    {
      task: "Our tests move the clock with a special address, `/test/clock`. Which danger does this bring to production, and what stops it?",
      answer: "Anybody could change the date there. The address exists only if the setting `TOOLSHED_CLOCK` is `test`. The check before the installation refuses this value in production, as you saw in lesson 3. Even better is a stand-in outside the program, but a clock lives inside it.",
    },
  ],
  "waiting-without-sleeping": [
    {
      task: "The test \"a loan in time is not charged\" checks at once that the cash desk saw nothing. It is always green, even with a wrong program. Why, and how do you repair it?",
      answer: "The check comes earlier than a possible charge. Wait first for the end of the work, here for the state `settled`. If there is no such state, add a sign: the same member brings back a second tool late, wait until its charge has arrived, and then look at the list.",
    },
    {
      task: "Two test groups run against one installation. One of them switches the function \"reservations\" off and on. Which failures do you expect, and what do you propose?",
      answer: "Tests for reservations in the other group fail now and then, depending on the moment. Give that group its own installation, or let the switch depend on the member, so that a test can set it only for its own member.",
    },
    {
      task: "Name two things that the stand-in for the cash desk can never tell you.",
      answer: "If the real one has changed its answers, and how it behaves under load or at a bad moment. The tests against the partner's test system answer the first one. Measurements in production answer the second.",
    },
  ],
  "how-much-can-it-carry": [
    {
      task: "A shop expects 24,000 orders on its best day, nearly all of them between 18 and 22 o'clock. Which rate do you test, and which do you use as the limit?",
      answer: "24,000 in 4 hours are 6,000 per hour, or about 1.7 per second. Ask for the worst minute of last year; without data, take ten times the average, so 17 per second. Test up to 35, so that you have some room. Also run other work at the same time, such as searches, because orders never come alone.",
    },
    {
      task: "The capacity stage failed last night. Nobody changed the program. What do you check, in which order?",
      answer: "First the ruler against the empty server in `evidence/ruler.txt`. If it was slow, too, the machine was busy. Then the amount of data and the settings of the environment. Then run the last good candidate again. If it fails now as well, the environment has changed and not the program.",
    },
    {
      task: "A colleague wants to add a cache \"because reading is slow\". What do you ask for before you agree?",
      answer: "A measurement that shows how much of the time reading takes, and a limit from the club that is not reached now. Then the same measurement with the cache. If the difference does not matter to anybody, leave it out: a cache also brings old data and new errors.",
    },
  ],
  "plan-the-release-early": [
    {
      task: "Write your own page with the ten lines above for a program that you know. Which lines stay empty?",
      answer: "Most often it is \"Go back\", \"Data\" and \"Neighbours\". Take the emptiest line and make a small try-out of it this week, for example: read one backup into an empty database and count the rows.",
    },
    {
      task: "A manager asks for a second approval by another department before each release, \"to be safe\". What do you ask, and what can you offer?",
      answer: "Ask which error this department would have found in the last ten releases. Offer what they really need: a list of the changes in each candidate, a view of the test environment, and the ledger with all results. If a rule from outside demands two people, build it as a door in the pipeline, so that it takes minutes and not days.",
    },
    {
      task: "Your pipeline needs 50 minutes for a repair. Which three parts do you look at first?",
      answer: "Waiting (a job that waits for a free machine or a person), the slowest stage (can it be split and run at the same time?), and work that is done twice (such as building again in each stage). Do not remove stages for emergencies: this is exactly when mistakes happen.",
    },
  ],
  "two-sides-one-door": [
    {
      task: "Your proxy answers for both sides, and a colleague says \"I still see the old page after the switch\". Name three possible reasons.",
      answer: "The browser or a cache between has stored the page. The colleague's request came through an old connection that is still being finished. Or the switch did not happen, because the proxy refused the new file. The header with the side and the version tells you which one it is.",
    },
    {
      task: "The new side gets its start test, and it is green. After the switch, 5 percent of the requests fail. What may a start test on the idle side not see?",
      answer: "Load, real data and strange input. The idle side had one polite visitor, who asked for one page. This is why one does not always move all visitors at once: the next lesson gives the new side a few first.",
    },
    {
      task: "Write down what happens in your system if the release script dies between \"start beside\" and \"point to\".",
      answer: "In ours: the database is already changed, the new program runs without visitors, and everybody still uses the old one. Nothing is lost, and running the script again repairs it. If your answer contains \"half of the visitors\", put the switch into one step.",
    },
  ],
  "a-few-members-first": [
    {
      task: "Why did none of our tests find the error with the names, and which test do you add?",
      answer: "All names in the tests were plain. Add names from real life to the driver: Zoë, Björn, O'Neil, a very long one, one with a space. The driver can choose a different one for each new member, so that all tests help to search. Print the name in each failure message.",
    },
    {
      task: "The new function changes how loans are stored. Is a canary still a good idea?",
      answer: "Only if the old version can read what the new one writes, since a loan made on one side may be returned on the other. If this is not the case, first install a version everywhere that can read both forms. Then change the writing behind a switch.",
    },
    {
      task: "A program has 45 switches. The oldest is four years old. Plan the clean-up for the next month.",
      answer: "List each switch with its position in production. Those that have been on or off for everybody for months are easy: remove the question and the dead branch, two or three per day, each in its own commit. For the rest, find an owner and write a date. Then let the build fail for switches without a date, so that no new old ones appear.",
    },
  ],
  "the-world-around": [
    {
      task: "Write three lines for `wanted.txt` for a program of yours. One of them should ask about something that failed in the last year.",
      answer: "For example: free disk space of the database (`df` with a limit), the days until a certificate ends, the version of the runtime. The certificate is the most common one that people wish they had written down.",
    },
    {
      task: "The check says `WRONG connections: 100, wanted 100`. How can this happen, and what does it teach?",
      answer: "The answer contains something that you do not see, such as a strange space or a line end, or the wish was typed with one. Print both values between brackets to see it. A check is a program, too, and it should be seen both red and green before you trust it.",
    },
    {
      task: "Your company wants to move the database from one main version to the next. List the stages this change goes through.",
      answer: "Into the description on a branch. A test environment with the new version, with all acceptance tests of all programs that use it. The capacity stage with a full amount of data. A practice of the move itself with a copy, with a clock, and with the way back. Then production, with the old one kept until you are sure.",
    },
  ],
  "tables-forwards-and-backwards": [
    {
      task: "Write `up` and `down` for a new column `deposit_cents` in the table `loan`, which shall never be empty in the end.",
      answer: "One step is not enough, because the program that is live now does not fill it. A default value makes one step possible.",
      code: `
-- up: the default fills old rows and helps the old program
alter table loan add column deposit_cents integer not null default 0;
-- down: new rows lose their deposit, so keep a copy first if it matters
alter table loan drop column deposit_cents;`,
    },
    {
      task: "The matrix shows `ok` for all four fields, but in production the old program fails after the migration. What was not in the matrix?",
      answer: "The matrix tries only what `try` does: take a tool and bring it back. A function that it does not call, such as a report at the end of the month, may use the removed column. Run the whole acceptance suite of the old version against the new tables if you can. Also search the old source for the name of the column.",
    },
    {
      task: "Why does the migration take a lock, although only one pipeline exists?",
      answer: "Because two runs can happen at once: two copies of the program that both migrate at the start, a restart in the middle, or a person who tries something by hand. The lock costs nothing, and the second run finds that there is nothing left to do.",
    },
  ],
  "going-back-with-the-data": [
    {
      task: "Write the way forward and back for this step: loans with the state `lost` are moved into a new table `lost_tool` and deleted from `loan`.",
      answer: "Forward: create `lost_tool` with all columns of `loan`, insert the rows, delete them from `loan`, all in one transaction. Back: insert them into `loan` with their old keys, then drop the table. Since `id` is generated, the insert needs `overriding system value` in PostgreSQL. Test with a loan that was lost after the step.",
    },
    {
      task: "A colleague proposes: \"We go back to the backup and then type in the missing loans by hand.\" When is this acceptable?",
      answer: "When there are few of them, when each one is known for sure, for example from a paper list or the proxy log, and when the club agrees. Write it into the plan before the release, with the number of rows that you would still type. Beyond this number, you need another way.",
    },
    {
      task: "Our tests for the store use one shared database, and since last week they fail now and then. Which two changes do you try first?",
      answer: "Give each test a transaction that is undone at the end, or each run its own database, created from a template with `create database x template y`. And look for tests that count all rows of a table, and let them look only at their own member.",
    },
  ],
  "rebuild-while-driving": [
    {
      task: "A program sends all emails through one old library, called in 60 places. You want to change to a new service. Write the six steps for this case.",
      answer: "Build a door with the question \"send this letter to this person\". Move the 60 places behind it, some each day. Write the new sender beside it. Since sending is an action, let the new one only write down what it would send, and compare the letters. Then let it really send for five percent of the receivers, then for all. Remove the old library and the comparison.",
    },
    {
      task: "Two weeks after the start, the club says: \"We do not need the price list any more.\" What do you have to do, and what would you have to do with a branch?",
      answer: "Remove the new class and leave the door or take it away, one small commit. The better names and tests on main stay. With a branch, you would delete the branch, and all the good preparing work would be lost with it, or live on nowhere.",
    },
    {
      task: "Your comparison reports 0 differences after a day. Why is this not yet a proof?",
      answer: "Perhaps the day had no rare cases: no trailer, no return on the same day, no month change. Count which kinds of cases have passed. Then feed the missing ones on purpose, or replay old loans from the last year.",
    },
  ],
  "parts-that-fit-together": [
    {
      task: "Draw the map of a program that you know, with at most eight parts. Which part would cost the most time if it changed, and which one is needed by nearly all?",
      answer: "Often it is one named \"common\" or \"utils\". It sits at the bottom, so each change in it rebuilds everything. Cut it into pieces by subject, and move things that are used by only one part into this part.",
    },
    {
      task: "The desk needs version 2 of a library for dates, the reports need version 3, and only one can be loaded. What are your options, from best to worst?",
      answer: "Bring the desk to version 3. If this takes time, find a version that both accept and check it with the tests of both. If neither works, separate the reports into their own program, which has its own libraries. Loading both under different names is the last way out.",
    },
    {
      task: "A team wants its own repository for the fees \"to be independent\", but in the last three months nine of ten changes of the fees also changed the desk. What do you advise?",
      answer: "Leave them together. The numbers show that they are one subject. After the split, each such change would need two commits, two versions and an order of releases. Look again when the fees have a second user.",
    },
  ],
  "what-a-branch-costs": [
    {
      task: "Look at a project with `git branch -r --sort=committerdate`. How old are the oldest open branches, and what do you do with them?",
      answer: "Most are finished or forgotten. Check with `git branch -r --merged origin/main` which ones are already contained, and delete those. For the rest, ask the last author one question: \"Would you notice if it were gone?\" Then delete it or set a date.",
    },
    {
      task: "Your team has short branches, but the review of each takes two days. What are the costs, and what can you do?",
      answer: "Each change is two days old before it meets the others, and people start a second and a third one while they wait. Make changes smaller, since a review of 60 lines takes ten minutes. Agree that open reviews come before new work. Or write difficult parts in pairs, and count this as a review.",
    },
    {
      task: "A customer still uses version 3 and reports a wrong rounding. Main has changed the rounding completely in the meantime. Where do you repair?",
      answer: "On the branch of version 3, because the code on main is different. But write the test for the case on main first. If it is green there, main is right already. If it is red, you have found the same error in new clothes.",
    },
  ],
  "measure-the-way": [
    {
      task: "Take the last three changes of a project you know, and write down for each: first commit, merge, installed in test, live. Where is the longest gap?",
      answer: "Often it lies between \"merged\" and \"live\", because a release needs a date, or between \"opened\" and \"reviewed\". The longest gap is your next topic. Tools are not needed for this, `git log` and a talk are enough.",
    },
    {
      task: "A manager wants a bonus for the team with the fewest failed releases. What will happen, and what do you propose?",
      answer: "Teams will release less often, pack more into each release, and call failures by another name. The risk grows. Propose to look at the recovery time and the lead time as well, and to reward nobody for numbers. Ask instead which help would remove the narrow place.",
    },
    {
      task: "The ledger shows that `capacity` was red once in four runs. Is this a bad sign?",
      answer: "No. In our case it was a trial with an old candidate, and the stage did its work. A stage that has never been red in a year is the more interesting one: either it is not needed, or it cannot fail. Try it with a bad candidate to find out.",
    },
  ],
  "next-step-and-proof": [
    {
      task: "Mark the six areas for a project that you know. Then write one sentence for the next improvement, which can be checked with yes or no.",
      answer: "A good sentence has a who, a what and a number: \"By the end of March, each of us has installed a version in test with the script, in less than 15 minutes.\" A bad one is \"We improve our deployments.\"",
    },
    {
      task: "An auditor asks: \"Show me that version 1.0.32 was tested before the release, and by whom it was approved.\" Which steps do you take with our ledger?",
      answer: "Ask `/about` of this version for its commit, and find the digest for this commit on the board. Search the ledger for this digest. Show the lines for commit, accept, capacity, approve and release with their times. Then run `stages/audit`, and compare the last seal with the one that is stored elsewhere.",
    },
    {
      task: "Your list says \"a member of the team falls ill for a month: cost 5,000, chance 20 percent\". A second person could learn the tasks in three days, for 1,200. Is it worth it?",
      answer: "By the numbers it is close: the weight is 1,000, a bit below the price. But the same three days also help against holidays and against people who leave, so other weights fall as well. Do it, and perhaps start with the one task that cannot wait.",
    },
  ],
};
