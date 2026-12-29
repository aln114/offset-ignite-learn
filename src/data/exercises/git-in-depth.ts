import type { ExerciseSet } from "../types";

export const gitInDepth: ExerciseSet = {
  "git-first-hour": [
    {
      task: "You run `git commit -am \"Add timetable\"`, but your colleague does not find the new file `timetable.txt`. Why, and what do you do?",
      answer: "The option `-a` only takes tracked files, and `timetable.txt` was untracked. Run `git add timetable.txt` and commit again. Look at `git status -s` before you commit.",
    },
    {
      task: "Make a repository with one file. Bring it into the state `AM` in `git status -s`. Which steps lead there?",
      answer: "Create the file, run `git add` for it, and edit it once more before any commit. `A` says that the staged file is new, and `M` says that your folder already has a later version.",
      code: `
git init demo
cd demo
echo one > a.txt
git add a.txt
echo two >> a.txt
git status -s`,
    },
    {
      task: "What is lost if you delete the folder `.git`, and what stays?",
      answer: "The files in their present state stay. All commits, branches and local settings of this repository are lost, unless another copy exists somewhere.",
    },
  ],
  "git-read-the-log": [
    {
      task: "Write a command that lists Jonas's commits to `fares.txt` since the start of 1 October 2026, one line each, without merges.",
      answer: "All filters together must fit. Note the time in the date.",
      code: `
git log --oneline --no-merges --author=Jonas --since="2026-10-01 00:00" -- fares.txt`,
    },
    {
      task: "What do `HEAD~2` and `HEAD^2` mean when `HEAD` is a merge commit?",
      answer: "`HEAD~2` is the grandparent along the first parents. `HEAD^2` is the second parent, the tip of the line that was merged in. They are different commits.",
    },
    {
      task: "A line with the price `3.10` has disappeared from the project. How do you find the commit?",
      answer: "`git log -S3.10 --oneline` lists the commits that changed the number of occurrences: the one that brought the line and the one that removed it. Add `-p` to see the change.",
    },
  ],
  "git-branches-by-hand": [
    {
      task: "You made two commits on `main` and then notice that they belong on a new branch `zoo`. Nothing is pushed. How do you repair it?",
      answer: "Give the commits the new name, then move `main` back by two. The commits stay safe on `zoo`. The working folder should be clean before the second command.",
      code: `
git branch zoo
git reset --hard HEAD~2
git switch zoo`,
    },
    {
      task: "Why does Git need the merge base? Think of a line that exists on `main` but not on `night`.",
      answer: "With two versions, nobody can tell whether `main` added the line or `night` deleted it. In the base you can see it. If the base has the line, `night` deleted it, and the merge deletes it too. If not, `main` added it, and it stays.",
    },
    {
      task: "How do you create a branch at a commit from last week, without moving there?",
      answer: "Give the place as a second word: `git branch old-prices 1584e24`. Any commit name works, such as `HEAD~12` or a tag.",
    },
  ],
  "git-remotes-step-by-step": [
    {
      task: "In the practice ground, let Mina and Jonas each commit a different file. Push as Jonas, then as Mina. Solve the refusal in a way that makes no merge commit.",
      answer: "Mina uses `git pull --rebase` and then `git push`. The commit \"Add Museum stop\" gets a new id, because its parent is now the commit of Jonas. The graph is one straight line.",
    },
    {
      task: "What does `git push origin :night` do, and which clearer command does the same?",
      answer: "The source before the colon is empty, so Git puts \"nothing\" into `night` on the server and deletes it. The clearer form is `git push origin --delete night`.",
    },
    {
      task: "You want to fetch from a remote, but never push to it by accident. What helps?",
      answer: "Give the push direction an address that does not exist. A push then fails before anything is sent, and `git remote -v` shows both addresses.",
      code: `
git remote set-url --push origin no-push
git remote -v`,
    },
  ],
  "git-rebase-by-hand": [
    {
      task: "You started `fix` from `release` by mistake. It has two commits and should start from `main`. Which command moves it?",
      answer: "`git rebase --onto main release fix`. Check with `git log --oneline main..fix` that exactly your two commits are listed.",
    },
    {
      task: "After a rebase you find that you solved a conflict wrongly. Nothing is pushed. How do you get the state from before?",
      answer: "`git reset --hard ORIG_HEAD`, as long as no other jump happened since. Otherwise find the entry before \"rebase (start)\" in `git reflog` and reset to it.",
    },
    {
      task: "Play the rewritten branch yourself: two clones, one amends a pushed commit and forces it, the other has a commit on top. What does `git pull --no-rebase` leave behind in the history?",
      answer: "A merge commit, and the changed commit twice, with two ids. If you push this, the commit that was replaced on purpose is back for everybody.",
    },
  ],
  "git-staging-stash-clean": [
    {
      task: "You have staged half of a file and want to test exactly the staged state. Which commands do you use?",
      answer: "Park everything else, test, and take it back:",
      code: `
git stash push --keep-index -u -m "rest"
./run-tests.sh
git stash pop`,
    },
    {
      task: "`git clean -n -d` lists nothing, but the folder `target/` with old build files is there. Why, and how do you delete it?",
      answer: "The folder is ignored, and `clean` leaves ignored files alone. Check with `git clean -n -d -X`, then run it with `-f` instead of `-n`.",
    },
    {
      task: "Write rules that ignore every `.tmp` file, except those in `samples/` at the top level.",
      answer: "`*.tmp` and then `!/samples/*.tmp`. No folder is ignored here, so the exception works. Test it with `git check-ignore -v samples/a.tmp`.",
    },
  ],
  "git-reset-three-places": [
    {
      task: "Draw a table with HEAD, index and file for this case: the last commit has \"a\", you wrote \"b\" and staged it, then wrote \"c\". What do `git restore f` and `git restore --staged f` each leave?",
      answer: "Start: HEAD a, index b, file c. After `git restore f`: a, b, b. After `git restore --staged f` instead: a, a, c.",
    },
    {
      task: "Your branch `test` should be exactly like `main`, and its own commits may go. You are on `test`. Which command, and what do you check first?",
      answer: "`git reset --hard main`. First `git status`, because edits would be lost, and `git log main..test`, to see which commits lose their name.",
    },
    {
      task: "Somebody claims that `git reset HEAD~1` deletes work. Is this true?",
      answer: "No. The branch goes back one commit and the index follows, but the files stay as they are. All changes of the commit are now unstaged edits.",
    },
  ],
  "git-rewrite-history": [
    {
      task: "Three commits stand in this order: \"Add login\", \"Fix typo in login\", \"Add help\". How do you change the list so that the typo disappears from the history?",
      answer: "Leave the first line as `pick`, change the second to `fixup`, and leave the third. The typo fix melts into \"Add login\", and its message is dropped.",
    },
    {
      task: "Your branch has two unrelated changes in one file, in the last commit. Name two ways to split it.",
      answer: "`git reset HEAD~1`, then twice `git add -p` and `git commit`. Or `git history split HEAD`, which asks for each hunk whether it goes into the new first commit.",
    },
    {
      task: "Why is it not enough to delete the video and commit?",
      answer: "The new commit has no video, but the older one still points to it. Every clone downloads the whole history, so everybody still gets the 3 MB.",
    },
  ],
  "git-conflicts-in-depth": [
    {
      task: "In a conflict during `git rebase main`, you want to keep the version of your own commit. Is it `--ours` or `--theirs`?",
      answer: "`--theirs`. During a rebase, Git stands on the new base, so \"ours\" is the base, and your commit is the one that is brought in.",
    },
    {
      task: "Two branches changed the same paragraph, one of them only the line ends. Which merge option do you try, and how do you check the result?",
      answer: "`git merge -Xignore-space-change other`. Then look at `git show --remerge-diff HEAD`, or at `git diff HEAD~1`, and check that the line ends are those you want.",
    },
    {
      task: "Create a conflict on purpose, solve it with rerere switched on, undo the merge and merge again. Which file states does `git status -s` show after the second merge?",
      answer: "`UU fares.ini`. The content is solved, but Git leaves the decision to you, so the file still counts as unmerged until `git add`.",
    },
  ],
  "git-submodules-and-subtrees": [
    {
      task: "A build server clones your project and complains that `icons/` is empty. Name two solutions.",
      answer: "Clone with `--recurse-submodules`, or run `git submodule update --init --recursive` after the clone. Many build services have a setting for this.",
    },
    {
      task: "Why does the superproject store an id and not \"the newest version of main\"?",
      answer: "So that an old commit of your app always gets the icons it was tested with. Taking a newer version is a visible, reviewed commit.",
    },
    {
      task: "Your colleague gets `fatal: remote error: upload-pack: not our ref e6dcf0e...` during a submodule update. What has probably happened?",
      answer: "Somebody committed the new id in the outer project, but did not push the inner commit. Push it from the submodule. `push.recurseSubmodules=check` prevents it.",
    },
  ],
  "git-bundle-replace-worktree": [
    {
      task: "Write the commands for a weekly backup of a whole repository into a file with the date, and for a test that it can be used.",
      answer: "Create it with all names, verify it, and clone it into a trial folder. Only the clone proves that you can restore.",
      code: `
git bundle create "tram-$(date +%F).bundle" --all
git bundle verify "tram-$(date +%F).bundle"
git clone "tram-$(date +%F).bundle" trial`,
    },
    {
      task: "After `git replace`, a colleague who fetches does not see the joined history. Why?",
      answer: "A normal fetch only brings branches and matching tags. The names under `refs/replace/` must be pushed and fetched explicitly, and the colleague also needs the old commits.",
    },
    {
      task: "When is a worktree better than a stash, and when is it not?",
      answer: "Better when the interruption is longer, or when building the program takes time, because your folder stays as it is. For a quick look of two minutes, a stash or a small commit is simpler.",
    },
  ],
  "git-sign-and-log-in": [
    {
      task: "A colleague changes laptops and gets a new key. What do you do so that old and new commits both show as good?",
      answer: "Keep the old line in the allowed signers file, with `valid-before` and the date of the change, and add a second line for the new key. If the old key was stolen, remove it instead.",
    },
    {
      task: "Write a command that lists all commits on `main` that are not good, with id and author.",
      answer: "Print the state for each commit and filter out the good ones.",
      code: `
git log main --format='%G? %h %an' | grep -v '^G'`,
    },
    {
      task: "Why should a helper check the protocol and not only the host name?",
      answer: "If somebody is led to an `http` address of the same host, the token would be sent unprotected and could be read on the way.",
    },
  ],
  "git-settings-and-attributes": [
    {
      task: "On your laptop, a repository uses a wrong address in commits. Which command finds the reason?",
      answer: "`git config get --all --show-scope --show-origin user.email`. It lists each value with its file. The last line wins.",
    },
    {
      task: "A shell script fails on Linux with a message about `\\r`. It was committed on Windows. How do you repair it for good?",
      answer: "Add `*.sh text eol=lf` to `.gitattributes`, run `git add --renormalize .`, and commit both. New copies then always have LF.",
    },
    {
      task: "Name one thing that belongs in `.gitattributes` and one that belongs in your global settings, with the reason.",
      answer: "Line end rules belong to the project, because all copies must agree. Your name, editor and aliases are personal, so they go into the global settings.",
    },
  ],
  "git-hooks-in-depth": [
    {
      task: "Write a `pre-commit` hook that refuses a commit if a staged file contains the text `DO NOT COMMIT`.",
      answer: "Search the index, not the folder. `git grep` finds something with exit code 0, and then the hook must fail.",
      code: `
#!/bin/sh
if git grep --cached -n "DO NOT COMMIT"; then
  echo "pre-commit: remove the marked lines first" >&2
  exit 1
fi`,
    },
    {
      task: "Your team has a `commit-msg` hook, and still bad messages arrive on the server. Give two reasons.",
      answer: "The hook was never installed in some clones, because it is not cloned. Or somebody used `--no-verify`. Check the rule on the server as well.",
    },
    {
      task: "A `post-receive` hook starts a build of ten minutes. What does the person who pushes notice, and what do you change?",
      answer: "The push seems to hang, because Git waits for the hook. Let the hook only put an order into a queue, or notify a build service, and end at once.",
    },
  ],
  "git-patches-and-releases": [
    {
      task: "A friend sends the output of `git diff` in a chat. Why does `git am` fail, and what do you use?",
      answer: "A bare diff has no author, date or message. Check it with `git apply --check file`, apply it with `git apply file`, and make the commit yourself, with `--author` for the friend.",
    },
    {
      task: "What does `v2.0-14-g3f2a1bc-dirty` tell you about a program that somebody reports a fault in?",
      answer: "It was built 14 commits after the tag `v2.0`, from the commit `3f2a1bc`, and with edits that were not committed. So you cannot rebuild exactly this state from the repository.",
    },
    {
      task: "You fixed a bug on `main` and need the fix on the branch `release-1.2` too. Write the steps.",
      answer: "Switch to the release branch, copy the commit with its origin, test it, and set a new tag:",
      code: `
git switch release-1.2
git cherry-pick -x 4eb9090
git tag -a v1.2.1 -m "Release 1.2.1"
git push origin release-1.2 v1.2.1`,
    },
  ],
  "git-hosting-platforms": [
    {
      task: "Your webhook program checks the signature, but every genuine request is refused. The framework hands you the JSON as an object, and you turn it into text again. What is wrong?",
      answer: "The new text differs from the original in spaces or order, so the checksum differs too. Take the raw body before it is parsed.",
    },
    {
      task: "A team lets everybody push directly to `main`. Name three rules that you would switch on first.",
      answer: "Require a pull request with one approval, require the tests to pass, and block force pushes and deletion. More rules can follow when these work.",
    },
    {
      task: "You contributed with a branch, and it was squashed into `main`. Why does `git branch -d park-stop` refuse, and is `-D` safe?",
      answer: "The squash made a new commit, so Git does not see your commits in `main`. Compare first: if `git diff main...park-stop` shows only what is in the squash commit and `main` has its content, `-D` is safe.",
    },
  ],
  "git-your-own-server": [
    {
      task: "A new colleague gets `Permission denied (publickey)`. Name three things to check, in a sensible order.",
      answer: "Is the right public key in `authorized_keys`, as one single line? Does the colleague use this key and the user `git` (`ssh -v git@tramhost` shows it)? Are the rights 700 and 600, and does the file belong to `git`?",
    },
    {
      task: "Why must a push to a repository with visible files be refused for the branch that is checked out?",
      answer: "The branch would move, but the files in the folder would stay. The person working there would see all the pushed changes as if they had undone them.",
    },
    {
      task: "A laptop is stolen. What do you do on the server, and why is one shared user no problem here?",
      answer: "Delete the line of this key from `authorized_keys`. Each person has an own key, so the others are not affected.",
    },
  ],
  "git-objects-by-hand": [
    {
      task: "Calculate with Python the key of an empty file, and check it with `git hash-object`.",
      answer: "The header is `blob 0` and a zero byte, with nothing after it. Every Git user in the world gets the same key.",
      code: `
python3 -c "import hashlib; print(hashlib.sha1(b'blob 0\\0').hexdigest())"
git hash-object --stdin </dev/null`,
    },
    {
      task: "Look at the tree of `HEAD` in a project of yours with `git cat-file -p 'HEAD^{tree}'`. Change one file in a subfolder and commit. Which lines are different now?",
      answer: "Only the line of this subfolder has a new key. All other lines keep theirs, so both snapshots share almost all objects.",
    },
    {
      task: "Why can a commit never contain its own id?",
      answer: "The id is the checksum of the content. If you wrote the id into the content, the content and so the checksum would change again.",
    },
  ],
  "git-refs-packs-rescue": [
    {
      task: "Why does `cat .git/refs/heads/main` sometimes answer \"No such file\", although the branch exists? What do you use in a script?",
      answer: "The ref may be in `packed-refs` or in a reftable. Use `git rev-parse --verify refs/heads/main`.",
    },
    {
      task: "A repository has 3 GB, and `git gc` does not help. What do you check first?",
      answer: "Which objects are large. Sort the output of `git cat-file --batch-check` by size, as in the lesson about rewriting. Big binary files that change often cannot be packed well.",
    },
    {
      task: "Try it: commit, run `git reset --hard HEAD~1`, and then `git fsck`. Why is the lost commit not listed, and how do you see it?",
      answer: "The reflog still knows it, so it counts as in use. `git fsck --no-reflogs` lists it as dangling.",
    },
  ],
  "git-wire-and-large-repositories": [
    {
      task: "Measure with `GIT_TRACE_PACKET=1 git fetch` in one of your projects. Which lines show what you already have?",
      answer: "The lines with `have`. If nothing is new, the talk ends after the list of names, because all wanted ids are present.",
    },
    {
      task: "What is the length field of a line that contains `done` and a line end?",
      answer: "The text has 5 bytes, plus 4 for the field itself, that is 9: `0009done`.",
    },
    {
      task: "In a sparse checkout, you run `git grep price`, and it finds nothing in `api/`. Is the word not there?",
      answer: "You cannot conclude this. `git grep` searches the files in your folder, and `api/` is left out. Search in the commit instead: `git grep price HEAD -- api`. In a partial clone, this may fetch contents.",
    },
  ],
  "git-from-other-systems": [
    {
      task: "An old project has 12 years of history, but people only look back about one year. What do you propose?",
      answer: "Import the newest state as a first commit, whose message says where the old server is. Keep that server readable. The people who sometimes need the past look there, and all others have a small repository.",
    },
    {
      task: "An importer stops with `fatal: Unsupported command: d`. The last line of the file before was `Zürich Süd`, and the stream says `data 11`. What is the fault?",
      answer: "The program counted characters. With the line end there are 11 characters but 13 bytes, because each `ü` has two bytes in UTF-8. The importer takes the rest, `d`, for a command. Encode first, then count.",
    },
    {
      task: "Extend `to_git.py` so that the import also creates a tag for the last snapshot. Which lines are missing?",
      answer: "The command `reset` sets a name to a commit. Write it after the loop:",
      code: `
out.write(b"reset refs/tags/imported\\nfrom :%d\\n\\n" % len(folders))`,
    },
  ],
  "git-in-scripts-and-programs": [
    {
      task: "A nightly job hangs for hours at `git fetch`. The token has expired. What do you set, and what happens then?",
      answer: "`GIT_TERMINAL_PROMPT=0`. Git no longer asks for a password. The command fails at once, and the job can report the fault. For SSH, use `ssh -o BatchMode=yes` in `GIT_SSH_COMMAND`.",
    },
    {
      task: "Git behaves strangely in one folder, as if it used another repository. How do you find out?",
      answer: "Run `GIT_TRACE_SETUP=1 git status` and read `git_dir` and `worktree`. Then look with `env | grep GIT_` whether a variable is still set.",
    },
    {
      task: "Your web service must show the last commit of 5,000 repositories. Command or library?",
      answer: "A library, or one long-running `git cat-file --batch` for each repository, avoids starting thousands of processes. For a rare, special task such as a rebase, call the command.",
    },
  ],
};
