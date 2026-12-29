import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const gitBasics: Lesson[] = [
  {
    slug: "your-first-repository",
    title: "Your first repository",
    summary: "Set up Git, create or copy a repository, ignore files, connect a server and mark versions with tags.",
    level: "beginner",
    minutes: 7,
    body: [
      text("Version control remembers every state of your files, who changed them and why. In older systems, the history lived only on a server. With Git, every copy holds the whole history, so most commands need no network."),
      code("Once on each computer", `
git config --global user.name "Asha Rao"
git config --global user.email "asha@example.com"
git config --global init.defaultBranch main
git config --list --show-origin      # every setting, and the file it comes from`),
      text("Settings exist at three levels: the whole system, your user (`--global`) and one repository. The nearest one wins."),
      code("Start new, or copy an existing one", `
git init shop && cd shop
git clone https://github.com/example/shop.git
git clone git@github.com:example/shop.git        # through SSH`),
      text("With HTTPS you sign in with a token, which a credential helper can remember. With SSH, a key on your computer does it, and only the public half goes to the server."),
      heading("What Git should not see"),
      code(".gitignore", `
# a folder
target/
# every log file, except this one
*.log
!important.log
# only at the top level
/local.properties
.env`),
      text("A comment needs its own line here. Behind a pattern, Git would read it as part of the name, and the pattern would match nothing."),
      heading("Remotes"),
      code("Names for other copies", `
git remote -v
git remote add upstream https://github.com/original/shop.git
git fetch upstream
git branch -vv              # which remote branch does each branch follow?
git push origin --delete old-branch`),
      heading("Tags"),
      text("A tag is a name that stays on one commit, usually a release. An annotated tag also stores the author, date and a message. Tags are not pushed unless you ask."),
      code("Mark a release", `
git tag -a v1.4.0 -m "Release 1.4.0"
git push origin v1.4.0
git describe             # the nearest tag, and the distance to it`),
      heading("Look at the past"),
      code("Questions to the history", `
git log -p -3 -- Price.java               # the last three changes to one file
git log --since="2 weeks ago" --author=Asha
git log -S "DISCOUNT" --oneline           # commits that added or removed this text
git log main..discount-codes              # on the branch, but not in main
git log -L :total:Price.java              # the history of one function`),
      text("For Java, the last command needs one line in a file `.gitattributes`: `*.java diff=java`. Without it, Git does not see where an indented method begins, and answers \"no match\"."),
      note("Short names help if you type a command all day: `git config --global alias.st status`. Then `git st` works."),
    ],
    check: {
      question: "You tagged a release, but your colleagues cannot see the tag. Why?",
      options: ["Tags are private", "Tags must be pushed separately", "They need a new clone", "The tag has no message"],
      answer: 1,
      why: "A normal push does not send tags. Push the tag by name.",
    },
  },
];

export const gitMore: Lesson[] = [
  {
    slug: "tools-for-tidy-history",
    title: "Tools for a tidy history",
    summary: "Put work aside, clean up commits before sharing, copy single commits, use hooks and handle large repositories.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Real work is messy. These tools let you share a clear story in the end."),
      heading("Put work aside"),
      code("Stash and worktree", `
git stash push -m "half of the search" -u   # -u includes new files
git stash list
git stash pop                               # bring it back and remove the entry
git worktree add ../hotfix main             # a second folder on another branch`),
      heading("Clean up before sharing"),
      code("Interactive rebase of the last four commits", `
git rebase -i HEAD~4

pick   a1b2c3 Add discount codes
fixup  d4e5f6 Fix typo                 # melt into the one above, drop the message
reword 0718aa Check expiry             # keep, but change the message
drop   9c8b7a Debug output             # leave out`),
      text("Even quicker: `git commit --fixup a1b2c3` while you work, then `git rebase -i --autosquash main`. Do this only with commits that nobody else has."),
      heading("One commit from elsewhere"),
      text("`git cherry-pick a1b2c3` copies one commit onto your branch as a new one. It is handy for bringing a fix to an older release. If you do it all the time, your branches probably live too long."),
      heading("Difficult merges"),
      list(
        "`git config --global merge.conflictStyle zdiff3` also shows the common ancestor inside a conflict.",
        "`git config --global rerere.enabled true` remembers how you solved a conflict and repeats it.",
        "`git merge -Xignore-space-change` ignores changes in spacing.",
        "To undo a merge that was shared: `git revert -m 1 <merge>`. Merging the same branch later brings back nothing unless you revert the revert.",
      ),
      heading("Hooks"),
      text("A hook is a script that Git runs at certain moments. `pre-commit` can format code, and `commit-msg` can check the message. Hooks live in `.git/hooks` and are not copied with a clone, so rules that must hold belong on the server or in the pipeline."),
      heading("Prove who you are"),
      text("Anyone can write any name into a commit. A signature proves it. Set `gpg.format ssh`, `user.signingkey` and `commit.gpgsign true` to sign with your SSH key."),
      heading("Other repositories inside yours"),
      text("A submodule pins another repository at one exact commit. People must run `git submodule update --init` after cloning, and forgetting it causes much confusion. If you can, use a package manager instead."),
      heading("Large things"),
      list(
        "Git keeps every version of a large binary file for ever. Git LFS stores a small pointer and keeps the file elsewhere.",
        "`git clone --filter=blob:none` fetches old contents only when they are needed.",
        "`git filter-repo` removes a file from the whole history. Every id changes, so everyone must clone again.",
      ),
      note("`git clean -nd` lists the untracked files that would be deleted, and `git clean -fd` deletes them. Always look first."),
    ],
    check: {
      question: "Where should a rule be checked that nobody may skip?",
      options: ["In a local `pre-commit` hook", "On the server or in the pipeline", "In the README", "In an alias"],
      answer: 1,
      why: "Local hooks are not copied with a clone and can be switched off.",
    },
  },
  {
    slug: "inside-the-git-folder",
    title: "Inside the .git folder",
    summary: "Open Git's storage and see blobs, trees, commits and references, so that no command remains a mystery.",
    level: "advanced",
    minutes: 8,
    body: [
      text("At its heart, Git is a simple store: you give it content, and it gives you a key. Everything else is built on top."),
      heading("Four kinds of objects"),
      list(
        "Blob: the content of a file, without its name.",
        "Tree: a folder. It lists names, modes and the ids of blobs and other trees.",
        "Commit: one tree, the parent commits, the author and a message.",
        "Tag: an annotated tag with its text.",
      ),
      code("Look for yourself", `
git cat-file -t HEAD              # commit
git cat-file -p HEAD              # its tree, parent, author and message
git cat-file -p 'HEAD^{tree}'     # the files and folders
echo 'hello' | git hash-object --stdin   # the id this content would get`),
      text("The id is a hash of the content. Two identical files are stored once. Nobody can change an old commit without changing its id and all that follow. The hash is SHA-1 by default, and newer repositories can choose SHA-256."),
      heading("References"),
      text("A branch is a small file under `.git/refs/heads` that contains one commit id. `HEAD` normally contains the name of a branch. If it contains a commit id instead, you are in \"detached HEAD\". You can look around safely, but new commits belong to no branch, so create one before you leave."),
      heading("Naming a commit"),
      list(
        "`HEAD~2`: the grandparent, always along the first parent.",
        "`HEAD^2`: the second parent of a merge.",
        "`main@{yesterday}`: where your `main` was then, from the reflog.",
        "`main..topic`: commits in `topic` that are not in `main`.",
        "`main...topic`: commits in either, but not in both.",
      ),
      heading("Three trees and reset"),
      text("Git handles three states: the last commit, the staging area and your files. `reset` moves the branch and then stops at one of three points."),
      steps(
        "`--soft`: move the branch only.",
        "`--mixed`, the default: also set the staging area.",
        "`--hard`: also overwrite your files.",
      ),
      heading("How it stays small"),
      text("New objects are stored one by one and compressed. From time to time, Git packs them into one file and stores similar versions as differences. The pack also travels over the network. `git gc` starts this by hand and removes old objects that nothing refers to. `git fsck --lost-found` lists such orphans, a last chance after an accident."),
      heading("Ways to work together"),
      list(
        "One shared repository: everybody pushes branches to it. Usual in companies.",
        "Forks: you push to your own copy and send a pull request. Usual in open source.",
        "Lieutenants: helpers collect changes for one area, and one person takes from them. Used by very large projects.",
      ),
      note("Running your own server needs little: a bare repository (`git init --bare`) that people reach through SSH. Most teams prefer a platform that adds reviews, permissions and pipelines."),
    ],
    check: {
      question: "What does a branch file contain?",
      options: ["All files of the branch", "The id of one commit", "A list of changes", "The names of the authors"],
      answer: 1,
      why: "A branch is a movable name for one commit, and everything else follows from the parents.",
    },
  },
];
