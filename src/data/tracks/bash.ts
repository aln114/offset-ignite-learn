import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";
import { bashBasics } from "./more/bash";
import { bashDetail } from "./detail/bash";

export const bash: Track = {
  id: "bash",
  title: "Bash scripting",
  description: "Write shell scripts that stop when something fails, cope with awkward input, and can be run twice without harm.",
  lessons: [
    ...bashBasics,
    {
      slug: "scripts-that-fail-safely",
      title: "Scripts that fail safely",
      summary: "Start every script with settings that stop on errors, quote your variables, and clean up whatever happens.",
      level: "beginner",
      minutes: 8,
      body: [
        text("By default, Bash ignores a failed command and carries on with the next one. In a script that deletes and deploys, that is dangerous."),
        code("A safe beginning", `
#!/usr/bin/env bash
set -euo pipefail

workdir=$(mktemp -d)
trap 'rm -rf "$workdir"' EXIT

echo "Working in $workdir"`),
        list(
          "`-e` stops the script when a command fails.",
          "`-u` stops it when a variable was never set. This catches spelling mistakes.",
          "`-o pipefail` makes a pipeline fail if any part of it fails, not only the last.",
          "`trap ... EXIT` runs the clean-up at the end, after an error as well.",
        ),
        text("`-e` has gaps. It does not apply to a command tested by `if`, or to one followed by `||` or `&&`. Check the steps that really matter yourself."),
        heading("Quote every variable"),
        text("Without quotes, Bash splits a value at spaces and expands any `*` in it."),
        code("Why quotes matter", `
file="monthly report.txt"
touch "$file"

rm $file      # tries to remove "monthly" and "report.txt"
rm "$file"    # removes the right file`),
        heading("Guard what you delete"),
        text("If `BUILD_DIR` is empty, `rm -rf \"$BUILD_DIR/\"*` starts at the root of the disk. This form refuses to run without a value."),
        code("Stop if the value is missing", `
rm -rf "\${BUILD_DIR:?must be set}/"*`),
        note("Run ShellCheck on every script, in your editor and in the pipeline. It finds missing quotes and dozens of quieter mistakes, and explains each one."),
      ],
      check: {
        question: "What does `set -o pipefail` change?",
        options: ["Pipelines run in parallel", "A pipeline fails if any command in it fails", "Errors are hidden", "The script restarts after an error"],
        answer: 1,
        why: "Normally only the last command counts, so `failing-command | tee log.txt` looks like a success.",
      },
    },
    {
      slug: "working-with-text",
      title: "Working with text",
      summary: "Combine a few small tools to answer questions about log files, without writing a program.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Unix tools read lines, do one thing, and pass lines on. A pipe connects them. Build a pipeline one step at a time and look at the output after each."),
        code("access.log", `
10.0.0.5 GET /products 200 31
10.0.0.9 POST /orders 500 812
10.0.0.5 GET /products 200 28
10.0.0.7 POST /orders 201 95
10.0.0.9 POST /orders 500 790`),
        code("Which address causes the most errors?", `
awk '$4 >= 500 { print $1 }' access.log | sort | uniq -c | sort -rn | head -5`),
        text("Read it from the left. `awk` keeps lines whose fourth column is 500 or more and prints the first column. `sort` puts equal lines together, because `uniq -c` counts only neighbours. The second `sort` orders by count, highest first."),
        heading("Four tools for most jobs"),
        list(
          "`grep` selects lines. `-i` ignores case, `-v` inverts, `-c` counts, `-r` searches folders.",
          "`awk` works with columns and can add up numbers.",
          "`sed` replaces text. `sed 's/old/new/g'` changes every occurrence.",
          "`xargs` turns lines into arguments for another command.",
        ),
        code("Average time of POST requests", `
awk '$2 == "POST" { total += $5; n++ } END { if (n) print total / n }' access.log`),
        heading("Awkward file names"),
        text("File names may contain spaces and even line breaks. Separate them with a zero byte, which no name can contain."),
        code("Safe for any file name", `
find . -name '*.log' -mtime +7 -print0 | xargs -0 -r gzip`),
        heading("Use the right tool for JSON"),
        text("Do not cut JSON apart with `grep`. Use `jq`, for example `jq -r '.items[].name'`. If a pipeline needs more than five or six steps, a short Python script will be easier to maintain."),
        note("Test a command that changes files with `echo` in front of it first. You see exactly what would run."),
      ],
      check: {
        question: "Why is there a `sort` before `uniq -c`?",
        options: ["`uniq` needs numbers", "`uniq` counts only equal lines that are next to each other", "To make it faster", "To remove empty lines"],
        answer: 1,
        why: "Unsorted, the same value would show up several times, each with its own small count.",
      },
    },
    {
      slug: "scripts-others-can-use",
      title: "Scripts others can use",
      summary: "Give a script clear arguments, useful messages and exit codes, and make it safe to run a second time.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A script you share is a small product. Someone will run it without reading it, perhaps at night. It should explain itself and refuse wrong input before it changes anything."),
        code("release.sh", `
#!/usr/bin/env bash
set -euo pipefail

usage() { echo "Usage: \${0##*/} [-n] <environment> <version>" >&2; exit 2; }
log()   { echo "$(date +%H:%M:%S) $*" >&2; }

dry_run=false
while getopts "n" option; do
  case "$option" in
    n) dry_run=true ;;
    *) usage ;;
  esac
done
shift $((OPTIND - 1))

[[ $# -eq 2 ]] || usage
environment=$1
version=$2
[[ $environment == test || $environment == production ]] || usage

run() {
  log "+ $*"
  if [[ $dry_run == false ]]; then "$@"; fi
}

run mkdir -p "releases/$environment"
run ln -sfn "../../versions/$version" "releases/$environment/current"
log "Released $version to $environment"`),
        list(
          "Messages for people go to standard error with `>&2`. Standard output stays clean for the next program.",
          "Exit code 0 means success. Anything else means failure, and 2 is the usual code for wrong usage.",
          "The `-n` option shows what would happen. People trust a script more when they can rehearse it.",
        ),
        heading("Safe to run twice"),
        text("A script may stop halfway and be started again. Prefer commands that describe the result: `mkdir -p` succeeds if the folder exists, and `ln -sfn` replaces the old link. A script that adds a line to a file should first check that the line is missing."),
        heading("Running on a schedule"),
        text("Cron starts scripts with a very short `PATH` and none of your settings. Use full paths, send output to a log, and stop two runs from overlapping."),
        code("Every 15 minutes, one at a time", `
*/15 * * * * flock -n /tmp/sync.lock /opt/tools/sync.sh >> /var/log/sync.log 2>&1`),
        note("Never put a password on the command line. Other users can see it in the process list, and it stays in your shell's history. Use a file with strict permissions or a secrets manager."),
      ],
      check: {
        question: "Why should log messages go to standard error?",
        options: ["They are printed faster", "Standard output then carries only the result, so other programs can use it", "Standard error is saved automatically", "Errors are shown in red"],
        answer: 1,
        why: "If someone writes `version=$(./latest.sh)`, a log line on standard output would end up in the variable.",
      },
    },
    ...bashDetail,
  ],
  questions: [
    { id: "bash-1", question: "What is the difference between `$@` and `$*`?", answer: ["Quoted, `\"$@\"` gives each argument separately, as it was passed. `\"$*\"` joins them all into one string.", "When you pass arguments on to another command, you nearly always want `\"$@\"`. Without quotes, both are split at spaces."], followUp: "What does `$#` contain?" },
    { id: "bash-2", question: "Why does a variable set inside a `while read` loop sometimes disappear?", answer: ["In `cat file | while read line`, the loop runs in a subshell, because it is part of a pipeline. Its variables vanish with it.", "Feed the loop with a redirect instead: `while read -r line; do ...; done < file`. Now it runs in the current shell."], followUp: "What does the `-r` option prevent?" },
    { id: "bash-3", question: "What does `2>&1` mean, and why does the order matter?", answer: ["It sends standard error to wherever standard output points at that moment. `command > log 2>&1` puts both in the file.", "`command 2>&1 > log` first joins standard error to the terminal and then moves only standard output, so errors still show up on the screen."], followUp: "How would you save the output and also see it?" },
    { id: "bash-4", question: "What is the difference between `[ ]` and `[[ ]]`?", answer: ["`[ ]` is an ordinary command that exists in every shell, so unquoted variables are split and can break the test. `[[ ]]` is part of Bash: it does not split variables, and it supports patterns and `&&`.", "Use `[[ ]]` in Bash scripts and `[ ]` when a script must run with plain `sh`."], followUp: "Why does a script written for Bash fail in a small container image?" },
    { id: "bash-5", question: "When should you stop using Bash and choose another language?", answer: ["When you need data structures, real error handling, unit tests or calls to web APIs with JSON. A script of more than about 100 lines is a good moment to ask.", "Bash is excellent for starting programs and connecting them. Python or Go is better once the logic itself is the hard part."], followUp: "How would you test a Bash script that you have to keep?" },
    { id: "bash-6", question: "What does `set -euo pipefail` do, and where does it fall short?", answer: ["It stops the script when a command fails, when a variable was never set, and when any part of a pipeline fails.", "The first part has exceptions. Commands tested by `if`, or followed by `&&` or `||`, do not stop the script. Check important steps yourself, and do not rely on it as error handling."], followUp: "Why can `local value=$(command)` hide a failure?" },
    { id: "bash-7", question: "How do you loop over files whose names contain spaces?", answer: ["Let the shell expand a pattern and quote the variable: `for file in ./*.csv; do process \"$file\"; done`. Never loop over the output of `ls`, because it is split at every space.", "For folders within folders, use `find . -name '*.csv' -print0` and read the names with `while IFS= read -r -d '' file`."], followUp: "What happens in the loop when no file matches the pattern?" },
    { id: "bash-8", question: "How do you test a shell script?", answer: ["Run ShellCheck on it first. It finds missing quotes and many other mistakes without running anything. Then try the script in a temporary folder, with a dry-run option for the dangerous steps.", "For scripts that others depend on, a small framework such as Bats checks exit codes and output in the pipeline."], followUp: "Which parts of a script are worth moving into another language so that they can be tested?" },
  ],
};
