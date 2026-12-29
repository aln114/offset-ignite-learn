import type { ExerciseSet } from "../types";

export const commandLine: ExerciseSet = {
  "your-first-hour-at-the-prompt": [
    {
      task: "Show the files in `/etc` with sizes that people can read, sorted by size with the largest at the bottom.",
      answer: "`ls -lhSr /etc`. `-S` puts the largest first, and `-r` turns the order round.",
    },
    {
      task: "What is the difference between `ls -l notes` and `ls -ld notes`?",
      answer: "The first lists what is inside `notes`. The second shows one line about the directory `notes` itself.",
    },
    {
      task: "You read \"bash: chek: command not found\". Which program wrote this, and what are two possible reasons?",
      answer: "The shell wrote it. Either the name is misspelled, or the program is not installed or lies in a place where the shell does not look.",
    },
  ],
  "copying-linking-and-choosing-by-pattern": [
    {
      task: "Write a pattern for all names in this directory that begin with a small letter and end in `.txt`.",
      answer: "`echo [[:lower:]]*.txt`. The named group is one character, and the star is the rest.",
    },
    {
      task: "You want to copy the content of `photos` into the existing directory `album`. What does `cp -r photos album` do instead, and how do you write it?",
      answer: "It creates `album/photos`. Write `cp -r photos/. album`.",
    },
    {
      task: "Make a symbolic link `latest` to `report2.txt`, then turn it to `Report3.txt`. Check with `readlink`.",
      answer: "The option `-f` replaces the old link.",
      code: `
ln -s report2.txt latest
ln -sf Report3.txt latest
readlink latest`,
    },
  ],
  "help-history-and-fast-keys": [
    {
      task: "What does the usage line `sort [OPTION]... [FILE]...` tell you about calling `sort` without any file?",
      answer: "Files stand in brackets, so you may leave them out. `sort` then reads what you type or what another program sends.",
    },
    {
      task: "You typed a long line and notice at the end that the first word is wrong. Which keys repair it fastest?",
      answer: "Ctrl+A to the start, Alt+D to cut the word, then type the right one and press Enter.",
    },
    {
      task: "Find a command that shows a calendar, using only the short descriptions.",
      answer: "`apropos calendar`. On Debian and Ubuntu, `cal` may first have to be installed with the package `ncal`.",
    },
  ],
  "sending-output-where-you-want-it": [
    {
      task: "Save the names of all files in `/etc` whose names contain `conf` in `conf.txt`, and show how many there are.",
      answer: "`tee` does both jobs in one line: `ls /etc | grep conf | tee conf.txt | wc -l`.",
    },
    {
      task: "A script prints progress and errors. Put the progress into `run.log` and the errors into `run.err`.",
      answer: "`./job > run.log 2> run.err`",
    },
    {
      task: "Why does `cat fruit | sort > fruit` damage the file as well?",
      answer: "The shell opens and empties `fruit` for the last command before the commands run. Whether `cat` still reads something is a matter of luck.",
    },
    {
      task: "Show the five largest files in `/var/log` without error messages.",
      answer: "`ls -lS /var/log 2> /dev/null | head -n 6`. Six lines, because the first one is the total.",
    },
  ],
  "what-the-command-really-receives": [
    {
      task: "Print the sentence `Today is 2026-12-24 and * is a star.` with the real date of today.",
      answer: "Double quotes keep the star and allow the command.",
      code: `
echo "Today is $(date +%F) and * is a star."`,
    },
    {
      task: "Create the directories `week-01` to `week-52` with one short command, then remove them again.",
      answer: "`mkdir week-{01..52}` and `rmdir week-{01..52}`. The zero in `01` tells the shell to write two digits everywhere.",
    },
    {
      task: "A variable holds the name `red beans.txt`. How many files does `rm $f` try to remove, and which?",
      answer: "Two: `red` and `beans.txt`. Write `rm \"$f\"`.",
    },
    {
      task: "Why does `echo $HOMEwork` print nothing, and how do you print your home directory followed by `work`?",
      answer: "The shell looks for a variable called `HOMEwork`. Braces show where the name ends: `echo \"${HOME}work\"`.",
    },
  ],
  "who-may-do-what-by-experiment": [
    {
      task: "Which rights do a new file and a new directory get with `umask 027`?",
      answer: "The file gets 640, `rw-r-----`. The directory gets 750, `rwxr-x---`.",
    },
    {
      task: "A web server runs as the user `www`. It gets \"Permission denied\" for `/home/asha/site/index.html`, which has mode 644. What do you check?",
      answer: "Whether `www` has `x` on `/home`, `/home/asha` and `/home/asha/site`. `namei -l /home/asha/site/index.html` shows all of them at once.",
    },
    {
      task: "Give a script execute right only for its owner, without touching the other rights.",
      answer: "`chmod u+x script`",
    },
  ],
  "processes-under-your-control": [
    {
      task: "Start `sleep 400` in the foreground, move it to the background, and end it by its job number.",
      answer: "Type `sleep 400`, press Ctrl+Z, then `bg`, then `kill %1`. `jobs` shows the result.",
    },
    {
      task: "A command ended with status 137. What do you know?",
      answer: "137 is 128 + 9. Something sent `KILL`: a person, a tool, or the kernel because memory ran out.",
    },
    {
      task: "Show the PID, the parent and the command of all processes of the user `ben`.",
      answer: "`ps -u ben -o pid,ppid,cmd`",
    },
  ],
  "your-environment-and-your-prompt": [
    {
      task: "Show that a child cannot change your variables.",
      answer: "`x=1; export x; bash -c 'x=2'; echo $x` prints 1.",
    },
    {
      task: "Your `~/.profile` has worked for years. After you installed a tool, your own commands are not found after login. What do you look for?",
      answer: "A new `~/.bash_profile` or `~/.bash_login`. Bash reads only the first one it finds. Let the new file load the old one: `. ~/.profile`.",
    },
    {
      task: "Build a prompt with the time, the last part of the directory, and the number of background jobs.",
      answer: "Keep the single quotes.",
      code: `
PS1='\\t \\W (\\j)\\$ '`,
    },
  ],
  "vim-in-one-guided-session": [
    {
      task: "You want to replace the rest of a line, starting at the cursor, with new text. Which keys do you press?",
      answer: "`c$`, or the short form `C`.",
    },
    {
      task: "Move the first line of a file to its very end.",
      answer: "`gg`, `dd`, `G`, `p`",
    },
    {
      task: "Replace `http:` with `https:` in lines 5 to 20, with a question at each place.",
      answer: "`:5,20s/http:/https:/gc`",
    },
    {
      task: "You see `E37: No write since last change`. What are your choices?",
      answer: "Save with `:w` and then leave, or throw the changes away with `:q!`.",
    },
  ],
  "working-on-another-machine": [
    {
      task: "Save the list of running processes of `shed` in a file on your own computer.",
      answer: "`ssh asha@shed 'ps aux' > shed-processes.txt`",
    },
    {
      task: "Copy the directory `site` to `/srv/site` on `shed`, once with `scp` and once so that a second run is quick.",
      answer: "`scp -r site asha@shed:/srv/` and `rsync -av site/ asha@shed:/srv/site/`",
    },
    {
      task: "What is wrong with `scp report.pdf asha@shed`?",
      answer: "The colon is missing. You get a copy on your own computer with the name `asha@shed`.",
    },
  ],
  "finding-files-by-their-properties": [
    {
      task: "Find all directories below `beds` that have not mode 755, and set them right.",
      answer: "Look at the list first, then add the action.",
      code: `
find beds -type d ! -perm 755 -exec chmod 755 {} +`,
    },
    {
      task: "Find files below your home directory that were changed in the last ten minutes.",
      answer: "`find ~ -type f -mmin -10`",
    },
    {
      task: "Why can `find . -name *.txt` work today and complain tomorrow?",
      answer: "The shell replaces the pattern. With one matching name in the directory, `find` searches only for this name. With two, it receives a word too many and stops with an error. Quotes prevent both.",
    },
    {
      task: "Show the three largest files below `/usr`, with size and path.",
      answer: "`find /usr -type f -printf '%s %p\\n' 2> /dev/null | sort -rn | head -n 3`",
    },
  ],
  "archives-and-a-disk-in-a-file": [
    {
      task: "Pack all files ending in `.txt` below `beds` into one gzip archive, and count them in it.",
      answer: "The list goes through the pipe, and `-T -` reads it.",
      code: `
find beds -name '*.txt' | tar -czf texts.tgz -T -
tar -tf texts.tgz | wc -l`,
    },
    {
      task: "What does `rsync -av --delete empty/ photos/` do if `empty` has no files?",
      answer: "It empties `photos`. This is why you try `-n` first.",
    },
    {
      task: "`umount` says that the target is busy, but you do not stand in it. How do you find the reason?",
      answer: "`sudo lsof +f -- /mnt/garden` or `sudo fuser -vm /mnt/garden` lists the processes that use it.",
    },
  ],
  "regular-expressions-by-testing": [
    {
      task: "Print all lines of `weights.txt` that begin with a letter and end in `late`.",
      answer: "`grep -E '^[[:alpha:]].*late$' weights.txt`",
    },
    {
      task: "Write an expression for times from 00:00 to 23:59.",
      answer: "The hour needs two cases.",
      code: `
^([01][0-9]|2[0-3]):[0-5][0-9]$`,
    },
    {
      task: "Show a settings file without empty lines and without lines that begin with `#`.",
      answer: "`grep -Ev '^($|#)' app.conf`. Two choices, both tied to the start of the line.",
    },
    {
      task: "Which bad lines would you add to the telephone test? How do you get a hundred random lines for it?",
      answer: "Letters among the digits, one digit too many, a space at the end, and an empty line. `$RANDOM` is a new number from 0 to 32767 each time, so some of these numbers are too short. This is what you want.",
      code: `
for i in {1..100}; do echo "0\${RANDOM:0:3}-$RANDOM$((RANDOM % 10))"; done > many
grep -cEv '^0[0-9]{3}-[0-9]{6}$' many      # how many are bad?`,
    },
  ],
  "tables-made-of-plain-text": [
    {
      task: "List the beds in the order of their number of entries.",
      answer: "`cut -f 4 harvest.txt | sort | uniq -c | sort -rn`",
    },
    {
      task: "Find users in `/etc/passwd` that share the same home directory.",
      answer: "Sort the sixth field and show only the doubles.",
      code: `
cut -d : -f 6 /etc/passwd | sort | uniq -d`,
    },
    {
      task: "Two files hold names of files, one from last week and one from today. Print what was added.",
      answer: "`comm -13 <(sort last-week) <(sort today)`. The form `<( )` gives the output of a command in the place of a file.",
    },
  ],
  "differences-patches-and-edits-by-command": [
    {
      task: "Print lines 10 to 20 of a long file and then stop reading.",
      answer: "`sed -n '10,20p; 20q' file`. For a huge file, the `q` saves much time.",
    },
    {
      task: "Change `colour` to `color` in all `.md` files of a directory, with copies of the old files. How do you check the result?",
      answer: "Change with a backup, then compare each pair.",
      code: `
sed -i.bak 's/colour/color/g' ./*.md
for f in ./*.md; do diff "$f.bak" "$f"; done`,
    },
    {
      task: "Turn `Reed, Asha` into `Asha Reed`.",
      answer: "`echo 'Reed, Asha' | sed -E 's/(.*), (.*)/\\2 \\1/'`",
    },
    {
      task: "Why does `tr abc x` change `cab` into `xxx`?",
      answer: "If the second set is shorter, its last character is repeated. All three letters become `x`.",
    },
  ],
  "neat-output-for-people": [
    {
      task: "Print the numbers 1 to 100 in ten columns, row by row, without a heading.",
      answer: "`seq 100 | pr -10 -a -t`",
    },
    {
      task: "List your users from `/etc/passwd` with name and shell in two straight columns.",
      answer: "`printf` uses its pattern again for each pair.",
      code: `
cut -d : -f 1,7 /etc/passwd | while IFS=: read -r name shell; do
    printf '%-12s %s\\n' "$name" "$shell"
done`,
    },
    {
      task: "Why is `printf \"$message\"` dangerous in a script?",
      answer: "A `%` or a backslash in the message is taken as an order. The output is wrong or the command complains. Use `printf '%s\\n' \"$message\"`.",
    },
  ],
  "programs-from-packages-and-from-source": [
    {
      task: "Which package brought the command `tar`, and which other files belong to it?",
      answer: "`dpkg -S \"$(command -v tar)\"` names the package, and `dpkg -L tar` lists its files. On systems with rpm: `rpm -qf` and `rpm -ql`.",
    },
    {
      task: "`make` says \"No rule to make target 'count.h', needed by 'main.o'\". What is wrong?",
      answer: "The file `count.h` is missing, or its name is written differently in the `Makefile`. `make` has no rule that could create it.",
    },
    {
      task: "Write a rule that sorts `names.txt` into `sorted.txt`.",
      answer: "The second line begins with a tab.",
      code: `
sorted.txt: names.txt
	sort names.txt > sorted.txt`,
    },
  ],
  "a-first-script-that-grows": [
    {
      task: "Write a script `bk` that copies the file `notes.txt` to a name with the date of today, such as `notes-2026-12-24.txt`.",
      answer: "The date is put in by a command.",
      code: `
#!/usr/bin/env bash
file="notes"
cp -- "$file.txt" "$file-$(date +%F).txt"`,
    },
    {
      task: "Fill the stub `best_bed`. It should print the bed with the most entries.",
      answer: "Take column 4, count groups, sort, and keep the first line.",
      code: `
best_bed() {
    local best
    best=$(cut -f 4 "$FILE" | sort | uniq -c | sort -rn | head -n 1 | awk '{ print $2 }')
    echo "Best bed: $best"
}`,
    },
    {
      task: "A here document contains the price `$20` and prints `0`. Why, and what are two repairs?",
      answer: "`$2` is taken as the second argument, which is empty, and a `0` is left. Write `\\$20`, or quote the closing word if no other variable is needed.",
    },
  ],
  "tests-answers-and-decisions": [
    {
      task: "Write a condition that is true only for a file that you can read and that is not empty.",
      answer: "`[[ -f \"$f\" && -r \"$f\" && -s \"$f\" ]]`",
    },
    {
      task: "Stop a script with a message if it is not run by the administrator.",
      answer: "The administrator has user number 0.",
      code: `
if [[ "$(id -u)" -ne 0 ]]; then
    echo "Please run this with sudo." >&2
    exit 1
fi`,
    },
    {
      task: "Ask \"Delete? [y/N]\" and accept only `y` or `Y` as yes.",
      answer: "Everything else means no, also an empty answer.",
      code: `
read -r -p "Delete? [y/N] " answer
if [[ "$answer" == [yY] ]]; then echo "deleting"; else echo "kept"; fi`,
    },
    {
      task: "`[[ -d $dir ]]` is false for a directory that exists. The script got the name from a file made in Windows. What do you suspect?",
      answer: "A hidden `\\r` at the end of the name. `printf '%q\\n' \"$dir\"` makes it visible.",
    },
  ],
  "loops-menus-and-options": [
    {
      task: "Rename all `.jpeg` files in a directory to `.jpg`, but print the commands first.",
      answer: "Remove the `echo` when the list looks right.",
      code: `
for f in ./*.jpeg; do
    [[ -e "$f" ]] || continue
    echo mv -- "$f" "\${f%.jpeg}.jpg"
done`,
    },
    {
      task: "Predict what this prints, then test it: `n=0; seq 5 | while read -r x; do ((n++)); done; echo $n`",
      answer: "0. The loop ran in a copy of the shell. With `done < <(seq 5)` instead of the pipe, it prints 5.",
    },
    {
      task: "`harvest` stops if the output file exists. Write a function that asks instead: overwrite, choose another name, or quit.",
      answer: "The loop ends only with a good answer. `output` belongs to the whole script.",
      code: `
ask_output() {
    local answer
    while [[ -e "$output" ]]; do
        read -r -p "'$output' exists. [o]verwrite, [n]ew name, [q]uit? " answer || exit 1
        case "$answer" in
            [oO]) return ;;
            [nN]) read -r -p "Name: " output || exit 1 ;;
            [qQ]) exit 1 ;;
        esac
    done
}`,
    },
    {
      task: "Add an option `-q` to `harvest` that leaves out the heading.",
      answer: "Set `quiet=` before the loop, add a case, and test it in `report`.",
      code: `
-q|--quiet) quiet=1 ;;

[[ -n "$quiet" ]] || printf '%-10s  %-8s %6s\\n' Date Plant kg`,
    },
  ],
  "finding-the-fault-in-a-script": [
    {
      task: "Why is `rm -rf \"$dir/\"*` dangerous even with quotes, and how do you make it safe?",
      answer: "If `dir` is empty, it means `/*`. Write `rm -rf \"${dir:?}/\"*`. The form `:?` stops the script if the value is empty or missing.",
    },
    {
      task: "Name five test cases for a script that prints the longest line of a file.",
      answer: "A normal file, an empty file, a file that does not exist, two lines of equal length, and a last line without a line break.",
    },
    {
      task: "A script works in your terminal, and from another directory it says that `harvest.txt` does not exist. What is wrong?",
      answer: "The path is relative to where you stand, not to the script. Use an absolute path, or pass the file as an argument.",
    },
  ],
  "text-numbers-and-lists-inside-bash": [
    {
      task: "Turn `2026-07-03` into `03.07.2026` without starting another program.",
      answer: "`read` cuts at the dash.",
      code: `
IFS=- read -r y m d <<< "2026-07-03"
echo "$d.$m.$y"`,
    },
    {
      task: "Count the files of a directory by their endings, such as `txt` or `jpg`.",
      answer: "The ending is the key of a list with names.",
      code: `
declare -A count
for f in ./*; do
    [[ -f "$f" ]] || continue
    name=\${f##*/}
    ending=none
    [[ "$name" == ?*.* ]] && ending=\${name##*.}
    ((count[$ending]++))
done
for e in "\${!count[@]}"; do printf '%4d %s\\n' "\${count[$e]}" "$e"; done | sort -rn`,
    },
    {
      task: "Why does `((count[$hour]++))` fail only between 8 and 10 o'clock?",
      answer: "The hours `08` and `09` are read as octal numbers and are not valid. Write `10#$hour`.",
    },
    {
      task: "Set the variable `port` to the first argument, or to 8080 if there is none.",
      answer: "`port=${1:-8080}`",
    },
  ],
  "cleaning-up-and-working-side-by-side": [
    {
      task: "Create a directory for temporary files that disappears when the script ends.",
      answer: "Test that `mktemp` worked before you set the trap.",
      code: `
tmp=$(mktemp -d) || exit 1
trap 'rm -rf "$tmp"' EXIT`,
    },
    {
      task: "Run `check` for three servers at the same time and end with status 1 if one of them failed.",
      answer: "Remember all PIDs and ask each one.",
      code: `
for host in web1 web2 web3; do check "$host" & pids+=("$!"); done
failed=0
for pid in "\${pids[@]}"; do wait "$pid" || failed=1; done
exit "$failed"`,
    },
    {
      task: "Build a tiny server: a loop in one terminal waits at a named pipe, prints each line it gets, and ends at the word `stop`.",
      answer: "Send lines from another terminal with `echo hello > door`.",
      code: `
mkfifo door
while read -r line < door; do
    [[ "$line" == stop ]] && break
    echo "got: $line"
done
rm door`,
    },
    {
      task: "Why does `(cd /tmp; tmp=here); echo $tmp` print an empty line?",
      answer: "Both changes happened in a subshell, which ended at the closing bracket.",
    },
  ],
};
