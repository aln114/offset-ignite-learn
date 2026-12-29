import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const bashDetail: Lesson[] = [
  {
    slug: "text-tools-from-a-to-z",
    title: "Text tools from A to Z",
    summary: "Sort, join, compare and format text with small tools, search files with precision, and pack them safely.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Each tool does one thing. Together they answer most questions about files."),
      heading("Pieces"),
      list(
        "`sort -t: -k3,3n` sorts by the third field as a number. `-h` knows 2K and 1G, `-u` removes doubles.",
        "`uniq -c` counts neighbours, so sort first. `uniq -d` shows only doubles.",
        "`cut -d, -f2,4`, `paste a b`, `join a b` (both sorted), `tr 'a-z' 'A-Z'`, `tr -d '\\r'`, `tr -s ' '`.",
        "`comm -13 old new` shows lines only in the second. `diff -u old new` makes a patch.",
        "`head`, `tail -n +2` (all from line 2), `tail -f`, `wc -l`, `nl`, `rev`, `tac`.",
        "`sed -n '5,9p'`, `sed -i.bak 's/old/new/g'`, `sed -E 's/([0-9]+)-([0-9]+)/\\2-\\1/'`.",
        "`awk -F, '$3 > 100 { sum += $3 } END { print sum/NR }'`.",
      ),
      code("The ten most frequent words", `
tr -cs '[:alpha:]' '\\n' < book.txt | tr 'A-Z' 'a-z' | sort | uniq -c | sort -rn | head`),
      heading("For the eye"),
      text("`fold -s -w 60` breaks long lines, `fmt` makes even paragraphs, `column -t` aligns columns, `pr -2` prints two columns with headings, and `aspell check` tests spelling. `printf '%-10s %8.2f\\n' Pen 1.5` gives fixed widths. `groff` sets whole pages and makes manual pages: `groff -man -Tutf8 tool.1`."),
      heading("Finding files"),
      code("Precise search", `
find . -type f -name '*.log' -size +10M -mtime +7 -print
find . \\( -name '*.tmp' -o -name '*~' \\) -delete        # look with -print first
find . -name '*.jpg' -print0 | xargs -0 -P4 -n1 jpegoptim
find src -type f -newer stamp -exec cp -t backup/ {} +`),
      text("`-exec ... {} +` passes many names at once, `\\;` calls once for each. `locate` asks a list that is renewed at night. `grep -rniE 'error|warn' --include='*.log' .` searches inside, `-l` only names, `-v` the rest, `-o` only the hit, and `-A3` three lines after it."),
      heading("Packing"),
      list(
        "`tar czf a.tar.gz dir`, `tar tzf` to look, `tar xzf a.tar.gz -C target`. `J` for xz, `--zstd` for zstd.",
        "`gzip`, `bzip2`, `xz` are for one file, with growing strength and time. `zcat`, `zgrep` read directly.",
        "`zip -r` and `unzip -l` for exchange with Windows.",
        "`sha256sum file` and `sha256sum -c list` check that nothing changed.",
      ),
      heading("Fetch and send"),
      text("`curl -fsSLO address` saves under the name in the address and fails on errors. `wget -c` continues after a break. `scp file host:path`, or `sftp host` with `put` and `get`. `split -b 100M` cuts, and `cat x*` joins."),
    ],
    check: {
      question: "Why is `sort` needed before `uniq -c`?",
      options: ["For speed", "`uniq` only compares neighbouring lines", "To remove empty lines", "It is not needed"],
      answer: 1,
      why: "Equal lines that stand apart would be counted separately.",
    },
  },
  {
    slug: "scripts-in-full-detail",
    title: "Scripts in full detail",
    summary: "Work with options, input, lists, numbers, traps and background jobs, and find faults quickly.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Here are the parts that turn a few commands into a dependable tool."),
      heading("Variables and their forms"),
      code("Without another program", `
f=/data/photo.final.jpg
echo "\${f##*/}"        # photo.final.jpg
echo "\${f%.*}"         # /data/photo.final
echo "\${f%/*}"         # /data
echo "\${#f}"           # length
echo "\${f/photo/img}"  # replace the first
echo "\${f:0:5}"        # /data
echo "\${name:-guest}"  # default if empty    \${name:?missing} stops
echo "\${f^^}"          # capitals            \${f,,} small letters`),
      text("`readonly`, `local`, `declare -i` (number), `declare -a` (list), `declare -A` (map). Brackets make names: `mkdir -p src/{main,test}/java`, `{01..12}`."),
      heading("Numbers"),
      text("`(( i++ ))`, `$(( 7 / 2 ))` is 3, `$(( 2#101 ))` is 5. With a point: `echo 'scale=2; 7/2' | bc`. A leading zero means base 8, so `08` is an error. Write `10#08`."),
      heading("Input"),
      code("Read lines, options and answers", `
while IFS=, read -r name city; do echo "$name lives in $city"; done < people.csv
read -rp 'Continue? [y/N] ' answer
read -rsp 'Password: ' secret

while getopts ':vo:' opt; do
  case $opt in
    v) verbose=1 ;;
    o) out=$OPTARG ;;
    :) echo "-$OPTARG needs a value" >&2; exit 2 ;;
    *) echo "usage: tool [-v] [-o file] input..." >&2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))`),
      text("A loop after a pipe runs in a child shell, and its variables are lost. `done < <(command)` avoids it. Text inside the script: `cat <<EOT` with replacement, `<<'EOT'` without, `<<< \"$text\"` for one line."),
      heading("Lists and maps"),
      text("`files=(*.txt)`, `\"${files[@]}\"`, `${#files[@]}`, `files+=(new)`, `unset 'files[0]'`. `declare -A age; age[asha]=30; for k in \"${!age[@]}\"; do ...`. `mapfile -t lines < file`."),
      heading("Tests"),
      text("Use `[[ ... ]]`: `-f` file, `-d` folder, `-s` not empty, `-r -w -x`, `-nt` newer, `-z` empty, `=~` pattern. `[[ $x == *.log ]]` compares by a pattern. `&&`, `||` and `!` combine. `select` makes a small menu, `until` is the reverse of `while`, and `break 2` leaves two loops."),
      heading("Signals and jobs"),
      code("Tidy up, whatever happens", `
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
trap 'echo stopped >&2; exit 130' INT TERM
long_task & pid=$!
wait "$pid"; echo "ended with $?"`),
      text("At the prompt: `Ctrl+Z` pauses, `bg`, `fg %1`, `jobs`, `nohup` or `disown` to survive logging out, `tmux` for whole sessions. A named pipe, `mkfifo p`, connects two programs."),
      heading("Finding faults"),
      text("`bash -n script` checks syntax, `bash -x` shows each step, `PS4='+$LINENO: '` adds line numbers, and `shellcheck` finds most classic mistakes. Build from the top: first the frame with empty functions, then one after another. Print dangerous commands with `echo` first."),
      note("For a script over about a hundred lines, or with nested data, use a language such as Python."),
    ],
    check: {
      question: "`count=0; cat f | while read -r l; do ((count++)); done; echo $count`. What is printed in bash?",
      options: ["The number of lines", "0", "An error", "1"],
      answer: 1,
      why: "The loop runs in a child, and its `count` disappears with it. Use `done < f`.",
    },
  },
  {
    slug: "a-comfortable-shell-and-editors",
    title: "A comfortable shell, vim and nano",
    summary: "Move quickly on the command line, set your prompt and short names, and survive in every editor.",
    level: "beginner",
    minutes: 9,
    body: [
      text("You will spend hours here. Small habits pay off."),
      heading("Keys"),
      list(
        "Ctrl+A and Ctrl+E: start and end. Alt+B and Alt+F: word by word.",
        "Ctrl+U and Ctrl+K cut to the start or end, Ctrl+W a word, and Ctrl+Y puts it back.",
        "Ctrl+R searches earlier commands. `!!` is the last one, `!$` its last word, `sudo !!` once more with rights.",
        "Tab completes, twice shows all. Ctrl+L clears, Ctrl+C stops, Ctrl+D ends input.",
      ),
      heading("Settings"),
      code("In ~/.bashrc", `
alias ll='ls -lh --color=auto'
export EDITOR=vim
HISTSIZE=10000; HISTCONTROL=ignoreboth
PS1='\\u@\\h:\\w\\$ '                   # name, computer, folder`),
      text("A login shell reads `/etc/profile` and `~/.bash_profile` or `~/.profile`. Others read `~/.bashrc`. `source ~/.bashrc` applies changes. An `export` is passed on to child programs, an ordinary variable is not. `umask 022` sets the rights of new files."),
      heading("nano"),
      text("Type and save: Ctrl+O, leave: Ctrl+X, search: Ctrl+W. The keys are shown below."),
      heading("vim"),
      text("There are modes. You begin in the one for commands."),
      list(
        "`i` insert before, `a` after, `o` new line. Esc goes back.",
        "`:w`, `:q`, `:wq`, `:q!` (throw away).",
        "`h j k l` or arrows, `w b` words, `0 $` line, `gg G` start and end, `42G` line 42.",
        "`dd` cut line, `yy` copy, `p` paste, `x` one letter, `u` undo, Ctrl+R redo, `.` again.",
        "Combine: `3dd`, `dw`, `d$`, `ci\"` (change inside the quotes).",
        "`/word`, `n`, `N`. `:%s/old/new/gc` replaces everywhere and asks each time.",
        "`v` marks, `V` whole lines. `:e other`, `:bn`, `:split`.",
      ),
      heading("Look around"),
      text("`type name` tells whether something is an alias, a function, built in or a file. `help cd` for built-ins, `man 5 passwd` for the file format, `apropos copy` to search. `file x` recognises the kind of content, `less` pages: `/` searches, `q` leaves. `script log.txt` records a session."),
    ],
    check: {
      question: "You opened vim by accident and typed something. How do you leave without saving?",
      options: ["Ctrl+C", "Esc, then `:q!` and Enter", "Close the computer", "`:w`"],
      answer: 1,
      why: "Esc goes back to commands, and `!` throws the changes away.",
    },
  },
  {
    slug: "every-expansion",
    title: "Every kind of expansion",
    summary: "What the shell does with your line before the command sees it: braces, variables, arithmetic, commands, words and patterns.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("You type `ls *.txt`. The command `ls` never sees the star. The shell has replaced it already."),
      heading("The order"),
      steps(
        "Braces: `{a,b}`",
        "Tilde, variables, arithmetic and commands, from left to right",
        "Splitting into words, for results without quotes",
        "File name patterns",
        "Removing the quotes",
      ),
      heading("Braces"),
      code("They make text, whether files exist or not", `
echo file{1..3}.txt          # file1.txt file2.txt file3.txt
echo {01..10..3}             # 01 04 07 10
mkdir -p site/{css,js,img}
cp app.conf{,.bak}           # cp app.conf app.conf.bak`),
      text("A variable does not work in `{1..$n}`, because braces come first. Use `seq 1 \"$n\"` or a `for ((...))` loop."),
      heading("Variables"),
      code("With a default, a check, a cut", `
\${name:-guest}      use guest if empty or not set
\${name:=guest}      the same, and set it
\${name:?missing}    stop with this message
\${name:+yes}        yes, if it is set
\${#name}            number of letters
\${path##*/}         cut the longest */ from the front: the file name
\${path%/*}          cut the shortest /* from the end: the folder
\${file%.txt}.md     change the ending
\${text/old/new}     replace the first, \${text//old/new} all
\${text:2:5}         five letters from the third on
\${text^^}  \${text,,}  capital and small letters
\${!name}            the variable whose name is in name`),
      text("Remember: `#` is on the left of `$` on many keyboards and cuts on the left, `%` is on the right and cuts on the right."),
      heading("Calculating"),
      text("`$(( ))` knows whole numbers only: `+ - * / % **`, comparisons, `&&`, `||`, `? :`, bits with `& | ^ << >>`, and assignments such as `i++` and `x += 2`. `$((16#ff))` reads hexadecimal and `$((2#101))` binary. A number with a 0 in front is octal, so `08` is an error. Write `10#$month`."),
      text("For numbers with a point, use `bc -l <<< \"scale=2; 10/3\"` or awk."),
      heading("Commands and files"),
      text("`$(date +%F)` puts in the output of a command and removes the last line breaks. `$(<file)` reads a file. `<(command)` gives the output as if it were a file:"),
      code("Compare without temporary files", `
diff <(sort old.txt) <(sort new.txt)`),
      heading("Splitting and patterns"),
      text("Without quotes, results are split at the signs in `IFS`: space, Tab, line break. Then `*`, `?` and `[a-c]` are matched with file names. So `rm $file` with the name `my file` deletes two other files. `\"$file\"` keeps it together."),
      text("`[[:upper:]]` matches capital letters, `[!0-9]` anything but digits. With `shopt -s extglob`, `!(*.log)` means all but the logs. With `shopt -s globstar`, `**/*.java` goes into subfolders. Files that begin with a dot are left out."),
      heading("Quotes and signs"),
      text("Double quotes stop splitting and patterns, but allow `$`, backquotes and `\\`. Single quotes allow nothing. `$'a\\tb\\n'` understands `\\t` and `\\n`. `\\` at the end of a line continues it."),
      note("`set -x` shows every line after all expansions. It answers most questions."),
    ],
    check: {
      question: "`n=5; echo {1..$n}` prints what?",
      options: ["1 2 3 4 5", "`{1..5}`", "An error", "5"],
      answer: 1,
      why: "Braces are handled before variables, so the pattern is not valid at that moment.",
    },
  },
  {
    slug: "arrays-traps-and-jobs",
    title: "Arrays, traps and work side by side",
    summary: "Lists and tables in Bash, menus, loops with numbers, cleaning up after signals, and running things at the same time.",
    level: "advanced",
    minutes: 12,
    body: [
      text("With these tools you can write real programs in Bash. You will also see when to stop and use another language."),
      heading("Arrays"),
      code("A list", `
files=(a.txt "my file.txt" c.txt)
files+=(d.txt)
echo "\${#files[@]}"            # 4
echo "\${files[1]}"             # my file.txt
for f in "\${files[@]}"; do echo "$f"; done
unset 'files[0]'; echo "\${!files[@]}"     # 1 2 3: numbers are kept
mapfile -t lines < names.txt   # one element for each line
sorted=($(printf '%s\\n' "\${files[@]}" | sort))   # only without spaces in names`),
      text("Always write `\"${a[@]}\"` in quotes. `\"${a[*]}\"` makes one single word. An array also builds a command safely: `args=(-a --delete); rsync \"${args[@]}\" src/ dst/`."),
      code("A table with names as keys", `
declare -A age=([asha]=12 [ben]=9)
age[chen]=11
for name in "\${!age[@]}"; do echo "$name \${age[$name]}"; done`),
      heading("Reading input"),
      text("`read -r -p \"Name? \" name` asks. `-s` hides typing, `-t 5` waits five seconds, `-n 1` takes one key. `IFS=: read -r user _ uid _ < /etc/passwd` splits a line. A `read` at the end of a pipe runs in a subshell, and its variables are lost. Use `read -r x < <(command)`."),
      code("A menu", `
PS3="Your choice: "
select what in Backup Restore Quit; do
  case $what in
    Backup)  backup ;;
    Restore) restore ;;
    Quit)    break ;;
    *)       echo "Please type 1, 2 or 3" ;;
  esac
done`),
      heading("Loops and options"),
      text("`for ((i = 0; i < 10; i++))` works as in C. `until` repeats while a condition is false. `break 2` leaves two loops. In `case`, `;;&` goes on testing the other patterns."),
      text("`getopts` reads options: `while getopts \"vo:\" opt; do case $opt in v) verbose=1 ;; o) out=$OPTARG ;; *) usage ;; esac; done; shift $((OPTIND - 1))`. `shift` moves the arguments one place to the left."),
      heading("Traps"),
      code("Clean up, whatever happens", `
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
trap 'echo "Stopped" >&2; exit 130' INT TERM`),
      text("`EXIT` runs at every end. KILL cannot be caught. Never use your own names in `/tmp` without `mktemp`, or somebody else can put a link there first."),
      heading("At the same time"),
      code("Three jobs, then wait", `
for host in web1 web2 web3; do
  check "$host" > "$tmp/$host" &
  pids+=($!)
done
for pid in "\${pids[@]}"; do wait "$pid" || failed=1; done`),
      text("`&` sends a job to the background, `$!` is its number, and `wait` gives back its exit code. `xargs -P 4 -n 1` runs four at once."),
      text("In the terminal: Ctrl+Z pauses, `bg` lets it go on in the background, `fg` brings it back, `jobs` lists. `disown` or `nohup` keeps a job after you log out. A better way is `tmux`."),
      text("A named pipe is a pipe with a file name: `mkfifo queue`, one side writes, the other reads. Writing waits until somebody reads."),
      heading("Groups and subshells"),
      text("`{ a; b; } > file` runs both in this shell. `( cd /tmp && a )` runs in a subshell, so the folder is unchanged afterwards."),
      heading("When to stop"),
      text("Use Python or another language when you need nested data, calculations with fractions, more than about 100 lines, or good error handling."),
    ],
    check: {
      question: "Why do you write `\"${files[@]}\"` with quotes?",
      options: ["It is quicker", "Names with spaces stay whole", "Arrays need it to exist", "It sorts them"],
      answer: 1,
      why: "Without quotes each element is split again at its spaces.",
    },
  },
  {
    slug: "finding-packing-and-checking-files",
    title: "Finding, packing and checking files",
    summary: "Use find to its full power, choose a compression, write a disc image, and prove that a copy is complete.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Three daily tasks: where is it, how do I pack it, and is it still the same?"),
      heading("locate and find"),
      text("`locate name` searches a list that is renewed once a day, usually by `updatedb`. Quick, but new files are missing. `find` looks at the disk itself."),
      code("Tests can be combined", `
find . -type f -name '*.log' -size +10M -mtime +30
find . \\( -name '*.jpg' -o -name '*.png' \\) ! -user asha
find . -newer stamp.txt -perm /o+w
find . -maxdepth 2 -type d -empty
find . -iname 'readme*' -print0 | xargs -0 wc -l`),
      list(
        "Two tests side by side mean \"and\". `-o` is \"or\", `!` is \"not\", and brackets need a backslash.",
        "`-mtime +30`: older than 30 days. `-mmin -5`: changed in the last 5 minutes. `-size +10M`: larger than that.",
        "`-perm 644` exactly, `-perm -644` at least these, `-perm /222` any of these.",
        "The order counts. `-delete` in front would delete everything. Look with `-print` first.",
        "`-exec rm {} +` calls the command with many files at once, `-exec rm {} \\;` once for each, `-ok` asks each time.",
      ),
      text("`stat file` shows three times: last read, content changed, and properties changed. `touch -d \"2 days ago\" stamp.txt` makes a file with a chosen time."),
      heading("Compress"),
      list(
        "`gzip`: quick and everywhere. `zcat`, `zless` and `zgrep` read directly.",
        "`bzip2`: smaller and slower. `xz`: smallest, slow to pack. `zstd`: very quick and good.",
        "They work on one file and replace it. `-k` keeps the original.",
        "Never compress a JPEG or a video again. It is compressed already, and grows a little.",
      ),
      text("Lossless means that every bit comes back. Lossy, as in JPEG or MP3, leaves out what you hardly notice."),
      heading("Pack"),
      code("tar puts many files into one", `
tar -czf site.tar.gz site/          # create; -J for xz, --zstd for zstd
tar -tf site.tar.gz                 # list first
tar -xf site.tar.gz -C /tmp/new     # unpack there
find . -name '*.md' -print0 | tar -czf docs.tgz --null -T -
tar -cz site | ssh host 'tar -xz -C /srv'   # copy without a file in between`),
      text("`zip -r site.zip site` and `unzip -l` are for people with Windows."),
      heading("Discs and images"),
      code("From a folder to a disc", `
genisoimage -o photos.iso -R -J photos/      # or: xorriso -as mkisofs ...
sudo mount -o loop,ro photos.iso /mnt        # look inside without a disc
wodim dev=/dev/sr0 blank=fast                # empty a rewritable disc
wodim dev=/dev/sr0 photos.iso`),
      text("Copy a whole stick with `dd if=/dev/sdb of=stick.img bs=4M`."),
      heading("Is it the same?"),
      code("A checksum is a fingerprint of the content", `
sha256sum image.iso                          # compare with the maker's page
sha256sum *.iso > SHA256SUMS
sha256sum -c SHA256SUMS                      # check later`),
      text("`md5sum` is good enough against accidents, but not against attackers. `cmp a b` finds the first different byte, `diff -r one two` compares folders."),
    ],
    check: {
      question: "What does `find . -mtime +7 -name '*.tmp' -delete` do?",
      options: ["Deletes everything older than 7 days", "Deletes files ending in `.tmp` that are older than 7 days", "Lists files", "Deletes files that are 7 KB large"],
      answer: 1,
      why: "The tests are joined with \"and\" before `-delete` is reached.",
    },
  },
];
