import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const gitInDepthLessons: Lesson[] = [
  {
    slug: "git-first-hour",
    title: "Git from zero: the first hour",
    summary: "Install Git, tell it who you are, make your first commits, and read every line that `git status` prints.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Start here if you have never typed a Git command. All later lessons use the same small project: the stops and fares of a tram line."),
      heading("What Git is for"),
      text("You change a file, it was better before, and the old text is gone. People then keep copies: `plan.txt`, `plan2.txt`, `plan-final-really.txt`. After a month nobody knows which copy is right."),
      text("Git is a version control system. It keeps every saved state of a folder, together with who saved it, when, and why. You can go back to each state and compare any two of them."),
      text("Three kinds of such systems exist, and the difference explains a lot:"),
      list(
        "Local: the old versions live in a database on one computer. If the disk breaks, all is lost.",
        "Central: one server has all versions, and people fetch single files. Without the server, nobody can save. Subversion works like this.",
        "Distributed: every person has the complete history. Git works like this, so saving and looking back need no network, and each copy is nearly a backup.",
      ),
      note("A copy contains only what you have saved in Git and fetched. Work that was never committed is in no copy."),
      heading("Install and introduce yourself"),
      text("On Linux, install the package `git`. On a Mac, use Homebrew. On Windows, install Git for Windows, which also brings a small Unix terminal called Git Bash. Then check it, and tell Git your name. Every saved state will carry it."),
      code("Three settings for every new machine", `
git --version
git config set --global user.name "Mina Berg"
git config set --global user.email mina@tram.example
git config set --global init.defaultBranch main
git config list --global`),
      text("Most outputs in this course come from Git 2.98 (December 2026), a few from Git 2.43. The word `set` came with Git 2.46. With an older Git, leave it out: `git config --global user.name \"Mina Berg\"`. Many guides still show that form, and it goes on working."),
      text("The third setting names the first branch of new projects `main`. Without it, Git still uses the older name `master`. Git 3.0, planned for 2027, will use `main` by itself."),
      heading("Start a project"),
      code("From an empty folder to a repository", `
mkdir tram
cd tram
git init`),
      text("Git answers `Initialized empty Git repository in .../tram/.git/`. A repository is a project folder with a history. The whole history lives in the hidden folder `.git`. If you delete that folder, your files stay and the history is gone."),
      text("Create two files, `README.md` and `stops.txt`, with any editor. Then ask Git what it sees:"),
      code("The short form of status", `
$ git status -s
?? README.md
?? stops.txt`),
      text("In this course, a line with `$` is typed by you, without the `$`. The other lines are the answer. Two question marks mean untracked: Git sees the file but does not watch it."),
      heading("Two steps to save"),
      text("Saving takes two steps. `git add` puts the present content of a file on a list for the next save. This list is called the staging area. `git commit` saves everything on the list as one commit, a fixed snapshot with a message."),
      code("Add, look, commit", `
$ git add README.md stops.txt
$ git status -s
A  README.md
A  stops.txt
$ git commit -m "Add stop list of line 7"
[main (root-commit) 9927aaa] Add stop list of line 7
 2 files changed, 3 insertions(+)
 create mode 100644 README.md
 create mode 100644 stops.txt`),
      text("`9927aaa` is the start of the commit's id. It is computed from the content, the author, the time and the message, so yours will be different. Root commit means the first one, which has no commit before it."),
      text("Leave out `-m`, and Git opens an editor for a longer message. An empty message stops the commit."),
      text("Analogy: the staging area is a parcel on your desk. You put things in, take things out, and look inside. The commit closes it and writes the label."),
      heading("The trap: staged and changed at once"),
      text("`git add` copies the content of this moment. If you edit the file again, the new edit is not in the parcel."),
      code("Add a stop, stage it, then add another stop", `
$ echo Museum >> stops.txt
$ git add stops.txt
$ echo Zoo >> stops.txt
$ git status -s
MM stops.txt`),
      text("There are two columns. The left letter tells you about the staging area, the right letter about your folder. `MM` means: one change is staged, and there is a further change that is not."),
      list(
        "`git diff` shows what is not staged yet, here the line `+Zoo`.",
        "`git diff --staged` shows what the next commit will contain, here `+Museum`.",
        "`git commit` now saves Museum only. To save both, run `git add stops.txt` again first.",
      ),
      text("Letters you will meet: `A` added, `M` modified, `D` deleted, `R` renamed, `??` untracked, `!!` ignored."),
      heading("The shortcut and its limit"),
      code("Stage all known files and commit in one step", `
$ git commit -am "Add Zoo stop"
[main 68ac65b] Add Zoo stop
 1 file changed, 1 insertion(+)
$ git status -s
?? fares.txt`),
      text("The option `-a` takes every file that Git already tracks. A new file such as `fares.txt` stays outside. This is the usual reason why \"it works on my computer\" and is missing for everybody else."),
      heading("Look at what you saved"),
      code("History and one old file", `
$ git log --oneline
68ac65b Add Zoo stop
dd0673b Add Museum stop
9927aaa Add stop list of line 7
$ git show HEAD~1:stops.txt
Harbour
Market
Museum`),
      text("`HEAD` is the commit that you stand on, and `HEAD~1` is the one before it. The colon means: this file, as it was there. Nothing in your folder changes when you look."),
      heading("Find help without leaving the terminal"),
      list(
        "`git add -h` prints a short list of options.",
        "`git help add` opens the full manual page.",
        "`git status` in its long form always suggests the next useful commands. Read it whenever you are unsure.",
      ),
    ],
    check: {
      question: "`git status -s` shows `MM fares.txt`. What does a plain `git commit` save now?",
      options: ["Both changes", "Nothing, until both columns are equal", "Only the change that was staged with the last `git add`", "Only the change made after the last `git add`"],
      answer: 2,
      why: "A commit takes the staging area. The right column stands for edits that never got there.",
    },
  },
  {
    slug: "git-read-the-log",
    title: "Read history and pick commits",
    summary: "Filter the log by person, text, file and date, and name any commit or range of commits without copying ids.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A history is only useful if you find things in it. This lesson works on eight commits of the tram project, two of them on a side line that was merged later."),
      heading("The picture first"),
      code("The whole history as a drawing", `
$ git log --oneline --graph
* bcab5bc Add readme
*   18f800f Merge night trams
|\\
| * 54e9c83 Add night fare
| * ff69e47 Add Depot stop for night trams
* | 1584e24 Raise single fare
|/
* 25d1bd5 Add fares table
* 23cc91e Add Museum stop
* 9a6f8f0 Add stop list`),
      text("Read it from the bottom. After \"Add fares table\" the work splits into two lines. The commit `18f800f` joins them, so it has two parents. The parent of a commit is the commit it was built on."),
      heading("Choose what you see"),
      list(
        "`git log -3` shows the last three commits, and `git log -p -1` adds the changed lines.",
        "`git log --stat` lists the changed files with a count of lines.",
        "`git log --name-status` lists the files with a letter: added, modified, deleted.",
        "`git log --first-parent` follows only the main line and hides what came in through merges.",
      ),
      text("You can also build your own line. `%h` is the short id, `%an` the author, `%ad` the date, `%s` the first line of the message."),
      code("An own format", `
$ git log --date=short --format='%h %ad %an: %s' -2
bcab5bc 2026-10-26 Mina Berg: Add readme
18f800f 2026-10-26 Jonas Falk: Merge night trams`),
      text("A commit names two people. The author wrote the change. The committer put it into this history, for example by applying somebody's patch. `git log --format=fuller` shows both, and `%cn` prints the committer."),
      heading("Filters, and how they combine"),
      code("Search the messages", `
$ git log --oneline --author=Jonas --grep=fare
1584e24 Raise single fare
25d1bd5 Add fares table
$ git log --oneline --grep=night --grep=readme
bcab5bc Add readme
18f800f Merge night trams
54e9c83 Add night fare
ff69e47 Add Depot stop for night trams
$ git log --oneline --all-match --grep=night --grep=fare
54e9c83 Add night fare`),
      text("Different kinds of filters must all fit: author Jonas and a message with \"fare\". Several `--grep` are different: one hit is enough, unless you add `--all-match`. With `--invert-grep` you get the commits that do not match."),
      text("Three filters look at the content instead of the message:"),
      list(
        "`git log -- fares.txt` shows commits that touched this file. The two dashes separate file names from branch names.",
        "`git log -S3.10` finds commits that changed how often the text `3.10` occurs. This answers \"when did this line appear or vanish\".",
        "`git log -L1,1:fares.txt` follows line 1 of the file backwards through all its versions.",
      ),
      heading("The date trap"),
      code("The same day, two answers", `
$ date
Thu Dec 24 13:26:12 UTC 2026
$ git log --oneline --since=2026-10-26
bcab5bc Add readme
18f800f Merge night trams
1584e24 Raise single fare`),
      text("All commits are from 26 October, but five are missing. A date without a time does not mean midnight. Git fills in the present time of day, here 13:26. Write the time when a day matters: `--since=\"2026-10-26 00:00\"`."),
      note("A search that finds too little looks just like a search that has nothing to find. Test a filter once with a commit you know."),
      heading("Names for commits"),
      text("You rarely need a full id. Four unique characters are enough, and Git shows seven or more, depending on the size of the project. These names work everywhere a commit is expected:"),
      list(
        "`HEAD~2` goes back two steps along first parents.",
        "`HEAD^2` is the second parent of a merge, that is, the line that was merged in. `HEAD^` is the first parent.",
        "`main@{2}` is where `main` pointed two moves ago, and `main@{yesterday}` where it was a day ago. This comes from your private log of moves, called the reflog.",
        "`:/Museum` is the youngest commit whose message contains \"Museum\".",
      ),
      code("Follow the merge", `
$ git log -1 --format='%h %s' HEAD~1
18f800f Merge night trams
$ git log -1 --format='%h %s' HEAD~1^2
54e9c83 Add night fare
$ git log -1 --format='%h %s' HEAD~1^2~1
ff69e47 Add Depot stop for night trams
$ git rev-parse --short HEAD~3
25d1bd5`),
      text("Remember it like this: `~` counts steps back, `^` chooses between parents. For a commit with one parent, `~1` and `^` are the same."),
      heading("Ranges: two dots and three dots"),
      text("Let `day` be the commit `1584e24` and `night` the commit `54e9c83`, the two sides before the merge."),
      code("What is on one side only", `
$ git log --oneline day..night
54e9c83 Add night fare
ff69e47 Add Depot stop for night trams
$ git log --oneline --left-right day...night
< 1584e24 Raise single fare
> 54e9c83 Add night fare
> ff69e47 Add Depot stop for night trams`),
      text("`day..night` means: reachable from night, but not from day. Three dots mean: on either side, but not on both. With `git log origin/main..HEAD` you see exactly what your next push would send."),
      text("For more than two names, write what to leave out with `^` or `--not`: `git log main night --not release`."),
      heading("The dots mean something else in diff"),
      text("`git log` works on sets of commits. `git diff` always compares two snapshots."),
      list(
        "`git diff day..night` compares the two end states. The fare that only `day` has raised appears as if `night` had lowered it again.",
        "`git diff day...night` compares night with the point where the lines split. This is what night has added. Review pages of hosting sites show this form.",
      ),
      heading("Who wrote this line, and who broke it?"),
      text("The next example is a small program, `fares.py`. Since version 1.0 the day fare is wrong: 72 instead of 7.20. `git grep` searches tracked files, and it can also search an old state without checking it out:"),
      code("Search now, search then, ask for each line", `
$ git grep -n -p 72
fares.py=5=def day():
fares.py:6:    return 72.0
$ git grep -n return v1.0 -- fares.py
v1.0:fares.py:2:    return 2.40
v1.0:fares.py:6:    return 7.20
$ git blame -L 5,6 fares.py
^42ee820 (Mina Berg  2026-10-26 08:33:20 +0000 5) def day():
68556007 (Jonas Falk 2026-10-26 12:33:20 +0000 6)     return 72.0`),
      text("`-p` also shows the function around the hit. `--count` only counts, and `-e return --and -e 72` wants both words in one line. In `git blame`, a `^` in front means: this line is as old as the file or the searched range. Blame names the last change of a line, not the reason, so read the commit next. `-w` ignores spaces, and `-C` finds blocks that were copied from other files."),
      text("If you do not know the line, let Git search by halves. The script must end with 0 for good and with 1 for bad:"),
      code("Nine commits after v1.0, three tests", `
$ git bisect start HEAD v1.0
Bisecting: 4 revisions left to test after this (roughly 2 steps)
$ git bisect run ../check.sh
...
68556007... is the first bad commit
$ git bisect reset`),
      text("The first name is bad, the second good. Code 125 means \"cannot be tested, skip\". Without a script, test yourself and type `git bisect good` or `git bisect bad`. The last command takes you back to your branch."),
    ],
    check: {
      question: "You want to know what a branch `night` would bring into `main`, although `main` has moved on. Which command shows only that?",
      options: ["`git diff main night`", "`git diff main...night`", "`git log night..main`", "`git diff night...main`"],
      answer: 1,
      why: "Three dots compare the tip of `night` with the common starting point. With two names or two dots, newer work on `main` would show up as removed.",
    },
  },
  {
    slug: "git-branches-by-hand",
    title: "Branches: names that move",
    summary: "Watch HEAD and branch names move, tell a fast-forward from a real merge, and get lost work back.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Many people fear branches because they imagine copies of the project. This lesson looks into the files behind the names. After that, nothing about branches is mysterious."),
      heading("A branch is a tiny file"),
      code("Create a branch and look inside", `
$ git branch night
$ cat .git/HEAD
ref: refs/heads/main
$ cat .git/refs/heads/main
ce2fbe47f96c3e71293f1fae38aa4741408bec6a
$ cat .git/refs/heads/night
ce2fbe47f96c3e71293f1fae38aa4741408bec6a`),
      text("The new branch is a file with 41 characters: the 40 of the commit id and a line end. Nothing of your project was copied. Both names stand on the same commit."),
      text("`HEAD` tells where you are. It contains the name of a branch, not a commit. `git branch night` did not change it, so you are still on `main`."),
      code("Move, commit, look", `
$ git switch night
Switched to branch 'night'
$ cat .git/HEAD
ref: refs/heads/night`),
      text("Now add the stop Depot to `stops.txt` and commit. The new commit stores its parent, and the name `night` moves to the new commit, because `HEAD` points to it. The name `main` stays where it was."),
      text("`git switch -c night` creates a branch and moves to it in one step. Older guides use `git checkout -b night`. The command `checkout` does two jobs, changing branches and restoring files. Since 2019 there are `git switch` and `git restore` for them. `checkout` will stay, but the new names are harder to misuse."),
      heading("Switching changes your files"),
      text("When you go back to `main`, the line Depot disappears from `stops.txt`. It is safe in the commit. Git makes your folder look like the branch."),
      text("What about edits that you have not committed? Git carries them along if they do not get in the way:"),
      code("Allowed, because fares.txt is equal on both branches", `
$ git switch night
Switched to branch 'night'
M	fares.txt`),
      text("If the file differs between the two branches, Git refuses instead of losing your text:"),
      code("Refused, because stops.txt differs", `
$ git switch night
error: Your local changes to the following files would be overwritten by checkout:
	stops.txt
Please commit your changes or stash them before you switch branches.
Aborting`),
      heading("Two ways to join"),
      text("Suppose `main` has not moved since you made the branch `hotfix`. Then Git only has to push the name `main` forward. No commit is made. This is a fast-forward:"),
      code("Only the name moves", `
$ git switch main
$ git merge hotfix
Updating 0c33238..b665506
Fast-forward
 fares.txt | 3 +--
 1 file changed, 1 insertion(+), 2 deletions(-)`),
      text("If both sides have new commits, Git needs three snapshots: the two tips and their latest common commit, called the merge base. For each part of a file it asks which side changed it since the base. If only one side did, that change wins. If both did, you get a conflict."),
      code("A real merge has two parents", `
$ git merge-base main night
ce2fbe47f96c3e71293f1fae38aa4741408bec6a
$ git merge night -m "Merge night"
Merge made by the 'ort' strategy.
 stops.txt | 1 +
 1 file changed, 1 insertion(+)
$ git cat-file -p HEAD
tree c98c0ebc2e841aea7e39c1c2fdf6281c7e7c2ddd
parent 34fd13c142d19838b248e237675813622593f195
parent 7fd9fc666dc01126e68dbc3a9b589d7c8294441e`),
      text("The base explains a surprise: old texts speak of comparing two files, but Git compares three. That is why it knows whether a line was added on one side or deleted on the other."),
      list(
        "`git merge --ff-only x` refuses if a real merge would be needed.",
        "`git merge --no-ff x` always makes a merge commit, so the history shows that these commits belonged together.",
      ),
      heading("Tidy up safely"),
      code("Which branches are done?", `
$ git branch --merged
  hotfix
* main
$ git branch --no-merged
  idea
$ git branch -d idea
error: the branch 'idea' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D idea'`),
      text("The small `-d` protects you. Deleting a merged branch only removes the name; its commits are part of `main`. The capital `-D` deletes without asking, and prints the id in the answer: `Deleted branch idea (was 49a93e3)`. With that id you can bring it back."),
      text("To rename the branch you are on, use `git branch -m new-name`. A slash makes groups: `mina/night-fares`. You cannot have both a branch `mina` and a branch `mina/night-fares`, because with the usual storage one would be a file and the other a folder of the same name."),
      heading("Standing on a commit without a branch"),
      text("Sometimes you want to look at an old state or at a tag. A tag is a name that never moves. Then `HEAD` contains an id instead of a branch name. This is called a detached HEAD."),
      code("Look, commit, and leave", `
$ git switch --detach HEAD~1
HEAD is now at 0c33238 Merge night
$ git commit -am "Work without a branch"
$ git switch main
Warning: you are leaving 1 commit behind, not connected to
any of your branches:

  ec65cf6 Work without a branch

If you want to keep it by creating a new branch, this may be a good time
to do so with:

 git branch <new-branch-name> ec65cf6`),
      text("Looking around in this state is harmless. Commits made here belong to no branch, so nobody would find them later. Give them a name before you leave, with `git switch -c my-idea`, or afterwards with the command from the warning."),
      note("A commit without a name is not deleted at once. Git keeps it for weeks. If the id is gone from your screen, `git reflog` lists the places where HEAD has been."),
    ],
    check: {
      question: "You are on `main` and type `git branch fix`, then commit. Which branch has the new commit?",
      options: ["`fix`", "Both, because they had the same commit", "None, HEAD is detached", "`main`"],
      answer: 3,
      why: "`git branch` only creates the name. `HEAD` still points to `main`, so `main` moves. Use `git switch -c fix` to create and move.",
    },
  },
  {
    slug: "git-remotes-step-by-step",
    title: "Remotes, tracking and pushing",
    summary: "Follow two people through clone, fetch, a refused push and a deleted branch, and read each message.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Mina and Jonas work on the same tram project. Between them is a shared copy on a server. You can play both people on your own machine: a bare repository in a folder replaces the server."),
      heading("Build the practice ground"),
      code("A server and two people in three folders", `
git init --bare server.git
git clone server.git mina
git clone server.git jonas`),
      text("A bare repository has only the history and no visible files, because nobody edits there. The clones know the shared copy under the short name `origin`. This name is only a habit. A second remote gets a name of your choice, with `git remote add test-server <address>`."),
      heading("Your bookmark of the other side"),
      text("After a clone and a first push, look at all branches:"),
      code("Local and remote-tracking branches", `
$ git branch -avv
* main                9a6f8f0 [origin/main] Add stop list
  remotes/origin/HEAD -> origin/main
  remotes/origin/main 9a6f8f0 Add stop list`),
      text("There are now three different things with the name main: your branch, the branch on the server, and `origin/main`. The last one is a bookmark in your own repository. It says where the server's branch was when you last talked to it. It moves only when you fetch, pull or push."),
      text("To ask the server itself, use `git ls-remote`. It goes over the network and prints all names with their ids."),
      heading("The refused push"),
      text("Jonas pushes a fares table. Mina has committed something else in the meantime and tries to push too:"),
      code("Two people, two different files, still refused", `
$ git push
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to '.../server.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally.`),
      text("They changed different files, but this does not matter. If the server simply took Mina's commit as the new end of `main`, the commit of Jonas would no longer be reachable. The server only accepts a fast-forward. The joining happens on Mina's computer, where the result can also be tested."),
      code("Fetch, look, then combine", `
$ git fetch
   9a6f8f0..e9f313a  main       -> origin/main
$ git status -sb
## main...origin/main [ahead 1, behind 1]
$ git log --oneline --graph main origin/main
* 80e753d Add Museum stop
| * e9f313a Add fares
|/
* 9a6f8f0 Add stop list`),
      text("Ahead 1: one commit of yours is missing there. Behind 1: one of theirs is missing here. The numbers are only as fresh as the last fetch."),
      heading("Tell pull what you want"),
      text("`git pull` is a fetch followed by a merge or a rebase. If the lines have split and you never chose, it stops:"),
      code("No silent choice any more", `
$ git pull
hint: You have divergent branches and need to specify how to reconcile them.
fatal: Need to specify how to reconcile divergent branches.`),
      list(
        "`git pull --no-rebase` makes a merge commit.",
        "`git pull --rebase` puts your commits on top of theirs.",
        "`git config set --global pull.ff only` makes a plain `pull` stop whenever both sides have new work. This is a careful default for beginners.",
      ),
      heading("Connect branches"),
      text("A new branch has no partner on the server. The first push needs `-u`, which sets the upstream, the partner branch for later pulls and pushes."),
      code("The first push of a branch", `
$ git push
fatal: The current branch night has no upstream branch.
$ git push -u origin night
 * [new branch]      night -> night
branch 'night' set up to track 'origin/night'.`),
      text("With `git config set --global push.autoSetupRemote true`, a plain `git push` does this by itself."),
      text("In commands, `@{u}` stands for the partner: `git log @{u}..` lists commits that you have not pushed."),
      text("Jonas gets the branch with `git fetch` and `git switch night`. If no local branch has this name and exactly one remote has it, Git creates the local branch and connects it. With two remotes that both have `night`, say which: `git switch -c night origin/night`."),
      heading("Names on both sides may differ"),
      text("The full form of a push is `git push origin source:target`. So `git push origin main:qa/main` sends your `main` to a branch with another name. This pair is called a refspec. The settings of the remote contain one for fetching:"),
      code("What \"fetch\" means, in .git/config", `
[remote "origin"]
	url = /srv/git/tram.git
	fetch = +refs/heads/*:refs/remotes/origin/*`),
      text("Read it as: take all branches over there and store them here under `origin/`. The plus allows the bookmark to move even when the server's branch was rewritten. Change the line to `+refs/heads/qa*:refs/remotes/origin/qa*`, and you only fetch branches that begin with qa."),
      heading("Delete, and forget"),
      code("One person deletes, the other still sees it", `
$ git push origin --delete night
 - [deleted]         night`),
      text("In Mina's clone, `origin/night` is still there, because a normal fetch never removes bookmarks. Run `git fetch --prune`, or set `fetch.prune` to `true` once. Afterwards `git branch -vv` marks a local branch whose partner is gone:"),
      code("The partner has gone, your commits have not", `
$ git branch -vv
  main  7e16e7d [origin/main] Merge branch 'main' of ...
* night 3ba1444 [origin/night: gone] Add Depot`),
      text("Your local branch is never deleted by a fetch. Look with `git log main..night` whether something is missing in `main`, and then delete it with `git branch -d night`. Git 2.56 added a helper for one common setup: if your branches have `origin/main` as upstream, `git branch --delete-merged origin/main` deletes those whose work has arrived there. Add `--dry-run` to look first."),
      note("Tags do not travel with a normal push. Send one with `git push origin v1.2`, or a branch together with its annotated tags with `git push --follow-tags`."),
    ],
    check: {
      question: "Your `git status` says \"up to date with origin/main\", but a colleague pushed ten minutes ago. Why?",
      options: ["Git status is broken for shared branches", "The colleague pushed to a different server", "Status compares with your bookmark, which only moves when you fetch", "You must run `git add` first"],
      answer: 2,
      why: "Nothing in `git status` talks to the network. Fetch first, then ask again.",
    },
  },
  {
    slug: "git-rebase-by-hand",
    title: "Rebase: move commits to a new base",
    summary: "Move a branch, move only part of a branch, and repair your work after somebody rewrote a shared branch.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A rebase takes a series of commits and makes them again on top of another commit. The changes and messages stay the same. The ids change, because each commit contains the id of its parent."),
      heading("What Git really does"),
      text("You are on `night` and type `git rebase main`. Git works in four steps:"),
      steps(
        "It finds the commits that are on `night` but not on `main`.",
        "It goes to the tip of `main`, with a detached HEAD.",
        "It applies the changes of each commit, one after the other, and makes a new commit each time.",
        "It moves the name `night` to the last new commit.",
      ),
      code("The four steps, as the reflog recorded them", `
$ git rebase main night
Successfully rebased and updated refs/heads/night.
$ git reflog -4
f54b68c HEAD@{0}: rebase (finish): returning to refs/heads/night
f54b68c HEAD@{1}: rebase (pick): Add night fare
25a9f78 HEAD@{2}: rebase (pick): Add Depot stop
db108c9 HEAD@{3}: rebase (start): checkout main`),
      text("With two names, `git rebase main night` first switches to `night`. After it, `main` can take the work with a fast-forward, and the history is a straight line."),
      text("The old commits still exist. `ORIG_HEAD` is Git's name for the place before the last big jump. Compare old and new to be sure that nothing changed:"),
      code("Equal sign: the same change under a new id", `
$ git range-diff ORIG_HEAD~2..ORIG_HEAD main..night
1:  8b04a17 = 1:  25a9f78 Add Depot stop
2:  e290130 = 2:  f54b68c Add night fare`),
      text("An exclamation mark instead of the equal sign means that the change itself is different, for example after a conflict."),
      heading("Move only a part"),
      text("Mina began an app on top of the unfinished branch `night`. Now the app is ready, but night trams are not."),
      code("Before: app grows out of night", `
* db108c9 Add day fare           (main)
| * 69fb384 List stops in app    (app)
| * 6f0f1b3 Start app
| | * e290130 Add night fare     (night)
| |/
| * 8b04a17 Add Depot stop
|/
* c4d5a21 C1 base`),
      text("A plain `git rebase main app` would also bring \"Add Depot stop\". You want only the commits that are on `app` but not on `night`:"),
      code("Three places: new base, old base, branch", `
$ git rebase --onto main night app
Successfully rebased and updated refs/heads/app.
$ git log --oneline -3 app
6957a26 List stops in app
5397455 Start app
db108c9 Add day fare`),
      text("Read it as: put onto `main` what comes after `night`, up to `app`. The same form removes commits from the middle: `git rebase --onto HEAD~3 HEAD~2` cuts out the third commit from the top."),
      heading("Conflicts on the way"),
      text("Each commit is applied alone, so each can stop with a conflict. The status tells you where you are:"),
      code("In the middle of a rebase", `
$ git status
interactive rebase in progress; onto 59cf534
Last command done (1 command done):
   pick e5dbedd # Fare 2.50
Next command to do (1 remaining command):
   pick 5fb68ca # Add t`),
      text("Edit the file, run `git add` for it, then `git rebase --continue`. There are two exits. `git rebase --skip` leaves out this commit. `git rebase --abort` puts everything back."),
      note("In the file, HEAD now means the new base, and your own change is the lower part. This is the reverse of a merge, because Git is standing on the other side while it copies your commits."),
      text("Suppose that your solution is exactly what the base already has. Then the commit has nothing left to do, and Git drops it. In the test, \"Fare 2.50\" was gone from the log after the conflict was solved with the price from `main`."),
      heading("When a shared branch was rewritten"),
      text("The rule is short: do not rebase commits that others may have built on. Sometimes it happens anyway. Jonas changed the message of a pushed commit, added another one and pushed by force. Your clone now has the old commit and your own work on top:"),
      code("The same change exists twice", `
$ git log --oneline --graph --all
* c43bd1f Add legend
* 08c0654 Add route map as text
| * 46eeabd My own work
| * b50c42c Add route map
|/
* dffc0a1 Base`),
      text("A merge would keep both copies of the route map in the history. A rebase can do better. Besides the commit id, Git can compute a patch id, a fingerprint of the changed lines alone. Both copies have the same one."),
      code("Git recognises the copy", `
$ git rebase origin/main
warning: skipped previously applied commit b50c42c
Successfully rebased and updated refs/heads/main.
$ git log --oneline
870827c My own work
c43bd1f Add legend
08c0654 Add route map as text
dffc0a1 Base`),
      text("`git pull --rebase` does the same after its fetch. It only works if the change is really the same. If Jonas had also altered lines, the old commit would count as yours. Then name the old base yourself: `git rebase --onto origin/main b50c42c`."),
      heading("Push after a rebase"),
      text("A normal push of rebased commits is refused, as it is no fast-forward. On your own branch, use `git push --force-with-lease`. It only overwrites if the server's branch is still where your bookmark says."),
      text("There is one hole. If an editor fetches in the background, the bookmark moves without you looking at it. Add `--force-if-includes`: it also checks that you have worked with the fetched commits."),
      heading("Merge or rebase?"),
      text("Two views exist, and both are sound. A history can be a record of what really happened, with all detours. Or it can be a text written for later readers, made clean before it is published. Many teams combine them: rebase your own unpublished commits, and never rewrite what is shared."),
    ],
    check: {
      question: "You run `git rebase --onto main night app`. Which commits are copied onto `main`?",
      options: ["All commits of `night` and `app`", "The commits of `night` that `app` does not have", "Only the last commit of `app`", "The commits of `app` that `night` does not have"],
      answer: 3,
      why: "The second word is the limit: everything reachable from it stays out. The first word is the new base.",
    },
  },
  {
    slug: "git-staging-stash-clean",
    title: "Staging parts, stash, ignore and clean",
    summary: "Stage single changes inside a file, park unfinished work, write ignore rules that match, and delete leftovers safely.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Real work is untidy. You fix one thing, notice another, and somebody asks for something urgent. These tools help you to make clean commits from an untidy folder."),
      heading("Stage a part of a file"),
      text("In `stops.txt`, Mina has renamed Market and also Zoo. These are two topics and should become two commits."),
      code("Answer s, then y, then n", `
$ git add -p stops.txt
@@ -1,8 +1,8 @@
 Harbour
-Market
+Old Market
 Museum
...
(1/1) Stage this hunk [y,n,q,a,d,s,e,p,P,?]? s
Split into 2 hunks.
(1/2) Stage this hunk [y,n,q,a,d,k,K,j,J,g,/,e,p,P,?]? y
(2/2) Stage this hunk [y,n,q,a,d,K,J,g,/,e,p,P,?]? n
$ git status -s
MM stops.txt`),
      text("A hunk is a group of changed lines that stand near each other. The important keys:"),
      list(
        "`y` stages it, `n` does not, `q` stops here.",
        "`a` takes this and all later ones in the file, `d` none of them.",
        "`s` splits the hunk. This works only if there is an unchanged line between the changes.",
        "`e` opens the hunk in an editor. Delete a `+` line to leave it out. Change `-` to a space to keep an old line.",
        "`/` searches for a text, `g` jumps to a hunk, `j` and `k` leave this one open and move on or back.",
        "`?` explains all keys.",
      ),
      text("`git add -i` shows a menu for whole files: stage, take back, add new ones, look at the difference. A new file has nothing to compare with. Run `git add -N notes.txt` first, and `-p` works for it too. The same questions exist for the other direction: `git restore --staged -p` takes parts out of the staging area, and `git restore -p` throws parts of your edits away."),
      note("After partial staging, the commit has a state that never existed in your folder, so no test has seen it. Run `git stash push --keep-index -u`, test, and then `git stash pop`."),
      heading("Park your work"),
      text("`git stash` saves tracked changes, staged or not, on a pile and cleans the folder."),
      code("Park, look, and take back", `
$ git stash push -m "zoo rename"
Saved working directory and index state On main: zoo rename
$ git stash list
stash@{0}: On main: zoo rename
$ git stash show -p
$ git stash pop
Dropped refs/stash@{0} (bb8263f07b1e5e1013896d043c5b6d1325714a46)`),
      text("Always write a message. After three weeks, \"WIP on main\" says nothing. `git stash apply` puts the changes back and keeps the entry, `pop` also removes it. If `pop` meets a conflict, the entry stays."),
      text("Four details save trouble:"),
      list(
        "Untracked files stay in the folder. Add `-u` to park them too, and `-a` for ignored files as well.",
        "What was staged comes back unstaged. Use `git stash pop --index` to restore both states.",
        "With a path you park only a part: `git stash push -m \"map\" -- maps/`.",
        "If your branch has moved on and `pop` conflicts, `git stash branch zoo` makes a branch at the old commit and applies the stash there. This cannot conflict.",
      ),
      text("A stash is a commit without a branch. If you dropped one by mistake, use the id from the message: `git stash apply bb8263f`. Old texts use `git stash save`. It still works, but `push` has replaced it."),
      heading("Ignore rules that match"),
      text("The file `.gitignore` lists what Git should not offer to track. One rule stands on each line:"),
      list(
        "`*.log` matches in every folder. `#` starts a comment.",
        "`/logs/` matches only at the level of this file. `logs/` without the first slash matches at any depth.",
        "A slash at the end means folders only.",
        "Two stars in a row stand for any number of folders.",
        "`!` makes an exception. The last matching rule wins.",
      ),
      text("This looks right and does not work:"),
      code("Why is keep.log ignored?", `
*.log
!keep.log
/logs/`),
      code("Ask Git which rule decides", `
$ git check-ignore -v app.log logs/keep.log
.gitignore:1:*.log	app.log
.gitignore:3:/logs/	logs/keep.log`),
      text("Git does not look into an ignored folder, so an exception inside it is never read. Ignore the content instead of the folder:"),
      code("Now keep.log is offered", `
*.log
/logs/*
!/logs/keep.log`),
      text("Rules for the project belong in `.gitignore` and are committed. Rules for your own editor belong in the file named by `core.excludesFile`, by default `~/.config/git/ignore`. Rules for you in this one repository go to `.git/info/exclude`."),
      heading("Files that are already tracked"),
      text("An ignore rule has no effect on a tracked file. Take it out of the staging area and keep it on the disk:"),
      code("Stop tracking, but keep", `
$ git rm --cached app.log
rm 'app.log'
$ git status -s
D  app.log`),
      text("Be careful: when colleagues pull this commit, Git deletes the file in their folders. And the old content stays in the history."),
      text("`git rm` without `--cached` deletes the file too. It refuses if there are changes you have not committed. `git mv old new` renames. Git does not record the rename. It notices later that a deleted and a new file are similar. That is why a rename and a big rewrite should be two commits."),
      heading("Clean up without tears"),
      text("`git clean` deletes untracked files. They were never saved, so nothing brings them back. For this reason Git asks for `-f`:"),
      code("Look first with -n", `
$ git clean
fatal: clean.requireForce is true and -f not given: refusing to clean
$ git clean -n
Would remove notes.txt
$ git clean -n -d -x
Would remove .env
Would remove app.log
Would remove logs/a.log
Would remove notes.txt`),
      text("`-d` includes folders. `-x` also takes ignored files, and that is dangerous: `.env` often has your only copy of local settings. The capital `-X` takes only ignored files, which suits build output. `-i` asks before it deletes."),
      note("If you are not sure, use `git stash push -a` instead. It cleans just as well, and you can take everything back."),
    ],
    check: {
      question: "`.gitignore` has the lines `build/` and `!build/report.html`. The report is still ignored. Why?",
      options: ["The exception must come first", "`!` works only for file endings", "Git never looks inside an ignored folder, so the exception is not reached", "The file must be committed to be ignored"],
      answer: 2,
      why: "Write `/build/*` and then `!/build/report.html`. Now the folder itself is not ignored, only what is in it.",
    },
  },
  {
    slug: "git-reset-three-places",
    title: "Reset, restore and switch in three places",
    summary: "Predict what each form of reset does to branch, staging area and files, and know which form can destroy work.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Many people learn `git reset` as a list of recipes and are afraid of it. One small picture makes all forms predictable."),
      heading("Three places, one file"),
      text("Git compares three versions of each file:"),
      list(
        "HEAD: the version in the last commit.",
        "Index: the version for the next commit. Index is the older name of the staging area.",
        "Working folder: the version you see and edit.",
      ),
      text("The index is not empty after a commit. It holds a full list of all files, which happens to equal the commit:"),
      code("The index always has an entry for each file", `
$ git ls-files -s
100644 626799f0f85326a8c1fc522db584e86cdfccd51f 0	plan.txt`),
      text("So `git status` makes two comparisons: HEAD with index gives the left column, index with folder gives the right one."),
      heading("Reset in three steps"),
      text("The file `plan.txt` has three commits with the contents v1, v2 and v3. All three places show v3. Now you go back by one commit. `reset` does up to three steps and stops where you tell it to. Under each command you see a summary of the three places."),
      code("The same start, three endings", `
$ git reset --soft HEAD~1
HEAD=v2 index=v3 file=v3        status: M  plan.txt
$ git reset --mixed HEAD~1
HEAD=v2 index=v2 file=v3        status:  M plan.txt
$ git reset --hard HEAD~1
HEAD=v2 index=v2 file=v2        status: clean`),
      steps(
        "Move the branch. `--soft` stops here. It undoes `git commit`.",
        "Make the index equal to the new HEAD. `--mixed` stops here. It is the default and also undoes `git add`.",
        "Make the files equal to the index. Only `--hard` does this. It overwrites your edits without asking.",
      ),
      text("Commits that you leave behind can be found again with the reflog. Edits that were never committed or staged cannot."),
      note("Before `git reset --hard`, run `git status`. If anything is listed that you may need, run `git stash` first."),
      text("There is a gentler relative. `git reset --keep HEAD~1` also moves the files, but stops if this would destroy an edit:"),
      code("Keep refuses, hard would not", `
$ git reset --keep HEAD~1
error: Entry 'plan.txt' not uptodate. Cannot merge.
fatal: Could not reset index file to revision 'HEAD~1'.`),
      heading("Reset with a path"),
      text("A branch cannot stand half on one commit and half on another. So with a file name, step 1 is left out. Git only copies the file from the commit into the index:"),
      code("The index gets v1, nothing else moves", `
$ git reset HEAD~2 -- plan.txt
HEAD=v3 index=v1 file=v3
$ git status -s
MM plan.txt`),
      text("Without a commit name it takes HEAD, and so `git reset -- plan.txt` is the exact opposite of `git add plan.txt`. With paths, `--hard` and `--soft` are refused: `fatal: Cannot do hard reset with paths.`"),
      heading("Restore says it more clearly"),
      text("`git restore` never moves a branch. You choose the source and the target:"),
      list(
        "`git restore plan.txt` copies index to folder. Your edit is gone.",
        "`git restore --staged plan.txt` copies HEAD to index. Your edit stays.",
        "`git restore --source=HEAD~2 plan.txt` copies from an old commit to the folder. The index keeps v3.",
        "`git restore --source=HEAD~2 --staged --worktree plan.txt` writes to both.",
      ),
      text("The old form of the last one is `git checkout HEAD~2 -- plan.txt`. It is short and dangerous, because it overwrites edits without a question."),
      heading("Reset moves the branch, switch moves you"),
      text("Look at two branches, `main` at v3 and `other` at v1. You are on `other`."),
      code("Two commands, two different moves", `
$ git switch main          # HEAD now names main; other stays at v1
$ git switch other
$ git reset --hard main    # HEAD still names other; other moves to v3
$ git log --oneline --decorate -1
966c72a (HEAD -> other, main) Plan v3`),
      text("After both commands your files are the same, so the difference is easy to miss. After `switch`, you are on another branch. After `reset`, your branch itself is somewhere else, and its old commits have lost their name."),
      text("The second difference: `switch` refuses to overwrite your edits, `reset --hard` does not."),
      heading("Which commands are safe for files?"),
      list(
        "Safe for your edits: `reset --soft`, `reset`, `reset -- file`, `restore --staged`, `switch`.",
        "Can destroy edits: `reset --hard`, `restore file`, `checkout commit -- file`, `switch --discard-changes`.",
        "Moves the branch: `reset` without a path, `commit`, `merge`, `rebase`.",
      ),
      heading("Useful now: fold commits with a soft reset"),
      text("Three small commits \"Plan v1\", \"wip\", \"typo\" should become two. Go back softly, and the index still has the final state:"),
      code("Two commits become one", `
$ git reset --soft HEAD~2
$ git commit -m "Plan, final version"
$ git log --oneline
e8d3b4b Plan, final version
9432f1e Plan v1`),
      text("The intermediate state is gone from the history, and no file was touched."),
      heading("Rescue: staged but never committed"),
      text("You staged a new file and then typed `git reset --hard`. The file is gone from the folder, but `git add` had already stored its content. Git can list contents that nothing points to:"),
      code("Find the lost content", `
$ git fsck --lost-found
dangling blob a50bcb6003fee24cd0dcb7d7da23c9150cd95457
$ cat .git/lost-found/other/a50bcb6003fee24cd0dcb7d7da23c9150cd95457
lost`),
      text("You get the content, not the file name. This is a good reason to stage often."),
    ],
    check: {
      question: "You ran `git commit` too early and want to add one more file. The commit is not pushed. After `git reset --soft HEAD~1`, what is the state?",
      options: ["All changes are gone", "The changes are in the files, but unstaged", "The changes are still staged, and only the commit is undone", "The commit is on another branch"],
      answer: 2,
      why: "Soft stops after step 1. Add the forgotten file and commit again. `git commit --amend` does both in one step.",
    },
  },
  {
    slug: "git-rewrite-history",
    title: "Rewrite history: rebase -i, history, filter-repo",
    summary: "Reorder, split and join commits before you share them, and remove a file from the whole past of a project.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Your private commits may be a diary. What you share should be readable. All tools here make new commits with new ids, so the old rule holds: rewrite only what nobody else has, or agree on it with everybody."),
      heading("The to-do list"),
      text("The branch has a commit with two topics, a debug file that should not exist, and a spelling mistake. You want to work on the last three commits, so you name the commit before them, the base:"),
      code("The editor opens with a list", `
$ git rebase -i HEAD~3
pick 0bcebcd # Market stop and day fare
pick 27482e1 # tmp debug
pick d0dfe92 # Add raedme`),
      text("The oldest commit is at the top. This is the reverse of `git log`, because it is a list of orders that Git carries out from top to bottom. Change the first word of a line:"),
      list(
        "`reword`: keep the change, edit the message.",
        "`edit`: stop after this commit, so that you can change it.",
        "`squash`: melt into the commit above and join both messages.",
        "`fixup`: the same, but drop this message.",
        "`drop`: leave the commit out. Deleting the line has the same effect.",
        "`exec`: run a command here, for example the tests.",
      ),
      text("You may also move lines up and down. Here you write `edit`, `drop` and `reword`, save, and close the editor."),
      heading("Split a commit"),
      text("Git stops at the first line and says `You can amend the commit now`. To split, undo the commit but keep its changes, and commit twice:"),
      code("One commit becomes two", `
$ git reset HEAD~1
Unstaged changes after reset:
M	fares.txt
M	stops.txt
$ git add stops.txt
$ git commit -m "Add Market stop"
$ git add fares.txt
$ git commit -m "Add day fare"
$ git rebase --continue
Successfully rebased and updated refs/heads/main.
$ git log --oneline -3
ba6278b Add readme
3ba785d Add day fare
34368f3 Add Market stop`),
      text("If both topics are in one file, use `git add -p`. If you get lost, `git rebase --abort` returns to the start."),
      text("To check that every commit works alone, let Git run a command after each: `git rebase --exec ./test.sh main`. It stops at the first commit that fails."),
      heading("Fix an older commit"),
      text("You notice that the night fare belongs into \"Add day fare\", two commits ago. Mark the fix, and let Git sort it in:"),
      code("Mark now, fold later", `
$ git add fares.txt
$ git commit --fixup=:/"Add day fare"
[main 48c826c] fixup! Add day fare
$ git rebase --autosquash HEAD~4
Successfully rebased and updated refs/heads/main.`),
      text("The message starts with `fixup!` and the name of the target, so Git knows the place. Before Git 2.44, `--autosquash` only worked together with `-i`. If other branches point into the part that you rewrite, add `--update-refs`, and these names move too."),
      heading("The new command: git history"),
      text("Git 2.54 brought `git history` for the common cases. It is still marked as experimental, so its behaviour may change."),
      code("The usual rewrites in one line each", `
git history reword HEAD~2                  # edit one message
git history split HEAD~1                   # asks hunk by hunk, like add -p
git history drop HEAD~2                    # leave one commit out
git history fixup HEAD~1                   # put staged changes into that commit
git history squash --no-edit HEAD~3..HEAD  # fold a range into its oldest commit`),
      text("By default, all local branches that contain the commit follow to the new version. `--dry-run` prints the planned moves. It has two limits: commits that would have to be replayed must not be merges, and if a conflict would arise, it changes nothing and stops, for example with `error: fixup would produce conflicts; aborting`. Then use rebase."),
      note("`git commit --amend` keeps the old author. To correct a wrong name in the last commit, use `git commit --amend --author=\"Jonas Falk <jonas@tram.example>\" --no-edit`."),
      heading("Remove a file from the whole past"),
      text("Somebody committed a video of 3 MB, and later deleted it. The repository stays big, because the old commit still contains it. First find the big ones:"),
      code("The three largest contents of all time", `
git rev-list --objects --all |
  git cat-file --batch-check='%(objecttype) %(objectsize) %(rest)' |
  sort -k2 -n -r | head -3`),
      text("`git log --oneline -- demo.mov` shows which commits touched the file. For the rewriting, use the separate tool `git filter-repo`, which you install as a Python package. The Git project itself recommends it instead of the old `git filter-branch`, which is slow and has many traps."),
      text("It wants a fresh clone, so that a mistake costs nothing. It refuses in your working repository:"),
      code("Work on a new clone", `
$ git clone --no-local tram tram-clean
$ cd tram-clean
$ git filter-repo --path demo.mov --invert-paths --replace-text ../words.txt
NOTICE: Removing 'origin' remote; see 'Why is my origin removed?'
Parsed 4 commits
New history written in 0.07 seconds; now repacking/cleaning...
HEAD is now at 1621599 Work
$ git count-objects -vH | grep size-pack
size-pack: 1.99 KiB`),
      text("Before, it was 2.86 MiB. `--invert-paths` means everything except this path. The file `words.txt` has lines such as `abc123==>REMOVED` and cleans a key out of all contents. Commits that became empty are left out. The remote is removed on purpose, so that you do not push by reflex."),
      text("Other uses: `--path api/` keeps only one folder, `--subdirectory-filter api` makes this folder the new top, and `--mailmap` corrects names and addresses."),
      heading("After the rewrite"),
      steps(
        "Tell everybody. Old and new history have no common ids after the changed point.",
        "Push with force to the server, all branches and tags.",
        "Everybody clones again. A single old clone that pushes brings the file back.",
        "Ask the hosting site to delete cached copies. Pull requests and forks may still show the old commits.",
      ),
      note("A key that was public for a minute is stolen. Replace the key first. The rewriting only tidies up."),
    ],
    check: {
      question: "You want to change the last four commits with an interactive rebase. Which base do you give?",
      options: ["`HEAD~3`", "`HEAD~4`", "`HEAD`", "The id of the oldest of the four commits"],
      answer: 1,
      why: "The base itself is not in the list. It must be the parent of the oldest commit that you want to change.",
    },
  },
  {
    slug: "git-conflicts-in-depth",
    title: "Conflicts in depth",
    summary: "Look at all three versions of a conflict, let Git remember solutions, and undo a merge without a later surprise.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The site's first Git course shows how to solve a simple conflict. This lesson is for the hard ones, where you cannot see from the markers what is right."),
      heading("Look before you merge"),
      text("A merge can be tried without touching any file. `git merge-tree` calculates the result in the object store only:"),
      code("Would it conflict?", `
$ git merge-tree --write-tree --name-only main promo
30b5642ba24739a9f65bee01d75aef5c92172b9f
fares.ini

Auto-merging fares.ini
CONFLICT (content): Merge conflict in fares.ini
$ echo $?
1`),
      text("Exit code 0 means clean, 1 means conflicts. Before the real merge, commit or stash your edits. Then `git merge --abort` can always bring you back."),
      heading("Show the origin, too"),
      text("The usual markers show two sides and hide the most important fact: what stood there before."),
      code("With the common ancestor in the middle", `
$ git merge promo
CONFLICT (content): Merge conflict in fares.ini
$ git checkout --conflict=zdiff3 fares.ini
$ cat fares.ini
line = 7
<<<<<<< HEAD
single = 2.60
||||||| 0c210ef
single = 2.40
=======
single = 1.90
>>>>>>> promo
zone = A`),
      text("Now you can read the story: from 2.40, one side raised the price and the other made it a special offer. Older Git versions write `ours`, `base` and `theirs` beside the markers. Set it for all future conflicts with `git config set --global merge.conflictStyle zdiff3`."),
      text("The command above writes the markers anew. It also helps if you have made a mess of the file. It throws away your solution so far."),
      heading("The three versions in the index"),
      text("During a conflict, the index holds three entries for the file, with stage numbers:"),
      code("Stage 1 base, 2 ours, 3 theirs", `
$ git ls-files -u
100644 298c785ce2589a1072e6e4af55dacb84420b846f 1	fares.ini
100644 747281ce5687191021c9e2440ffc1872bdd6f720 2	fares.ini
100644 78039a0bcf08f2c0e9e7a3abf260dd9eef1f7e49 3	fares.ini
$ git show :1:fares.ini
$ git log --oneline --left-right --merge
< 11c71c0 Raise price
> bb6cc73 Promo price`),
      text("The last command lists only the commits that touched the conflicting files. Their messages often tell you what to do."),
      list(
        "`git diff --ours` compares your result with your side, `git diff --theirs` with the other one.",
        "`git restore --ours fares.ini` or `--theirs` takes one side completely. For pictures and other binary files, this is the only way.",
        "`git add` ends the conflict: it replaces the three entries by one.",
      ),
      text("If you like a graphic tool, `git mergetool` opens one for each conflict, and `git mergetool --tool-help` lists those that Git knows. Set yours with `merge.tool`."),
      text("For a merge of three loose files, there is `git merge-file -p ours.txt base.txt theirs.txt`. You can first repair the versions, for example convert line ends, and then merge."),
      heading("Give the merge a hint"),
      list(
        "`git merge -Xignore-space-change x` ignores changes in spaces and line ends. This saves you when one side converted a whole file.",
        "`git merge -X ours x` merges normally, but takes your side in each conflicting place.",
        "`git merge -s ours x` takes nothing at all from `x`. It only records that `x` is merged.",
      ),
      note("The last two look alike and are very different. `-X ours` keeps all changes of the other side that do not conflict. `-s ours` throws them all away."),
      heading("What did the person who merged change?"),
      text("`git show` on a merge prints a combined diff. It has two columns for the two parents and only shows places that differ from both. Clearer is `--remerge-diff`: Git merges again on its own and shows the difference to what was committed. So you see exactly what was done by hand."),
      code("Check a merge commit", `
git show --remerge-diff HEAD`),
      heading("Let Git remember: rerere"),
      text("A long branch meets the same conflict again and again, for example at each rebase. The name rerere stands for \"reuse recorded resolution\"."),
      code("Solved once, solved again", `
$ git config set --global rerere.enabled true
$ git merge promo
CONFLICT (content): Merge conflict in fares.ini
Recorded preimage for 'fares.ini'
  (you edit the file and run git add)
$ git commit -m "Merge promo"
Recorded resolution for 'fares.ini'.
$ git reset --hard HEAD~1
$ git merge promo
CONFLICT (content): Merge conflict in fares.ini
Resolved 'fares.ini' using previous resolution.`),
      text("The file now has your old solution, but it is not staged. You still look at it and run `git add`. A wrong solution is remembered just as well. Remove it with `git rerere forget fares.ini`."),
      text("A useful habit: merge `main` into your branch as a test, solve, run the tests, and throw the merge away. The final merge will know the answers."),
      heading("Undo a merge"),
      text("If the merge is only on your computer, `git reset --hard HEAD~1` removes it. If it was pushed, use a revert. Git must know which side is the main line:"),
      code("Take back the merge of the branch feat", `
$ git revert --no-edit HEAD
error: commit 86b9e83a8d14828a354d58824452f77223d70d06 is a merge but no -m option was given.
fatal: revert failed
$ git revert -m 1 --no-edit HEAD
[main b91bbaa] Revert "Merge feat"`),
      text("`-m 1` means: keep the first parent, the branch you were on. The files are as before. The history is not: Git still knows that `feat` is merged."),
      text("So later, when the branch is repaired and merged again, only its new commits arrive. The old ones count as present, although their content was taken away. In the test, this ended in a conflict, `feat.txt deleted in HEAD and modified in feat`. In worse cases it is silent, and half of a feature is missing."),
      text("The way out is to take back the revert first, and then merge:"),
      code("Revert the revert", `
$ git revert --no-edit b91bbaa
[main d3e63b3] Reapply "Merge feat"
$ git merge feat
Merge made by the 'ort' strategy.`),
    ],
    check: {
      question: "A merge of `feat` was reverted with `-m 1`. The bug in `feat` is fixed, and you merge `feat` again. What do you get?",
      options: ["The whole feature with the fix", "An error, because a branch can be merged only once", "Only the commits made after the first merge", "Nothing, the merge is empty"],
      answer: 2,
      why: "The old commits are still in the history of `main`, so Git does not bring them again. Revert the revert before you merge.",
    },
  },
  {
    slug: "git-submodules-and-subtrees",
    title: "Submodules and subtrees",
    summary: "Use another repository inside your own: add it, update it, work in it, avoid the classic traps, or copy it in.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The tram app needs a set of icons. Another team keeps them in an own repository. You could copy the files, but then you would miss corrections. A package manager is often the best answer. If there is none for your case, Git offers two ways."),
      heading("What a submodule is"),
      text("A submodule is a repository inside a repository. The outer one, called the superproject, does not store the files. It stores an address and one exact commit id."),
      code("Add the icons", `
$ git submodule add -b main https://code.tram.example/icons.git icons
$ git status -s
A  .gitmodules
A  icons
$ git ls-tree HEAD          # after the commit
100644 blob de7b99c2949f4f0e0da842c75ee13657ef421987	.gitmodules
100644 blob b80f0bd60822d4fa4893de455958ef32f6c521bf	app.py
160000 commit fbfbc7b700b8aea01a745700277fd64947fed90f	icons`),
      text("The entry with mode 160000 is the heart of it: not a file, not a folder, but \"this commit of the other project\". The file `.gitmodules` holds the path, the address and the branch. It is committed, so choose an address that all colleagues can reach."),
      heading("Clone a project with submodules"),
      text("After a normal clone the folder is there and empty. This is the most frequent question about submodules."),
      code("The minus sign says: not fetched yet", `
$ git submodule status
-fbfbc7b700b8aea01a745700277fd64947fed90f icons
$ git submodule update --init
Submodule path 'icons': checked out 'fbfbc7b700b8aea01a745700277fd64947fed90f'`),
      text("Do both at once with `git clone --recurse-submodules <address>`. If submodules have submodules, add `--recursive` to the update."),
      heading("Take a newer version"),
      code("Fetch the tip of the branch from .gitmodules", `
$ git submodule update --remote
Submodule path 'icons': checked out 'e6dcf0e793792dde1de221fd03c6eddf8b159082'
$ git status -s
 M icons
$ git diff --submodule=log
Submodule icons fbfbc7b..e6dcf0e:
  > Add bus icon
$ git commit -am "Update icons"`),
      text("Without the option, the diff shows two bare ids. Set `diff.submodule` to `log` once."),
      text("Now a colleague runs `git pull`, and here is the trap: the outer project moves, the inner one does not."),
      code("After the pull, the folder is still old", `
$ git status -s
 M icons
$ git submodule status
+fbfbc7b700b8aea01a745700277fd64947fed90f icons (heads/main)
$ git diff --submodule=log
Submodule icons e6dcf0e..fbfbc7b (rewind):
  < Add bus icon`),
      text("It looks as if the colleague had changed something. If they now type `git commit -a`, the project goes back to the old icons. The word `rewind` is the warning. The right step is `git submodule update`."),
      note("Let Git do it: `git config set --global submodule.recurse true`. Then pull and switch update the submodules too."),
      heading("Work inside the submodule"),
      text("`git submodule update` checks out a commit, not a branch. The inner repository is therefore in detached HEAD. Create or choose a branch before you edit:"),
      code("Change an icon from inside the app", `
$ cd icons
$ git switch -c night-icon
$ git commit -am "Add night icon"
$ cd ..
$ git add icons
$ git commit -m "Use night icon"
$ git push --recurse-submodules=check
The following submodule paths contain changes that can
not be found on any remote:
  icons`),
      text("There are two repositories, so there are two commits and two pushes. If you push only the outer one, everybody else gets an id that no server has. `check` refuses this. `on-demand` pushes the inner one first. Set `push.recurseSubmodules` to `check` and forget about it."),
      heading("When both sides moved the submodule"),
      text("If two branches point to different commits of the submodule and neither contains the other, Git cannot decide:"),
      code("A conflict without markers", `
CONFLICT (submodule): Merge conflict in lib
$ git diff
diff --cc lib
index 78f30cd,5c64e14..0000000`),
      text("The two ids are your side and theirs. Go into the submodule, merge the other id there (`git merge 5c64e14`), go back, and run `git add lib` and `git commit`."),
      heading("Daily helpers and removal"),
      list(
        "`git submodule foreach 'git status -s'` runs a command in each submodule.",
        "`git submodule sync` copies a changed address from `.gitmodules` into your settings.",
        "`git rm icons` removes the submodule and its lines in `.gitmodules`. The inner history stays in `.git/modules/icons`, so old commits still work.",
        "To replace a normal folder by a submodule, run `git rm -r icons` and commit first. Otherwise Git stops with `'icons' already exists in the index`.",
      ),
      text("A submodule can bring code from strangers. Since 2022, Git refuses addresses that are plain local paths when it clones submodules: `fatal: transport 'file' not allowed`. In a practice folder of your own, allow it for one command: `git -c protocol.file.allow=always submodule add ../icons icons`."),
      heading("The other way: a subtree"),
      text("With a subtree, the files of the other project become normal files of yours. Nobody who clones needs to know about it."),
      code("Copy in, update, give back", `
$ git subtree add --prefix=lib/fmt ../lib main --squash
Added dir 'lib/fmt'
$ git subtree pull --prefix=lib/fmt ../lib main --squash -m "Update fmt"
Merge made by the 'ort' strategy.
$ git subtree split --prefix=lib/fmt -b fmt-only
Created branch 'fmt-only'`),
      text("`--squash` folds the foreign history into one commit. `split` builds a branch with only the history of this folder, which you can push to the other project. The command comes from the contributed part of Git, and some systems put it into an extra package."),
      heading("Which one?"),
      list(
        "Submodule: the part stays independent, the version is exact, the repository stays small. Everybody must know the extra steps.",
        "Subtree: a clone is enough, and one commit can change both parts. The repository grows, and giving changes back is more work.",
        "Package manager: best if the part has releases and no one edits it from here.",
      ),
    ],
    check: {
      question: "After `git pull`, `git status` shows ` M icons`, but you did not touch the submodule. What do you do?",
      options: ["`git commit -am \"Update icons\"`", "`git restore icons`", "`git submodule add icons`", "`git submodule update`"],
      answer: 3,
      why: "The outer project already asks for a newer commit, and your folder still has the old one. Committing would set everybody back.",
    },
  },
  {
    slug: "git-bundle-replace-worktree",
    title: "Bundle, replace, worktree and notes",
    summary: "Carry a repository on a USB stick, join a cut history again, and work in two folders of one repository at once.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Four tools that few people know. Each solves a problem that otherwise costs hours."),
      heading("Bundle: a push into a file"),
      text("A bundle is one file with commits and branch names in it. It replaces the network, for machines without a connection or for a simple backup."),
      code("Everything into one file", `
$ git bundle create ../tram.bundle HEAD main
$ git bundle verify ../tram.bundle
../tram.bundle is okay
The bundle contains these 2 refs:
2a5b0a57a84a85442841edd0d2498fb75cf8371f HEAD
2a5b0a57a84a85442841edd0d2498fb75cf8371f refs/heads/main
The bundle records a complete history.`),
      text("On the other machine, `git clone tram.bundle tram` works as from a server. Include `HEAD`, so that the clone knows which branch to check out. For a full backup, use `git bundle create all.bundle --all`."),
      text("Next week only one commit is new. Send just that:"),
      code("Only what the other side lacks", `
$ git bundle create ../new.bundle main~1..main
$ git bundle verify ../new.bundle        # on the other machine
The bundle contains this ref:
5ce509dd623e8950e30d1b9832e73a04918afd16 refs/heads/main
The bundle requires this ref:
2a5b0a57a84a85442841edd0d2498fb75cf8371f
$ git fetch ../new.bundle main:from-usb
 * [new branch]      main       -> from-usb`),
      text("If the receiver does not have the required commit, `verify` says so: `error: Repository lacks these prerequisite commits`. When you are not sure what the other side has, start the range earlier. Commits that are sent twice do no harm."),
      text("A bundle carries commits and names. It does not carry settings, hooks, stashes or uncommitted files."),
      heading("Replace: put one object in the place of another"),
      text("Git objects cannot be changed. But you can tell Git: whenever you read object A, take object B. This joins histories that were cut apart."),
      text("Imagine a project with a very long past. New people should clone only the recent part, and those who need the past can add it. The example has six commits. First keep the old part under a name, then build a new beginning:"),
      code("Cut after commit 3, and overlap in commit 4", `
$ git branch archive HEAD~2
$ echo "Older history: fetch branch archive" | git commit-tree 'HEAD~3^{tree}'
d6935352978926feab4817c3e5cea0b08f0a32bd
$ git rebase --onto d693535 HEAD~3
$ git log --oneline
b81ec6a Add stop 6
c13e7fd Add stop 5
7e5ce4f Add stop 4
d693535 Older history: fetch branch archive`),
      text("`git commit-tree` makes a commit from a snapshot. Here it takes the files of commit 3 and has no parent, so the history starts there. Its message tells people where the rest is."),
      text("\"Add stop 4\" now exists twice: as `b5fac9d` at the end of `archive`, and as `7e5ce4f` in the short history. Both have the same files. Somebody who fetched both parts connects them:"),
      code("The seam is invisible", `
$ git replace 7e5ce4f b5fac9d
$ git log --oneline
b81ec6a Add stop 6
c13e7fd Add stop 5
7e5ce4f Add stop 4
49a8b92 Add stop 3
ab8d484 Add stop 2
e1d89da Add stop 1`),
      text("Look at the fourth commit. The log prints the old id `7e5ce4f`, but the content comes from `b5fac9d`, and so it has a parent. No id of the later commits had to change."),
      text("The note is stored as a name under `refs/replace/`. It is not sent by a normal push. Share it with `git push origin 'refs/replace/*'`, and others get it with `git fetch origin 'refs/replace/*:refs/replace/*'`. With `git --no-replace-objects log`, you see the truth without replacements."),
      note("Before you cut a history, ask if you need to. A shallow or partial clone also gives a small download, and nobody has to rewrite anything."),
      heading("Worktree: a second folder, one repository"),
      text("You are in the middle of a change with a half-built program, and somebody needs a fix on another branch. A stash works, but the build must run again twice. Instead, open a second folder:"),
      code("Fix something next door", `
$ git worktree add ../hotfix -b hotfix
Preparing worktree (new branch 'hotfix')
HEAD is now at b81ec6a Add stop 6
$ git worktree list
/home/mina/tram     b81ec6a [main]
/home/mina/hotfix   b81ec6a [hotfix]`),
      text("Both folders share one store of commits. What you commit in one is at once visible in the other, without push or fetch. Each has its own HEAD, index and files."),
      list(
        "One branch can only be open in one folder: `fatal: 'main' is already used by worktree at '/home/mina/tram'`.",
        "Ignored files are not copied. You may have to install packages or copy local settings again.",
        "Remove it with `git worktree remove ../hotfix`. Git refuses if there are changes in it.",
        "If you deleted the folder by hand, `git worktree prune` removes the entry. After moving a folder by hand, `git worktree repair` corrects the links.",
      ),
      text("Worktrees are also useful for reading: `git worktree add -d ../old v1.2` opens an old release beside the present one, with a detached HEAD."),
      heading("Notes: write on a commit without changing it"),
      text("A commit cannot be changed, but you can pin a note to it. Test systems use this for results."),
      code("The id stays the same", `
$ git notes add -m "Tested on tram 412" HEAD
$ git log -1
commit 5aa0dac37eeeec001be17df5ead1828ce37cd3b6
    Add stop 6

Notes:
    Tested on tram 412`),
      text("Notes live under `refs/notes/commits`. Like replacements, they must be pushed and fetched by name. If a commit is rebased, its note stays with the old id, unless you set `notes.rewriteRef`. So many teams rather write such facts into the commit message or the review."),
    ],
    check: {
      question: "You send a bundle with `main~3..main` to a colleague whose copy is five commits behind. What happens?",
      options: ["The colleague gets all five commits", "Git downloads the two missing commits", "`git bundle verify` reports missing prerequisite commits", "The bundle replaces the colleague's branch"],
      answer: 2,
      why: "The bundle has three commits and needs their parent. The colleague lacks two commits below it. Make a bundle with an earlier start.",
    },
  },
  {
    slug: "git-sign-and-log-in",
    title: "Signed commits and safe logins",
    summary: "Prove who made a commit with an SSH key, check signatures, and let a credential helper keep your tokens.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Two questions are often mixed up. Logging in answers \"may this person push?\". Signing answers \"who made this commit?\". They need different tools."),
      heading("The author line proves nothing"),
      text("Anybody can write any name into `user.name`. The server checks who pushes, but it does not compare this with the names in the commits. A signature closes the gap. Git calculates it from the commit's content and your private key. If one character changes, it no longer fits."),
      text("Older guides sign with GPG. Since Git 2.34 an SSH key works too, and most developers already have one. This lesson uses SSH. With GPG, you make a key with `gpg --full-generate-key` and put its id into `user.signingKey`. The commands `-S`, `-s` and `tag -v` are the same, and others need your public GPG key to check."),
      heading("Set up signing"),
      code("Make a key and switch signing on", `
ssh-keygen -t ed25519 -C "mina laptop"
git config set --global gpg.format ssh
git config set --global user.signingKey ~/.ssh/id_ed25519.pub
git config set --global commit.gpgSign true
git config set --global tag.gpgSign true`),
      text("The setting names say \"gpg\" for historical reasons. You name the public key file. The secret part stays in `~/.ssh/id_ed25519` or in your SSH agent. Give the key a passphrase, and let the agent remember it."),
      text("Without the last two lines, sign single commits with `git commit -S` and tags with `git tag -s`."),
      code("Look for the signature", `
$ git log -1 --format='%h %G? %GS'
822b44c N
$ git verify-commit HEAD
error: gpg.ssh.allowedSignersFile needs to be configured and exist for ssh signature verification`),
      text("The commit is signed, and still Git says `N`, no signature. The reason: Git cannot know which key belongs to which person. You must tell it."),
      heading("Say whom you trust"),
      code("One line for each person and key", `
$ cat ~/.config/git/allowed_signers
mina@tram.example namespaces="git" ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... mina laptop
$ git config set --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers
$ git log --format='%h %G? %GS %s'
822b44c G mina@tram.example Add Market
119a912 N  Add stops`),
      text("`G` means good, `N` none or not checkable, `B` bad: the content does not fit the signature. `git log --show-signature` prints the full text."),
      text("How do you get the key of a colleague? Not from the repository that you want to check, unless changes to the list are reviewed. Ask the person directly, or take it from the hosting site's profile."),
      text("A hosting site makes its own check. There you upload the public key a second time, as a signing key. Then commits show a badge, if the address in the commit belongs to your account."),
      note("A line in this file can limit a key to a time with `valid-before`. This is for changing keys, not for security: the date in a commit is chosen by its author."),
      heading("Where signatures matter"),
      list(
        "A signed tag protects a release: `git tag -s v1.0 -m \"Release 1.0\"`, and others run `git tag -v v1.0`.",
        "`git merge --verify-signatures topic` refuses if the tip of the branch is not signed: `fatal: Commit d54b70c does not have a GPG signature.`",
        "On the server, a rule can demand signed commits for `main`.",
        "A rebase makes new commits. They are signed again only if signing is switched on for the person who rebases.",
      ),
      text("A signature says who and what. It does not say that the code is good. And it is only as safe as the private key."),
      heading("Logging in: two kinds of address"),
      list(
        "`git@host:team/tram.git` uses SSH. Your key is your login. Upload the public half once.",
        "`https://host/team/tram.git` uses a name and a token. Large sites no longer accept your account password here.",
      ),
      text("A token is a long random text that you create on the site. Give it only the rights and the lifetime that it needs. Never write it into the address, as in `https://mina:tok_4711@host/...`: the address is saved in `.git/config` and appears in logs."),
      heading("Credential helpers"),
      text("So that you need not type the token each time, Git asks a helper program."),
      list(
        "`cache` keeps it in memory, by default for 15 minutes.",
        "`store` writes it into a file, in plain text.",
        "Git Credential Manager uses the safe store of Windows, macOS or Linux and opens the browser login of the large sites. Git for Windows brings it along. It replaces the older `wincred`.",
        "`osxkeychain` uses the keychain of the Mac.",
      ),
      code("What store really does", `
$ git config set credential.helper "store --file creds"
$ cat creds
https://mina:tok_4711@code.tram.example`),
      text("Everybody who can read the file has your token, and so has every program that you start. Do not use `store` on a shared machine or in a backup."),
      heading("The protocol, and an own helper"),
      text("Git and helpers talk through a tiny text protocol. You can speak it yourself:"),
      code("Ask like Git does", `
$ printf 'protocol=https\\nhost=code.tram.example\\n\\n' | git credential fill
protocol=https
host=code.tram.example
username=mina
password=tok_4711`),
      text("A helper is called with one word: `get`, `store` or `erase`. It reads lines with `key=value` up to an empty line. For `get`, it prints what it knows, or nothing. Git then asks the next helper, and at last the person."),
      text("This helper takes a token from an environment variable, but only for one host and only over HTTPS. It suits a build machine:"),
      code("git-credential-tram", `
#!/usr/bin/env python3
"""Read-only credential helper: takes the token from the environment."""
import os
import sys

TOKENS = {"code.tram.example": ("mina", "TRAM_TOKEN")}

def main():
    if len(sys.argv) != 2 or sys.argv[1] != "get":
        return                      # ignore store, erase and unknown actions
    asked = {}
    for line in sys.stdin:
        key, _, value = line.rstrip("\\n").partition("=")
        if key:
            asked[key] = value
    user, variable = TOKENS.get(asked.get("host"), (None, None))
    if asked.get("protocol") == "https" and user and variable in os.environ:
        print(f"username={user}\\npassword={os.environ[variable]}")

main()`),
      text("If the file is in your `PATH` under this name, `git config set credential.helper tram` is enough. In the test, Git got the token for `https`. For `http` the helper stayed silent, because there the token would travel in clear text."),
      note("Before you scold Git for a wrong password, look which helper answers: `git config get --all --show-origin credential.helper`. Remove an old entry with `git credential reject`, which reads the same lines."),
    ],
    check: {
      question: "A commit in the log shows `N` in the format `%G?`, although it was made with `git commit -S` and an SSH key. What is the most likely cause?",
      options: ["The commit was changed later", "SSH keys cannot sign commits", "The private key is on another machine", "The allowed signers file is not set, so Git cannot check the signature"],
      answer: 3,
      why: "Git needs the list of trusted keys to judge a signature. A changed commit would show `B`.",
    },
  },
  {
    slug: "git-settings-and-attributes",
    title: "Settings and attributes",
    summary: "Find out where a setting comes from, use another address at work, and tell Git how to treat each kind of file.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Git has several hundred settings. You need few of them. More important is to know where a value comes from when Git behaves strangely."),
      heading("Three levels, and the last word wins"),
      list(
        "System: for all users of the machine, for example `/etc/gitconfig`.",
        "Global: for you, in `~/.gitconfig` or `~/.config/git/config`.",
        "Local: for one repository, in `.git/config`.",
      ),
      text("Git reads them in this order, and a later value replaces an earlier one. `git -c key=value status` sets a value for a single command."),
      code("Which file is it?", `
$ git config get --all --show-scope --show-origin user.email
global	file:/home/mina/.gitconfig	mina@tram.example
global	file:/home/mina/.gitconfig-work	mina@work.example`),
      text("The commands since Git 2.46 are `git config list`, `get`, `set`, `unset` and `edit`. In older guides, you see `git config --global user.name` for reading and `--list`, `--unset`. A setting may appear several times. Then `set --append` adds one, and `get --all` shows all."),
      note("The local file is not part of the project. It is not cloned, and that is for your safety, because some settings start programs. For the same reason, do not run Git inside a folder that you got as an archive with a `.git` in it. Clone it first with `git clone --no-local`."),
      heading("Another address at work"),
      code("In ~/.gitconfig", `
[user]
	name = Mina Berg
	email = mina@tram.example
[includeIf "gitdir:~/work/"]
	path = ~/.gitconfig-work`),
      text("For every repository below `~/work/`, Git also reads the second file, which contains only the other address. The slash at the end matters: it means \"everything in it\". Conditions on the remote address (`hasconfig:remote.*.url:`) and on the branch (`onbranch:`) exist as well."),
      heading("Settings that pay off"),
      list(
        "`init.defaultBranch main` and `pull.ff only`: no surprises at the start and at a pull.",
        "`merge.conflictStyle zdiff3`: show the common ancestor in conflicts.",
        "`fetch.prune true`: forget branches that were deleted on the server.",
        "`commit.template ~/.gitmessage`: start each message from your own form.",
        "`diff.colorMoved default`: show moved lines in another colour than new ones.",
        "`help.autocorrect prompt`: after a typing error, ask whether the similar command was meant.",
        "`core.editor` names the editor for messages. `core.pager` set to an empty text switches off paging.",
        "`core.whitespace` says which stray spaces Git marks. `git rebase --whitespace=fix main` removes them from your commits.",
      ),
      text("An alias shortens a command. If it starts with `!`, it is run by the shell, and otherwise by Git:"),
      code("Two aliases", `
$ git config set --global alias.last 'log -1 --format="%h %s"'
$ git config set --global alias.root '!git rev-parse --show-toplevel'
$ git last
d6c16fe Start here`),
      heading("Attributes: rules for kinds of files"),
      text("A setting is for a person. An attribute is for files, and it should be the same for everybody. So the file `.gitattributes` is committed. Each line has a pattern and what to do."),
      code("The usual start", `
* text=auto
*.sh text eol=lf
*.bat text eol=crlf
*.png binary`),
      text("This solves the line end problem. Windows programs end a line with two characters (CRLF), Linux and Mac with one (LF). With `text=auto`, Git stores LF and gives everybody a suitable version. Scripts for a Unix shell need LF even on Windows, because the shell trips over the extra character."),
      code("What is in the index (i/), what is in the folder (w/)", `
$ git ls-files --eol run.bat win.txt
i/lf    w/crlf  attr/text eol=crlf    	run.bat
i/lf    w/lf    attr/text=auto        	win.txt`),
      text("If you add the rule later, run `git add --renormalize .` once and commit. Old guides use the personal setting `core.autocrlf` for this. It only helps if every person sets it correctly."),
      text("`binary` means: no line ends, no text diff, no text merge. `git check-attr -a logo.png` shows what applies to a file. Rules for you alone go to `.git/info/attributes`."),
      heading("A useful diff for files that are not text"),
      text("A zip archive gives only `Binary files differ`. But if a small program can turn it into text, Git can compare that text:"),
      code(".gitattributes has the line: *.zip diff=zip", `
$ git config set diff.zip.textconv "python3 ~/bin/zip2txt.py"
$ git diff maps.zip
-north.txt 10
+north.txt 12
+south.txt 1`),
      text("The program gets a file name and prints text, here the names and sizes in the archive. This is only for reading: such a diff cannot be applied as a patch. The same works for the metadata of photos or the text of documents."),
      text("Remember the two halves. The rule in `.gitattributes` travels with the project. The program in the settings does not, so each person must set it up. If it is missing, Git falls back to the normal behaviour."),
      heading("Filters: change on the way in and out"),
      text("A filter has two directions. `clean` runs when a file goes into the index, `smudge` when it comes out into the folder. This one keeps a key out of the history:"),
      code("Rule in .gitattributes: *.cfg filter=nokey", `
$ git config set filter.nokey.clean "sed 's/^key=.*/key=PUT-YOURS-HERE/'"
$ git config set filter.nokey.smudge cat
$ cat app.cfg
zone=A
key=abc123
$ git add app.cfg
$ git show :app.cfg
zone=A
key=PUT-YOURS-HERE`),
      text("Somebody without this filter would commit the real key, so it is a help and not a protection. For secrets, an ignored file is better. `filter.nokey.required true` makes a missing or failing filter an error. Git LFS, which stores big files outside, is built from such a filter."),
      heading("Merge and export rules"),
      text("`merge=ours` with the setting `merge.ours.driver true` promises to keep your version of a file. There is a trap:"),
      code("db.conf has the rule merge=ours", `
only the other branch changed it:  result is a=theirs
both branches changed it:          result is a=mine`),
      text("Git calls a merge driver only if both sides changed the file. If yours is unchanged, theirs is taken. For settings that differ between machines, use an ignored file and commit an example."),
      text("For `git archive`, `tests/ export-ignore` leaves a folder out of the package, and `VERSION export-subst` fills in placeholders:"),
      code("VERSION contains: Version $Format:%h %cs$", `
$ git archive HEAD | tar xOf - VERSION
Version 14ff362 2026-10-26`),
    ],
    check: {
      question: "You set `diff.zip.textconv` and commit `.gitattributes`. Your colleague still sees `Binary files differ`. Why?",
      options: ["Attributes work only after a new clone", "Zip files need Git LFS", "The program is in your local settings, and those are not shared", "The colleague must commit a zip file first"],
      answer: 2,
      why: "The attribute only gives the name `zip`. What it means must be set in each person's own configuration.",
    },
  },
  {
    slug: "git-hooks-in-depth",
    title: "Hooks that enforce rules",
    summary: "Write a hook that checks messages, refuse bad pushes on the server, and share hooks through the configuration.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A hook is a program that Git starts at a fixed moment. If a hook that runs before an action ends with an error code, Git stops the action. So a rule can be checked by a machine instead of by a tired colleague."),
      heading("Where hooks live"),
      text("Each repository has a folder `.git/hooks` with examples that end in `.sample`. A hook is a file with the exact name of the moment and no ending. It may be written in any language, if its first line names the program, and it must be executable."),
      code(".git/hooks/commit-msg", `
#!/bin/sh
# $1 is the name of the file with the message
if ! head -n 1 "$1" | grep -Eq '^[A-Z].{9,71}$'; then
  echo "commit-msg: first line needs a capital letter and 10 to 72 characters" >&2
  exit 1
fi`),
      code("The first try fails for a simple reason", `
$ git commit -m "fix"
hint: The '.git/hooks/commit-msg' hook was ignored because it's not set as executable.
[main (root-commit) ac648ae] fix
$ chmod +x .git/hooks/commit-msg
$ git commit -m "fix"
commit-msg: first line needs a capital letter and 10 to 72 characters`),
      heading("The moments on your machine"),
      list(
        "`pre-commit` runs first and gets no message yet. Use it for quick checks of the staged content.",
        "`prepare-commit-msg` may fill in the message, for example with a ticket number from the branch name.",
        "`commit-msg` checks the finished message.",
        "`post-commit` only informs. Its exit code changes nothing.",
        "`pre-rebase`, `post-checkout`, `post-merge` and `post-rewrite` (after amend and rebase) surround other commands. `post-merge` is a good place to install changed packages.",
        "`pre-push` gets a line for each branch on its standard input and can stop the push. Slower tests belong here.",
      ),
      note("Check what is staged, not what is in the folder. After `git add -p` they differ. `git diff --cached --check` reads the index, and `git show :file` prints the staged version of a file."),
      text("The checks can be skipped: `git commit --no-verify` leaves out `pre-commit` and `commit-msg`, and `git push --no-verify` leaves out `pre-push`. That is right: these hooks are a help for the person who writes. Rules that must hold are checked on the server."),
      heading("The moments on the server"),
      text("A push runs up to three programs in the bare repository, as the user who runs the server side:"),
      steps(
        "`pre-receive` runs once. For each changed name, it reads a line with old id, new id and name. If it fails, nothing is accepted.",
        "`update` runs once for each name, with name, old id and new id as arguments. If it fails, only this name is refused.",
        "`post-receive` runs at the end and gets the same lines as `pre-receive`. It informs others. The person who pushes waits for it, so start slow work in the background.",
      ),
      text("What they print appears at the sender with `remote:` in front."),
      heading("A server hook that holds"),
      text("This `update` hook applies the message rule and forbids deleting. An id that consists only of zeros means \"nothing\": as old id, the branch is new, and as new id, it is being deleted."),
      code("server.git/hooks/update", `
#!/bin/sh
ref=$1 old=$2 new=$3
zero=$(git hash-object --stdin </dev/null | tr '0-9a-f' '0')
[ "$new" = "$zero" ] && { echo "update: deleting $ref is not allowed" >&2; exit 1; }
if [ "$old" = "$zero" ]; then
  range="$new --not --all"          # new branch: only commits the server lacks
else
  range="$old..$new"
fi
for id in $(git rev-list $range); do
  if ! git log -1 --format=%s "$id" | grep -Eq '^[A-Z].{9,71}$'; then
    echo "update: $(git log -1 --format='%h "%s"' "$id") breaks the message rule" >&2
    exit 1
  fi
done`),
      text("Many examples on the web only use `old..new`. For a new branch, this fails, because an id of zeros is no commit. The variant above handles it. The line with `zero` gives the right length for both kinds of ids, 40 or 64 characters."),
      code("One good and one bad branch in the same push", `
$ git commit --no-verify -m "wip"
$ git push origin main good
remote: update: 68b7c97 "wip" breaks the message rule
remote: error: hook declined to update refs/heads/main
 * [new branch]      good -> good
 ! [remote rejected] main -> main (hook declined)
error: failed to push some refs to '.../srv.git'`),
      text("The sender must rewrite the bad commit. A new commit on top does not help, because the hook looks at each one."),
      text("For who may change which folder, compare the pushed files with a list: `git diff-tree --no-commit-id --name-only -r \"$id\"` prints the paths of a commit. The hook learns the person from the login, not from the author line."),
      note("Two common wishes need no hook at all: `receive.denyDeletes` and `receive.denyNonFastForwards` set to `true` in the server repository forbid deleting and forced pushes."),
      heading("Share hooks with the team"),
      text("`.git/hooks` is not cloned. There are three ways to share hooks:"),
      list(
        "Put scripts into a folder of the project, and let each person run `git config set core.hooksPath tools/hooks` once.",
        "Use a tool that installs hooks from a file in the project.",
        "Define them in the configuration, which works since Git 2.54:",
      ),
      code("A hook without a script file", `
$ git config set hook.whitespace.event pre-commit
$ git config set hook.whitespace.command 'git diff --cached --check'
$ git hook list pre-commit
whitespace
$ git commit -m "Add trailing spaces"
c:2: trailing whitespace.
+trail`),
      text("`whitespace` is a free name. Several hooks may listen to the same event, and a file in `.git/hooks` still runs after them. Written into your global settings, the hook works in all your repositories. Switch it off for one with `hook.whitespace.enabled false`. `git hook run pre-commit` starts it without a commit, which is good for testing."),
      text("There is a reason why Git never installs hooks from a clone. A hook is a program that runs with your rights. Read scripts from a foreign project before you switch them on."),
    ],
    check: {
      question: "A `pre-receive` hook refuses a push of three branches because one has a bad message. What arrives?",
      options: ["The two good branches", "None of the three", "All three, with a warning", "Only the first one"],
      answer: 1,
      why: "`pre-receive` decides about the whole push. The `update` hook decides for each branch.",
    },
  },
  {
    slug: "git-patches-and-releases",
    title: "Patches, review and releases",
    summary: "Send and apply patches, look at foreign work before you take it, and build a release with tag and archive.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Not every project uses pull requests. The Linux kernel and Git itself take changes by email. Even if you never do this, the tools are useful: a patch file can be sent through any chat or stored in a ticket."),
      heading("Three ways to organise work"),
      list(
        "One shared repository: everybody pushes to it. This is good for small teams that trust each other.",
        "One maintainer: contributors push to their own public copy and ask the maintainer to take the work. Pull requests on hosting sites are this model with a web page.",
        "Several levels: maintainers of single areas collect the work, and one person joins their branches. This suits projects with hundreds of people.",
      ),
      text("Before you send a contribution, read how the project wants it. Then look at your own work with cold eyes: `git diff --check` finds stray spaces, and each commit should have one topic."),
      text("Write the first line of the message as an order, \"Add Park stop\" and not \"Added\", in about 50 characters. After an empty line, explain why the change is needed. The code already shows what it does."),
      heading("Make patches"),
      code("One file per commit", `
$ git format-patch -v2 --cover-letter -o ../patches origin/main
../patches/v2-0000-cover-letter.patch
../patches/v2-0001-Add-Park-stop.patch
../patches/v2-0002-Describe-ramp-at-Park.patch`),
      text("Each file is a complete email with author, date, message and changes:"),
      code("The start of a patch", `
From: Jonas Falk <jonas@tram.example>
Date: Mon, 26 Oct 2026 10:33:20 +0000
Subject: [PATCH v2 1/2] Add Park stop

---
 stops.txt | 1 +
 1 file changed, 1 insertion(+)`),
      text("Text that you write under the line `---` is for the readers of the mail and does not get into the commit. The option `-v2` marks a second version. The cover letter explains the series as a whole. `git send-email` sends the files directly, because normal mail programs often damage patches by breaking lines."),
      heading("Apply patches"),
      code("First look, then apply with the author kept", `
$ git apply --stat ../patches/v2-0001-Add-Park-stop.patch
$ git apply --check ../patches/v2-0001-Add-Park-stop.patch
$ git switch -c jf/park
$ git am ../patches/v2-000[12]-*.patch
Applying: Add Park stop
Applying: Describe ramp at Park
$ git log --format='%h %an / %cn: %s' -2
9115ff0 Jonas Falk / Mina Berg: Describe ramp at Park
3aa23c7 Jonas Falk / Mina Berg: Add Park stop`),
      text("There are two commands for two kinds of files. `git apply` takes a bare diff, changes your files, and makes no commit. It applies all of the patch or nothing. `git am` takes patches from `format-patch` and makes real commits: author Jonas, committer Mina."),
      text("If the files have changed since, `am` stops with `patch does not apply`. Abort with `git am --abort` and try `git am -3`. Git then rebuilds the old state and makes a three-way merge. In the worst case, you get normal conflict markers, and continue with `git am --continue`."),
      heading("Look at foreign work"),
      code("Two questions before a merge", `
$ git log --oneline jf/park --not main
9115ff0 Describe ramp at Park
3aa23c7 Add Park stop
$ git diff --stat main...jf/park
 access.txt | 1 +
 stops.txt  | 1 +
 2 files changed, 2 insertions(+)`),
      text("With `git diff main jf/park`, you would also see everything that `main` has gained in the meantime, in reverse. In the test, this showed 4 added and 2 removed lines instead of 2 added ones."),
      text("To take only one commit, use `git cherry-pick -x jf/park`. The `-x` adds a line to the message: `(cherry picked from commit 9115ff0...)`. Use it when you copy a fix to an older release, but only if the source commit is public."),
      code("Which commits are already here in another form?", `
$ git cherry -v main jf/park
+ 3aa23c721ae0969eaf4e6ee4fbe1be228ea113b2 Add Park stop
- 9115ff091493798e11060b0c699ee36b7e75113f Describe ramp at Park`),
      text("A minus means: `main` has a commit with the same change. Ids alone would not show this."),
      heading("Ways to take the work in"),
      list(
        "Merge: keeps the commits and shows where they came from.",
        "Rebase, then fast-forward: a straight line without merge commits.",
        "`git merge --squash jf/park`: puts the sum of all changes into the index. You commit it as one normal commit with one parent. Git does not know afterwards that the branch was merged, so delete the branch and do not go on working with it.",
        "Two stages: new work goes to `develop`, and `main` moves only to released states. It costs effort. Take it only if you must support several releases at once.",
        "Several stages at once: the Git project itself keeps `maint` for corrections of the last release, `master` for finished work, `next` for tests, and `seen` for proposals that may be thrown away. A topic moves from one to the next.",
      ),
      text("Without a hosting site, `git request-pull v1.2 <address> jf/park` writes a text for the maintainer: from where to fetch, and which commits are in it."),
      heading("Make a release"),
      steps(
        "Mark the state with an annotated tag. It is an own object with person, date and text. A light tag is only a name.",
        "Push the tag. A normal push does not send it.",
        "Build the package from the tag and not from your folder, where there may be leftovers.",
      ),
      code("Tag, package, list of changes", `
$ git tag -a v1.3 -m "Release 1.3"
$ git push origin v1.3
$ git archive --format=tar.gz --prefix=tram-1.3/ -o ../tram-1.3.tar.gz v1.3
$ tar tzf ../tram-1.3.tar.gz
tram-1.3/
tram-1.3/access.txt
tram-1.3/stops.txt
$ git shortlog --no-merges v1.2..v1.3
Jonas Falk (1):
      Describe ramp at Park

Mina Berg (1):
      Rename stops`),
      text("The `--prefix` puts everything into one folder, so that unpacking does not litter the current one. If good first lines were written, the shortlog is almost a finished list of changes."),
      heading("A name for every build"),
      code("From tag to readable version", `
$ git describe
v1.2-1-g551a5e1
$ git describe --dirty
v1.2-1-g551a5e1-dirty`),
      text("Read it like this: one commit after the tag `v1.2`, and the id begins with `551a5e1`. The `g` stands for Git. On the tag itself, the answer is just `v1.2`. `--dirty` adds a warning if there are uncommitted edits. Without options, `describe` sees only annotated tags, `--tags` includes the light ones."),
      text("In a build service, the clone is often shallow and has no tags. Then `describe` fails with an error. Fetch the full history there, including tags."),
      note("Never move a published tag. Others keep the old one, and two people then mean different states by the same name. Make a new version instead."),
    ],
    check: {
      question: "You applied a colleague's patch with `git am`. Who is the author of the commit, and who is the committer?",
      options: ["You are both", "The colleague is the author, and you are the committer", "The colleague is both", "You are the author, and the colleague is the committer"],
      answer: 1,
      why: "The patch carries the author's name and date. The committer is the person who put the commit into this history.",
    },
  },
  {
    slug: "git-hosting-platforms",
    title: "Hosting platforms from the inside",
    summary: "Use pull request refs, protect branches, choose a merge button, and verify a webhook with a tested program.",
    level: "advanced",
    minutes: 13,
    body: [
      text("GitHub, GitLab, Gitea and others put a web page, users and rights around bare Git repositories. This lesson shows what they add, and where plain Git shines through. The details here are from GitHub. The ideas are similar elsewhere, where a pull request may be called a merge request."),
      heading("Fork, branch and pull request"),
      text("A fork is a copy of a repository under your account, made on the server. You need it when you may not push to the original."),
      steps(
        "Fork the project on the web page and clone your fork. It becomes `origin`.",
        "Add the original as a second remote, by habit called `upstream`.",
        "Make a branch from `upstream/main`, commit, and push it to `origin`.",
        "Open a pull request: \"please take this branch into your main\".",
        "Answer the review with new commits on the same branch. The pull request updates itself at each push.",
      ),
      code("The second remote", `
git remote add upstream https://code.tram.example/line7/tram.git
git fetch upstream
git switch -c park-stop upstream/main
git push -u origin park-stop`),
      text("In the same repository, if you may push, you need no fork. A branch is enough."),
      text("A pull request may also aim at another branch, even at that of another pull request. If you reply in text, `#12` links to issue or pull request 12, `line7/tram#12` to one in another repository, and a full commit id to that commit. `- [ ] test at night` makes a box to tick. A name after `@` calls a person or a team, who then get all news of this page until they unsubscribe."),
      text("Open the pull request early and mark it as a draft if you want opinions before the work is finished. Describe why, how you tested it, and what you are not sure about. Writing `Fixes #41` in the description connects it to issue 41 and closes the issue after the merge into the default branch."),
      heading("If main moves on"),
      text("If the page reports conflicts, you solve them in your clone. Either merge `upstream/main` into your branch, or rebase the branch and push with `--force-with-lease`. A merge is safer when others have fetched the branch, and reviewers can see what is new since their last look. Some projects demand the rebase, so ask."),
      heading("Three merge buttons"),
      list(
        "Merge commit: like `git merge --no-ff`. All commits stay, and a merge commit is added, even if a fast-forward was possible.",
        "Squash and merge: one new commit with the sum of all changes.",
        "Rebase and merge: each commit is made anew on top of `main`. The ids change, and signatures of the authors are lost, because the site cannot sign in their name.",
      ),
      note("After a squash, start a new branch for further work. If you go on with the old one, its former commits appear again in the next pull request, often with conflicts."),
      heading("Pull requests are refs"),
      text("On GitHub, every pull request also exists as a hidden name in the repository. `git ls-remote origin` shows them: `refs/pull/12/head` is the tip of the proposed branch, and `refs/pull/12/merge` a trial merge."),
      text("A normal fetch does not bring them, as it only asks for `refs/heads/`. Get one, or all of them:"),
      code("Try a contribution on your machine", `
git fetch origin pull/12/head:pr-12
git switch pr-12

git config set --append remote.origin.fetch '+refs/pull/*/head:refs/remotes/origin/pr/*'
git fetch origin
git switch --detach origin/pr/12`),
      text("These names can only be read. To add something to the work, push to the branch of the contributor, if they allow it."),
      text("Be careful with foreign code. Read the change before you run its build or tests, for they may do anything with your rights."),
      heading("Rules for important branches"),
      text("A site can check rules at every push and merge. On GitHub, they are called rulesets, and older projects use branch protection. The most useful ones:"),
      list(
        "Require a pull request with one or two approvals.",
        "Require status checks: the tests must have passed.",
        "Block force pushes and deletions. In a new ruleset, both are on.",
        "Require signed commits, or a linear history without merge commits.",
        "Block files that are too large or have certain endings or paths.",
      ),
      text("Some files have a meaning for the site: `README.md` is shown on the first page, `CONTRIBUTING.md` is offered to people who open a pull request, and `CODEOWNERS` names who must review which paths."),
      text("In an organisation, give rights to teams and not to single persons. If somebody leaves, one change is enough. The audit log shows who changed settings."),
      text("If a project moves to another owner, the site redirects old addresses, also for clone and fetch. Still, change the address in your clones."),
      heading("Webhooks: the site calls you"),
      text("A webhook sends an HTTP request to your address when something happens, for example at a push. Everybody on the internet can send requests to this address. So the site signs each one with a secret that you both know. The header `X-Hub-Signature-256` contains `sha256=` and the HMAC of the body, a kind of checksum that only the holder of the secret can calculate."),
      code("hook.py: check first, then read", `
import hashlib, hmac, json, os
from http.server import BaseHTTPRequestHandler, HTTPServer

SECRET = os.environ["HOOK_SECRET"].encode()
seen = set()

def genuine(body: bytes, header: str) -> bool:
    expected = "sha256=" + hmac.new(SECRET, body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected.encode(), header.encode())

class Hook(BaseHTTPRequestHandler):
    def do_POST(self):
        size = int(self.headers.get("Content-Length", 0))
        if size > 1_000_000:
            return self.answer(413)
        body = self.rfile.read(size)
        if not genuine(body, self.headers.get("X-Hub-Signature-256", "")):
            return self.answer(401)
        delivery = self.headers.get("X-GitHub-Delivery", "")
        if delivery not in seen:
            seen.add(delivery)
            event = json.loads(body)
            if event.get("ref") == "refs/heads/main":
                print("new work on main:", event["after"][:7], flush=True)
        self.answer(204)

    def answer(self, code):
        self.send_response(code)
        self.end_headers()

if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8099), Hook).serve_forever()`),
      text("In the test, a correct request got 204, one with a wrong secret 401, and the repeated delivery was accepted but not processed again. Four points deserve attention:"),
      list(
        "Calculate over the raw bytes, before JSON is read. The same data written differently has another checksum.",
        "Compare with `compare_digest`. It takes the same time for every wrong value, so an attacker learns nothing from the duration.",
        "The branch is in `ref` with its full name `refs/heads/main`.",
        "A delivery can come twice. Remember its number, and answer quickly. Do slow work later.",
      ),
      heading("Scripts against the API"),
      text("The site also has a web interface for programs. For GitHub, 60 requests per hour are allowed without login and 5,000 with a personal token. The answer headers `x-ratelimit-remaining` and `x-ratelimit-reset` tell how many are left, and when the count starts again. After an answer 403 or 429, wait until then instead of trying again at once."),
      text("Two typical uses are a comment on an issue and a commit status. A status belongs to a commit id and has a state such as `success` or `failure`, a short text, an address with details, and a `context` that names the check. Rules for branches can then demand it."),
      text("Give a token the smallest rights, only for the repositories it needs, and an end date. In build jobs, use the short-lived token that the service provides."),
    ],
    check: {
      question: "Why does a normal `git fetch` not bring the pull requests of a repository?",
      options: ["They are stored in a separate database without commits", "They need a token with write access", "The default refspec asks only for names under `refs/heads/`", "They exist only in the fork"],
      answer: 2,
      why: "The refs are there, under `refs/pull/`. Add a second fetch line, and they come too.",
    },
  },
  {
    slug: "git-your-own-server",
    title: "Your own Git server",
    summary: "Set up a small Git server over SSH with one user, lock it down, and know what HTTP and the other ways offer.",
    level: "advanced",
    minutes: 12,
    body: [
      text("For a few people you need no big platform. A Linux machine with SSH and Git is enough. All commands of this lesson were run in a container."),
      heading("A repository without files"),
      text("On a server nobody edits, so the repository is bare: only the content of `.git`, in a folder that by habit ends in `.git`. If you push to a normal repository, Git refuses to change the branch that is checked out there."),
      code("Create an empty one, or copy an existing one", `
git init --bare -b main /srv/git/tram.git
git clone --bare tram tram.git        # then copy the folder to the server`),
      heading("One user for everybody"),
      text("Each person could have an own account on the server. It is easier with a single system user `git`. Everybody logs in as `git`, but each with an own key. The names in the commits come from the person's own settings, not from this user."),
      code("On the server, as root", `
adduser --disabled-password git
mkdir -p /srv/git && chown git /srv/git
su git -c 'umask 077; mkdir -p ~/.ssh; touch ~/.ssh/authorized_keys'`),
      text("Each person makes a key pair with `ssh-keygen -t ed25519` and sends you the file with the ending `.pub`. The other file is secret and never leaves the laptop. Add one line per key:"),
      code("~git/.ssh/authorized_keys", `
restrict ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... mina laptop`),
      text("The word `restrict` switches off tunnels and terminals for this key. The comment at the end tells you later which line to delete when a laptop is lost. If the rights of the folder or file are too open, SSH ignores the keys without a message to the user: use 700 for `.ssh` and 600 for the file."),
      code("The first push over SSH", `
$ git clone git@tramhost:/srv/git/tram.git
warning: You appear to have cloned an empty repository.
$ git push
To tramhost:/srv/git/tram.git
 * [new branch]      main -> main`),
      heading("Take away the shell"),
      text("At this point, everybody with a key can run any command on the server: `ssh git@tramhost whoami` answers `git`. Give the user the special shell that knows only Git:"),
      code("Only Git commands from now on", `
$ which git-shell >> /etc/shells          # as root
$ chsh -s "$(which git-shell)" git
$ ssh git@tramhost whoami                 # as a normal person
fatal: unrecognized command 'whoami'
$ git ls-remote
119a912954025799a39a8af04ea4ab7b14ca8e60	HEAD
119a912954025799a39a8af04ea4ab7b14ca8e60	refs/heads/main`),
      text("Pushing and fetching still work, because they only start two programs on the server, `git-receive-pack` and `git-upload-pack`."),
      text("You can allow small commands of your own. Put executable files into the folder `git-shell-commands` in the home of the user `git`. A script `list` that shows the repositories is then called with `ssh git@tramhost list`."),
      note("This server knows one right: everybody with a key may do everything in every repository. For rights per project or branch, use a small platform such as Gitea or GitLab, or a tool for access rules on top of SSH."),
      heading("Settings for the server side"),
      code("Inside the bare repository", `
git config set receive.denyNonFastForwards true
git config set receive.denyDeletes true
git config set transfer.fsckObjects true`),
      text("The first two forbid rewriting and deleting. The third checks each incoming object, so that damaged or strange data does not get in."),
      text("Two users on the server who share a repository through a group need `git init --bare --shared`, which makes new files writable for the group. If Git says that it detected dubious ownership, the folder belongs to somebody else. This is a protection, because settings and hooks of a foreign repository could run programs. If you trust it, add exactly this path to `safe.directory`."),
      heading("The other ways to reach a repository"),
      list(
        "Local path: `git clone /srv/git/tram.git`. It is fast, as files are linked instead of copied. On a shared network drive it is slow, and everybody can delete everything. With `file://` in front, Git uses the normal transfer and makes a clean copy.",
        "HTTPS: goes through every firewall and is good for reading without a login. Git brings a program, `git http-backend`, that a web server starts for each request.",
        "The `git://` protocol on port 9418: quick, but without login and encryption. Nobody can be sure that the data is genuine. New projects should not use it.",
        "Dumb HTTP: a web server hands out the files as they are. It cannot push and is hardly used any more.",
      ),
      text("In the test with `git http-backend`, reading worked at once. A push got the answer 403 until the web server passed on the name of a logged-in user. So the login is the task of the web server, and Git only asks: is there a name?"),
      code("Two safety rules of the simple servers", `
$ git ls-remote git://127.0.0.1:9555/tiny.git
fatal: remote error: access denied or repository not exported: /tiny.git
$ touch tiny.git/git-daemon-export-ok     # on the server
$ git ls-remote git://127.0.0.1:9555/tiny.git
45e6bb4d5c887f50fff037764868adf9f3f5fa34	HEAD`),
      text("Without this empty marker file, neither the daemon nor `http-backend` shows a repository. So nothing gets public by accident."),
      text("A quick look in the browser is possible with `git instaweb`, if a small web server is installed. It is only for you, not for the internet."),
      heading("Backup and moving"),
      text("A bare repository is only a folder, but do not copy it while somebody pushes. Use Git itself:"),
      code("A mirror has all names, not only branches", `
git clone --mirror git@tramhost:/srv/git/tram.git
git -C tram.git remote update --prune      # every night`),
      text("A mirror also copies mistakes: if a branch is deleted, the next update deletes it there as well. So keep dated bundles in addition. Settings and hooks of the server are not in the mirror. Save them separately."),
      text("To move to another server, push the mirror there with `git push --mirror <new address>`, and let each person run `git remote set-url origin <new address>`."),
    ],
    check: {
      question: "The user `git` has `git-shell` as login shell. What can Mina still do with the own key?",
      options: ["Open a terminal on the server", "Copy files with `scp`", "Nothing until root allows single commands", "Clone, fetch and push"],
      answer: 3,
      why: "Git over SSH only starts the two programs for sending and receiving, and `git-shell` allows them. Other commands are refused.",
    },
  },
  {
    slug: "git-objects-by-hand",
    title: "Objects: build a commit by hand",
    summary: "Store content, trees and commits with Git's low-level commands, and calculate an object id in a few lines of Python.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Under all the comfortable commands lies a very small idea. Git is a store where you put in content and get back a key. In this lesson you make two commits without `git add` and `git commit`."),
      text("The commands for people are called porcelain, those for scripts and for Git itself plumbing. Analogy: the washbasin and the pipes behind the wall."),
      heading("Put something in"),
      code("An empty store gets its first object", `
$ git init lab
$ cd lab
$ printf 'Harbour\\n' | git hash-object -w --stdin
c793148b01f2bfae656371d9e8efb99325e8abbd
$ find .git/objects -type f
.git/objects/c7/93148b01f2bfae656371d9e8efb99325e8abbd
$ git cat-file -p c793148
Harbour
$ git cat-file -t c793148
blob`),
      text("`hash-object` calculates the key, and `-w` also writes the object. The first two characters of the key become a folder, so that no folder gets too full. `cat-file -p` prints the content in a readable form, `-t` the type, and `-s` the size."),
      text("The type blob means just bytes. A blob does not know the name of its file, nor its date. Type the command on your machine, and you get the same key, because the key depends only on the content. Two equal files in a project are stored once."),
      heading("Where the key comes from"),
      text("Git writes a short header in front of the content: the type, a space, the size in bytes, and a zero byte. The SHA-1 checksum of all this is the key. The file on the disk is the same data, compressed with zlib."),
      code("object_id.py: do it without Git", `
import hashlib
import zlib

data = "Harbour\\n".encode()
store = b"blob %d\\0" % len(data) + data
key = hashlib.sha1(store).hexdigest()
print(key)

raw = open(f".git/objects/{key[:2]}/{key[2:]}", "rb").read()
print(zlib.decompress(raw))`),
      code("Its output", `
c793148b01f2bfae656371d9e8efb99325e8abbd
b'blob 8\\x00Harbour\\n'`),
      note("The size counts bytes, not characters. `Zürich` with a line end has 7 characters and 8 bytes, because `ü` needs two in UTF-8. Programs that count characters produce broken objects."),
      text("From this follows Git's protection against damage. If one bit on the disk changes, the content no longer fits its key, and Git notices when it reads the object."),
      heading("A tree gives names"),
      text("A tree is a list with one line for each entry of a folder: mode, type, key and name. Normally Git makes it from the index. You can fill the index by hand, even with content that never was a file:"),
      code("Index, then tree", `
$ git update-index --add --cacheinfo 100644,c793148b01f2bfae656371d9e8efb99325e8abbd,stops.txt
$ git status -s
AD stops.txt
$ git write-tree
9401364463e1c7bc3cd1f5a0f8d47e955d61158e
$ git cat-file -p 9401364
100644 blob c793148b01f2bfae656371d9e8efb99325e8abbd	stops.txt`),
      text("Can you explain the status? `A`: the index has a file that no commit has. `D`: the folder does not have it, so it looks deleted."),
      text("Now a second snapshot: a newer `stops.txt`, a script, and the first tree as a subfolder `old`:"),
      code("A tree inside a tree", `
$ b=$(printf 'Harbour\\nMarket\\n' | git hash-object -w --stdin)
$ git update-index --cacheinfo "100644,$b,stops.txt"
$ echo 'echo go' > run.sh && chmod +x run.sh
$ git update-index --add run.sh
$ git read-tree --prefix=old 9401364
$ git write-tree
37709355a1d0d1284f1c40acd64b95d81080ba38
$ git cat-file -p 3770935
040000 tree 9401364463e1c7bc3cd1f5a0f8d47e955d61158e	old
100755 blob de581c67779bd3d84ccc833c284740e282ce3cf8	run.sh
100644 blob 80e51cd346b05bf84be6a768c4954298d8955a9f	stops.txt`),
      text("Git knows only five modes:"),
      list(
        "`100644`: a normal file. `100755`: a file that can be run.",
        "`120000`: a symbolic link. The blob contains the path it points to.",
        "`040000`: a folder, that is, another tree.",
        "`160000`: a commit of another repository, a submodule.",
      ),
      text("Owners, other rights and empty folders are not stored. To keep an empty folder, people put a small file into it."),
      heading("A commit gives time, person and past"),
      code("Two commits, the second with a parent", `
$ git commit-tree 9401364 -m "First stop"
a73620025e76f4e425e21f5fc30f2fe4c262ef14
$ git commit-tree 3770935 -p a736200 -m "Second snapshot"
c19ab875dccae06d03335169e1c2d34bc4690f3d
$ git cat-file -p c19ab87
tree 37709355a1d0d1284f1c40acd64b95d81080ba38
parent a73620025e76f4e425e21f5fc30f2fe4c262ef14
author Mina Berg <mina@tram.example> 1793007200 +0000
committer Mina Berg <mina@tram.example> 1793007200 +0000

Second snapshot`),
      text("A commit is a small text: one tree, no, one or several parents, two people with times, and a message. Your commit ids will differ from these, because name and time are part of the text. The keys of the blobs and trees will be equal."),
      text("Now you can see why rewriting changes everything after it. If a commit changes, its key changes. The next commit contains this key as its parent, so it changes as well, and so on to the tip."),
      text("You can also see that a commit is a full snapshot and no list of changes. `git show` calculates the differences each time by comparing two trees. This is quick: if the key of a subfolder is the same, its whole content is the same, and Git need not look inside."),
      heading("Give it a name"),
      code("Without a name, nobody finds it", `
$ git log --oneline
fatal: your current branch 'main' does not have any commits yet
$ git update-ref refs/heads/main c19ab875dccae06d03335169e1c2d34bc4690f3d
$ git log --oneline
c19ab87 Second snapshot
a736200 First stop
$ git restore stops.txt old
$ git status -s`),
      text("`update-ref` writes the branch. `git restore` brings the files into the folder. This repository cannot be told from one that was made in the usual way."),
      text("So `git add` is `hash-object -w` plus `update-index`. And `git commit` is `write-tree`, `commit-tree` and `update-ref`."),
      heading("The fourth type: a tag"),
      text("An annotated tag is an object as well. It points to another object, normally a commit, and has its own person, time and message. In names, `v1^{commit}` means the commit behind the tag, and `v1^{tree}` its snapshot."),
      code("Three keys from one name", `
$ git tag -a v1 -m "First release"
$ git rev-parse v1 'v1^{commit}' 'v1^{tree}'
cd2001260c29042c132f3b090cce5b7018bf709b
c19ab875dccae06d03335169e1c2d34bc4690f3d
37709355a1d0d1284f1c40acd64b95d81080ba38`),
      heading("From SHA-1 to SHA-256"),
      text("SHA-1 is old, and researchers can make two different contents with the same key. Git detects the known tricks and refuses such objects. The successor is SHA-256 with keys of 64 characters:"),
      code("The same content, a longer key", `
$ git init --object-format=sha256 new-lab
$ cd new-lab
$ printf 'Harbour\\n' | git hash-object --stdin
8f8d6a6abc5cb7bdef231f6539933fb3c81f9b402213b1e9e8b750e2f8dbf5bb`),
      text("The choice is made once, at the start. A repository with SHA-1 cannot fetch from one with SHA-256. Git 3.0 plans SHA-256 as the default for new repositories, and GitHub has had it as a public preview since December 2026. Scripts should therefore not assume 40 characters."),
    ],
    check: {
      question: "You rename a file of 5 MB without changing it, and commit. How much does the store grow?",
      options: ["By 5 MB, for the new file", "By 10 MB, for the old and the new version", "Not at all", "By a new tree and a new commit, a few hundred bytes"],
      answer: 3,
      why: "The content is the same, so its key and its blob are the same. Only the list of names is new, and the commit that points to it.",
    },
  },
  {
    slug: "git-refs-packs-rescue",
    title: "Refs, packs, housekeeping and rescue",
    summary: "See how Git stores names and packs objects, what automatic maintenance does, and how to find commits without a name.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Objects never change. What moves in a repository are the names. This lesson looks at names, at saving space, and at the time that Git gives you to change your mind."),
      heading("Names are called refs"),
      text("A ref is a name for an object id. The full names show the kinds:"),
      list(
        "`refs/heads/main` is a branch, `refs/tags/v1` a tag, `refs/remotes/origin/main` your bookmark of the server.",
        "`HEAD` is a symbolic ref: it contains the name of another ref.",
      ),
      text("If you type `main`, Git tries several places, tags before branches. If a tag and a branch have the same name, it warns: `refname 'v1' is ambiguous`. Then write the full name."),
      text("Do not write into the files by hand. `git update-ref` checks the id, writes a log entry, and can protect you from surprises: with the expected old value as the last word, it changes nothing if somebody was faster."),
      code("Change only if it still has the old value", `
$ git update-ref refs/heads/main a736200 a736200
fatal: update_ref failed for ref 'refs/heads/main': cannot lock ref 'refs/heads/main':
is at c19ab87... but expected a736200...`),
      text("You may also invent names of your own, such as `refs/snapshots/today`. They keep objects alive, and they do not appear in the list of branches."),
      heading("Files, packed-refs and reftable"),
      text("At first each ref is a small file. When Git tidies up, it writes many into the single file `.git/packed-refs`:"),
      code("A tag with its commit below it", `
$ cat .git/packed-refs
# pack-refs with: peeled fully-peeled sorted
b2ee8298e2caf0d5423d27ca43c17ec6f03c664c refs/heads/main
9efa680777acc708ea04ab95995f1471f856f325 refs/heads/old
4677081e0546969d3fa3ac37851f8f43304bdb5d refs/tags/v1
^b2ee8298e2caf0d5423d27ca43c17ec6f03c664c`),
      text("The line with `^` says which commit the annotated tag above it leads to. If a branch moves later, a new small file appears, and it counts more than the packed line. Scripts that read `.git/refs/...` directly break here. `git rev-parse main` and `git for-each-ref` always work."),
      text("Since Git 2.45 there is a new store, reftable. It keeps all refs in a few binary tables. It is fast with very many names, and changes several at once or none. On Windows and Mac, `Night` and `night` can finally exist side by side."),
      code("Change an existing repository", `
$ git refs migrate --ref-storage-format=reftable
$ git rev-parse --show-ref-format
reftable`),
      text("Before Git 2.98 the option was called `--ref-format`. Git 3.0 plans reftable as the default for new repositories. Check that your editor and other tools can read it before you switch."),
      heading("Packs: many objects in one file"),
      text("Each new object is first a file of its own, called loose. A test: a file of 61 KB gets one more line at the end, and is committed again."),
      code("Two almost equal contents, stored twice", `
$ git cat-file --batch-check='%(objecttype) %(objectsize) %(objectsize:disk)' \\
    --batch-all-objects | grep blob
blob 61560 18719
blob 61574 18739
$ git count-objects -v | grep size:
size: 60`),
      text("Both are complete and compressed. Now Git packs them:"),
      code("One whole, one as a difference", `
$ git gc
$ git verify-pack -v .git/objects/pack/pack-38314cb*.idx | grep blob
bb6252a5d9cd1f72cf03148d6b887160b58b6e28 blob   61574 15546 498
59e3cb2bdd7371123dd5c6c51b95319add613e1a blob   9 20 16044 1 bb6252a5d9cd...`),
      text("The columns are id, type, size, size in the pack, and position. The second line has two more: the older version is only a delta, a small recipe of 9 bytes: \"take bb6252a and leave out the end\". The newest version is stored whole, because it is needed most often. So Git's model is snapshots, but on the disk it saves differences."),
      text("Beside each `.pack` lies an `.idx`, which finds an object quickly, and a `.rev`. A pack with a `.mtimes` file is a cruft pack: it collects objects that no name reaches any more, with the time of their last use."),
      heading("Maintenance happens by itself"),
      text("After some commands, Git checks if tidying is worth it, and does it in the background. Since Git 2.54, `git maintenance run` works with a geometric strategy: it joins small packs again and again and rarely touches the big ones. Older versions ran the complete `git gc` when there were about 6,700 loose objects or more than 50 packs."),
      list(
        "`git gc` still does the full job. You rarely need it.",
        "`git maintenance start` sets up a schedule in the system, hourly, daily and weekly. It also fetches new objects ahead of time, so that your next `git fetch` is quick.",
        "`git count-objects -vH` shows how much space is used.",
      ),
      note("Never delete files in `.git/objects` to save space. Git cannot make them again."),
      heading("How long is lost work kept?"),
      text("A commit is reachable if some name leads to it, directly or through younger commits. The reflog counts as well. For these reasons nothing vanishes at once:"),
      list(
        "Reflog entries stay 90 days, or 30 days if the commit is no longer part of the branch.",
        "After that, unreachable objects are kept for about two weeks more, before a cleaning may delete them.",
      ),
      text("The reflog is private. It is not cloned, and a deleted branch loses its own log. The log of `HEAD` still has the entries of the time when you worked there."),
      heading("The rescue, step by step"),
      steps(
        "Stop, and do not clean anything. Make a copy of the folder if the work is important.",
        "Read `git reflog`, or `git log -g` with full messages. Find the line before the mistake.",
        "If there is no entry, let Git search for objects without a name:",
      ),
      code("The last resort", `
$ git branch -D risky
Deleted branch risky (was 5070695).
$ git fsck --no-progress          # here the logs were deleted, too
dangling commit 507069526193680de2fcad519f88bd92b4bd8129
$ git show -s --format='%h %s' 5070695
5070695 Precious work
$ git branch rescue 5070695`),
      text("`dangling` means: nothing points to it. For a line of lost commits, only the last one is listed, as the others are parents. If the reflog still exists, `git fsck` treats its commits as in use. Then add `--no-reflogs`."),
      text("`git fsck` also checks the whole store. If it reports missing or corrupt objects, fetch them again from a healthy copy of the repository."),
    ],
    check: {
      question: "A colleague deleted a branch with `-D` yesterday, on the own laptop. What is the quickest way to get it back?",
      options: ["Fetch it from the reflog of the server", "Run `git gc`", "Find its last commit in `git reflog` and create a branch there", "It is impossible after `-D`"],
      answer: 2,
      why: "The commits stay for weeks. The log of `HEAD` on this laptop still shows where the colleague was.",
    },
  },
  {
    slug: "git-wire-and-large-repositories",
    title: "On the wire, and very large repositories",
    summary: "Read the conversation between client and server, and download only the part of a large project that you need.",
    level: "advanced",
    minutes: 13,
    body: [
      text("When you fetch, two programs talk. Once you can read their conversation, many error messages become clear. You also see why partial downloads are possible."),
      heading("Two pairs of programs"),
      list(
        "For a fetch or clone, the server runs `git upload-pack`. It sends.",
        "For a push, the server runs `git receive-pack`. It receives.",
      ),
      text("Over SSH, your Git simply starts this program on the other machine. Over HTTPS, the same data goes through requests to `/info/refs`, `/git-upload-pack` and `/git-receive-pack`. So if a proxy blocks one of these paths, reading may work while pushing fails."),
      heading("Listen in"),
      code("Set a variable, and Git tells you all", `
$ GIT_TRACE_PACKET=1 git clone file:///srv/git/tiny.git
clone< version 2
clone< ls-refs=unborn
clone< fetch=shallow wait-for-done
clone< object-format=sha1
clone> command=ls-refs
clone> ref-prefix refs/heads/
clone> ref-prefix refs/tags/
clone> ref-prefix HEAD
clone< 45e6bb4d5c887f50fff037764868adf9f3f5fa34 HEAD symref-target:refs/heads/main
clone< 45e6bb4d5c887f50fff037764868adf9f3f5fa34 refs/heads/main
clone> command=fetch
clone> want 45e6bb4d5c887f50fff037764868adf9f3f5fa34
clone> done
clone< packfile`),
      text("Some lines are left out here. `<` was received, `>` was sent. Read it as a talk:"),
      steps(
        "The server says which version and abilities it has.",
        "The client asks for the names, but only for those it needs. This is new in version 2, the default since Git 2.26. Before, the server always sent all names, and in projects with hundreds of thousands that was slow.",
        "The client says which ids it wants. In a later fetch, it also sends lines with `have`, the commits that it already has.",
        "The server calculates what is missing and sends exactly this as one pack.",
      ),
      text("A push is similar. The most important line has old id, new id and name:"),
      code("The push of a new branch, ids shortened here", `
push> 00000000... 45e6bb4d... refs/heads/main
push< unpack ok
push< ok refs/heads/main`),
      text("Zeros on the left mean that the branch did not exist. Zeros on the right would delete it. These are the same three values that a hook on the server receives."),
      heading("The four characters in front"),
      text("In the raw stream, each piece begins with its length as four hexadecimal digits. The four digits themselves are counted. `0000` has a special meaning: end of this part."),
      code("The first line of an answer", `
001e# service=git-upload-pack`),
      text("Hexadecimal `1e` is 30. The text has 25 characters and a line end, that is 26, and with the four digits 30."),
      text("If somebody's login script on the server prints a greeting, Git reads the first four letters as a length and stops with a confusing error about a bad line length. The cure is to keep the server's login silent."),
      heading("Clone less"),
      text("A normal clone brings the whole history of every file. A test repository with 30 commits and random data shows what the options save. The size is what was on the disk after the clone, including the files of the newest state:"),
      code("Five ways to clone the same project", `
git clone URL                               30 commits   1829 KiB
git clone --depth=1 URL                      1 commit     303 KiB
git clone --filter=blob:none URL            30 commits    321 KiB
git clone --filter=tree:0 URL               30 commits    310 KiB
git clone --filter=blob:none --sparse URL   30 commits     20 KiB`),
      list(
        "Shallow (`--depth=1`): the past is cut off. This is good for a build that runs once. `git log`, `git blame` and `git describe` show too little. `git fetch --unshallow` gets the rest.",
        "Blobless (`--filter=blob:none`): all commits and folders, but old file contents come only when they are needed. This is the best choice for daily work in a large project.",
        "Treeless (`--filter=tree:0`): folders are missing, too. Small at first, but each look into the past asks the server many times.",
      ),
      text("The server must allow filters. The large hosting sites do. On your own, set `uploadpack.allowFilter` to `true`."),
      note("In a blobless clone, a command such as `git blame` or `git log -p` may need the network. On a journey, that is a surprise."),
      text("You can fill the gaps ahead of time. `git backfill`, new in Git 2.49 and still experimental, fetches the missing contents in large batches instead of one by one. In the test, 104 objects were missing before and 0 after. It also takes a range or a path: `git backfill main~100..main`."),
      heading("See less: sparse checkout"),
      text("In a repository with many projects, called a monorepo, you may need only two folders. Sparse checkout leaves the others out of your working folder. They stay in the history."),
      code("Only the folder web, then docs too", `
$ git clone --filter=blob:none --sparse URL tram
$ cd tram
$ ls
README.md
$ git sparse-checkout set web
$ ls
README.md  web
$ git status
You are in a sparse checkout with 38% of tracked files present.
$ git sparse-checkout add docs
$ git sparse-checkout disable`),
      text("You name folders, and files at the top level are always there. A commit still contains the whole project: what you do not see is not deleted. `disable` brings everything back."),
      text("Remember the difference: partial clone saves the download, sparse checkout saves files in the folder. Together they are strongest."),
      heading("More speed for large projects"),
      list(
        "The command `scalar clone URL` comes with Git. It switches on a blobless clone, sparse checkout, background maintenance and other settings for you.",
        "`core.fsmonitor true` starts a small service on Windows and Mac that watches for changed files. So `git status` need not look at each one.",
        "`core.untrackedCache true` remembers folders without new files.",
        "`git commit-graph write --reachable` stores the shape of the history, which speeds up `git log --graph`. Maintenance normally does this for you.",
      ),
      text("Big binary files that change often are not a case for these options. Keep them outside, for example with Git LFS: the repository then has only small text files that name the content."),
    ],
    check: {
      question: "A build server needs the version from `git describe` and clones with `--depth=1`. The command fails. What fits best?",
      options: ["Set `core.fsmonitor`", "Use sparse checkout", "Run `git gc` first", "Clone with `--filter=blob:none` instead, so that all commits and tags are there"],
      answer: 3,
      why: "`describe` walks back to the last tag. It needs commits, but no old file contents. A blobless clone has them and is still small.",
    },
  },
  {
    slug: "git-from-other-systems",
    title: "Bridges and imports from other systems",
    summary: "Use Git in front of a Subversion server, move old projects over with names and tags, and write an importer.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Your team may still use another version control system. There are two different jobs. A bridge lets you work with Git while the old server stays in charge. A migration moves the whole project, and the old server is switched off."),
      heading("One system is in charge"),
      text("All bridges have the same weak spot. A commit gets a new id when it goes to the old server, because the bridge writes a line about its origin into the message. These rules follow for all of them:"),
      list(
        "Decide which system is the true one. People exchange work only there.",
        "Do not give your commits to others through a second Git server before the old server has them. Their ids will still change.",
        "Keep a straight history. Rebase your work, and do not merge.",
        "Never rewrite what the old server already has.",
      ),
      heading("Git in front of Subversion"),
      text("The command `git svn` belongs to Git, but many systems put it into an extra package. In the test server, the main line is `trunk`, and there are folders for branches and tags. The option `-s` stands for this standard layout."),
      code("Clone, look, send", `
$ git svn clone -s file:///srv/svn/tram work --authors-file=users.txt
$ cd work
$ git branch -a
* main
  remotes/origin/night
  remotes/origin/tags/1.0
  remotes/origin/trunk
$ git commit -am "Add Museum"
$ git log --oneline -1
c8a8f08 Add Museum
$ git svn dcommit
Committed r6
$ git log --oneline -1
074897f Add Museum`),
      text("The clone fetches every revision one by one, so a big project can take hours. If the folders have other names, give them with `-T`, `-b` and `-t`. `dcommit` makes one Subversion revision from each of your commits. You see the new id at the end: the message now has a line that begins with `git-svn-id:`."),
      list(
        "`git svn rebase` fetches new revisions and puts your commits on top. Commit or stash your edits first. Use it instead of `git pull`.",
        "`git svn log`, `git svn blame FILE` and `git svn info` answer in the style of Subversion. They work offline and only know what you fetched.",
        "`git svn branch fern` creates a branch on the server, but does not move you there. Then run `git switch -c fern origin/fern`.",
        "`git svn show-ignore >> .git/info/exclude` takes over the ignore rules without a new file in the project. `create-ignore` writes `.gitignore` files instead.",
      ),
      text("If somebody changed the same file before you, `dcommit` is refused:"),
      code("Out of date", `
$ git svn dcommit
ERROR from SVN:
Transaction is out of date: File '/trunk/stops.txt' is out of date`),
      text("Run `git svn rebase`, solve conflicts as usual, and send again."),
      note("If the other person changed a different file, nothing is refused. The server then has a combination that nobody has ever tested. A Git server would have stopped you. So always run `git svn rebase` and your tests before `dcommit`."),
      text("A merge commit arrives in Subversion as one revision with all the changes, like a squash. Git then no longer knows that the branch was merged. Delete the branch afterwards."),
      heading("Mercurial, Perforce and TFVC"),
      list(
        "Mercurial is the closest relative of Git. Its bookmarks are what Git calls branches. A Mercurial branch is something else: its name is stored in each commit for ever. A helper program such as `git-remote-hg` lets Git clone an address that begins with `hg::`. Forced pushes do not remove the old commits there.",
        "Perforce: `git p4` comes with Git and needs the program `p4`. `git p4 clone //depot/tram` gets only the newest state, and `//depot/tram@all` the history. `git p4 rebase` fetches, `git p4 submit` sends one change for each commit, and `submit -n` only shows what would happen. `--detect-branches` looks for branches. Its maker offers the Git Connector for the server. Older texts describe a bridge named Git Fusion.",
        "TFVC is the older system inside Microsoft's Team Foundation Server, now Azure DevOps. The free tool `git-tfs` runs on Windows. `git tfs clone --with-branches` fetches, and `git tfs rcheckin` sends commit by commit. An older tool, `git-tf`, can handle only one branch.",
      ),
      text("These bridges were not run for this course, because they need such servers."),
      heading("Plan a migration"),
      steps(
        "Decide how much history you need. Often the newest state is enough, if the old server stays readable.",
        "Make a list that turns old user names into names with addresses.",
        "Import into a new, empty repository, on a copy or with a user who may only read.",
        "Clean up: real tags, real branches, no huge files. This is the last moment when new ids disturb nobody.",
        "Compare the files of the newest state and of some old tags with the old server.",
        "Set a date, make the old server read-only, import once more, and push.",
      ),
      heading("A clean import from Subversion"),
      code("The list of people, users.txt", `
mina = Mina Berg <mina@tram.example>
jfalk = Jonas Falk <jonas@tram.example>`),
      text("The names on the left come from `svn log -q`. The import stops if a name is missing. For a migration, add `--no-metadata`. Then the line `git-svn-id` is left out, and you can never send anything back."),
      text("After the import, tags and branches are still remote-tracking names. This turns them into real ones:"),
      code("Tags first, then branches", `
git for-each-ref --format='%(refname)' refs/remotes/origin/tags | while read ref; do
  git tag -a "\${ref##*/}" -m "Tag from Subversion" "$ref^"
done
git for-each-ref --format='%(refname:lstrip=3)' refs/remotes/origin |
grep -v -e '^tags/' -e '^trunk$' | while read name; do
  git branch "$name" "refs/remotes/origin/$name"
done
git push server --all
git push server --tags`),
      text("In Subversion, a tag is a copy and so a revision of its own. The `^` takes the commit before it, the state that was copied. Check with `git diff \"$ref\" \"$ref^\"` that this is empty: Subversion allows changes in a tag folder, and then you must keep the commit itself. Old guides copy files inside `.git/refs`. This fails with packed refs and with reftable. A name such as `night@42` comes from a branch that was deleted or created again. Look at it, and delete it if it is not needed."),
      heading("The other imports"),
      list(
        "Mercurial: the script `hg-fast-export.sh -r ../old-repo -A authors.txt`, started in a new Git repository. Lines in the list look like `\"bob\"=\"Bob Lee <bob@tram.example>\"`. Run `git checkout` at the end, since no files appear by themselves.",
        "Perforce: `git p4 clone --detect-branches //depot/tram@all`, then remove the lines that begin with `[git-p4:` from the messages.",
        "TFVC: Azure DevOps can import one branch with at most 180 days of history and 1 GB. For more, use `git-tfs`.",
      ),
      text("To change messages in all commits, use `git filter-repo --message-callback`. Old guides use `git filter-branch --msg-filter`."),
      heading("Your own importer"),
      text("Perhaps the \"old system\" is a folder with dated copies: `2024-03-01`, `2024-06-15`, `2025-01-20`. For such cases there is `git fast-import`. It reads a simple stream of text and writes the objects itself."),
      code("to_git.py", `
"""Turn dated snapshot folders into a stream for git fast-import."""
import sys
from datetime import datetime, timezone
from pathlib import Path

out = sys.stdout.buffer            # bytes, not text: sizes must be exact

def data(raw: bytes):
    out.write(b"data %d\\n" % len(raw) + raw + b"\\n")

folders = sorted(p for p in Path(sys.argv[1]).iterdir() if p.is_dir())
for mark, folder in enumerate(folders, start=1):
    day = datetime.strptime(folder.name, "%Y-%m-%d").replace(hour=12, tzinfo=timezone.utc)
    out.write(b"commit refs/heads/main\\n")
    out.write(b"mark :%d\\n" % mark)
    out.write(b"committer Mina Berg <mina@tram.example> %d +0000\\n" % day.timestamp())
    data(f"Import snapshot of {folder.name}\\n".encode())
    if mark > 1:
        out.write(b"from :%d\\n" % (mark - 1))
    out.write(b"deleteall\\n")      # forget the old file list, then list all files
    for file in sorted(p for p in folder.rglob("*") if p.is_file()):
        mode = b"100755" if file.stat().st_mode & 0o100 else b"100644"
        name = file.relative_to(folder).as_posix().encode()
        out.write(b"M " + mode + b" inline " + name + b"\\n")
        data(file.read_bytes())`),
      list(
        "`mark` gives a commit a number, and `from` names the parent by this number.",
        "`data` is followed by the size in bytes and then the content. Counting characters breaks at the first `ü`.",
        "`deleteall` empties the file list. Without it, files that are missing in a newer copy would stay.",
        "Lines must end with LF, on Windows too. Writing bytes takes care of that.",
      ),
      code("Run it", `
$ git init tram
$ python3 to_git.py snaps | git -C tram fast-import --quiet --export-marks=marks
$ cd tram
$ git log --format='%h %ad %s' --date=short
cdeb622 2025-01-20 Import snapshot of 2025-01-20
0993c6d 2024-06-15 Import snapshot of 2024-06-15
6fe79d4 2024-03-01 Import snapshot of 2024-03-01
$ git switch -f main`),
      text("The importer only writes objects and names. Until the last command, the folder is empty and the status shows every file as deleted. The file `marks` lists each number with its commit id, so that you can check the result or continue later."),
    ],
    check: {
      question: "Why do the ids of your commits change when you run `git svn dcommit`?",
      options: ["Subversion calculates the ids with another checksum", "The bridge adds a line to each message, and the id depends on the message", "The commits are joined into one", "Git removes your name from them"],
      answer: 1,
      why: "A changed message gives a changed commit. That is why nobody should build on your commits before they are sent.",
    },
  },
  {
    slug: "git-in-scripts-and-programs",
    title: "Git in scripts, tools and programs",
    summary: "Steer Git with environment variables, find out what it does, read its output safely, and use it from Python and Java.",
    level: "advanced",
    minutes: 13,
    body: [
      text("So far you typed the commands. Now a build script, an editor or a program of your own does it. A program cannot guess and cannot answer questions. So it needs stable output, clear settings and a way to see faults."),
      heading("Variables: settings for one run"),
      text("An environment variable is a named value that a process hands on to the programs it starts. In front of a command, it counts for this command only. Many Git variables win over the settings in the configuration."),
      code("A robot as author, a person as committer", `
$ GIT_AUTHOR_NAME="Tram Bot" GIT_AUTHOR_EMAIL=bot@tram.example \\
  GIT_AUTHOR_DATE="2026-10-01 12:00 +0200" \\
  git commit -q --allow-empty -m "Nightly import"
$ git log -1 --format=fuller
Author:     Tram Bot <bot@tram.example>
AuthorDate: Thu Oct 1 12:00:00 2026 +0200
Commit:     Mina Berg <mina@tram.example>
CommitDate: Thu Dec 24 17:24:11 2026 +0000`),
      text("The same three words exist with `GIT_COMMITTER_`. If all six are fixed, the same content gives the same commit id. That is useful in tests."),
      list(
        "`GIT_EDITOR` names the editor, `GIT_SEQUENCE_EDITOR` the one for the list of an interactive rebase. `GIT_EDITOR=true` accepts every prepared text.",
        "`GIT_PAGER=cat` switches off paging by the page. So does `git --no-pager log`.",
        "`GIT_TERMINAL_PROMPT=0` makes Git fail instead of waiting for a password that nobody will type. `GIT_ASKPASS` names a program that answers instead.",
        "`GIT_CONFIG_NOSYSTEM=1` ignores the settings of the machine. `GIT_CONFIG_GLOBAL` names another file for the personal ones.",
        "`GIT_SSH_COMMAND=\"ssh -i ~/.ssh/deploy\"` chooses the SSH call. The older `GIT_SSH` takes only the name of a program, without options.",
        "`GIT_REFLOG_ACTION=nightly` writes this word into the reflog. Later you see which script moved a branch: `6f9889b HEAD@{0}: nightly: By script`.",
      ),
      note("`GIT_SSL_NO_VERIFY` switches off the check of the server's certificate. Then somebody on the way can read your token and change your code. Install the missing certificate instead, with the setting `http.sslCAInfo`."),
      heading("Where is the repository?"),
      text("Without further information, Git looks for `.git` in the present folder, then in the one above, and so on. `git -C /srv/tram status` works as if you had gone to that folder first. This is the best form for scripts."),
      text("`GIT_DIR` and `GIT_WORK_TREE` name the two places directly. `GIT_CEILING_DIRECTORIES` stops the search at a folder, for example before a slow network drive."),
      note("Git sets `GIT_DIR` for the hooks it starts. If your hook works in a second repository, the commands there may hit the first one. Run `unset GIT_DIR` before you change over."),
      heading("A snapshot that disturbs nobody"),
      text("`GIT_INDEX_FILE` chooses another staging area. With it, a script can save the present state of all files, and your real index and your branch do not notice it:"),
      code("Save everything under an own name", `
$ export GIT_INDEX_FILE=/tmp/snapshot-index
$ git read-tree HEAD
$ git add -A
$ tree=$(git write-tree)
$ unset GIT_INDEX_FILE
$ git update-ref refs/snapshots/today $(git commit-tree $tree -p HEAD -m "Snapshot")
$ git show --stat --format=%s refs/snapshots/today
Snapshot

 new.txt   | 1 +
 stops.txt | 1 +`),
      text("In the same way, `GIT_OBJECT_DIRECTORY` moves the object store, and `GIT_ALTERNATE_OBJECT_DIRECTORIES` names further stores to read from. `git clone --reference` builds on this, so that several clones share objects. If the shared store is deleted, all of them are broken."),
      heading("Which files does a pattern mean?"),
      text("A pattern after a command is called a pathspec. It looks like a line of `.gitignore`, but it has other rules: here `*` also crosses folders. Quote it, or the shell replaces it first."),
      code("The same star, three meanings", `
$ git ls-files '*.txt'             # docs/z.txt and stops.txt, at any depth
$ git ls-files ':(glob)*.txt'      # only stops.txt: the star stays in one folder
$ git ls-files ':(literal)*.txt'   # only a file that is really named *.txt`),
      text("`':!docs'` leaves a folder out, and `:(icase)` ignores upper and lower case. If a script gets file names from outside, set `GIT_LITERAL_PATHSPECS=1`. Then no character has a special meaning."),
      heading("See what Git does"),
      code("Which commands hide behind the alias last?", `
$ GIT_TRACE=1 git last
17:24:11.998287 git.c:405      trace: alias expansion: last => log -1 '--format=%s'
17:24:12.000032 git.c:463      trace: built-in: git log -1 '--format=%s'
Nightly import`),
      text("The value `1` prints to the error output. A full path such as `/tmp/git.log` appends to this file. The family has a member for each question:"),
      list(
        "`GIT_TRACE_SETUP`: which repository and folder did Git choose?",
        "`GIT_TRACE_PERFORMANCE`: how long did each part take?",
        "`GIT_TRACE_PACKET`: what do client and server say? `GIT_TRACE_CURL` shows the HTTP layer. It hides login headers by default, but still read the text before you post it anywhere.",
        "`GIT_TRACE2_EVENT`: the same knowledge as JSON lines, for programs.",
      ),
      text("If a slow connection hangs, `GIT_HTTP_LOW_SPEED_LIMIT` (bytes per second) and `GIT_HTTP_LOW_SPEED_TIME` (seconds) end it."),
      heading("Output for programs"),
      text("The normal output is for people. It may change with a new version, with the language and with your settings. Use the forms that promise to stay the same:"),
      list(
        "`git status --porcelain=v2 --branch` for the state, `git rev-parse HEAD` for an id, `git for-each-ref --format=...` for names.",
        "`-z` ends each entry with a zero byte. Without it, Git writes a name with `ä` or a tab in quotes and codes, such as `\"tab\\t\\303\\244.txt\"`.",
        "Exit codes: `git diff --quiet` gives 1 if there are changes. `git show-ref --verify --quiet refs/heads/main` gives 0 if the branch exists.",
        "`GIT_OPTIONAL_LOCKS=0` for tools that ask for the status in the background. They then do not block a commit at the same moment.",
      ),
      code("ask.py: call Git from Python", `
import os
import subprocess

def git(folder, *words):
    env = {**os.environ, "LC_ALL": "C", "GIT_TERMINAL_PROMPT": "0"}
    done = subprocess.run(["git", "-C", folder, *words], env=env,
                          capture_output=True, timeout=60)
    if done.returncode != 0:
        raise RuntimeError(done.stderr.decode(errors="replace").strip())
    return done.stdout.decode(errors="surrogateescape")

for entry in git("tram", "status", "--porcelain", "-z").split("\\0"):
    if entry:
        print("state", repr(entry[:2]), "file", repr(entry[3:]))`),
      code("Its output", `
state ' M' file 'stops.txt'
state '??' file 'tab\\tä.txt'`),
      text("The words go to Git as a list, without a shell, so a strange file name cannot start a second command. A branch name from outside could still begin with `-` and be read as an option. Check it with `git check-ref-format --branch`, or write `--end-of-options` before it. For a renamed file, `-z` prints a second entry with the old name. A complete reader must expect that."),
      heading("A library instead of the command"),
      list(
        "The command: has every function and behaves as you know it. Each call starts a process, and you must read text.",
        "libgit2: written in C, with covers for many languages, such as pygit2 (Python), LibGit2Sharp (.NET) and Rugged (Ruby). It is quick for many small questions. In C, each function returns an error code below 0 if it fails, and you must free what you got. It can also keep objects in a store of your own, for example a database. Hooks and new functions of Git are often missing.",
        "JGit: written in Java. Version 8 needs Java 25, and version 7.7 runs on Java 21.",
      ),
      code("pygit2: a commit without any working folder", `
import pygit2

repo = pygit2.Repository("tram")
head = repo.head.peel(pygit2.Commit)
blob = repo.create_blob("from Python\\n".encode())
builder = repo.TreeBuilder(head.tree)
builder.insert("note.txt", blob, pygit2.enums.FileMode.BLOB)
who = pygit2.Signature("Tram Bot", "bot@tram.example")
repo.create_commit("refs/heads/bot", who, who, "Add note\\n", builder.write(), [head.id])`),
      text("You know these steps already: blob, tree, commit, name."),
      code("JGit: Maven artifact org.eclipse.jgit:org.eclipse.jgit", `
try (Git git = Git.open(new File("tram"))) {
    for (var commit : git.log().setMaxCount(2).call()) {
        System.out.println(commit.abbreviate(7).name() + " " + commit.getShortMessage());
    }
    ObjectId tree = git.getRepository().resolve("HEAD^{tree}");
    System.out.println("clean: " + git.status().call().isClean());
}`),
      text("The class `Git` has the comfortable commands: set options, then `call()`. The class `Repository` below it gives you refs and objects. Faults arrive as exceptions."),
      heading("Tools around the command line"),
      list(
        "`gitk --all` draws the history, and `git gui` helps to stage single lines. Both belong to the Git project, often in an extra package.",
        "Editors such as VS Code, IntelliJ, Visual Studio and Eclipse have Git built in. GitHub Desktop shows only the most common steps. All work on the same repository, so you can switch at any time.",
        "Bash: load `git-completion.bash` and `git-prompt.sh` from Git's `contrib/completion`. The Tab key then completes commands and branch names.",
        "Zsh has its own completion and `vcs_info` for the prompt. PowerShell has the module posh-git.",
      ),
      code("~/.bashrc: branch and state in the prompt", `
. ~/git-prompt.sh
GIT_PS1_SHOWDIRTYSTATE=1
GIT_PS1_SHOWUNTRACKEDFILES=1
PS1='\\w$(__git_ps1 " (%s)")\\$ '`),
      text("With a changed and an untracked file, it shows `(main *%)`. A `+` stands for staged changes."),
    ],
    check: {
      question: "A script reads `git status` and breaks as soon as a file has an `ä` in its name. What is the best repair?",
      options: ["Forbid such file names", "Set `GIT_PAGER=cat`", "Use `git status --porcelain -z` and split at the zero bytes", "Remove the quotes with `sed`"],
      answer: 2,
      why: "`-z` prints names as they are, and the porcelain form does not change. A sed command would still leave the codes for the letters.",
    },
  },
];
