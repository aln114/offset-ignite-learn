import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { gitBasics, gitMore } from "./more/git";
import { gitDetail } from "./detail/git";

export const git: Track = {
  id: "git",
  title: "Git",
  description: "Understand what Git stores, so that merging, undoing and sharing stop being guesswork.",
  lessons: [
    ...gitBasics,
    {
      slug: "what-git-stores",
      title: "What Git stores",
      summary: "See commits, branches and the staging area for what they are, and most Git commands start to make sense.",
      level: "beginner",
      minutes: 7,
      body: [
        text("Many people learn Git as a list of commands to repeat. It is easier to learn the small model underneath and work out the commands from it."),
        heading("A commit is a snapshot"),
        text("A commit records the state of every tracked file, plus a message, an author and a link to the commit before it. Its id is a hash of all that content. Change anything, even the message, and you have a different commit with a different id."),
        heading("A branch is a name"),
        text("A branch is a label that points at one commit. When you commit, the label moves forward. Creating a branch copies no files, so it is instant. `HEAD` is Git's word for where you are now, which is normally a branch."),
        heading("Three places for your changes"),
        list(
          "The working directory holds the files you edit.",
          "The staging area holds what will go into the next commit.",
          "The repository holds the commits.",
        ),
        code("From edit to commit", `
git status              # what changed, and where it is
git diff                # edits that are not staged yet
git add Price.java      # stage one file
git diff --staged       # exactly what the next commit will contain
git commit -m "Round prices to whole cents"`),
        text("The staging area lets you split your work. If you fixed a bug and also renamed a class, stage and commit them separately. `git add -p` goes further and asks about each part of a file."),
        code("Reading the history", `
git log --oneline --graph --all   # every branch as a small drawing
git show HEAD                     # the latest commit and its changes
git blame Price.java              # who last changed each line, and in which commit`),
        note("Reading `git diff --staged` before each commit takes a few seconds. It is the easiest way to catch a leftover debug line or a password."),
      ],
      check: {
        question: "What happens when you create a new branch?",
        options: ["Git copies all files into a new folder", "Git creates a new name that points at a commit", "Git uploads the project to the server", "Git creates an empty commit"],
        answer: 1,
        why: "A branch is only a label for a commit. Nothing is copied, whatever the size of the project.",
      },
    },
    {
      slug: "merge-rebase-and-conflicts",
      title: "Merge, rebase and conflicts",
      summary: "Combine two lines of work, choose between merging and rebasing, and solve a conflict calmly.",
      level: "beginner",
      minutes: 8,
      body: [
        text("You start a branch on Monday. By Wednesday, `main` has moved on. There are two ways to bring the work together."),
        heading("Merge keeps both histories"),
        text("A merge creates a commit with two parents. Nothing that existed is changed. If `main` has not moved at all, Git simply moves the label forward, which is called a fast-forward."),
        code("Bring main into your branch", `
git switch discount-codes
git merge main`),
        heading("Rebase rewrites yours"),
        text("A rebase takes your commits and applies them again on top of the latest `main`. The history becomes one straight line. The commits look the same, but they are new ones with new ids."),
        code("Replay your branch on top of main", `
git switch discount-codes
git rebase main`),
        text("That leads to the one rule to remember: do not rebase commits that other people have built on. Their copies still have the old ids, and the same work will turn up twice."),
        heading("Solving a conflict"),
        text("A conflict means that both sides changed the same lines, and Git will not guess which is right. It marks the place in the file."),
        code("Price.java during a merge", `
<<<<<<< HEAD
    static final int DISCOUNT = 10;
=======
    static final int DISCOUNT = 15;
>>>>>>> main`),
        steps(
          "Find out why each side made its change. The answer may be neither version.",
          "Edit the file to what it should be, and remove the three marker lines.",
          "Run the tests. A file without markers can still be wrong.",
          "Stage it with `git add`, then run `git merge --continue` or `git rebase --continue`.",
        ),
        text("If you lose track, `git merge --abort` or `git rebase --abort` takes you back to where you started."),
        note("During a rebase the sides are swapped. `HEAD` is the branch you are moving onto, and the other part is your own commit."),
      ],
      check: {
        question: "When is a rebase a bad idea?",
        options: ["When your branch has more than one commit", "When colleagues have already based work on those commits", "When `main` has moved", "When there are no conflicts"],
        answer: 1,
        why: "A rebase replaces the commits with new ones. Anyone who built on the old ones is left with a history that no longer matches.",
      },
    },
    {
      slug: "undoing-mistakes",
      title: "Undoing mistakes",
      summary: "Pick the right command to undo an edit, a commit or a push, and recover work that seems to be gone.",
      level: "beginner",
      minutes: 8,
      body: [
        text("The right command depends on how far the mistake has travelled. Ask first: is it only in my files, is it committed, or has it been pushed?"),
        heading("Not committed yet"),
        code("Files and staging", `
git restore --staged Price.java   # unstage it, and keep the edit
git restore Price.java            # throw the edit away`),
        text("Be careful with the second one. Git never stored that edit, so it cannot bring it back."),
        heading("Committed, not pushed"),
        code("Changing your own commits", `
git commit --amend -m "Round prices to whole cents"   # replace the last commit
git reset --soft HEAD~1    # undo the commit, keep the changes staged
git reset HEAD~1           # undo the commit, keep the changes unstaged
git reset --hard HEAD~1    # undo the commit and delete the changes`),
        heading("Already pushed"),
        text("Others may have your commit, so do not remove it from a shared branch. Add a new commit that does the opposite."),
        code("Safe on a shared branch", `
git revert --no-edit HEAD`),
        heading("When work seems lost"),
        text("Git keeps a private log of every place `HEAD` has been. After a reset that went too far, the old commit is still there. Unreachable commits stay for weeks before Git cleans them up."),
        code("Find it and bring it back", `
git reflog                     # find the entry from before the mistake
git branch rescue "HEAD@{1}"   # give that commit a name again`),
        heading("Finding which commit broke it"),
        text("`git bisect` searches the history by halves. Tell it one good commit and one bad one, and it needs about ten steps for a thousand commits. If a command can detect the fault, Git runs the whole search for you."),
        code("Let a test do the searching", `
git bisect start HEAD v1.4        # bad first, then good
git bisect run ./check.sh         # 0 means good, 1 means bad
git bisect reset`),
        note("If a password or key was pushed, treat it as stolen and replace it straight away. Removing it from the history comes second, because someone may already have copied it."),
      ],
      check: {
        question: "A faulty commit is already on the shared `main` branch. What should you do?",
        options: ["`git reset --hard` and force-push", "`git revert`, then push", "Delete the branch", "`git commit --amend`"],
        answer: 1,
        why: "A revert adds a commit that undoes the change. Nobody's history is rewritten.",
      },
    },
    {
      slug: "working-with-a-team",
      title: "Working with a team",
      summary: "Share work through short branches, small commits and pull requests that a colleague can review properly.",
      level: "beginner",
      minutes: 7,
      body: [
        text("Your copy of a repository is complete. `origin` is the usual name for the shared copy on a server, and `origin/main` is your last known position of its `main` branch. It is only as fresh as your last fetch."),
        code("A normal day", `
git switch main
git pull --ff-only                    # update, and stop if it is not simple
git switch -c discount-codes          # a new branch for one piece of work
git push -u origin discount-codes     # share it, and link the two branches`),
        text("`git fetch` downloads new commits and changes none of your files. `git pull` fetches and then combines straight away. When you want to look first, fetch."),
        heading("Commits worth reading"),
        text("Keep each commit to one idea that builds and passes its tests. Write what the change does in the first line and why in the text below it. The code already shows how."),
        code("A message that helps in a year", `
Reject discount codes after midnight UTC

Codes expired at midnight in the server's time zone, so customers
in Asia could still use them the next morning.`),
        heading("Small pull requests"),
        text("A reviewer can think properly about 200 changed lines. Faced with 2,000, most people skim. Split large work into steps that can each be merged, and hide unfinished features behind a setting."),
        text("Long-lived branches cause the worst conflicts. If yours has lasted more than a few days, bring in `main` often or make the next step smaller."),
        heading("If you must force-push"),
        text("After rebasing your own branch, a normal push is refused, because the server has the old commits."),
        code("The careful version", `
git push --force-with-lease`),
        text("It refuses if someone else has pushed since you last looked. A plain `--force` would delete their work without a word."),
        note("Add build output, IDE folders and local settings to `.gitignore` before the first commit. The file has no effect on anything Git already tracks. For that, use `git rm --cached`."),
      ],
      check: {
        question: "What is the difference between `git fetch` and `git pull`?",
        options: ["None", "Fetch only downloads; pull also combines the result with your branch", "Pull works only on `main`", "Fetch deletes local changes"],
        answer: 1,
        why: "After a fetch, you can compare `main` with `origin/main` before you decide what to do.",
      },
    },
    ...gitMore,
    ...gitDetail,
  ],
  questions: [
    { id: "git-1", question: "What is the difference between merge and rebase?", answer: ["A merge joins two histories with a commit that has two parents, and leaves existing commits alone. A rebase creates your commits again on top of another branch, which gives a straight line and new commit ids.", "A common habit is to rebase your own unshared branch to keep it current, and to merge into the shared one."], followUp: "What goes wrong if you rebase a branch that a colleague is also using?" },
    { id: "git-2", question: "What is the difference between `reset` and `revert`?", answer: ["`reset` moves your branch back to an earlier commit, so later ones drop out of its history. `revert` adds a new commit that undoes an earlier one.", "Use `reset` for local work and `revert` for anything others already have."], followUp: "What do the soft, mixed and hard modes of `reset` each keep?" },
    { id: "git-3", question: "You ran `git reset --hard` and lost a commit. Can you get it back?", answer: ["Usually, yes. Find the old commit in `git reflog` and create a branch there. Unreachable commits stay for weeks by default.", "Edits that were never staged or committed are a different matter. Git never saw them, so look in your editor's local history."], followUp: "Would the reflog on a colleague's computer help you?" },
    { id: "git-4", question: "What does squash and merge do, and when would you avoid it?", answer: ["It combines all commits of a branch into one on the target branch. The history stays short, with one entry for each piece of work.", "You lose the separate steps, so a large change becomes harder to search and to revert in part. Avoid it when the commits were carefully divided."], followUp: "Why can a branch built on top of a squashed branch show strange conflicts?" },
    { id: "git-5", question: "What is `git cherry-pick`, and when is it useful?", answer: ["It applies the change from one commit to your current branch as a new commit. A typical use is bringing an urgent fix from `main` to a release branch.", "The same change then exists twice under different ids. As a daily way to move work between branches, it makes the history hard to follow."], followUp: "How would you record which commit it came from?" },
    { id: "git-6", question: "Compare trunk-based development with long-lived feature branches.", answer: ["In trunk-based development, everyone merges small changes into one main branch at least daily and hides unfinished work behind feature flags. Problems between changes show up early.", "Long-lived branches keep unfinished work apart, but they put off integration, and it gets harder with time. Trunk-based work needs quick, reliable tests."], followUp: "How would you support two released versions at the same time?" },
    { id: "git-7", question: "Someone pushed an API key. What do you do?", answer: ["Revoke the key first and issue a new one. Then check the logs for use you cannot explain. Deleting the file in a new commit does not help, because the key is still in the history.", "Afterwards, clean the history if policy requires it, and add automatic secret scanning so that the next one is stopped before the push."], followUp: "Why is rewriting the history alone not enough?" },
    { id: "git-8", question: "What is `git stash`, and what are its risks?", answer: ["It puts uncommitted changes aside so that you can switch to something else, and `git stash pop` brings them back. New, untracked files are left out unless you add `-u`.", "Stashes are easy to forget and exist only on your computer. For anything longer than an hour, a commit on a branch is safer."], followUp: "What happens to the stash entry if `pop` causes a conflict?" },
  ],
};
