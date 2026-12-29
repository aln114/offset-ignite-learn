import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const gitDetail: Lesson[] = [
  {
    slug: "finding-causes-in-history",
    title: "Finding causes in history",
    summary: "Choose commits precisely, find who changed a line and when, hunt a fault automatically, and repeat solutions.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A good history answers questions that no document answers."),
      heading("Name what you want"),
      list(
        "`HEAD~2` two steps back, `HEAD^2` the second parent of a merge, `main@{yesterday}`, `:/login` the last with this word.",
        "`main..feature`: in feature and not in main. `main...feature`: in one but not both.",
      ),
      code("Precise questions", `
git log --oneline --graph --all
git log -S'maxRetries' -p              # when did this text appear or vanish?
git log -L :transfer:Bank.java         # one function (needs *.java diff=java in .gitattributes)
git log --since='2 weeks ago' --author=asha -- src/
git shortlog -sn
git blame -w -C -L 40,60 Bank.java     # ignores spaces, follows moved lines`),
      heading("The search by halves"),
      code("Which commit broke it?", `
git bisect start
git bisect bad
git bisect good v1.4
git bisect run ./test.sh       # 0 is good, 1 to 127 is bad, 125 means skip
git bisect reset`),
      text("A thousand commits need about ten steps. This only works if each commit can be built."),
      heading("Pieces of files"),
      text("`git add -p` asks for each block: `y`, `n`, `s` splits, `e` lets you edit. `git stash -p`, `git restore -p` and `git reset -p` work alike. `git stash -u` takes new files too, `git stash branch fix` makes a branch from it. `git clean -nd` shows what would be deleted, and `-fd` does it for good."),
      heading("Difficult merges"),
      list(
        "`git checkout --conflict=diff3 file` also shows the common origin.",
        "`git checkout --ours file` or `--theirs file` takes one side. In a rebase, the names are swapped.",
        "`git merge -Xignore-space-change`, `git merge --abort`.",
        "`git config rerere.enabled true`: Git remembers your solution and uses it next time.",
        "Undo a pushed merge: `git revert -m 1 COMMIT`. If you want it back later, revert the revert.",
        "`git merge -s ours old` records a merge without taking anything.",
      ),
      note("`git reflog` lists where HEAD has been. Nearly everything committed in the last weeks can be found there."),
    ],
    check: {
      question: "500 commits lie between good and bad. About how many tests does bisect need?",
      options: ["500", "250", "9", "2"],
      answer: 2,
      why: "Each test halves the rest: 2 to the power of 9 is 512.",
    },
  },
  {
    slug: "git-behind-the-scenes-and-servers",
    title: "Behind the scenes and on servers",
    summary: "Store objects by hand, read refspecs, run your own server, and work with patches, submodules and other systems.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Under the friendly commands lies a small store of objects, and it can be used directly."),
      heading("By hand"),
      code("A commit without git commit", `
blob=$(echo 'hello' | git hash-object -w --stdin)
git update-index --add --cacheinfo 100644 "$blob" hello.txt
tree=$(git write-tree)
commit=$(echo 'first' | git commit-tree "$tree")
git update-ref refs/heads/main "$commit"
git cat-file -p "$commit"`),
      text("Similar objects are packed together and stored as differences. `git gc` does this, and `git verify-pack -v` shows large ones. A large file stays in history after deletion. `git filter-repo --path big.zip --invert-paths` rewrites everything, so all others must clone again. If it was a password, change it first."),
      heading("Which branch goes where"),
      text("A refspec in `.git/config` says `+refs/heads/*:refs/remotes/origin/*`: source on the left, target on the right, plus for \"also when not forward\". `git push origin :old` or `--delete old` removes a branch there."),
      text("Transfer: over HTTPS or SSH, both sides tell what they have, and only missing objects are packed."),
      heading("Your own server"),
      list(
        "A bare repository, `git init --bare shop.git`, has no working files.",
        "By SSH: users with keys and the shell `git-shell`. By HTTPS: a program behind a web server. For reading without login: a daemon.",
        "GitLab, Gitea and others add web pages, rights, reviews and pipelines.",
        "Hooks on the server, `pre-receive`, `update`, `post-receive`, can enforce rules. On your computer: `pre-commit`, `commit-msg`, `pre-push`. Local ones can be skipped.",
      ),
      heading("Settings for files"),
      text("`.gitattributes`: `* text=auto eol=lf` line ends, `*.png binary`, `*.docx diff=word` with a converting program, `export-ignore`, and filters that change content when storing. `core.autocrlf` is the older way."),
      heading("Other ways to work together"),
      list(
        "By mail: `git format-patch -3`, `git send-email`, and `git am` at the receiver.",
        "`git bundle create all.bundle main` puts everything into one file for a stick.",
        "Submodules: a link to a commit in another repository. `git clone --recurse-submodules`, `git submodule update --remote`. Commit there first, then here.",
        "`git worktree add ../fix main` gives a second folder with another branch.",
        "`git replace` puts another object in place of one, for example to join an old history.",
        "Signing: `git tag -s`, `git commit -S`, `git tag -v`, with GPG or SSH keys.",
        "`git credential` helpers keep logins in the system's safe place.",
      ),
      heading("Coming from elsewhere"),
      text("`git svn clone -s address` works with Subversion as a server: `git svn rebase` fetches, `git svn dcommit` sends. Keep that history straight. For a final move, make a list of authors, import with a tool such as `git svn` or `git fast-import`, turn old tags into real ones, check, and make the old system read-only."),
      heading("Hosted projects"),
      text("Fork, clone, branch, push, pull request. Keep `upstream` as a second remote. Protect the main branch: reviews and checks required. Tokens have few rights and an end. Programs can listen through webhooks or call an API. In your own programs, use the command line, or a library such as JGit."),
      note("`git config --global alias.last 'log -1 HEAD'` makes your own short commands."),
    ],
    check: {
      question: "You deleted a 2 GB file and committed. Why is the repository still large?",
      options: ["Git is slow", "The file is still in earlier commits", "The remote is wrong", "`git gc` is forbidden"],
      answer: 1,
      why: "History keeps everything. Only rewriting it removes the file.",
    },
  },
  {
    slug: "filters-protocols-and-other-systems",
    title: "Filters, protocols and other version systems",
    summary: "Change files on their way in and out, see how Git talks to servers, and move old projects from other systems.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Most people never need this. The person who moves an old project to Git needs all of it."),
      heading("Attributes and filters"),
      text("`.gitattributes` gives settings to paths."),
      code(".gitattributes", `
*.sh        text eol=lf
*.png       binary
*.docx      diff=word
secrets.yml filter=hide
dist/       export-ignore
config.xml  merge=ours`),
      list(
        "`diff=word` with `git config diff.word.textconv docx2txt` shows text differences of Word files.",
        "A filter has two directions. `clean` works when a file is staged, `smudge` when it is checked out. Large File Storage is made like this: the repository keeps a small note, and the content lies elsewhere.",
        "`ident` puts the blob's hash in place of `$Id$`.",
        "`merge=ours` needs `git config merge.ours.driver true` and keeps your version in a merge.",
      ),
      heading("How Git talks"),
      list(
        "Local folder: quick, and only as safe as the disk.",
        "SSH: login with keys, for reading and writing. No anonymous readers.",
        "HTTPS: works through firewalls, for both. The \"smart\" form talks with a program on the server. The old \"dumb\" form only read files.",
        "`git://`: quick, without login or encryption. Hardly used today.",
      ),
      text("In a fetch, the server lists its references. Your side says what it wants and what it has, and the server sends one pack with the difference. `GIT_TRACE_PACKET=1 git fetch` shows the talk."),
      text("A refspec says which names belong together: `+refs/heads/*:refs/remotes/origin/*`. `+` allows moves that are not forward. `git push origin main:release` pushes to another name, and `git push origin --delete old` removes it."),
      heading("Your own small server"),
      code("A bare repository over SSH", `
sudo useradd -m -s "$(command -v git-shell)" git
sudo -u git git init --bare /home/git/shop.git
git remote add origin git@server:shop.git`),
      text("A bare repository has no working files. `git-shell` allows only Git commands. `receive.denyNonFastForwards true` forbids rewriting. Server hooks: `pre-receive` sees the whole push, `update` each branch, `post-receive` runs afterwards, for example to start a build. GitWeb is a simple page for looking. Gitea and GitLab offer much more."),
      heading("Working by mail and on big projects"),
      text("`git format-patch origin/main` writes one file for each commit, `git am` applies them with author and message, and `git send-email` sends them. The Linux kernel works this way: helpers look after parts and pass good changes upwards to one person. `git commit -s` adds \"Signed-off-by\"."),
      text("`git rerere` remembers how you solved a conflict. `git shortlog` lists changes by author. `.mailmap` joins two addresses of the same person. `git replace` puts one object in place of another without changing history."),
      heading("Coming from other systems"),
      code("From Subversion", `
git svn clone https://svn.example.com/shop --stdlayout --authors-file=users.txt shop
git svn rebase          # get new revisions
git svn dcommit         # send yours, one revision for each commit`),
      text("Keep the history straight when you still work with Subversion, because it does not know merges as Git does. For a full move, turn the tags from remote branches into real tags, then push everything."),
      list(
        "Mercurial: very similar to Git. Tools such as `hg-fast-export` convert. Its branches are written into the commits, and its bookmarks are like Git branches.",
        "Perforce: `git p4 clone //depot/shop@all`.",
        "Team Foundation Server: `git-tfs`, or use the Git support of its successor.",
        "Anything else: write a stream for `git fast-import`. It is plain text with blobs, commits and marks.",
      ),
      text("Before the move, map user names to addresses, leave out large binaries, and try it once with a copy."),
      heading("Git inside programs"),
      text("JGit for Java, libgit2 with covers for many languages, or call the command itself. In scripts, use the stable plumbing commands such as `rev-parse`, `for-each-ref` and `status --porcelain`, not the output made for people."),
      note("Prompts can show the branch: `posh-git` for PowerShell, `git-prompt.sh` for Bash and Zsh."),
    ],
    check: {
      question: "What does `clean` do in a filter?",
      options: ["Deletes files that are not tracked", "Changes the content when a file is staged", "Changes the content at checkout", "Removes old commits"],
      answer: 1,
      why: "`smudge` is the other direction. `git clean` is a different thing.",
    },
  },
  {
    slug: "searching-and-shaping-history",
    title: "Search and shape the history",
    summary: "Find when a line appeared, commit half a file, understand two dots and three, and choose a way of working together.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Git remembers everything. These commands help you to ask it."),
      heading("Find something"),
      code("Four questions", `
git grep -n "retryCount"                  # where is it now?
git log -S"retryCount" --oneline          # which commits added or removed it?
git log -G"retry.*=" --oneline            # which changed a line that fits this pattern?
git log -L :pay:src/Payment.java          # one function (needs *.java diff=java in .gitattributes)`),
      text("`git blame -w -C file` shows who wrote each line. `-w` ignores spaces, and `-C` finds lines that were moved from other files."),
      heading("Two dots and three"),
      list(
        "`git log main..feature`: commits that are in `feature` but not in `main`.",
        "`git log main...feature`: commits in one of them, but not in both.",
        "`git diff main...feature`: what `feature` changed since it left `main`. A pull request shows this.",
        "`HEAD^2` is the second parent of a merge, and `HEAD~2` the grandparent.",
      ),
      heading("Commit part of a file"),
      text("`git add -p` shows each change and asks: `y` yes, `n` no, `s` split it, `e` edit it. So a repair and a new feature in the same file become two commits. `git stash -p` and `git restore -p` ask in the same way."),
      heading("Ways to merge"),
      list(
        "Fast-forward: the branch only moves. No new commit.",
        "Three-way: compares both sides with their common ancestor. If there are several ancestors, Git first merges those.",
        "Octopus: several branches at once, only without conflicts.",
        "`-X ours` prefers your side in conflicts only. `-s ours` throws away the other side completely.",
        "Subtree: puts another project into a folder of yours.",
      ),
      text("`git checkout --conflict=diff3 file` also shows the original between the two sides, which makes many conflicts clear."),
      heading("Undo a merge"),
      text("`git revert -m 1 <merge>` takes back what the merge brought. Git now thinks that these commits are already in. If you want them later, revert the revert first."),
      heading("Ways of working"),
      list(
        "Central: everybody pushes to one branch. For small groups.",
        "Integration manager: each has an own public copy, and one person takes in changes. This is the fork and pull request.",
        "Leader and helpers: helpers collect changes for their area, the leader takes from them. For very large projects.",
      ),
      text("Commit messages: a line up to about 50 letters as a command (\"Add retry\"), an empty line, then the reason."),
      heading("Rewrite everything"),
      text("To remove a file from the whole history, use `git filter-repo --invert-paths --path secrets.txt`. The older `filter-branch` is slow and full of traps. All commits get new names, so everybody must clone again. A leaked password must be changed in any case."),
      heading("Passwords"),
      text("`git config --global credential.helper` with `osxkeychain`, `manager` on Windows, or `cache --timeout=900` remembers your login. `store` writes it to disk in clear text."),
    ],
    check: {
      question: "What does `git log -S\"limit\"` show?",
      options: ["Files that contain `limit`", "Commits in which the number of times `limit` occurs changed", "Commit messages with `limit`", "The last change of a line"],
      answer: 1,
      why: "It is the way to find when something came or went. For messages use `--grep`.",
    },
  },
];
