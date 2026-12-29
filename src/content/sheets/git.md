The words in `<angle brackets>` are for you to fill in, without the brackets. The commands work with Git 2.23 and later.

## What Git is

Git is a version control system. It remembers every saved state of your project, so you can go back, see who changed what, and work on the same files with others.

| | Git | GitHub |
| What it is | A program | A website that keeps Git repositories |
| Where it works | On your computer, also without internet | On a server |
| What you do there | Commits, branches, history | Share the code, pull requests, reviews, issues |
| Others like it | Mercurial, Subversion | GitLab, Bitbucket |

::: flow | Git is distributed: everybody has the whole project with its whole history. If the server is lost, every full copy can replace it.
a 1,0 db GitHub
b 0,1 person Mina
c 1,1 person Omar
d 2,1 person Lea
a > b
a > c
a > d
:::

## The four places

::: flow | A change moves from left to right. Pull and switch bring it back.
a 0,0 box Working folder
b 1,0 box Staging area
c 2,0 strong Your repository
d 3,0 db GitHub
a > b : add
b > c : commit
c > d : push
d ..> a : pull
:::

~ Working folder :: The files that you see and edit
~ Staging area :: The changes that you have chosen for the next commit
~ Your repository :: All commits, in the hidden folder `.git` on your computer
~ GitHub :: A copy on a server, for your team. In Git, its usual name is `origin`

## Install and set up

git --version :: Is Git there? If not, get it from https://git-scm.com. GitHub Desktop, https://desktop.github.com, is a program with windows and buttons
git config --global user.name "Your Name" :: Your name in every commit
git config --global user.email "you@example.com" :: Your address in every commit. Use the one that GitHub knows
git config --global init.defaultBranch main :: Call the first branch `main`
git config --global alias.st status :: A short name: now `git st` works
git config --global core.editor "code --wait" :: Write messages in VS Code. Without `--wait`, Git does not wait until you have finished
git config --global core.excludesFile ~/.gitignore_global :: A list of files that Git should ignore in all your projects
git config --list --show-origin :: All settings, and the file in which each one stands
git config user.name :: Only this one setting
git config user.email "you@work.example" :: Without `--global`: only for this project

~ `.git/config` :: Settings of this project
~ `~/.gitconfig` :: Your settings for all projects
~ `.gitignore` :: Files that this project does not save, such as `target/`, `*.log` or `.env`

## Start

git init :: Make the present folder a repository
git clone <url> :: Get a repository from a server, with its whole history
git clone <url> <folder> :: The same, into a folder with another name

```text A project with Git
my-project/
  .git/          the history, made by Git. Do not touch it
  .gitignore     the files that Git leaves alone
  README.md      what the project is and how to start it
  src/           your code
```

## Save changes

git status :: What has changed, and what is chosen for the next commit. Use it all the time
git add <file> :: Choose a file for the next commit
git add . :: Choose everything in this folder and below it
git add -p :: Choose piece by piece. `y` is yes, `n` is no
git commit -m "Add login page" :: Save what you have chosen
git commit :: The same, but write the message in your editor
git commit -am "Fix typo" :: Choose and save all changes in files that Git knows. New files are left out
git mv <old> <new> :: Rename or move a file
git rm <file> :: Delete a file, and choose the deletion
git rm -r <folder> :: The same for a whole folder
git rm --cached <file> :: Git forgets the file, but it stays on your disk

## See what has changed

git diff :: Changes that you have not chosen yet
git diff <file> :: The same, but only for one file
git diff --staged :: Changes that you have chosen
git diff HEAD :: Both together
git diff <commit> <commit> :: Between two commits
git diff <commit> <file> :: One file, since that commit
git diff main...feature :: What `feature` has changed since it left `main`. Three points
git diff <commit> --stat :: Only a summary: which files, how many lines

## Read the history

git log --oneline :: One line for each commit
git log --graph --oneline --all :: All branches as a drawing
git log main..feature :: Commits that are on `feature`, but not on `main`. Two points
git log --follow <file> :: Everything about one file, also from before it was renamed
git log --stat -M :: With the changed files. `-M` finds renamed ones
git log -G "discount" :: Commits that added or removed a line with this text
git log --author="Mina" --since="2 weeks ago" :: Commits of one person, from the last two weeks
git show <commit> :: One commit with its changes
git blame <file> :: Who changed each line last, and in which commit

### Names for a commit

| Name | Means |
| `3e887ab` | The beginning of the commit's number |
| `main` | The last commit of a branch |
| `origin/main` | The last commit of the branch on the server, as far as you know |
| `v1.0` | A tag |
| `HEAD` | Where you are now |
| `HEAD^`, `HEAD~1` | One commit before |
| `HEAD~3` | Three commits before |

## Branches

git branch :: Your branches. A `*` stands in front of the present one
git branch --sort=-committerdate :: The branch with the newest commit first
git branch <name> :: Create a branch, but stay where you are
git switch <name> :: Go to another branch. Older form: `git checkout <name>`
git switch -c <name> :: Create a branch and go there. Older form: `git checkout -b <name>`
git switch - :: Back to the branch before
git branch -m <new-name> :: Another name for the present branch
git branch -d <name> :: Delete a branch that has been merged
git branch -D <name> :: Delete it anyway. Its commits may be lost

## Bring two branches together

If only `feature` has new commits, Git has little to do. It moves `main` forward. This is a fast-forward.

::: graph | Fast-forward, before: main has nothing new since the branches parted.
a 0,0 A
b 1,0 B "main"
c 2,0 C
d 3,0 D "feature"
a > b
b > c
c > d
:::

::: graph | Fast-forward, after: main now points to D as well. No new commit was needed.
a 0,0 A
b 1,0 B
c 2,0 C
d 3,0 D* "main, feature"
a > b
b > c
c > d
:::

Often, both branches have gone on since they parted. You have three ways to join them.

::: graph | Before: main has C, and feature has D and E.
a 0,1 A
b 1,1 B
c 2,1 C "main"
d 2,0 D
e 3,0 E "feature"
a > b
b > c
b > d
d > e
:::

::: graph | Merge: one new commit M has two parents. Nothing old changes.
a 0,1 A
b 1,1 B
c 2,1 C
d 2,0 D
e 3,0 E "feature"
m 4,1 M* "main"
a > b
b > c
b > d
d > e
c > m
e > m
:::

::: graph | Rebase: D and E are written again behind C. They are new commits with new numbers.
a 0,0 A
b 1,0 B
c 2,0 C "main"
d 3.3,0 D2*
e 4.3,0 E2* "feature"
a > b
b > c
c > d
d > e
:::

::: graph | Squash: all work of the branch becomes one normal commit on main.
a 0,1 A
b 1,1 B
c 2,1 C
s 3,1 D+E* "main"
d 2,0 D~
e 3,0 E~ "feature"
a > b
b > c
c > s
b .. d
d .. e
:::

```bash Merge
git switch main
git merge feature
```
```bash Rebase
git switch feature
git rebase main
```
```bash Squash
git switch main
git merge --squash feature
git commit -m "Add login page"
```
```bash Fast-forward: main has nothing new
git switch main
git merge --ff-only feature
```

git cherry-pick <commit> :: Copy one commit onto the present branch
git merge --abort :: Stop a merge and go back. Also `git rebase --abort`

### When both changed the same lines

1. `git status` names the files with a conflict.
2. Open each file. Git has put both versions between `<<<<<<<`, `=======` and `>>>>>>>`. In a merge, the upper part is your present branch, and the lower part is what comes in.
3. Write what is right, and remove the three marks.
4. `git add <file>`, then `git commit` after a merge, or `git rebase --continue` after a rebase.
5. Run your tests. Git joins lines, but it does not know whether the program still works.

```text The file with the conflict, in a merge
<<<<<<< HEAD
price = 10
=======
price = 12
>>>>>>> feature
```
```text After you have decided
price = 12
```

> Do not rebase commits that others already use. Their history then no longer fits yours.

## Work with GitHub

git remote -v :: The servers that this repository knows
git remote add origin <url> :: Connect it with a server
git remote rename <old> <new> :: Give a server another short name
git remote remove <name> :: Forget a server. Nothing on the server changes
git fetch :: Get what is new, but change nothing in your branches. Look at it with `git log ..origin/main`
git pull :: Get what is new, and merge it into your branch. It is `git fetch` and `git merge` in one
git pull origin main :: The same, but say from which server and which branch
git config --global pull.rebase false :: If you and the server both have new commits, `git pull` stops and asks what to do. This setting means: merge
git pull --rebase :: Get what is new, and put your commits behind it
git push -u origin <branch> :: Send a new branch. `-u` remembers the place, so later `git push` is enough
git push :: Send your new commits
git push --force-with-lease :: Overwrite the branch on the server, for example after a rebase. It refuses if somebody else has sent something
git push origin --delete <branch> :: Delete a branch on the server
git tag -a v1.0 -m "First release" :: Mark the present commit as a version
git tag v1.0 :: The same without a message, only a name
git tag :: All tags
git push origin v1.0 :: Send one tag. A normal `git push` does not send tags
git push --tags :: Send all tags
git fetch --prune :: Also forget branches that were deleted on the server

### From an idea to main

::: flow | The usual way in a team. If something is wrong, you fix it and push again. Tests run by themselves when the pull request is open.
a 0,0 box New branch
b 1,0 box Commit and push
c 2,0 box Open a pull request
d 2,1 box Review and tests
e 1,1 strong Merge into main
f 0,1 box Delete the branch
a > b
b > c
c > d
d > e
e > f
d ..> b : fix
:::

```bash The same in commands
git clone https://github.com/team/shop.git
cd shop
git switch -c feature/payment
# write the code, and test it
git add .
git commit -m "Add payment page"
git push -u origin feature/payment
# now open the pull request on GitHub
```
```bash After it was merged
git switch main
git pull
git branch -d feature/payment
```

When you review a pull request, ask:

- Does it do what it should, and do the tests show that?
- Does it look like the rest of the code, with clear names?
- Is something in it twice, or not needed at all?
- Is there a password or a key in it?

~ Pull request :: You ask the team to look at your branch and to take it into `main`
~ Fork :: Your own copy of a repository in which you may not write
~ Issue :: A bug or a wish, with its discussion. `Fixes #12` in a pull request closes issue 12 when it is merged
~ Actions :: Programs that GitHub runs for you, for example your tests. They stand in `.github/workflows`

## Put work aside for a moment

git stash :: Put all your changes away, and get a clean folder
git stash -u :: Also new files that Git does not know yet
git stash list :: What you have put away
git stash pop :: Bring the newest one back
git stash apply :: Bring it back, but also keep it in the list
git stash drop :: Throw the newest one away

## Undo

::: flow | First ask where the change is.
a 0,1 xor Where is it?
b 1,0 box Not chosen yet
c 1,1 box Chosen with add
d 1,2 box In a commit
e 2,0 strong git restore
f 2,1 strong restore --staged
g 2,2 xor Already pushed?
h 3,1 strong git reset
i 3,2 strong git revert
a > b
a > c
a > d
b > e
c > f
d > g
g > h : no
g > i : yes
:::

git restore <file> :: Throw away changes that you have not chosen. They are gone. Older form: `git checkout <file>`
git restore --staged <file> :: Take a file out of the next commit, but keep the change. Older form: `git reset <file>`
git restore --staged --worktree <file> :: Both: the file looks as in the last commit
git restore --source <commit> <file> :: Get an old version of one file
git commit --amend :: Repair the last commit: its message, or add a forgotten file. Only before you push
git revert <commit> :: A new commit that does the opposite. The safe way for a commit that others already have
git clean -n :: Show which unknown files would be deleted
git clean -fd :: Delete them, with folders. There is no undo

### Three kinds of reset

::: graph | Before: main stands on C.
a 0,0 A
b 1,0 B
c 2,0 C* "main"
a > b
b > c
:::

::: graph | After git reset HEAD~1: main stands on B again. C is no longer in the history.
a 0,0 A
b 1,0 B* "main"
c 2,0 C~
a > b
b .. c
:::

What happens to the changes that were in C?

| Command | Your files | The next commit | Good for |
| `git reset --soft HEAD~1` | keep the changes | they are still chosen | Write the last commit again |
| `git reset HEAD~1` | keep the changes | they are no longer chosen | Choose again, for example for two commits |
| `git reset --hard HEAD~1` | the changes are gone | empty | Throw the last commit away |

> `--hard` also deletes changes that you have not saved in a commit, and Git cannot bring those back. A lost commit you can still find with `git reflog`.

::: graph | Revert: nothing is taken away. A new commit does the opposite of C, so A, B and C stay.
a 0,0 A
b 1,0 B
c 2,0 C
d 3,0 undo_C* "main"
a > b
b > c
c > d
:::

### Tidy up before you share

git rebase -i HEAD~5 :: The last five commits open as a list. `fixup` joins a commit with the one above it, `reword` changes a message, and you may move the lines

### Find something that seems lost

```bash Git remembers where you were for about 90 days
git reflog
# 3e887ab HEAD@{0}: reset: moving to HEAD~2
# 91c0f2d HEAD@{1}: commit: Add login page

git switch -c rescued 91c0f2d
```

## Find the commit that broke something

```bash Git asks, you answer, and it halves the rest each time
git bisect start
git bisect bad             # now it is broken
git bisect good v1.0       # then it was fine
# test, and say: git bisect good, or git bisect bad
git bisect reset           # finished, back to normal
```

## Avoid

- Passwords and keys in a commit. Deleting them later does not help, because they stay in the history. Change the password at once.
- `git push --force` on a branch that others use. Take `--force-with-lease`, and only on your own branch.
- One commit with everything. Small commits are easier to read and to undo.
- "Fix" as a message. Say what changes and why.
- `git reset --hard` without a look at `git status` first.

## Questions in interviews

~ What is Git? :: A distributed version control system. It tracks changes, and everybody has the whole history
~ Git or GitHub? :: Git is the program. GitHub is a website that keeps Git repositories and helps teams to work on them
~ What is the staging area for? :: You choose what goes into the next commit, so one commit can hold one idea, even if you changed more
~ `git add` or `git commit`? :: `add` chooses changes. `commit` saves what was chosen in the history
~ `git fetch` or `git pull`? :: `fetch` only gets what is new. `pull` gets it and joins it with your branch
~ What is a merge conflict? :: Both branches changed the same lines, so Git cannot decide. You choose, then `git add` and `git commit`
~ Merge or rebase? :: Merge keeps both lines of work and joins them with a new commit. Rebase writes your commits again behind the others, so the history is one straight line
~ Reset or revert? :: `reset` moves your branch back, for commits that only you have. `revert` adds an opposite commit, for commits that others have
~ What is a pull request? :: You ask the team to review your branch and to take it into `main`
~ What does `git stash` do? :: It puts unfinished changes away, so that you can do something else first
~ How do you find a lost commit? :: `git reflog` shows where you were. Then make a branch at that commit
