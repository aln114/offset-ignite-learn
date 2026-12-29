For Bash 5. All scripts were run on Bash 5.2, and checked with ShellCheck. On a Mac, `bash` is very old (3.2), so install a new one with `brew install bash`.

## The first script

```bash hello.sh
#!/usr/bin/env bash
set -euo pipefail          # stop at the first mistake

name="${1:-world}"         # the first argument, or "world"
echo "Hello, $name"
```

```bash Run it
chmod +x hello.sh          # only once
./hello.sh
./hello.sh Mina
bash hello.sh Mina         # also without chmod
bash -n hello.sh           # only check the spelling
bash -x hello.sh           # show each line before it runs
```

| First line | Means |
| `#!/usr/bin/env bash` | The Bash that comes first in the `PATH`. Take this one |
| `#!/bin/bash` | Always this Bash |
| `#!/bin/sh` | A simpler shell. No `[[ ]]`, no arrays |

`# text` :: A comment, to the end of the line
`: 'text over several lines'` :: A trick for a long comment

## Variables

`name="Mina"` :: No spaces around the `=`
`echo "$name"` :: Use it
`echo "${name}_old"` :: Braces, when a letter follows
`readonly limit=10` :: Can never change
`unset name` :: Away with it
`export name` :: Programs that you start get it too
`today=$(date +%F)` :: The output of a command
`lines=$(wc -l < list.txt)` :: Only the number, without the name
`text=$(< list.txt)` :: The whole file

### Quotes

| You write | You get |
| `"Hi $name"` | `Hi Mina` |
| `'Hi $name'` | `Hi $name`, exactly as it stands |
| `$'one\ntwo'` | Two lines |

> Put quotes around every variable: `rm "$file"`. Without them, a name such as `my notes.txt` becomes two files, and `*` becomes all of them.

### What the shell gives you

| Variable | Is |
| `$0` | The name of the script |
| `$1`, `$2`, `${10}` | The arguments |
| `$#` | How many there are |
| `"$@"` | All, each one for itself |
| `"$*"` | All, as one text |
| `$?` | Did the last command work? 0 means yes |
| `$$` | Number of this process |
| `$!` | Number of the last background process |
| `$_` | Last word of the command before |
| `${PIPESTATUS[0]}` | Result of the first command of a pipe |
| `$RANDOM` | A number from 0 to 32767 |
| `$SECONDS` | Seconds since the start |
| `$EPOCHSECONDS` | Seconds since 1970 |
| `$LINENO` | This line |

### If it has no value

`${name:-Mina}` :: `name`, or `Mina` if it is empty or missing
`${name:=Mina}` :: The same, and `name` keeps it
`${name:+yes}` :: `yes` if there is a value, otherwise nothing
`${name:?no name}` :: Stop with this message if it is empty

## Change a text

::: cells | A hash cuts from the front, a percent sign from the back. One sign cuts the shortest fitting piece, two cut the longest.
path = /home/mina/ photo .tar .gz
##*/ = / photo* .tar* .gz*
##*. = / / / gz*
%.gz = /home/mina/* photo* .tar* /
%/* = /home/mina* / / /
:::

```bash Parts of a path
path=/home/mina/photo.tar.gz
echo "${path##*/}"         # photo.tar.gz       the name
echo "${path%/*}"          # /home/mina         the folder
echo "${path##*.}"         # gz                 the ending
echo "${path%.gz}"         # /home/mina/photo.tar
echo "${path%%.*}"         # /home/mina/photo
echo "${path#*/}"          # home/mina/photo.tar.gz
```

```bash Pieces, replacing, letters
word="hello world"
echo "${#word}"            # 11
echo "${word:0:5}"         # hello
echo "${word:6}"           # world
echo "${word: -5}"         # world      the space matters
echo "${word::-1}"         # hello worl
echo "${word/o/0}"         # hell0 world
echo "${word//o/0}"        # hell0 w0rld
echo "${word/#hello/bye}"  # bye world   only at the start
echo "${word/%world/all}"  # hello all   only at the end
echo "${word^}"            # Hello world
echo "${word^^}"           # HELLO WORLD
upper=HELLO
echo "${upper,,}"          # hello
echo "${upper,}"           # hELLO
```

### Special forms

`"${word@Q}"` :: With quotes, safe to use as input again
`"${word@U}"`, `"${word@L}"`, `"${word@u}"` :: Large, small, only the first letter large
`"${word@E}"` :: Turns `\n` and similar into the real thing
`"${word@A}"` :: As a line that creates the variable again
`"${!prefix_@}"` :: Names of all variables that begin with `prefix_`
`"${!pointer}"` :: The value of the variable whose name is in `pointer`

## Numbers

```bash Count
a=7
echo $((a + 3))            # 10
echo $((a / 2))            # 3       only whole numbers
echo $((a % 2))            # 1       what is left over
echo $((a ** 2))           # 49
((a++))                    # a is now 8
((a += 2))                 # a is now 10
echo $((RANDOM % 6 + 1))   # a dice
awk 'BEGIN { print 7 / 2 }'      # 3.5
printf '%.2f\n' 3.14159          # 3.14
```

`declare -i count=5` :: `count` is always a number. `count+=1` then adds 1

> With `set -e`, `((n++))` stops the script when `n` was 0, because its result is 0. Write `n=$((n + 1))`.

## Decide

```bash if
age=20
if [[ $age -ge 18 ]]; then
  echo "adult"
elif [[ $age -ge 13 ]]; then
  echo "teenager"
else
  echo "child"
fi
```

```bash case
fruit=lemon
case "$fruit" in
  apple | cherry) echo "red" ;;
  banana | lemon) echo "yellow" ;;
  *)              echo "I do not know" ;;
esac
```

> A space must stand behind `[[` and before `]]`. `[[$age` is an error, because `[[` is a word of its own.

| Text | True if |
| `[[ -z $a ]]` | it is empty |
| `[[ -n $a ]]` | it is not empty |
| `[[ -v a ]]` | the variable exists. The name stands without `$` |
| `[[ $a == "$b" ]]` | both are the same |
| `[[ $a != "$b" ]]` | they are different |
| `[[ $a == *.txt ]]` | it fits the pattern. No quotes around the pattern |
| `[[ $a < $b ]]` | `a` comes first in the alphabet |
| `[[ $a =~ ^[0-9]+$ ]]` | it fits the regular expression: only digits |

| Numbers | True if |
| `[[ $a -eq $b ]]` | equal |
| `[[ $a -ne $b ]]` | not equal |
| `[[ $a -lt $b ]]`, `-le` | less, less or equal |
| `[[ $a -gt $b ]]`, `-ge` | greater, greater or equal |
| `(( a < b ))` | the same with the usual signs |

| Files | True if |
| `[[ -e $f ]]` | it exists |
| `[[ -f $f ]]` | it is a file |
| `[[ -d $f ]]` | it is a folder |
| `[[ -L $f ]]` | it is a link |
| `[[ -s $f ]]` | it is not empty |
| `[[ -r $f ]]`, `-w`, `-x` | you may read, write, run it |
| `[[ $f -nt $g ]]`, `-ot` | it is newer, older |
| `[[ $f -ef $g ]]` | both are the same file |

`[[ $a && $b ]]` :: Both. `||` is one of them, `!` is not
`[[ -f list.txt ]] && echo "there"` :: Short form of `if`
`if grep -q error log.txt; then` :: Any command can be the question

> `a && b || c` is not the same as `if`. When `b` fails, `c` runs too.

```bash Take pieces out with a regular expression
day="2026-12-31"
if [[ $day =~ ^([0-9]{4})-([0-9]{2}) ]]; then
  echo "year ${BASH_REMATCH[1]}, month ${BASH_REMATCH[2]}"
fi
```

## Repeat

```bash for
for colour in red green blue; do
  echo "$colour"
done

for i in {1..5}; do echo "$i"; done        # 1 2 3 4 5
for i in {0..10..5}; do echo "$i"; done    # 0 5 10
for ((i = 0; i < 3; i++)); do echo "$i"; done

for file in *.txt; do
  [[ -e $file ]] || continue               # no file fits
  echo "$file: $(wc -l < "$file") lines"
done

for argument in "$@"; do
  echo "$argument"
done
```

```bash while and until
n=3
while [[ $n -gt 0 ]]; do
  echo "$n"
  n=$((n - 1))
done

until [[ $n -ge 3 ]]; do
  n=$((n + 1))
done

while true; do
  echo "once"
  break                    # leave. continue goes to the next round
done
```

```bash A file, line by line
while IFS= read -r line; do
  echo "[$line]"
done < list.txt

mapfile -t lines < list.txt         # all lines into an array
echo "${#lines[@]} lines"
```

> `cat list.txt | while read ...` runs in a shell of its own. Variables that you change in the loop are lost afterwards. Write `done < list.txt`, or `done < <(command)`.

## Functions

```bash Give a text back with echo, and a yes or no with return
greet() {
  local name="$1"          # only inside the function
  echo "Hello, $name"
}

is_number() {
  [[ $1 =~ ^[0-9]+$ ]]     # the last command is the result
}

has_file() {
  if [[ -f $1 ]]; then
    return 0               # 0 is yes
  fi
  return 1                 # everything else is no
}

text=$(greet Mina)
echo "$text"
if is_number 42; then echo "a number"; fi
has_file nothing.txt || echo "not there"
```

> `return` takes only a number from 0 to 255. A text goes out with `echo`.

## Lists

::: cells | The first place has the number 0. Negative numbers count from the end.
fruits = apple banana cherry
index = 0 1 2
from the end = -3 -2 -1
:::

```bash Arrays
fruits=(apple banana cherry)
echo "${fruits[0]}"          # apple
echo "${fruits[-1]}"         # cherry
echo "${fruits[@]}"          # all
echo "${#fruits[@]}"         # 3
echo "${#fruits[0]}"         # 5, letters of apple
echo "${!fruits[@]}"         # 0 1 2
echo "${fruits[@]:1:2}"      # banana cherry

fruits+=(orange)             # one more
fruits[1]=mango              # another one
unset 'fruits[0]'            # leaves a hole
fruits=("${fruits[@]}")      # closes the hole
more=("${fruits[@]}" plum)   # join
for f in "${fruits[@]}"; do echo "$f"; done
```

```bash With names instead of numbers
declare -A price
price[apple]=3
price[kiwi]=5
echo "${price[apple]}"       # 3
echo "${#price[@]}"          # 2
for name in "${!price[@]}"; do
  echo "$name costs ${price[$name]}"
done
[[ -v price[plum] ]] || echo "no plum"
unset 'price[kiwi]'
```

## In and out

```bash Ask
read -r -p "Your name: " name
read -r -s -p "Password: " password; echo      # not visible
read -r -t 5 -p "Quick: " answer || answer=""  # five seconds
read -r -n 1 -p "Go on? [y/n] " key; echo      # one key
echo "$name $answer $key ${#password}"
```

```bash Print
printf 'Hello %s, you are %d\n' Mina 31
printf '%-10s|%5d|\n' apple 3       # columns
printf '%05.1f\n' 3.14159           # 003.1
printf '%s\n' one two three         # once for each
printf -v line '%03d' 7             # into a variable
echo "$line"                        # 007
echo "Something is wrong" >&2       # as an error
```

`command > file` :: Output into a file. `>>` puts it at the end
`command 2> file` :: Only the errors
`command > file 2>&1` :: Both. Short: `&> file`
`command 2> /dev/null` :: Without errors
`command < file` :: Input from a file
`command | tee file` :: Screen and file

```bash Several lines of text
name=Mina
cat <<EOF > letter.txt
Dear $name,
today is $(date +%F).
EOF

cat <<'EOF'
Here $name stays as it is.
EOF

tr '[:lower:]' '[:upper:]' <<< "one line"
```

```bash The output of a command as a file
diff <(ls folder1) <(ls folder2) || true

while IFS= read -r file; do
  echo "found $file"
done < <(find . -name "*.txt")
```

`tr -d '[:space:]'` :: Delete all spaces. `-s` makes one out of several, `-c` means all others

## Options of your script

```bash backup.sh -v -o out.tar.gz folder
usage() { echo "Usage: $0 [-v] [-o file] folder" >&2; exit 2; }

verbose=0
output=backup.tar.gz
while getopts ":vo:h" option; do
  case "$option" in
    v) verbose=1 ;;
    o) output="$OPTARG" ;;
    h) usage ;;
    :) echo "-$OPTARG needs a value" >&2; usage ;;
    *) echo "I do not know -$OPTARG" >&2; usage ;;
  esac
done
shift $((OPTIND - 1))              # now $1 is the folder
[[ $# -eq 1 ]] || usage
if [[ $verbose -eq 1 ]]; then echo "$1 goes into $output"; fi
```

```bash Long options too
name="" ; force=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    -n | --name)  name="${2:?--name needs a value}"; shift 2 ;;
    --name=*)     name="${1#*=}"; shift ;;
    -f | --force) force=1; shift ;;
    --)           shift; break ;;
    -*)           echo "I do not know $1" >&2; exit 2 ;;
    *)            break ;;
  esac
done
echo "name=$name force=$force rest=$*"
```

## Mistakes

| Setting | Does |
| `set -e` | Stop when a command fails |
| `set -u` | Stop when a variable does not exist |
| `set -o pipefail` | A pipe fails if any part of it fails |
| `set -x` | Show each command. `set +x` ends it |
| `set -o noclobber` | `>` does not overwrite a file |

> `set -e` does not look into conditions, or to the left of `&&` and `||`. It helps, but you still must think about what can fail.

```bash Always clean up
folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT       # runs in any case
echo "work" > "$folder/part.txt"
```

```bash Say where it went wrong
set -E                             # also inside functions
trap 'echo "Error in line $LINENO: $BASH_COMMAND" >&2' ERR
```

`exit 0` :: The script ends, and all is well. `exit 1` means that something failed
`command || true` :: This one may fail
`command || { echo "failed" >&2; exit 1; }` :: Your own message
`shellcheck script.sh` :: Finds most mistakes before they happen

## Patterns for names

`*` :: Anything. `?` is one character, `[abc]` is one of these
`{a,b}.txt` :: `a.txt b.txt`. Also when there is no such file
`{01..10}` :: `01 02 ... 10`

| `shopt -s ...` | Does |
| `nullglob` | A pattern that fits nothing becomes nothing |
| `failglob` | It becomes an error |
| `globstar` | `**/*.txt` also looks in all folders below |
| `dotglob` | `*` also finds hidden files |
| `nocaseglob` | Capital letters do not matter |
| `extglob` | More patterns: `!(*.txt)` is everything except these, `@(a|b)` is one of them |

## At the same time

```bash In the background
sleep 1 & first=$!
sleep 1 & second=$!
wait "$first" "$second"            # one second together, not two
echo "both are ready"

(cd folder1 && ls)                 # the cd is only inside ( )
pwd                                # still the old folder
```

`find . -name "*.png" -print0 | xargs -0 -P 4 -n 1 echo` :: Four at a time

## Where is my script?

```bash The folder of the script, from wherever you start it
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
echo "$here"
# source "$here/helpers.sh"        # take functions from another file
```

`command -v git > /dev/null || echo "Please install git"` :: Is a program there?
`command -V cd` :: What is it: a program, a function, an alias?

## A whole script

```bash backup-folder.sh
#!/usr/bin/env bash
# Packs a folder and keeps the newest seven copies.
set -euo pipefail

fail() { echo "backup: $*" >&2; exit 1; }

[[ $# -eq 2 ]] || fail "use: $0 <folder> <target>"
source_folder=$1
target=$2
[[ -d $source_folder ]] || fail "$source_folder is not a folder"
mkdir -p "$target"

name="$(basename "$source_folder")-$(date +%Y%m%d-%H%M%S).tar.gz"
part="$target/.$name.part"
trap 'rm -f "$part"' EXIT

tar -czf "$part" -C "$(dirname "$source_folder")" "$(basename "$source_folder")"
mv "$part" "$target/$name"         # only a finished file gets its name
echo "wrote $target/$name"

mapfile -t old < <(find "$target" -maxdepth 1 -name "*.tar.gz" | sort -r | tail -n +8)
if [[ ${#old[@]} -gt 0 ]]; then
  rm -- "${old[@]}"
  echo "deleted ${#old[@]} old copies"
fi
```

## New in Bash 5.3

`${ command; }` :: Like `$(command)`, but without a new process, so it is faster
`source -p folder1:folder2 file` :: Look for the file in these folders
`GLOBSORT=mtime` :: Sort what `*` finds by date
