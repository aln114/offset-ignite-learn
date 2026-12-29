import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const bashBasics: Lesson[] = [
  {
    slug: "pipes-expansion-and-quoting",
    title: "Pipes, expansion and quoting",
    summary: "Send output where you want it, connect small programs, and know what the shell changes before a command runs.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Small programs become powerful when you connect them. The shell does the connecting, and it also rewrites parts of your line before anything starts."),
      heading("Three channels"),
      text("Every program has standard input (0), standard output (1) and standard error (2) for messages. All three normally lead to your terminal."),
      code("Send them elsewhere", `
sort names.txt > sorted.txt        # output to a file, replacing it
echo done >> log.txt               # add to the end
./job.sh 2> errors.txt             # only the error channel
./job.sh > all.txt 2>&1            # both; the order matters
./job.sh > /dev/null               # throw the output away
sort < names.txt                   # input from a file
sort names.txt | uniq -c | sort -rn | head -5    # a pipeline`),
      text("`2>&1` means \"send errors where output goes now\". Written before `> all.txt`, it would still point at the terminal. `tee` writes to a file and also passes the text on."),
      code("Several lines as input", `
cat <<END
Dear $USER,
today is $(date +%F).
END`),
      heading("What the shell replaces"),
      list(
        "`*.txt` becomes the matching file names.",
        "`~` becomes your home folder.",
        "`$HOME` or `${HOME}` becomes the variable's value.",
        "`$(date)` becomes the output of a command.",
        "`$((3 * 4))` becomes the result, 12. Only whole numbers.",
        "`{a,b}.txt` and `{1..5}` become several words.",
      ),
      text("Try it with `echo` first: `echo rm *.log` shows exactly what would run."),
      heading("Three kinds of quotes"),
      list(
        "Double quotes keep the text together, but `$` still works: `\"Hello $name\"`.",
        "Single quotes keep everything as it is: `'costs $5'`.",
        "A backslash protects one character.",
      ),
      text("Without quotes, a value with spaces is cut into several words. This is behind many broken scripts, so write `\"$file\"` always."),
      heading("Useful forms"),
      code("Defaults and pieces", `
echo "\${PORT:-8080}"          # 8080 if PORT is empty or not set
echo "\${1:?give a file name}" # stop with this message if it is missing
path=/srv/app/data.csv
echo "\${path##*/}"            # data.csv
echo "\${path%.csv}.json"      # /srv/app/data.json
echo "\${#path}"               # number of characters`),
      note("`cd` cannot be a separate program, because a program cannot change the folder of the shell that started it. For the same reason, a script cannot change your variables unless you load it with `source script.sh`."),
    ],
    check: {
      question: "What does `echo '$HOME'` print?",
      options: ["Your home folder", "`$HOME`", "Nothing", "An error"],
      answer: 1,
      why: "Single quotes switch off every replacement.",
    },
  },
  {
    slug: "decisions-loops-and-functions",
    title: "Decisions, loops and functions",
    summary: "Test files and values, repeat work, read input line by line, and split a script into functions.",
    level: "beginner",
    minutes: 8,
    body: [
      text("A script is a text file with commands. The first line, `#!/usr/bin/env bash`, says which program reads it. Make it executable with `chmod +x`, and start it with `./script.sh`."),
      heading("If"),
      text("`if` runs a command and looks at its exit code. Zero means success. `[[ ... ]]` is a command that tests something."),
      code("Tests you will use", `
if [[ -f "$file" ]]; then echo "a file"
elif [[ -d "$file" ]]; then echo "a folder"
else echo "not there"; fi

[[ -z "$name" ]]              # empty text
[[ "$name" == a* ]]           # matches a pattern
[[ "$port" =~ ^[0-9]+$ ]]     # matches a regular expression
(( port > 1024 ))             # compares numbers

if grep -q ERROR app.log; then echo "found errors"; fi
mkdir build && cd build       # the second only if the first worked`),
      heading("Case"),
      code("Many choices", `
case "$1" in
  start)          start_app ;;
  stop|halt)      stop_app ;;
  *)              echo "usage: $0 start|stop" >&2; exit 2 ;;
esac`),
      heading("Loops"),
      code("Over words, numbers and lines", `
for file in *.csv; do
  [[ -e "$file" ]] || continue       # no match leaves the pattern itself
  echo "$file"
done

for ((i = 1; i <= 3; i++)); do echo "$i"; done

while IFS= read -r line; do
  echo "line: $line"
done < input.txt

until curl -fsS localhost:8080/health; do sleep 2; done`),
      text("Feed a loop from a file as shown, not from a pipe. Behind a pipe, the loop runs in a copy of the shell, and variables changed inside are lost. The last loop needs a limit in real use, or it may run for ever."),
      heading("Arguments"),
      text("`$1`, `$2` and so on are the arguments, `$#` is how many, and `\"$@\"` is all of them, each kept whole. `shift` drops the first."),
      heading("Functions and local variables"),
      code("A function returns text through its output", `
file_age_days() {
  local file=$1
  local now modified
  now=$(date +%s)
  modified=$(stat -c %Y "$file")
  echo $(( (now - modified) / 86400 ))
}
age=$(file_age_days report.csv)`),
      text("`return` sets only an exit code from 0 to 255. Without `local`, a variable belongs to the whole script."),
      heading("Lists"),
      code("Arrays, with numbers or names as keys", `
hosts=(web1 web2)
hosts+=(web3)
for host in "\${hosts[@]}"; do echo "$host"; done
echo "\${#hosts[@]} hosts"

declare -A port=([web]=80 [db]=5432)
echo "\${port[db]}"`),
      note("Run `bash -n script.sh` to check the syntax, `bash -x script.sh` to watch every step, and `shellcheck script.sh` to learn about common mistakes."),
    ],
    check: {
      question: "How do you pass all arguments on without breaking those that contain spaces?",
      options: ["`$*`", "`\"$@\"`", "`$#`", "`$1`"],
      answer: 1,
      why: "In double quotes, `$@` keeps each argument as one word.",
    },
  },
  {
    slug: "regular-expressions",
    title: "Regular expressions",
    summary: "Describe text patterns with a few symbols, and use them with grep, sed and awk without common mistakes.",
    level: "intermediate",
    minutes: 7,
    body: [
      text("A regular expression describes what a piece of text looks like. The same symbols work in grep, in editors and in Java, with small differences."),
      heading("The symbols"),
      list(
        "`.` any one character. `\\.` a real dot.",
        "`^` the start of a line, `$` the end.",
        "`[abc]` one of these, `[a-z]` a range, `[^0-9]` anything but a digit.",
        "`*` zero or more of the item before it, `+` one or more, `?` zero or one.",
        "`{3}` exactly three, `{2,4}` two to four.",
        "`cat|dog` one or the other. `( )` groups.",
      ),
      text("These are not the patterns of the shell. In `ls *.txt`, the star means any text. In a regular expression, it repeats the item before it."),
      code("grep: find lines", `
grep -E '^ERROR' app.log                       # lines that start with ERROR
grep -Ei 'time(d )?out' app.log                # timeout or timed out, any case
grep -Eo '[0-9]{1,3}(\\.[0-9]{1,3}){3}' app.log # only the matching part: addresses
grep -Ev '^(#|$)' app.conf                     # leave out comments and empty lines
grep -rn 'TODO' src/                           # search folders, with line numbers`),
      text("`-E` switches on the extended form, in which `+`, `?`, `|` and brackets work without backslashes. Always put the pattern in single quotes, or the shell changes it first."),
      heading("sed: change text"),
      code("Replace and pick", `
sed -E 's/([0-9]{4})-([0-9]{2})/\\2.\\1/' dates.txt   # 2026-03 becomes 03.2026
sed -n '10,20p' file.txt                            # print lines 10 to 20
sed -i.bak 's/localhost/db.internal/g' app.conf     # change the file, keep a copy`),
      text("`\\1` stands for the first group. Without `g`, only the first match on each line is replaced."),
      heading("awk: work with columns"),
      code("Average time per path", `
awk '$3 >= 500 { sum[$2] += $4; n[$2]++ }
     END { for (p in sum) print p, sum[p] / n[p] }' access.txt`),
      heading("Greedy matching"),
      text("`.*` takes as much as it can. In `<b>one</b><b>two</b>`, the pattern `<b>.*</b>` matches everything from the first to the last. `<b>[^<]*</b>` stops at the right place."),
      heading("Character classes"),
      text("`[[:space:]]`, `[[:digit:]]` and `[[:upper:]]` follow the language settings. They are safer than ranges for text with accents."),
      note("Do not read HTML or JSON with regular expressions. Use a real parser, such as `jq` for JSON. Some patterns, such as `(a+)+$`, can also take extremely long in Java, so do not run patterns that come from users."),
    ],
    check: {
      question: "What does `^[0-9]+$` match?",
      options: ["Lines that contain a digit", "Lines that consist only of digits", "Empty lines", "Lines that start with a plus"],
      answer: 1,
      why: "The pattern is tied to the start and the end, with one or more digits between.",
    },
  },
];
