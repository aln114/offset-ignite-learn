import type { ExerciseSet } from "../types";

export const bash: ExerciseSet = {
  "text-tools-from-a-to-z": [
    {
      task: "From a web log with the address in field 1, list the five most active addresses.",
      answer: "`awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -5`.",
    },
    {
      task: "Which lines are in `new.txt` but not in `old.txt`, both unsorted?",
      answer: "`comm -13 <(sort old.txt) <(sort new.txt)`.",
    },
    {
      task: "Swap \"Last, First\" to \"First Last\" in each line.",
      answer: "`sed -E 's/^([^,]+), *(.+)$/\\2 \\1/' names.txt`.",
    },
  ],
  "scripts-in-full-detail": [
    {
      task: "Rename all `.jpeg` in a folder to `.jpg`.",
      answer: "`for f in *.jpeg; do [[ -e $f ]] || continue; mv -n -- \"$f\" \"${f%.jpeg}.jpg\"; done`.",
    },
    {
      task: "Count how often each file ending occurs, with a map.",
      answer: "`declare -A n; for f in *.*; do ((n[${f##*.}]++)); done; for e in \"${!n[@]}\"; do echo \"$e ${n[$e]}\"; done`.",
    },
    {
      task: "Write a function `retry` that tries a command up to 3 times with 2 seconds between.",
      answer: "`retry() { local i; for i in 1 2 3; do \"$@\" && return 0; (( i < 3 )) && sleep 2; done; return 1; }`.",
    },
  ],
  "a-comfortable-shell-and-editors": [
    {
      task: "You typed a long command but forgot `sudo`. What is the quickest way?",
      answer: "`sudo !!`, or arrow up and Ctrl+A to write it in front.",
    },
    {
      task: "In vim, delete lines 10 to 20 and undo it.",
      answer: "`:10,20d`, then `u`.",
    },
  ],
  "every-expansion": [
    {
      task: "From `/data/photos/cat.jpeg`, get folder, name, and name with the ending `png`.",
      answer: "Three cuts.",
      code: `
p=/data/photos/cat.jpeg
echo "\${p%/*}"            # /data/photos
f=\${p##*/}; echo "$f"     # cat.jpeg
echo "\${f%.*}.png"        # cat.png`,
    },
    {
      task: "Stop a script with a clear message if `TARGET` is not set.",
      answer: "`: \"${TARGET:?Please set TARGET}\"`. The colon is a command that does nothing, but its arguments are expanded.",
    },
  ],
  "arrays-traps-and-jobs": [
    {
      task: "Count how often each ending occurs in a folder.",
      answer: "A table with the ending as key.",
      code: `
declare -A n
for f in *.*; do e=\${f##*.}; n[$e]=$(( \${n[$e]:-0} + 1 )); done
for e in "\${!n[@]}"; do echo "$e \${n[$e]}"; done`,
    },
    {
      task: "Your script makes a lock folder. How do you make sure it disappears?",
      answer: "`mkdir /tmp/job.lock || exit 1` and right after it `trap 'rmdir /tmp/job.lock' EXIT`. In this order, a second copy does not delete the lock of the first.",
    },
  ],
  "finding-packing-and-checking-files": [
    {
      task: "Find the ten largest files below `/var`.",
      answer: "`find /var -xdev -type f -printf '%s %p\\n' 2>/dev/null | sort -rn | head`. `-xdev` stays on one filesystem.",
    },
    {
      task: "Pack all files that changed since yesterday's backup.",
      answer: "Keep a stamp file from the last run.",
      code: `
find data -type f -newer last.stamp -print0 | tar -czf "new-$(date +%F).tgz" --null -T -
touch last.stamp`,
    },
  ],
  "scripts-that-fail-safely": [
    {
      task: "What is dangerous in `rm -rf $DIR/*`?",
      answer: "If `DIR` is empty, it deletes from the root. Write `rm -rf -- \"${DIR:?}\"/*`.",
    },
    {
      task: "Which line do you put at the top of scripts, and what does it do?",
      answer: "`set -euo pipefail`: stop on errors, on unknown variables, and when any part of a pipe fails.",
    },
  ],
  "working-with-text": [
    {
      task: "Count how many lines in `app.log` contain ERROR, regardless of case.",
      answer: "`grep -ci error app.log`.",
    },
    {
      task: "Get all names from `[{\"name\":\"a\"},{\"name\":\"b\"}]`.",
      answer: "`jq -r '.[].name' file.json`.",
    },
  ],
  "scripts-others-can-use": [
    {
      task: "Make `mkdir data; ln -s data link` safe to run twice.",
      answer: "`mkdir -p data; ln -sfn data link`.",
    },
    {
      task: "A script runs by hand but not in cron. What are three usual reasons?",
      answer: "A short `PATH`, another folder, and missing variables.",
    },
  ],
  "pipes-expansion-and-quoting": [
    {
      task: "Write output and errors to `all.log`, and only errors to `err.log`.",
      answer: "`cmd > all.log 2>&1` and `cmd 2> err.log`.",
    },
    {
      task: "`name=Asha`. What do `echo \"$name\"` and `echo '$name'` print?",
      answer: "`Asha` and `$name`.",
    },
  ],
  "decisions-loops-and-functions": [
    {
      task: "Write a loop that shows the number of lines for every `.txt` file.",
      answer: "`for f in *.txt; do printf '%s: %s\\n' \"$f\" \"$(wc -l < \"$f\")\"; done`.",
    },
    {
      task: "A function changes the variable `i` of your loop. How do you prevent it?",
      answer: "Declare `local i` in the function.",
    },
  ],
  "regular-expressions": [
    {
      task: "Write a pattern for a date such as 2027-03-01.",
      answer: "`^[0-9]{4}-[0-9]{2}-[0-9]{2}$` with `grep -E`. It also allows month 99, so check meaning elsewhere.",
    },
    {
      task: "Print the second column for lines whose third is larger than 10.",
      answer: "`awk '$3 > 10 { print $2 }' file`.",
    },
  ],
};
