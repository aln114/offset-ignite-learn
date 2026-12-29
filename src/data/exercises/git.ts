import type { ExerciseSet } from "../types";

export const git: ExerciseSet = {
  "finding-causes-in-history": [
    {
      task: "The function `discount` disappeared at some time. Which command finds the commit?",
      answer: "`git log -S'discount(' --oneline`. The top one is usually the removal. `git show` proves it.",
    },
    {
      task: "You ran `git reset --hard HEAD~3` by mistake. Get the commits back.",
      answer: "`git reflog`, find the entry before the reset, `git reset --hard HEAD@{1}`.",
    },
  ],
  "git-behind-the-scenes-and-servers": [
    {
      task: "Explain `git push origin main:release`.",
      answer: "Your branch `main` is sent and becomes the branch `release` on the server.",
    },
    {
      task: "Write a `commit-msg` hook that refuses messages without a ticket number like SHOP-12.",
      answer: "`#!/bin/sh`, then `grep -qE 'SHOP-[0-9]+' \"$1\" || { echo 'ticket number missing' >&2; exit 1; }`. Make it executable.",
    },
    {
      task: "How do you transfer a repository to a computer without network?",
      answer: "`git bundle create shop.bundle --all`, carry the file over, `git clone shop.bundle shop`.",
    },
  ],
  "filters-protocols-and-other-systems": [
    {
      task: "Text files have the wrong line endings on Windows and Linux. What do you put into the repository?",
      answer: "`.gitattributes` with `* text=auto`, and `*.sh text eol=lf` for scripts. Then `git add --renormalize .` and commit.",
    },
    {
      task: "Write a server hook that refuses pushes to `main` that rewrite history.",
      answer: "Save this as `hooks/update` and make it executable.",
      code: `
#!/bin/sh
ref=$1 old=$2 new=$3
zero=$(printf '%s' "$new" | tr '0-9a-f' '0')
[ "$ref" = refs/heads/main ] || exit 0
[ "$old" = "$zero" ] && exit 0
[ "$new" = "$zero" ] && { echo "main cannot be deleted"; exit 1; }
[ "$(git merge-base "$old" "$new")" = "$old" ] || { echo "main can only move forward"; exit 1; }`,
    },
  ],
  "searching-and-shaping-history": [
    {
      task: "Which commits of `login` are not yet in `main`, and which files do they change?",
      answer: "`git log --oneline main..login` and `git diff --stat main...login`.",
    },
    {
      task: "You mixed a spelling repair and a new feature in one file. Make two commits.",
      answer: "`git add -p file`, answer `y` only for the spelling, `git commit -m \"Fix spelling\"`. Then `git add file` and commit the rest.",
    },
  ],
  "what-git-stores": [
    {
      task: "Create a repository, change a file, and see it in all three places with `git diff`, `git add`, `git diff --staged`, `git commit`.",
      answer: "After the change, `git diff` shows it. After `add`, only `git diff --staged` does. After the commit, both are empty.",
    },
    {
      task: "You create the branch `test` and commit on it. What happened to `main`?",
      answer: "Nothing. A branch is only a name for a commit, and only the current one moves on.",
    },
  ],
  "merge-rebase-and-conflicts": [
    {
      task: "Make a conflict on purpose: change the same line in two branches, then merge. What do the marks mean?",
      answer: "Between `<<<<<<<` and `=======` is your version, and up to `>>>>>>>` the other. Write the right text, remove the marks, `git add`, `git commit`.",
    },
    {
      task: "Merge or rebase: your private branch is behind `main`; a branch that three people use?",
      answer: "Rebase is fine for the first. Merge for the second, because rebase replaces commits that others already have.",
    },
  ],
  "undoing-mistakes": [
    {
      task: "Choose the command: wrong file staged; wrong message in the last private commit; a fault already pushed.",
      answer: "`git restore --staged FILE`, `git commit --amend`, `git revert COMMIT`.",
    },
    {
      task: "You deleted a branch that was not merged. How do you get it back?",
      answer: "Find its last commit with `git reflog`, then `git branch rescued COMMIT`.",
    },
  ],
  "working-with-a-team": [
    {
      task: "Improve the commit message \"fixed stuff\".",
      answer: "For example \"Reject orders with a negative amount\", then an empty line and the reason.",
    },
    {
      task: "Your pull request has 1,500 lines: a rename and a new feature. What do you do?",
      answer: "Split it: first the rename without any change in behaviour, then the feature.",
    },
  ],
  "your-first-repository": [
    {
      task: "Write a `.gitignore` for a Java project with Maven and an editor.",
      answer: "`target/`, `*.class`, `.idea/`, `*.iml`, `.env`.",
    },
    {
      task: "Which commands publish an existing folder in a new empty repository?",
      answer: "`git init`, `git add .`, `git commit -m \"Start\"`, `git remote add origin ADDRESS`, `git push -u origin main`.",
    },
  ],
  "tools-for-tidy-history": [
    {
      task: "You are in the middle of something, and an urgent repair comes. Which commands help?",
      answer: "`git stash -u`, switch branch, repair, commit, go back, `git stash pop`.",
    },
    {
      task: "Three private commits \"try\", \"try again\", \"works\" shall become one. How?",
      answer: "`git rebase -i HEAD~3`, and change the second and third to `squash` or `fixup`.",
    },
  ],
  "inside-the-git-folder": [
    {
      task: "Look at the last commit with `git cat-file -p HEAD`, then at its tree. What do you find?",
      answer: "The commit names a tree, a parent, an author and a message. The tree lists files and folders with rights, kind and number.",
    },
    {
      task: "What do `git reset --soft`, `--mixed` and `--hard` change?",
      answer: "Soft: only the branch. Mixed: also the staging area. Hard: also your files, and unsaved changes are lost.",
    },
  ],
};
