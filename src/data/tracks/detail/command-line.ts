import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const commandLineLessons: Lesson[] = [
  {
    slug: "your-first-hour-at-the-prompt",
    title: "Your first hour at the prompt",
    summary: "Open a terminal, read the prompt, type commands with options, and understand every column of a long file list.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Start here if you have never used Linux. You need a terminal: any Linux system, WSL on Windows, or a throwaway container with `docker run -it ubuntu:24.04 bash`. Type each command yourself and compare."),
      heading("Who is talking to whom"),
      text("Three programs work together. The terminal is the window: it shows letters and passes on your keys. The shell reads the line you typed and carries it out. On most Linux systems the shell is called Bash. The third program is the command that the shell starts for you."),
      text("Before each line, the shell prints a prompt. It means: I am ready, please type."),
      code("A prompt and its parts", `
asha@box:~/lab$

asha    who you are
box     the name of the computer
~/lab   where you are; ~ stands for your home directory
$       an ordinary user; # would mean the administrator`),
      text("In this course, `$ ` at the start of a line in a code block is the prompt. Do not type it. Lines without it are answers."),
      heading("Try a wrong one first"),
      code("Two different complaints", `
$ LS
LS: command not found
$ ls -z
ls: invalid option -- 'z'
Try 'ls --help' for more information.`),
      text("The first message comes from the shell. It found no command with this name, because Linux treats `LS` and `ls` as two names. The second message comes from `ls` itself. It was started and did not understand `-z`. Always look at who is complaining: the name stands in front of the colon."),
      text("Now some harmless commands that work. `date` shows date and time, `cal` a calendar, `df -h` the free space on your disks, and `free -h` the memory. If `cal` is missing, a later lesson shows how to install a package."),
      heading("Where am I?"),
      text("Files live in directories, which many people call folders. All directories form one single tree. It starts at `/`, the root. There are no drive letters. A second disk or a USB stick simply appears as a directory somewhere in this tree."),
      text("You always stand in one directory, the working directory. When you log in, it is your home directory."),
      code("Make a place to practise, and walk around", `
$ mkdir -p lab/notes lab/photos
$ cd lab
$ pwd
/home/asha/lab
$ cd notes
$ cd ..
$ cd -
/home/asha/lab/notes
$ cd ~/lab`),
      text("`pwd` prints the working directory. `cd` changes it. `..` is the directory above. `cd -` jumps back to the place before and prints it. `cd` alone always brings you home."),
      text("A path is the way to a file or directory. There are two kinds:"),
      list(
        "An absolute path begins with `/` and starts at the root: `/home/asha/lab/notes`. It means the same place wherever you stand.",
        "A relative path starts where you stand. From `lab`, the same place is called `notes`. From `photos`, it is called `../notes`: one up, then down.",
      ),
      text("If a command says \"No such file or directory\", type `pwd` first and compare it with your path. The home directory of another user is written with the name: `~ben`."),
      heading("The shape of a command"),
      text("Most lines have the same form: a command, then options, then arguments. Options change how it works. Arguments say what it works on."),
      list(
        "A short option has one dash and one letter: `ls -l`.",
        "Several short options can share a dash: `ls -lh` is `ls -l -h`.",
        "A long option has two dashes and a word: `ls --reverse`. It is slower to type and easier to read.",
      ),
      text("The parts are separated by spaces. That is why a space inside a file name is a nuisance. Use `garden-plan.txt` or `garden_plan.txt` instead."),
      heading("Reading a long list"),
      code("Put something into the directory, then look", `
$ echo "Water the beans" > notes/today.txt
$ cp /etc/services big.txt
$ ls -l
total 24
-rw-r--r-- 1 asha asha 12813 Dec 24 13:23 big.txt
drwxr-xr-x 2 asha asha  4096 Dec 24 13:23 notes
drwxr-xr-x 2 asha asha  4096 Dec 24 13:23 photos`),
      text("Read one line from left to right:"),
      list(
        "`-` or `d`: an ordinary file or a directory. The nine letters behind it are the access rights.",
        "`1`: how many names (hard links) this file has.",
        "`asha asha`: the owner and the group.",
        "`12813`: the size in bytes.",
        "Date and time of the last change, then the name.",
      ),
      text("Useful additions: `-h` writes sizes as `13K`, `-S` sorts by size, `-t` sorts by time with the newest first, `-r` reverses the order. `ls -ltr` therefore puts the newest file at the bottom, right above your next prompt. `ls -F` marks directories with `/`. `ls -d notes` shows the directory itself and not what is in it."),
      text("Names that begin with a dot are hidden. `ls -a` shows them, together with `.` and `..`. `ls -A` leaves these two out. Hidden files are not secret. Programs use them for settings."),
      heading("Looking into files"),
      text("The end of a name, such as `.txt`, means little to Linux. The command `file` looks at the content."),
      code("Ask what it is before you open it", `
$ file notes/today.txt photos /bin/ls
notes/today.txt: ASCII text
photos:          directory
/bin/ls:         ELF 64-bit LSB pie executable, x86-64, ... (shortened)
$ less big.txt`),
      text("`less` shows a text page by page. Space or Page Down goes forward, `b` goes back, `g` and `G` jump to the start and the end. `/udp` and Enter searches, `n` finds the next place, `h` shows help, and `q` leaves."),
      note("If you print a program by accident, the terminal may show nonsense from then on. Type `reset` and press Enter, even if you cannot see what you type."),
      text("When you are finished, type `exit` or press Ctrl+D on an empty line."),
    ],
    check: {
      question: "You type `cd /etc`, then `cd /tmp`, then `cd -`. Where are you?",
      options: ["In your home directory", "In `/`", "In `/tmp`", "In `/etc`"],
      answer: 3,
      why: "The dash means the directory where you were before the last `cd`.",
    },
  },
  {
    slug: "copying-linking-and-choosing-by-pattern",
    title: "Copying, linking and choosing by pattern",
    summary: "Copy, move and remove files without accidents, choose many names with wildcards, and see what the two kinds of links really are.",
    level: "beginner",
    minutes: 13,
    body: [
      text("In this lesson you build a small mess on purpose and learn what each command does in the awkward cases."),
      heading("Copy"),
      code("Watch what cp does", `
$ cd ~/lab
$ cp notes/today.txt notes/copy.txt
$ cp -v notes/*.txt photos
'notes/copy.txt' -> 'photos/copy.txt'
'notes/today.txt' -> 'photos/today.txt'`),
      text("With two names, `cp` copies one file. With more names, the last one must be a directory. `cp` overwrites an existing file without a question. These options help:"),
      list(
        "`-i` asks before it overwrites. `-n` never overwrites.",
        "`-v` reports each step.",
        "`-r` copies a directory with everything below it.",
        "`-a` does the same and also keeps dates, rights and links. Use it for backups.",
        "`-u` copies only files that are missing or newer than the copy.",
      ),
      text("Now a surprise. Run the same recursive copy twice:"),
      code("The target exists the second time", `
$ cp -r notes backup1
$ ls backup1
copy.txt  today.txt
$ cp -r notes backup1
$ ls backup1
copy.txt  notes  today.txt`),
      text("The first time, `backup1` did not exist, so it became the copy. The second time it existed, so the copy was put inside it. `mv` behaves in the same way. If you mean the content, write `cp -r notes/. backup1`."),
      heading("Move and remove"),
      text("`mv old new` renames. `mv file directory` moves. Both have `-i`, `-n`, `-u` and `-v` with the same meaning."),
      code("Two ways to remove a directory", `
$ rmdir photos
rmdir: failed to remove 'photos': Directory not empty
$ rm -r backup1`),
      text("`rmdir` removes only an empty directory, so it is the careful tool. `rm -r` removes everything below. `rm -f` does not complain and does not ask. There is no undo."),
      heading("Wildcards"),
      text("A wildcard is a pattern for names. The shell replaces the pattern with all names that fit, sorted, and only then starts the command."),
      list(
        "`*` is any text, also no text.",
        "`?` is exactly one character.",
        "`[abc]` is one of these characters, `[0-9]` one from a range, `[!0-9]` one that is not in the range.",
        "`[[:digit:]]`, `[[:upper:]]`, `[[:lower:]]`, `[[:alpha:]]` and `[[:alnum:]]` are named groups of characters.",
      ),
      text("If you mean small letters, write `[[:lower:]]` and not `[a-z]`. In some programs and older shells, the range also catches capital letters, depending on the language settings."),
      code("Test a pattern with echo", `
$ touch report1.txt report2.txt reportA.txt Report3.txt draft.txt .note.txt
$ echo report?.txt
report1.txt report2.txt reportA.txt
$ echo report[[:digit:]].txt
report1.txt report2.txt
$ echo [[:upper:]]*
Report3.txt
$ echo zz*
zz*`),
      text("Look at the last answer. If no name fits, Bash leaves the pattern as it is, and the command receives a star. Also note that `.note.txt` never appeared. A leading dot must be written in the pattern: `.n*`."),
      note("One space can destroy a directory. `rm *.txt` removes text files. `rm * .txt` removes everything, and then complains that `.txt` does not exist. Replace `rm` with `echo` or `ls` first, look, and only then remove."),
      heading("Names and files are two things"),
      text("On disk, a file is a numbered record, the inode. It holds the rights, the dates and the place of the content. A name in a directory only points to such a number. A second name for the same number is a hard link."),
      code("Three names, two files", `
$ echo "beans 2026" > beans.txt
$ ln beans.txt second.txt
$ ln -s beans.txt sign.txt
$ ls -li beans.txt second.txt sign.txt
2015611 -rw-r--r-- 2 asha asha 11 Dec 24 13:23 beans.txt
2015611 -rw-r--r-- 2 asha asha 11 Dec 24 13:23 second.txt
2015612 lrwxrwxrwx 1 asha asha  9 Dec 24 13:23 sign.txt -> beans.txt`),
      text("The first column, shown by `-i`, is the inode number. `beans.txt` and `second.txt` have the same number, and the count behind the rights is 2. Neither of them is the original. `sign.txt` is a symbolic link: its own small file, marked with `l`, whose content is a path. Its size is 9, because `beans.txt` has nine letters."),
      code("Remove one name", `
$ rm beans.txt
$ cat second.txt
beans 2026
$ cat sign.txt
cat: sign.txt: No such file or directory`),
      text("The content is still there through its second name. The symbolic link now points to nothing. Such a broken link is often shown in red."),
      text("A symbolic link that works is transparent. Reading and writing go through it to the target. Only `rm` stops at the link itself:"),
      code("Written through the link, then the link removed", `
$ echo "peas 2026" > peas.txt
$ ln -s peas.txt p
$ echo "peas 2027" >> p
$ cat peas.txt
peas 2026
peas 2027
$ rm p
$ ls peas.txt
peas.txt`),
      text("Hard links cannot cross to another filesystem, and you cannot make one for a directory. Symbolic links can do both, so you will meet them much more often."),
      heading("Relative links have a trap"),
      text("The path in a symbolic link is read from the place of the link, not from the place where you stood."),
      code("Standing in ~/lab", `
$ mkdir x
$ ln -s notes/today.txt x/a
$ cat x/a
cat: x/a: No such file or directory
$ ln -s ../notes/today.txt x/b
$ cat x/b
Water the beans`),
      text("`x/a` looks for `x/notes/today.txt`. `ln -sr notes/today.txt x/c` works out the correct relative path for you."),
      text("A common use is a name that always means the newest version: `tool -> tool-1.5`. Programs use `tool`, and after an update you only turn the sign: `ln -sfn tool-1.6 tool`."),
      heading("Where does my system keep things?"),
      text("`ls -l /` shows the top of the tree. On many current systems, `/bin`, `/sbin` and `/lib` are themselves symbolic links into `/usr`. Older texts describe them as separate places. Walk through `/etc`, `/var/log` and `/usr/share/doc` with `cd`, `ls`, `file` and `less`. You cannot damage anything by looking."),
    ],
    check: {
      question: "`a.txt` and `b.txt` are hard links to the same file. You run `rm a.txt`. What happens to `b.txt`?",
      options: ["It becomes a broken link", "Nothing, the content can still be read through it", "It is removed as well", "It becomes empty"],
      answer: 1,
      why: "The content disappears only when the last name is gone and no program has it open.",
    },
  },
  {
    slug: "help-history-and-fast-keys",
    title: "Help, history and fast keys",
    summary: "Find out what a command really is, read the manual without fear, and let the keyboard and the history do the typing.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Nobody knows all options by heart. Experts are quick because they find an answer in ten seconds and never type a long line twice."),
      heading("Four kinds of commands"),
      code("Ask with type", `
$ alias ll='ls -l'
$ type ls cd ll if
ls is /usr/bin/ls
cd is a shell builtin
ll is aliased to \`ls -l'
if is a shell keyword`),
      list(
        "A program is a file on disk, such as `/usr/bin/ls`.",
        "A builtin is a part of the shell, such as `cd`.",
        "An alias is a short name for a longer text.",
        "A function is a small script kept in the shell. You will write some later. A keyword such as `if` belongs to the language of the shell.",
      ),
      text("`which` finds only programs. `type -a echo` shows that `echo` exists twice: as a builtin and as a file. The builtin wins."),
      text("An alias can even hide a command of the same name. On many systems, `ls` is really `ls --color=auto`. A backslash in front, `\\ls`, starts the original once."),
      heading("Where the help is"),
      list(
        "For a builtin: `help cd`.",
        "For a program: `ls --help`, or the manual page with `man ls`.",
        "If you do not know the name: `apropos partition` searches the short descriptions of all manual pages. `man -k` is the same.",
        "One line only: `whatis passwd`.",
        "Longer handbooks for GNU tools: `info coreutils`.",
        "In `info`, `n` goes to the next chapter, `p` to the previous, `u` up, Enter follows a link, and `q` leaves.",
        "Notes and examples from the package: `/usr/share/doc`. Files there that end in `.gz` are compressed. `zless` shows them.",
      ),
      text("A usage line has its own small language. Square brackets mean that a part may be left out. Three dots mean that it may be repeated. A vertical bar means one or the other."),
      code("A usage line and how to read it", `
Usage: mkdir [OPTION]... DIRECTORY...

You may give options, as many as you like.
You must give at least one directory, and you may give more.`),
      text("The manual has numbered sections: 1 for commands, 5 for file formats, 8 for administration. The same word can stand in several."),
      code("One word, three pages", `
$ whatis passwd
passwd (1)           - change user password
passwd (1ssl)        - OpenSSL application commands
passwd (5)           - the password file`),
      text("`man passwd` opens the first. `man 5 passwd` opens the description of the file. Inside `man` you use the keys of `less`: `/` to search, `n` for the next hit, `q` to leave. A small container or a minimal server may have no manual pages, because they were left out to save space."),
      text("A manual page is a reference and not a course. It explains every option, but often gives few examples. The parts always have the same names: `NAME`, `SYNOPSIS` (the usage line), `DESCRIPTION`, and sometimes `EXAMPLES`, `EXIT STATUS` and `SEE ALSO`. Do not read it from top to bottom. Type `/^ *-S` to jump to the place that explains `-S`."),
      heading("Your own short commands"),
      text("First test the line, then check that the name is free, then create the alias."),
      code("Several steps in one word", `
$ type today
bash: type: today: not found
$ alias today='date +%A; ls -lt | head -n 5'
$ today`),
      text("The semicolon separates two commands in one line. `alias` alone lists all of them, and `unalias today` removes one. An alias lives only as long as this shell. A later lesson shows how to keep it."),
      heading("Moving in the line"),
      text("You do not need the arrow keys for long ways. Bash uses a library called Readline, and its keys work in many other programs too."),
      list(
        "Ctrl+A and Ctrl+E: to the start and to the end of the line.",
        "Alt+B and Alt+F: one word back or forward.",
        "Ctrl+U and Ctrl+K: cut everything before or after the cursor.",
        "Ctrl+W: cut the word before the cursor. Alt+D: cut to the end of the word.",
        "Ctrl+Y: put the cut text back.",
        "Alt+T: swap two words. Ctrl+T: swap two letters.",
        "Alt+U and Alt+L: make the word capital or small.",
        "Ctrl+L: clean the screen.",
      ),
      text("If Alt does not work in your terminal, press and release Esc first. Copying with Ctrl+C does not work here, because it stops a program. In most terminal windows, use Ctrl+Shift+C and Ctrl+Shift+V."),
      text("On most Linux desktops, there is a second way: mark text with the mouse, then press the middle button to paste it. Read a pasted line before you press Enter."),
      text("Try this: type `cp notes/today.txt photos`, then Ctrl+A, Alt+D, and type `mv`."),
      heading("Let Tab type"),
      text("Type `ls no` and press Tab. The shell completes `notes/`. If several names fit, the first Tab completes the common part, and the second shows all choices. Tab also completes commands, variables that start with `$`, users that start with `~`, and for many commands even options."),
      text("Tab does more than save time. If it does not complete a name, the name is probably wrong."),
      heading("The history"),
      code("The list has numbers", `
$ history 3
    7  ls -d /etc
    8  echo beans peas corn
    9  history 3`),
      text("The arrow keys go through the list one by one. For older lines, press Ctrl+R and type a part of the command. Press Ctrl+R again for an older hit. Enter runs it, Ctrl+J copies it into the line so that you can change it first, and Ctrl+G gives up."),
      text("A sequence of old commands can be repeated, too. Go back to the first one and press Ctrl+O instead of Enter. Bash runs it and puts the next line of the history in front of you."),
      text("The exclamation mark also calls old lines:"),
      list(
        "`!!` is the last command, and `!$` is its last word.",
        "`!8` is number 8 in the list.",
        "`!ls` is the last command that began with `ls`.",
        "`!ls:p` only prints that command and puts it into the history. Look, then press the up arrow.",
      ),
      code("The shell prints the line before it runs it", `
$ echo beans peas corn
beans peas corn
$ echo last word: !$
echo last word: corn
last word: corn`),
      text("When you leave the shell, the list is written to `~/.bash_history`. A line that begins with a space is not kept if `HISTCONTROL` contains `ignorespace` or `ignoreboth`. This is no safe place for passwords all the same, so do not type them into a command."),
      heading("Record a whole session"),
      text("`script session.txt` starts a new shell and writes everything you see into the file until you type `exit`. It is a good way to document an installation."),
    ],
    check: {
      question: "`man 5 passwd` and `man passwd` show different pages. Why?",
      options: ["The first is a newer edition", "5 is the number of pages to show", "The first shows five examples", "5 is the section for file formats, so it describes the file and not the command"],
      answer: 3,
      why: "The number before the word chooses the section of the manual.",
    },
  },
  {
    slug: "sending-output-where-you-want-it",
    title: "Sending output where you want it",
    summary: "Save results and errors in files, join small commands into pipelines, and avoid the three classic ways to lose a file.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A command does not know whether its output goes to a screen, a file or another program. The shell connects the ends before it starts the command. This idea makes many small tools as strong as one large one."),
      heading("Three streams"),
      text("Each program starts with three open channels. Standard output, number 1, carries results. Standard error, number 2, carries messages. Standard input, number 0, is where the program reads. At first, both outputs lead to your screen, so you cannot tell them apart."),
      code("Now you can", `
$ ls . notthere > out.txt
ls: cannot access 'notthere': No such file or directory
$ cat out.txt
.:
out.txt`),
      text("The result went into the file. The message still came to the screen. Notice also that `out.txt` lists itself. The shell created the file before it started `ls`."),
      heading("Replace or add"),
      code("> starts again, >> adds", `
$ echo one > n
$ echo two > n
$ cat n
two
$ echo three >> n
$ cat n
two
three`),
      text("`> n` without any command empties a file or creates an empty one."),
      heading("The errors too"),
      list(
        "`2> err.txt` sends only the messages to a file.",
        "`> all.txt 2>&1` sends both to the same file. Read it as: channel 2 goes where channel 1 goes now.",
        "`&> all.txt` is the short form in Bash, and `&>> all.txt` adds.",
        "`2> /dev/null` throws messages away. `/dev/null` is a device that swallows everything.",
      ),
      text("The order counts. The shell reads from left to right:"),
      code("The wrong order", `
$ ls . notthere 2>&1 > only.txt
ls: cannot access 'notthere': No such file or directory`),
      text("When `2>&1` was read, channel 1 still led to the screen. So the errors went there and stayed there."),
      heading("Pipelines"),
      text("A vertical bar, the pipe, joins two commands: what the left one prints, the right one reads. A program that reads, changes and writes text is called a filter."),
      code("A list with doubles", `
$ printf 'pear\\napple\\nplum\\napple\\nfig\\n' > fruit
$ sort fruit | uniq
apple
fig
pear
plum
$ sort fruit | uniq -d
apple
$ sort fruit | uniq | wc -l
4
$ ls /usr/bin | grep zip | head -n 3
bunzip2
bzip2
bzip2recover`),
      list(
        "`sort` puts lines in order. `uniq` removes equal neighbours, and `uniq -d` shows only the doubles.",
        "`wc` counts lines, words and bytes. `wc -l` counts only lines.",
        "`grep` keeps lines with a text. `-i` ignores capital letters, `-v` keeps all other lines.",
        "`head -n 3` shows the first three lines, `tail -n 3` the last three. `tail -f` waits and shows new lines as they come.",
      ),
      text("Build a long pipeline one step at a time. Run the first command, look, press the up arrow, add the next step."),
      text("Only channel 1 goes through the bar. Messages go to the screen. `command |& less` sends both."),
      heading("A branch in the pipe"),
      text("`tee` writes what it reads into a file and also passes it on. This keeps an intermediate result:"),
      code("See the start, keep everything", `
$ sort fruit | tee sorted.txt | head -n 2
apple
apple
$ wc -l sorted.txt
5 sorted.txt`),
      heading("cat and the keyboard"),
      text("`cat` joins files: `cat part.1 part.2 > whole`. Without a file name, it reads your keyboard. Type `cat > list.txt`, write some lines, and press Ctrl+D on an empty line. Ctrl+D means that no more input will come. You have just written a file without an editor."),
      text("If a command seems to hang and you gave it no file, it is often waiting for exactly this. Press Ctrl+D, or Ctrl+C to stop it."),
      text("With `<`, a file becomes the input: `wc -l < fruit` prints 5 without the name, because `wc` never learns which file it was."),
      heading("Three ways to lose a file"),
      code("1. Reading and writing the same file", `
$ sort fruit > fruit
$ wc -c fruit
0 fruit`),
      text("The shell emptied `fruit` first. Then `sort` read an empty file. Use `sort -o fruit fruit`, or write to a new file and rename it."),
      text("The second way is a missing `>`: you wanted to add with `>>` and typed `>`. The third is to use `>` where you wanted `|`. If an administrator types `ls > less` in a directory with programs, a list of names replaces the program `less`."),
      code("A safety catch", `
$ set -o noclobber
$ echo x > fruit
bash: fruit: cannot overwrite existing file
$ echo x >| fruit`),
      text("With `noclobber`, the shell refuses to overwrite. `>|` says that you mean it. `set +o noclobber` switches the catch off."),
    ],
    check: {
      question: "What does `ls notthere | wc -l` show?",
      options: ["An error message on the screen and the number 0", "The number 1, because the message is one line", "Only the number 0, the message disappears", "Nothing, the pipeline stops"],
      answer: 0,
      why: "The message uses channel 2, which does not go through the pipe. `wc` receives no line at all.",
    },
  },
  {
    slug: "what-the-command-really-receives",
    title: "What the command really receives",
    summary: "Use echo as a measuring device to see how the shell rewrites your line, and choose the right quotes every time.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Between Enter and the start of a command, the shell rewrites your line. Most strange results come from this step. `echo` makes it visible, because it does nothing but print its arguments."),
      heading("Spaces only separate"),
      code("Where did the gaps go?", `
$ echo this    has   gaps
this has gaps
$ echo "this    has   gaps"
this    has   gaps`),
      text("In the first line, the shell cut the text into three words and threw the spaces away. `echo` received three arguments and printed them with one space between. In the second, the quotes made one single argument."),
      text("Here is a tiny function that counts arguments. Type it once, and use it in this lesson:"),
      code("A counter", `
$ count() { echo $#; }
$ count this    has   gaps
3
$ count "this    has   gaps"
1`),
      heading("Things the shell replaces"),
      code("One line for each kind", `
$ echo ~ ~ben
/home/asha /home/ben
$ echo *.txt
a.txt b.txt spring plan.txt
$ echo $USER
asha
$ echo $((7/2)) $((7%2)) $((2**10))
3 1 1024
$ echo $(date +%F)
2026-12-24
$ echo bed-{1..3} {01..03} x{1,2}{a,b}
bed-1 bed-2 bed-3 01 02 03 x1a x1b x2a x2b`),
      list(
        "A tilde becomes a home directory.",
        "A wildcard becomes names of files.",
        "`$` and a name become the value of a variable.",
        "`$(( ))` calculates with whole numbers. `/` cuts off the rest, and `%` gives the rest.",
        "`$( )` runs a command and puts its output here. Old scripts write this with backquotes.",
        "Braces produce words, whether such files exist or not.",
      ),
      text("Braces may stand inside braces, and ranges also work with letters and backwards: `echo {A{1,2},B{3,4}}` prints `A1 A2 B3 B4`, and `echo {Z..W}` prints `Z Y X W`. `$( )` often stands inside another command. `ls -l \"$(command -v cp)\"` shows the file of the program `cp`, wherever it lies."),
      text("Braces save real work. This creates 24 directories, one for each month of two years:"),
      code("Two braces are combined", `
$ mkdir -p {2025,2026}-{01..12}
$ ls | head -n 3
2025-01
2025-02
2025-03`),
      heading("Spelling mistakes are silent"),
      code("An unknown name is simply empty", `
$ echo "Hello $UESR"
Hello 
$ echo "Price: $5.00"
Price: .00`),
      text("`UESR` does not exist, so nothing is put there, and there is no warning. In the second line, `$5` means the fifth argument of a script. It is empty as well."),
      text("Hidden names are another silent case. `*` leaves them out. `echo .*` shows them, but before Bash 5.2 this also matched `.` and `..`, the directory itself and the one above. With `chmod -R 700 .*`, the directory above was changed, too. Use `ls -A` to see hidden names, and `.[!.]*` as a pattern that is safe everywhere."),
      heading("Three strengths of quotes"),
      code("The same text three times", `
$ echo $USER has $((6*7)) seeds: ~ {pea,bean} *.txt
asha has 42 seeds: /home/asha pea bean a.txt b.txt spring plan.txt
$ echo "$USER has $((6*7)) seeds: ~ {pea,bean} *.txt"
asha has 42 seeds: ~ {pea,bean} *.txt
$ echo '$USER has $((6*7)) seeds: ~ {pea,bean} *.txt'
$USER has $((6*7)) seeds: ~ {pea,bean} *.txt`),
      text("Without quotes, everything is replaced. Double quotes stop cutting into words, the tilde, wildcards and braces. Everything that begins with `$` still works. Single quotes stop all of it."),
      text("A backslash protects the one character after it: `echo \"Price: \\$5.00\"` prints `Price: $5.00`. It works inside double quotes and outside any quotes, but not inside single quotes."),
      heading("The file with a space"),
      code("Cut in two, unless you protect it", `
$ ls -l spring plan.txt
ls: cannot access 'spring': No such file or directory
ls: cannot access 'plan.txt': No such file or directory
$ ls -l "spring plan.txt"
-rw-r--r-- 1 asha asha 0 Dec 24 13:24 spring plan.txt`),
      text("`spring\\ plan.txt` works too, and this is what the Tab key writes. The best repair is a better name: `mv \"spring plan.txt\" spring-plan.txt`."),
      heading("Values are cut as well"),
      text("The result of a variable or of a command is cut into words too, if it stands without quotes."),
      code("The value has one line, the shell makes three words", `
$ v="one two three"
$ count $v
3
$ count "$v"
1
$ echo $(printf '1\\n2\\n3\\n')
1 2 3
$ echo "$(printf '1\\n2\\n3\\n')"
1
2
3`),
      text("Line breaks are separators too, so they vanished in the third command. The rule for daily work: put double quotes around `$name` and `$(command)`, unless you know why you want the cutting."),
      heading("Special characters"),
      text("Some characters have no key, such as a tab. `echo -e 'a\\tb\\nc'` prints a tab and a line break. In Bash, `$'a\\tb'` creates the character in any command, not only in `echo`. In scripts, `printf` is more dependable than `echo -e`, because `echo` differs between shells."),
      note("Not sure what a line will do? Put `echo` in front of it and read the answer. For a line with `>` or `|`, put the dangerous part in quotes first, because `echo` does not stop redirection."),
    ],
    check: {
      question: "What does `echo '$((3+4)) ~'` print?",
      options: ["7 and your home directory", "7 ~", "An error", "`$((3+4)) ~`"],
      answer: 3,
      why: "Single quotes switch off every replacement, also calculations and the tilde.",
    },
  },
  {
    slug: "who-may-do-what-by-experiment",
    title: "Who may do what: rights by experiment",
    summary: "Try out rights on files and directories, understand umask and the special bits, and build a directory that a team can share.",
    level: "beginner",
    minutes: 13,
    body: [
      text("You may already know that `rw-r-----` means read and write for the owner, read for the group and nothing for others. Here you test what these letters do in cases that surprise people."),
      heading("Who am I for the system?"),
      code("The numbers behind the names", `
$ id
uid=1001(asha) gid=1001(asha) groups=1001(asha),1003(garden)`),
      text("The kernel, the core of Linux, compares numbers. The names for them are in `/etc/passwd` (users) and `/etc/group` (groups). Every user has one main group and can be in more. The first person on a new system usually has number 1000, and the administrator, called root, always has 0. Change your own password with `passwd`."),
      text("The very first letter of a line from `ls -l` is not a right. It is the kind: `-` file, `d` directory, `l` symbolic link. In `/dev` you also see `c` and `b` for devices."),
      heading("Set rights in two ways"),
      code("With letters, then with numbers", `
$ echo hi > note
$ chmod go-r note
$ ls -l note
-rw------- 1 asha asha 3 Dec 24 13:24 note
$ chmod u=rw,g=r,o= note
$ stat -c '%a %A %n' note
640 -rw-r----- note
$ chmod 644 note`),
      text("With letters, `u` is the owner, `g` the group, `o` all others, and `a` everybody. `+` adds, `-` takes away, and `=` sets exactly. With numbers, add 4 for read, 2 for write and 1 for execute, once for each of the three. The number form always sets all nine rights at once."),
      text("The sums are quickly learned: 7 is `rwx`, 6 is `rw-`, 5 is `r-x`, 4 is `r--`, 0 is `---`. You will see 755 for programs and directories, 644 for ordinary files, and 600 and 700 for private ones."),
      heading("Rights on a directory"),
      text("A directory is a list of names. This explains the letters:"),
      list(
        "`r`: you may read the list of names.",
        "`w`: you may add, rename and remove names. It works only together with `x`.",
        "`x`: you may go through and reach what is behind the names.",
      ),
      code("Read without execute", `
$ mkdir box; echo a > box/f
$ chmod u=r box
$ ls box
f
$ cat box/f
cat: box/f: Permission denied`),
      code("Execute without read", `
$ chmod u=x box
$ ls box
ls: cannot open directory 'box': Permission denied
$ cat box/f
a`),
      text("In the second case, you can use a file only if you know its name."),
      text("Now the most surprising one. Who may delete a file?"),
      code("A file that nobody may write to", `
$ chmod 755 box
$ chmod 444 note
$ echo x >> note
bash: note: Permission denied
$ rm -f note
$ ls note
ls: cannot access 'note': No such file or directory`),
      text("Removing a file changes the directory, not the file. So the rights of the directory decide. If somebody may write in a directory, they may remove your files there, even files that they cannot read."),
      heading("Many files at once"),
      text("`chmod -R 644 tree` looks reasonable and locks you out, because the directories lose `x`. A capital `X` gives execute only to directories, and to files that already have it:"),
      code("The right way for a whole tree", `
$ chmod -R u=rwX,go=rX tree`),
      heading("What new files get"),
      text("Programs ask for `rw-rw-rw-` for a new file and `rwxrwxrwx` for a new directory. The umask takes rights away from this."),
      code("The mask at work", `
$ umask
0022
$ umask 077; touch private
$ umask 002; touch shared
$ ls -l private shared
-rw------- 1 asha asha 0 Dec 24 13:24 private
-rw-rw-r-- 1 asha asha 0 Dec 24 13:24 shared`),
      text("Each digit removes: 2 removes write, 7 removes everything. New files never get `x` by themselves. The setting lasts until you leave the shell."),
      heading("Three special bits"),
      list(
        "Set-user-ID, on a program: it runs with the rights of its owner and not with yours. `ls -l /usr/bin/passwd` shows `-rwsr-xr-x`. It needs this to change the file of passwords. Shell scripts ignore this bit on Linux.",
        "Set-group-ID, on a directory: new files inside belong to the group of the directory. The list shows `drwxrwsr-x`.",
        "The sticky bit, on a directory: only the owner of a file may remove it. `/tmp` is `drwxrwxrwt`, because everybody writes there.",
      ),
      text("As numbers, these are a fourth digit in front: 4, 2 and 1."),
      heading("A directory for a team"),
      text("Asha and Ben look after a garden and want to edit the same files. Both are in the group `garden`."),
      code("Prepare it as administrator", `
$ sudo groupadd garden
$ sudo usermod -aG garden asha
$ sudo usermod -aG garden ben
$ sudo mkdir /srv/garden
$ sudo chown :garden /srv/garden
$ sudo chmod 2775 /srv/garden
$ ls -ld /srv/garden
drwxrwsr-x 2 root garden 4096 Dec 24 13:24 /srv/garden`),
      text("Group membership is read at login. Log out and in again, then check with `id`. Never forget the `-a` in `usermod -aG`. Without it, the user leaves all other extra groups."),
      text("`chown` accepts several forms. `chown ben file` changes only the owner, `ben:garden` owner and group, and `:garden` only the group. `ben:` with nothing behind the colon takes Ben's main group. Only the administrator can give files away."),
      text("One step is still missing. Asha creates two files with two masks, and Ben tries to write into both:"),
      code("The mask decides whether it works", `
$ ls -l /srv/garden
-rw-r--r-- 1 asha garden 0 Dec 24 13:24 one
-rw-rw-r-- 1 asha garden 0 Dec 24 13:24 two
$ echo x >> /srv/garden/one
bash: /srv/garden/one: Permission denied
$ echo x >> /srv/garden/two`),
      text("File `one` was made with mask 022, file `two` with 002. So the members need `umask 002`. Ben may remove both files, because the group can write in the directory. If you do not want that, add the sticky bit: `sudo chmod +t /srv/garden`."),
      heading("Become somebody else"),
      text("`sudo command` runs one command as administrator and asks for your own password. `sudo -l` lists what you may do. `sudo -u ben command` runs it as Ben. `su - ben` opens a shell as Ben and asks for Ben's password."),
      text("`sudo` remembers your password for some minutes, and `sudo -k` forgets it at once. `sudo -i` opens a shell as administrator. If `su` should run only one command, put it into quotes: `su -c 'ls -l /srv' ben`. The quotes keep the command together as one argument."),
      code("sudo covers the command, not the arrow", `
$ sudo echo root > /etc/x1
bash: /etc/x1: Permission denied
$ echo root | sudo tee /etc/x1
root`),
      text("Your own shell opens the file for `>`, before `sudo` starts. In the second line, `tee` opens it with rights."),
      note("The administrator can do everything, also by mistake. Use `sudo` for single commands, and leave a root shell as soon as you can."),
    ],
    check: {
      question: "You may write in a directory, but a file in it belongs to somebody else and has mode 600. There is no sticky bit. What can you do?",
      options: ["Read the file", "Nothing at all", "Remove or rename the file", "Write into the file"],
      answer: 2,
      why: "Names belong to the directory. Reading and writing the content is decided by the file.",
    },
  },
  {
    slug: "processes-under-your-control",
    title: "Processes under your control",
    summary: "See which programs run, stop and continue them, send them to the background, and end one that does not listen.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A process is a program that is running. The kernel, the core of Linux, gives each a number, the PID, and lets them take turns on the processors. Each process was started by another one, its parent. The first process has number 1."),
      heading("Look"),
      code("Your own processes", `
$ sleep 300 &
[1] 18650
$ ps -o pid,ppid,stat,tty,cmd
    PID    PPID STAT TT       CMD
  18646   18640 Ss   pts/0    bash
  18650   18646 S    pts/0    sleep 300
  18651   18646 R+   pts/0    ps -o pid,ppid,stat,tty,cmd`),
      text("`sleep 300` does nothing for five minutes, so it is a harmless object for tests. Its parent, 18646, is the shell."),
      text("`ps` alone shows the processes of this terminal. `ps aux` shows all of the system, with the user, the share of processor and memory, and the command. The options without a dash are an old tradition of this one command."),
      text("In `ps aux`, `RSS` is the real memory a process holds, in kilobytes. `VSZ` is the space it has asked for, which is usually much more and seldom a reason to worry. A `?` in the column `TTY` means that the process belongs to no terminal. Most services look like this."),
      text("The first letter in `STAT` is the state:"),
      list(
        "`R` runs or is ready to run. `S` sleeps and waits for something, such as a key.",
        "`D` waits for a disk or a network share and cannot be interrupted.",
        "`T` is stopped. `Z` is a zombie: it has ended, and its parent has not yet asked for the result.",
        "`s` behind it marks the leader of a session, `+` the foreground, `<` and `N` more or less priority.",
      ),
      text("`pstree -p` draws the family tree. `top` shows a table that is renewed every few seconds. Press `M` to sort by memory, `P` by processor, `k` to send a signal, `h` for help, and `q` to leave."),
      text("At the top of `top`, one line divides the time of the processors:"),
      code("Where the processors spend their time", `
%Cpu(s): 52.3 us, 19.5 sy,  0.0 ni,  4.0 id, 23.5 wa, ...`),
      text("`us` is work of programs, `sy` work of the kernel for them, `id` is idle, and `wa` is waiting for a disk. Here the machine was busy, and a quarter of the time it waited for the disk."),
      heading("Foreground and background"),
      text("Normally the shell waits until your command has finished. The command is in the foreground, and it receives your keys. With `&` at the end, it goes to the background, and you can go on typing."),
      code("Stop, look, continue", `
$ sleep 500
^Z
[1]+  Stopped                 sleep 500
$ jobs
[1]+  Stopped                 sleep 500
$ bg
[1]+ sleep 500 &
$ fg %1
sleep 500`),
      text("Ctrl+Z (shown as `^Z`) stops the process. It is not finished, only frozen. `bg` lets it go on in the background, and `fg` brings it back. `%1` is job number 1 of this shell. `jobs -l` also shows the PIDs."),
      text("This helps when you started a long copy and forgot the `&`: press Ctrl+Z, then type `bg`."),
      text("A program with a window can also be started here, for example `gedit plan.txt &`. If a program does not open from the menu, start it in a terminal. It often prints the reason there."),
      heading("Signals"),
      text("Keys and commands talk to a process through signals. A signal is a short message with a number."),
      list(
        "`INT` (2): what Ctrl+C sends. The program should stop.",
        "`TERM` (15): please finish. This is what `kill` sends if you name no signal.",
        "`HUP` (1): the terminal was closed. Many services read their settings again when they get it.",
        "`KILL` (9): the kernel ends the process at once. The program does not see this signal.",
        "`STOP` (19) and `CONT` (18): freeze and go on. `TSTP` (20) is what Ctrl+Z sends.",
        "`SEGV` (11): the kernel sends it when a program uses memory that does not belong to it.",
      ),
      text("Despite its name, `kill` only sends signals."),
      text("`kill -l` lists all signals, and `kill -l 9` translates a number into its name. `KILL` and `SIGKILL` mean the same."),
      code("Ways to say it", `
$ kill 18650            # TERM, by PID
$ kill %1              # TERM, by job number
$ kill -STOP 18650
$ kill -CONT 18650
$ killall sleep        # all processes with this name that belong to you
$ kill 1
bash: kill: (1) - Operation not permitted`),
      text("You may send signals only to your own processes. The administrator may send them to all."),
      heading("A program that ignores you"),
      code("TERM has no effect, KILL has", `
$ (trap '' TERM; exec sleep 50) &
[1] 18653
$ kill 18653
$ ps -o pid,stat,cmd -p 18653
    PID STAT CMD
   18653 S    sleep 50
$ kill -9 18653
[1]+  Killed                  ( trap '' TERM; exec sleep 50 )`),
      text("The first line starts a process that ignores `TERM`. The order for real life: send `TERM`, wait some seconds, look, and only then send `KILL`. After `KILL`, half-written files and temporary files stay behind."),
      heading("How did it end?"),
      text("Every process leaves a number, the exit status. The shell keeps the last one in `$?`. Zero means success."),
      code("Ended by a signal: 128 plus its number", `
$ sleep 9
^C
$ echo $?
130`),
      text("130 is 128 + 2, so it was `INT`. 143 is `TERM`, and 137 is `KILL`. You will meet 137 in the reports of containers that used too much memory."),
      heading("Is the machine busy?"),
      code("Three averages", `
$ uptime
 13:24:25 up  1:01,  0 user,  load average: 3.94, 2.04, 1.31
$ nproc
4`),
      text("The averages stand for the last 1, 5 and 15 minutes. They count processes that run, wait for a processor, or wait for the disk. Here, about four were active and there are four processors, so the machine was just full in the last minute. Before that it was quieter. `vmstat 5` prints a line about processor, memory and disk every five seconds."),
      text("Switch off a real machine with `sudo systemctl poweroff`, and restart it with `sudo systemctl reboot`. `sudo shutdown -r +10` restarts in ten minutes and warns everybody who is logged in."),
    ],
    check: {
      question: "A backup shows state `T` in `ps`. What happened?",
      options: ["It is a zombie", "It was stopped, for example with Ctrl+Z, and can go on with `CONT` or `fg`", "It has ended successfully", "It waits for the disk"],
      answer: 1,
      why: "`T` means stopped. The process keeps its memory and its place in the work.",
    },
  },
  {
    slug: "your-environment-and-your-prompt",
    title: "Your environment and your prompt",
    summary: "Learn which settings programs inherit, which file is read at login, how a command is found, and how to build a useful prompt.",
    level: "beginner",
    minutes: 12,
    body: [
      text("When you start a program, it receives a set of named texts, the environment. Programs use them for settings: which language, which editor, which kind of terminal."),
      heading("Shell variable or environment?"),
      code("A child sees only what is exported", `
$ colour=green
$ echo $colour
green
$ bash -c 'echo "child: [$colour]"'
child: []
$ export colour
$ bash -c 'echo "child: [$colour]"'
child: [green]`),
      text("`bash -c` starts a second shell as a child. A plain variable stays in your shell. `export` puts it into the environment, and all programs you start later get a copy. It is a copy: a child cannot change your value."),
      text("You can also set a value for one command only:"),
      code("In front of the command", `
$ TZ=Asia/Tokyo date
Thu Dec 24 22:24:26 JST 2026
$ echo "[$TZ]"
[]`),
      text("`printenv` lists the environment. `set` lists all variables of the shell, also those that are not exported. Names you will meet: `HOME`, `USER`, `SHELL`, `PWD`, `OLDPWD` (used by `cd -`), `LANG` (language), `EDITOR`, `PAGER`, `TERM` (kind of terminal) and `PATH`."),
      heading("How a command is found"),
      code("Your own command", `
$ mkdir -p ~/bin
$ printf '#!/bin/bash\\necho hello from bin\\n' > ~/bin/hello
$ chmod +x ~/bin/hello
$ hello
bash: hello: command not found
$ ~/bin/hello
hello from bin
$ PATH="$HOME/bin:$PATH"
$ hello
hello from bin`),
      text("`PATH` is a list of directories with colons between. The shell looks through them in order and takes the first hit. The working directory is not in the list, and that is good: otherwise a file named `ls` in a strange directory could run instead of the real one. `echo \"$PATH\" | tr ':' '\\n'` prints one directory per line."),
      heading("Which file is read when"),
      text("The change above is lost when you close the terminal. Settings that should stay go into a startup file."),
      list(
        "A login shell, for example over SSH, reads `/etc/profile`. Then it reads the first of these three that exists: `~/.bash_profile`, `~/.bash_login`, `~/.profile`.",
        "A shell in a new terminal window usually reads `~/.bashrc`. On Debian and Ubuntu, `/etc/bash.bashrc` comes first.",
        "A script reads none of them.",
      ),
      text("Only the first of the three is read. This is a real trap: if a tool creates `~/.bash_profile` for you, your old `~/.profile` is silently ignored. On most systems, the login file itself loads `~/.bashrc`, so both kinds of shell know your aliases."),
      text("A good division: `PATH` and exported variables belong in the login file, aliases, functions and the prompt in `~/.bashrc`. Ubuntu's `~/.profile` already adds `~/bin` and `~/.local/bin` if they exist when you log in."),
      heading("Change it without fear"),
      code("A careful order", `
$ cp ~/.bashrc ~/.bashrc.bak
$ nano ~/.bashrc
$ source ~/.bashrc`),
      text("In `nano`, Ctrl+O and Enter save, and Ctrl+X leaves. Add for example:"),
      code("Lines for the end of ~/.bashrc", `
# newest files at the bottom
alias lt='ls -ltrh'
export HISTCONTROL=ignoreboth
export HISTSIZE=5000`),
      text("A line that begins with `#` is a comment for people. Write one for each setting, because you will forget the reason. To switch a line off, put `#` in front of it. This is called commenting out."),
      text("`source file` reads a file in the present shell. `bash file` starts a child that reads it and takes all changes with it when it ends. Keep the old terminal open while you test in a new one. If something is wrong, you can repair it there."),
      heading("The prompt is a variable"),
      text("The text of the prompt is in `PS1`. Some signs with a backslash are replaced each time:"),
      list(
        "`\\u` user, `\\h` computer, `\\w` full directory, `\\W` only its last part.",
        "`\\A` time as 13:24, `\\t` with seconds, `\\d` date.",
        "`\\j` number of jobs, `\\#` number of the command, `\\!` number in the history.",
        "`\\$` a `$`, or a `#` for the administrator.",
      ),
      text("Save the old prompt before you play: `old=$PS1`. Later, `PS1=$old` brings it back."),
      code("Try them; this shell only", `
$ PS1='\\u@\\h:\\w\\$ '
asha@box:~/lab$ PS1='[\\A \\W]\\$ '
[13:24 lab]$`),
      text("Single quotes are important here. They keep the backslashes for the prompt."),
      heading("Colour"),
      text("Terminals understand short codes for colours. A code starts with the escape character, written `\\e` here, and `[`, then numbers, then `m`. 31 is red, 32 green, 33 yellow, 34 blue. `1;` in front makes it bold. `\\e[0m` goes back to normal."),
      text("Other numbers are 4 for underlined and 7 for reversed colours."),
      code("Green directory, normal text", `
PS1='\\[\\e[1;32m\\]\\w\\[\\e[0m\\]\\$ '`),
      text("`\\[` and `\\]` stand around everything that takes no room on the screen. Without them, Bash counts the length of the line wrongly, and long commands overwrite themselves."),
      text("A practical idea: make the prompt red for the administrator and on the production server. You then see at a glance where you are typing."),
      text("Other codes move the cursor. `\\e[s` remembers the place, `\\e[1;1H` goes to line 1 and column 1, `\\e[K` clears the rest of the line, and `\\e[u` goes back. Together they put a clock into the top line, which is renewed with each prompt:"),
      code("A clock in the top line", `
PS1='\\[\\e[s\\e[1;1H\\e[7m \\A \\e[0m\\e[K\\e[u\\]\\W\\$ '`),
    ],
    check: {
      question: "You wrote `export EDITOR=vim` into `~/.bashrc` and saved it. The open terminal does not know it. Why?",
      options: ["The file is read when a shell starts, so use `source ~/.bashrc` or a new terminal", "`export` works only for administrators", "`EDITOR` must be written in small letters", "The computer must be restarted"],
      answer: 0,
      why: "A running shell does not watch its startup files.",
    },
  },
  {
    slug: "vim-in-one-guided-session",
    title: "Vim in one guided session",
    summary: "Edit a real file with vim from the first key to search and replace, and understand the grammar behind its commands.",
    level: "beginner",
    minutes: 12,
    body: [
      text("On nearly every server you find `vi`, today usually as the improved version `vim`. You can learn enough for daily work in one sitting. Do it at the keyboard. Reading alone does not teach fingers."),
      heading("Two modes"),
      text("Create a file to practise with:"),
      code("Four lines", `
$ printf 'Soak the seeds.\\nWait one day.\\nPlant them.\\nWater every day.\\n' > plan.txt
$ vim plan.txt`),
      text("Vim starts in normal mode. Here, letters are commands. In insert mode, letters are text. The word `-- INSERT --` at the bottom tells you that you are in insert mode. The key Esc always brings you back to normal mode. If you are lost, press Esc twice."),
      text("A `~` at the left edge is not part of your text. It only shows that the file has ended."),
      list(
        "`:q` and Enter leaves. If you changed something, vim refuses.",
        "`:q!` leaves and throws the changes away.",
        "`:w` writes the file, and `:wq` writes and leaves. `ZZ` does the same without Enter.",
      ),
      text("Practise this now: open, `:q`, open again."),
      heading("Move"),
      list(
        "`h`, `j`, `k`, `l` go left, down, up, right. The arrow keys work, too.",
        "`w` goes to the next word, `b` back one word.",
        "`W` and `B` do the same, but only spaces separate words for them. `/etc/hosts` is one step with `W` and several with `w`.",
        "`0` goes to the start of the line, `^` to its first visible character, and `$` to the end.",
        "`gg` goes to the first line, `G` to the last, `3G` to line 3.",
        "Ctrl+F and Ctrl+B turn pages.",
      ),
      text("A number in front repeats: `5j` goes down five lines."),
      heading("Insert"),
      text("There are several doors into insert mode, each at another place:"),
      list(
        "`i` before the cursor, `a` after it.",
        "`I` at the start of the line, `A` at its end.",
        "`o` opens a new line below, `O` one above.",
      ),
      text("With the cursor on the first line, press `A`, type a space and `Gently.`, then press Esc."),
      code("The first line now", `
Soak the seeds. Gently.`),
      text("Press `u` to undo. Ctrl+R does it again. In normal mode, `.` repeats the last change. This one key saves the most work."),
      heading("Delete, copy, paste"),
      text("`x` removes the character under the cursor. `d` removes more, but it needs to know how far. You tell it with a movement:"),
      list(
        "`dw` to the next word, `d$` to the end of the line, `d0` to the start.",
        "`dd` the whole line, `3dd` three lines, `dG` everything to the end of the file.",
      ),
      text("This is the grammar of vim: a verb and a movement. Learn a movement once, and all verbs can use it. `y` (yank) copies, `c` (change) removes and goes into insert mode."),
      text("Everything you delete is kept, and `p` puts it back after the cursor or below the line. `P` puts it before. So `dd` is really a cut."),
      code("Go to line 2, then type ddp", `
Soak the seeds.
Plant them.
Wait one day.
Water every day.`),
      text("The line was cut and put back one line lower. `ddp` swaps two lines. To double a line, use `yyp`. To copy the first two lines to the end: `gg`, `2yy`, `G`, `p`."),
      text("`J` joins the next line to this one. This is needed often, because in normal mode you cannot delete a line break with `x`."),
      text("You can also mark first and act then. `v` starts marking characters, `V` whole lines. Move, then press `d`, `y` or `c`."),
      heading("Search"),
      text("`f` and a letter jump to this letter within the line, and `;` jumps to the next one. `/day` and Enter jump to the next `day` in the file. `n` goes to the next hit, `N` to the one before."),
      text("A pretty combination: `/Plant`, Enter, then `cw`, type `Sow`, press Esc. Now `n` and `.` repeat the search and the change, one place at a time."),
      heading("Replace everywhere"),
      code("A command line inside vim", `
:%s/day/week/g`),
      list(
        "`:` opens the command line at the bottom.",
        "`%` means all lines. `2,4` would mean lines 2 to 4. Without a range, only the current line is used.",
        "`s/day/week/` replaces the first `day` in each line, and `g` every one.",
      ),
      text("With `gc` at the end, vim asks at each place: `y` yes, `n` no, `a` all the rest, `q` stop, `l` this one and then stop."),
      heading("Several files"),
      text("`vim north.txt south.txt` opens two files. Each open file is a buffer. `:ls` lists them, `:bn` and `:bp` go to the next and the previous, `:b 2` jumps to number 2, and `:e east.txt` opens one more. Copy in one buffer with `yy`, change to the other, and paste with `p`. If the buffer has changes, save it with `:w` before you go to another one, or vim refuses."),
      text("`:r other.txt` reads a whole file in below the cursor. `:w copy.txt` saves under a second name, and you go on working in the first file."),
      heading("Settings"),
      code("A small ~/.vimrc", `
syntax on
set number
set hlsearch
set tabstop=4 shiftwidth=4 expandtab
set autoindent`),
      text("This gives colours, line numbers, marked search results, and four spaces for each step of indentation. Colours are a real help for scripts: a forgotten quote paints the rest of the file in the wrong colour. `:set nonumber` switches one setting off for now."),
      note("For system files, `sudoedit /etc/hosts` is better than `sudo vim`. The editor then runs with your own rights and works on a copy."),
    ],
    check: {
      question: "The cursor is on line 1 of ten lines. What does `d3j` do?",
      options: ["Removes three characters", "Goes down three lines", "Removes line 3", "Removes the current line and the three below it"],
      answer: 3,
      why: "The verb `d` works over the movement `3j`, which covers lines as a whole.",
    },
  },
  {
    slug: "working-on-another-machine",
    title: "Working on another machine",
    summary: "Test the way to a server, log in with SSH, run remote commands with the right quotes, and copy files safely.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("You sit at one computer and work on another. Everything you learned so far works there in the same way. Only the connection and a few traps with quotes are new. In the examples, your computer is `box` and the server is `shed`."),
      text("You have no server? On your own Linux machine or virtual machine, install the package `openssh-server` and use the name `localhost`, which always means this computer. All examples work with it."),
      heading("Is it there?"),
      code("Name, way, answer", `
$ getent hosts shed
172.20.0.3      shed
$ ping -c 2 shed
2 packets transmitted, 2 received, 0% packet loss, time 1000ms
$ ip route
default via 172.17.0.1 dev eth0`),
      text("The first line asks which number belongs to the name. `ping` sends small packets and waits for the answer, and `-c 2` stops after two. `ip route` shows through which router your packets leave. `traceroute shed` lists the routers on the way. Three stars in a line only mean that this router did not answer. Many are set up to be silent, so this alone is no fault."),
      text("Older texts use `ifconfig` and `netstat`. They are often no longer installed, and the manual page of `netstat` calls it mostly obsolete. Use `ip addr` and `ss` instead."),
      text("`ip addr` lists the network cards of your own machine. `lo` is the loopback, an inner card with which the computer talks to itself. For the others, look for `UP`, and behind `inet` for your address. No `inet` line means that the card has no IPv4 address yet, and then most connections fail."),
      heading("The first login"),
      code("SSH asks once", `
$ ssh asha@shed
The authenticity of host 'shed (172.20.0.3)' can't be established.
ED25519 key fingerprint is SHA256:VYzArl25BqmBQZHIF0GUqTtQMTdXQsybfBLTf8pgCnY.
Are you sure you want to continue connecting (yes/no/[fingerprint])?`),
      text("SSH encrypts everything and also checks that the other side is the right one. At the first visit, it cannot know. Ask the administrator for the fingerprint, over another way, and compare. On the server, `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` prints it. After `yes`, the key is stored in `~/.ssh/known_hosts`, and SSH does not ask again."),
      text("`exit` ends the session. Watch the prompt: it shows on which machine you are typing."),
      text("If you read \"Connection refused\", the machine is there, but no SSH service answers at port 22. A port is a numbered door of a machine. Some servers use another one: `ssh -p 2222 asha@shed`."),
      heading("When the key has changed"),
      code("A warning you must not click away", `
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
...
Host key verification failed.`),
      text("Either somebody stands between you and the server, or the server was installed again. Ask before you go on. Only if there is a good reason, remove the old entry with `ssh-keygen -R shed` and compare the new fingerprint."),
      heading("Keys instead of passwords"),
      code("Two steps", `
$ ssh-keygen -t ed25519
$ ssh-copy-id asha@shed`),
      text("The first makes a pair of keys and asks for a passphrase that protects the private one. The second puts the public one on the server. From then on, the server does not ask for the password."),
      heading("Run one command there"),
      code("Which shell sees the star?", `
$ ssh asha@shed 'ls *' > here.txt
$ ssh asha@shed 'ls * > there.txt'`),
      text("In the first line, the `>` stands outside the quotes, so your own shell writes the file `here.txt` on `box`. In the second, everything is sent to the server, and `there.txt` lies on `shed`."),
      text("Variables behave in the same way:"),
      code("Quotes decide where a value comes from", `
$ ssh asha@shed 'echo $HOSTNAME'
shed
$ ssh asha@shed "echo $HOSTNAME"
box`),
      text("With double quotes, your shell put in its own value before anything was sent. Use single quotes for remote commands, unless you want to send a local value on purpose."),
      text("A pipe can even cross the network. This copies a directory without a temporary file:"),
      code("Pack here, unpack there", `
$ tar -cf - lab2 | ssh asha@shed 'tar -xf -'`),
      text("The name `-` stands for standard output in the first `tar` and for standard input in the second."),
      heading("Copy files"),
      code("The colon makes a name remote", `
$ scp up.txt asha@shed:
$ scp asha@shed:one.txt .
$ scp up.txt asha@shed:/tmp/new-name.txt`),
      text("After the colon stands a path on the server. Nothing after it means the home directory there. If you forget the colon, you simply get a local file called `asha@shed`. `-r` copies directories. Since OpenSSH 9.0, `scp` uses the newer SFTP protocol inside. If a very old server fails, `-O` switches back to the old one."),
      text("`sftp asha@shed` opens a small session of its own. `ls`, `cd` and `pwd` work on the server. With an `l` in front, `lcd` and `lpwd` work on your side. `put` sends, `get` fetches, and `bye` leaves. For whole directories that you copy again and again, `rsync -av site/ asha@shed:site/` sends only the differences."),
      heading("Fetch from the web"),
      text("`curl -fLO address` saves a file under its own name, and `wget -c address` continues a download that was cut off. The older FTP sends names and passwords without any protection. Use it only for public files, if at all. The same is true for `telnet` and `rlogin` as ways to log in."),
      heading("A session that survives"),
      text("If the connection breaks, the programs you started in it usually end. Start `tmux` on the server first. Ctrl+B and then `d` leaves the session running, and `tmux attach` finds it again tomorrow, with everything still in place."),
      note("SSH also works in the terminal of a current Windows. The separate program PuTTY, which older guides recommend, is no longer needed for it."),
    ],
    check: {
      question: "`ssh asha@shed \"cat $HOME/notes.txt\"` says that `/Users/asha/notes.txt` does not exist. What happened?",
      options: ["The server has no home directories", "SSH cannot read files", "Your own shell filled in your local home directory before sending", "The file is hidden"],
      answer: 2,
      why: "Double quotes allow the replacement here. With single quotes, the server fills in its own value.",
    },
  },
  {
    slug: "finding-files-by-their-properties",
    title: "Finding files by their properties",
    summary: "Build a small forest of files and learn how find thinks: tests, logic, actions, and the safe hand-over to other commands.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("`find` walks through a directory tree and asks a question about every single thing it meets. If you know how it decides, you can trust it with deleting."),
      heading("A place to practise"),
      code("Seven directories and some files", `
$ mkdir -p beds/{north,south}-{1..3}
$ touch beds/{north,south}-{1..3}/plan.txt
$ touch "beds/north-2/my notes.txt"
$ echo x > beds/north-1/log.TMP
$ echo y > beds/south-2/old.tmp
$ head -c 1500 /dev/zero > beds/north-3/pic.jpg
$ head -c 3M /dev/zero > beds/north-3/film.mp4
$ touch -d 2026-01-10 beds/south-3/plan.txt
$ chmod 600 beds/south-1/plan.txt`),
      text("`head -c 3M /dev/zero` gives three megabytes of zeros. `touch -d` sets the date of a file."),
      heading("Tests"),
      code("Kind, name, size, time", `
$ find beds -type d | wc -l
7
$ find beds -iname '*.tmp'
beds/north-1/log.TMP
beds/south-2/old.tmp
$ find beds -type f -size +2M
beds/north-3/film.mp4
$ find beds -type f -mtime +100
beds/south-3/plan.txt
$ find beds -type f ! -perm 644
beds/south-1/plan.txt`),
      list(
        "`-type f` is an ordinary file, `d` a directory, `l` a symbolic link.",
        "`-name` compares the name with a pattern, `-iname` ignores capital letters. Put the pattern in quotes, or your shell replaces the star first.",
        "`-size +2M` is larger than 2 MiB. `-mtime +100` is changed more than 100 days ago, `-mmin -60` within the last hour.",
        "`-newer mark` is changed later than the file `mark`. `-empty` has no content.",
        "`-user ben`, `-nouser`, `-perm`, and `-samefile x` (the other names of a hard link) help in clean-ups.",
      ),
      heading("Three dates of a file"),
      code("The same file before and after chmod", `
$ stat -c 'read %x%nchanged %y%nstatus %z' beds/north-2/plan.txt
read 2026-12-24 17:25:32.168790165 +0000
changed 2026-12-24 17:25:33.296790206 +0000
status 2026-12-24 17:25:33.296790206 +0000
$ chmod 600 beds/north-2/plan.txt
$ stat -c 'status %z' beds/north-2/plan.txt
status 2026-12-24 17:25:33.308790206 +0000`),
      text("The content has its own date (`-mtime`, `-mmin`). The status changes with the content, but also with the rights, the owner or the name (`-ctime`, `-cmin`). The date of reading (`-atime`) is often not updated at each access, to save work, so do not rely on it."),
      text("The dates allow a simple trick. Make an empty file as a mark, let a program run, then ask what it changed:"),
      code("What did the installer touch?", `
$ touch mark
$ ./setup
$ find ~ -type f -newer mark`),
      heading("Sizes are rounded up"),
      code("Why is the list so short?", `
$ find beds -size -1M -name '*.jpg'
$ find beds -size -2M -name '*.jpg'
beds/north-3/pic.jpg`),
      text("The picture has 1,500 bytes, clearly less than one megabyte. But `find` first rounds up to whole units. The picture counts as 1M, and 1 is not less than 1. So `-size -1M` finds only empty files. For exact limits, use bytes: `-size -1000000c`."),
      heading("Logic"),
      text("Tests that stand side by side must all be true. `-o` means or, `!` means not, and brackets group. The brackets need a backslash, because they mean something to the shell."),
      code("Where is the second line?", `
$ find beds -name '*.tmp' -o -name '*.mp4' -print
beds/north-3/film.mp4
$ find beds \\( -name '*.tmp' -o -name '*.mp4' \\) -print
beds/north-3/film.mp4
beds/south-2/old.tmp`),
      text("And binds more strongly than or. The first line means: `*.tmp`, or else `*.mp4` and print. For `old.tmp`, the first half was already true, so `find` did not look at the second half with `-print`. This is a common mistake. Use brackets as soon as `-o` appears together with an action."),
      text("The same rule makes the order important. `find` goes from left to right and stops at the first test that fails. `find beds -delete -name '*.tmp'` would delete first and ask later, so everything would be gone."),
      heading("Actions"),
      text("If you name no action, `find` prints. Others are `-ls` (a long list), `-delete`, `-quit` (stop at the first hit) and `-printf` (your own columns)."),
      text("`-exec` starts a command. `{}` stands for the path."),
      code("One call for each file, or one call for many", `
$ find beds -iname '*.tmp' -exec echo got {} \\;
got beds/north-1/log.TMP
got beds/south-2/old.tmp
$ find beds -iname '*.tmp' -exec echo got {} +
got beds/north-1/log.TMP beds/south-2/old.tmp`),
      text("The second form is much faster. For 2,000 files and a command that does nothing, the first took 2.5 seconds here, the second 0.004 seconds. Use `\\;` only if the command accepts a single file. `-ok` works like `-exec` with `\\;` and asks each time."),
      text("Tests, logic and actions together repair a whole tree in one walk. Files should have 644 and directories 755, and only the wrong ones are touched:"),
      code("Two branches, each with its own action", `
find beds \\( -type f ! -perm 644 -exec chmod 644 {} + \\) \\
    -o \\( -type d ! -perm 755 -exec chmod 755 {} + \\)`),
      text("The backslash at the end of the first line continues the command on the next."),
      heading("Names with spaces in a pipe"),
      code("xargs cuts at spaces", `
$ find beds -name '*notes*' | xargs ls -l
ls: cannot access 'beds/north-2/my': No such file or directory
ls: cannot access 'notes.txt': No such file or directory
$ find beds -name '*notes*' -print0 | xargs -0 ls -l
-rw-r--r-- 1 asha asha 0 Dec 24 13:25 beds/north-2/my notes.txt`),
      text("`xargs` reads words from its input and puts them behind a command, as many as fit. `-print0` writes a zero byte after each name instead of a line break, and `-0` reads it. No file name can contain a zero byte, so this is always safe."),
      text("`xargs` is useful without `find`, too. `echo {1..6} | xargs -n 2` prints two numbers in each line."),
      heading("The limits of the walk"),
      list(
        "`-maxdepth 1` looks only into the first level.",
        "`-mindepth 1` leaves out the starting point itself. This is why `find beds -type d` counted seven directories and not six.",
        "`-mount` does not enter other filesystems.",
        "`2> /dev/null` hides complaints about directories that you may not read.",
      ),
      heading("Another tool: a list made in advance"),
      text("`locate plan.txt` answers at once, because it reads a list that is renewed about once a day. A new file is therefore missing until somebody runs `sudo updatedb`. On Debian and Ubuntu, install the package `plocate`."),
      note("Clean-up in three steps: run the search with nothing behind it, read the list, then press the up arrow and add `-delete` at the end."),
    ],
    check: {
      question: "What does `find . -name '*.log' -o -name '*.bak' -delete` delete?",
      options: ["All `.log` and `.bak` files", "Only the `.bak` files", "Only the `.log` files", "Nothing"],
      answer: 1,
      why: "And binds more strongly than or, so `-delete` belongs only to the second test.",
    },
  },
  {
    slug: "archives-and-a-disk-in-a-file",
    title: "Archives, and a disk in a file",
    summary: "Compress, pack and unpack exactly what you want, mirror directories, and practise mounting on a disk that is only a file.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Packing and compressing are two jobs. Compressing makes one file smaller. Packing puts many files into one. Linux has separate tools for them and joins them in one command."),
      heading("Compress one file"),
      code("Three methods, the same file", `
$ cp /etc/services s
$ gzip -k s; bzip2 -k s; xz -k s
$ ls -l s s.*
-rw-r--r-- 1 asha asha 12813 Dec 24 13:25 s
-rw-r--r-- 1 asha asha  5138 Dec 24 13:25 s.bz2
-rw-r--r-- 1 asha asha  5372 Dec 24 13:25 s.gz
-rw-r--r-- 1 asha asha  5172 Dec 24 13:25 s.xz`),
      text("Without `-k` (keep), the original disappears. `gunzip s.gz` brings it back. `gzip -l` shows the saving, `gzip -t` tests whether the file is whole, and `zcat s.gz | less` reads it without unpacking. On this small file the methods are close. On large ones, `xz` usually saves more and takes longer."),
      text("Compressing removes repetition. When there is none left, nothing can be won:"),
      code("Twice is worse than once", `
$ gzip -c s.gz | wc -c
5400
$ head -c 100000 /dev/urandom > r
$ gzip -kv r
r:	 -0.0% -- created r.gz`),
      text("The 5,372 bytes became 5,400. Pictures, films and music are compressed already, so leave them alone."),
      text("Such pictures and films use lossy methods: they leave out details that people hardly notice. `gzip`, `bzip2` and `xz` are lossless. Every byte comes back."),
      text("You can ask `gzip` for less or more work, from `-1` to `-9`. A list of words with 985,084 bytes became 325,661 bytes with `-1`, 264,132 with the normal setting, and 264,243 with `-9`. More work does not always pay."),
      heading("Pack a directory"),
      text("The archive tool is called `tar`. The first letter says what to do: `c` create, `t` list, `x` extract, `r` append. Then `f` and the name of the archive."),
      code("Create and list", `
$ tar -cf beds.tar beds
$ tar -tvf beds.tar | head -n 3
drwxr-xr-x asha/asha         0 2026-12-24 13:25 beds/
drwxr-xr-x asha/asha         0 2026-12-24 13:25 beds/north-1/
-rw-r----- asha/asha         0 2026-12-24 13:25 beds/north-1/plan.txt`),
      text("Always list a foreign archive before you unpack it. You see whether everything lies in one directory or would fill your working directory with hundreds of files."),
      code("Unpack exactly what you need, somewhere else", `
$ mkdir out; cd out
$ tar -xf ../beds.tar beds/south-1/plan.txt
$ tar -xf ../beds.tar --wildcards '*/north-*/plan.txt'
$ find . -type f
./beds/north-1/plan.txt
./beds/north-2/plan.txt
./beds/north-3/plan.txt
./beds/south-1/plan.txt`),
      text("The path must be written as the list shows it."),
      text("The files you unpack belong to you, whoever owned them before. Only the administrator gets the old owners back."),
      heading("Paths in an archive"),
      code("tar takes the first slash away", `
$ tar -cf abs.tar ~/lab/beds/north-1
tar: Removing leading \`/' from member names
$ tar -tf abs.tar | head -n 1
home/asha/lab/beds/north-1/`),
      text("This is a protection. When you unpack, the files land below the place where you stand and not on top of the originals. The better habit is to go into the parent directory and pack a short relative path."),
      text("`-z` compresses with gzip, `-J` with xz: `tar -czf beds.tgz beds`. When reading, `tar -xf` finds out the method by itself. You cannot append to a compressed archive."),
      text("`find` can choose the files: `find beds -name plan.txt | tar -cf plans.tar -T -`. For people with Windows, `zip -r beds.zip beds` and `unzip -l beds.zip` are the usual way. Note a difference: `tar -cf` starts the archive again, but `zip` adds to an existing one. A file that you renamed in between is then inside twice, under both names. Remove the old `.zip` first."),
      heading("Pack only what is new"),
      code("First everything, later the changes", `
$ tar -czf full.tgz beds
$ touch stamp
$ echo z > beds/south-1/new.txt
$ find beds -type f -newer stamp -print0 | tar -czf part1.tgz --null -T -
$ tar -tzf part1.tgz
beds/south-1/new.txt`),
      text("This is an incremental backup. It is small and quick. To restore, unpack the full one first and then the parts in their order. Files that were deleted meanwhile come back, because the parts know nothing about deleting."),
      heading("Keep two directories equal"),
      code("The slash at the end makes the difference", `
$ rsync src dst
skipping directory src
$ rsync -av src dst
src/
src/a
src/b
$ rsync -av src/ dst2
./
a
b`),
      text("Without `-a` or `-r`, `rsync` skips directories. Without the slash, it copies the directory itself, so you get `dst/src`. With the slash, it copies the content."),
      text("A second run sends nothing if nothing changed. `--delete` also removes at the target what no longer exists at the source, so the copy becomes a mirror. First add `-n`, which only shows what would happen. A mirror is not yet a backup: a file deleted by mistake disappears from it at the next run."),
      heading("Is my copy complete?"),
      code("A checksum notices a single changed byte", `
$ sha256sum src/a > sums
$ sha256sum -c sums
src/a: OK
$ echo z >> src/a
$ sha256sum -c sums
src/a: FAILED`),
      heading("A disk to play with"),
      text("Real disks are dangerous to practise on. A file can take the place of a disk. You need administrator rights for mounting, so use a virtual machine or your own Linux computer."),
      code("From an empty file to a filesystem", `
$ truncate -s 64M disk.img
$ mkfs.ext4 -q -L GARDEN disk.img
$ file disk.img
disk.img: Linux rev 1.0 ext4 filesystem data, ... volume name "GARDEN" ... (shortened)
$ sudo mkdir /mnt/garden
$ sudo mount -o loop disk.img /mnt/garden
$ df -h /mnt/garden
Filesystem      Size  Used Avail Use% Mounted on
/dev/loop0       56M   24K   52M   1% /mnt/garden`),
      text("`mkfs` writes the structure of a filesystem. `mount` lets it appear in the tree, here at `/mnt/garden`. What was in this directory before is hidden, not lost. The option `loop` treats a file like a disk."),
      code("Leave the directory before you unmount", `
$ cd /mnt/garden
$ sudo umount /mnt/garden
umount: /mnt/garden: target is busy.
$ cd
$ sudo umount /mnt/garden`),
      text("A filesystem is busy as long as anybody stands in it or has a file open there. Unmounting also writes everything that still waits in memory. This is why you should not pull out a USB stick before."),
      code("Check and copy, both unmounted", `
$ e2fsck -fn disk.img
$ dd if=disk.img of=copy.img bs=1M status=progress
$ cmp disk.img copy.img && echo identical
identical`),
      text("`e2fsck -n` only reports and changes nothing. `dd` copies raw blocks. With a real device such as `/dev/sdb` as the target, it destroys everything there without a question. Check the name with `lsblk` directly before."),
      heading("Divide the disk"),
      text("A disk is usually cut into partitions, which behave like separate disks. You can practise this without any danger, and without special rights, on another file. `fdisk` asks questions. `m` shows help, `g` makes a new table, `n` a new partition, `p` prints, `w` writes, and `q` leaves without any change."),
      code("After g, n (size +40M), n (all the rest) and w", `
$ truncate -s 64M disk2.img
$ fdisk disk2.img
$ fdisk -l disk2.img | tail -n 3
Device     Start    End Sectors Size Type
disk2.img1  2048  83967   81920  40M Linux filesystem
disk2.img2 83968 129023   45056  22M Linux filesystem`),
      text("Until `w`, nothing is written. On a real disk, this is your last chance to press `q`."),
    ],
    check: {
      question: "You unpack `site.tar`, made with `tar -cf site.tar /srv/site`, while standing in `/tmp`. Where do the files go?",
      options: ["To `/srv/site`, over the originals", "Nowhere, `tar` refuses", "To `/tmp/srv/site`", "Directly into `/tmp`"],
      answer: 2,
      why: "`tar` stores the path without the first slash, so it is relative to where you stand.",
    },
  },
  {
    slug: "regular-expressions-by-testing",
    title: "Regular expressions by testing",
    summary: "Grow a pattern step by step against a file of good and bad lines, and learn the differences between the two dialects.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A regular expression describes text. If the symbols are new to you, here they get their meaning one after another. If you know them, use the lesson to learn how to test a pattern properly."),
      heading("A file to search"),
      code("weights.txt, with an empty line 5", `
bean 12 ripe
Beans 3 late
bean. 7 ripe
sweetbean 1 ripe

pea 40 late`),
      code("Letters stand for themselves", `
$ grep -n bean weights.txt
1:bean 12 ripe
3:bean. 7 ripe
4:sweetbean 1 ripe`),
      text("`-n` prints line numbers, `-i` would also find `Beans`, `-c` counts lines, `-v` shows the lines that do not fit, `-l` prints only names of files with a hit, and `-L` names of files without one. `-w` finds only whole words."),
      heading("Places and single characters"),
      list(
        "`^` is the start of a line, and `$` the end. `^bean` finds lines 1 and 3. `^$` finds empty lines.",
        "`.` is any one character. `[Bb]` is one of these. `[^0-9]` is one character that is no digit.",
        "`\\` in front takes away a special meaning.",
      ),
      code("The dot is not a dot", `
$ grep 'bean.' weights.txt
bean 12 ripe
bean. 7 ripe
sweetbean 1 ripe
$ grep 'bean\\.' weights.txt
bean. 7 ripe`),
      text("In the first command, the dot also accepted the space. If you want plain text without any symbols, use `grep -F 'bean.'`."),
      text("Inside square brackets, most symbols are ordinary. Only three places are special: `^` at the front means not, `-` between two characters is a range, and `]` ends the group. To include them, write `]` first, `-` last, and `^` not first: `[]^-]`."),
      note("Always put the expression in single quotes. Otherwise the shell takes `*`, `$` or a backslash for itself."),
      heading("One pattern, one trap"),
      code("Where do the brackets go?", `
$ grep -E '^bean|pea' weights.txt
$ grep -E '^(bean|pea)' weights.txt`),
      text("Both print lines 1, 3 and 6 here, but they mean different things. The first is: `bean` at the start, or `pea` anywhere. A line with `sweetpea` would fit the first and not the second. The bar has the weakest binding, so group the choices."),
      heading("Repeat"),
      list(
        "`?` means the item before it may be there or not.",
        "`*` means any number of times, also zero.",
        "`+` means at least once.",
        "`{4}` means exactly four times, `{2,5}` two to five, `{3,}` at least three.",
      ),
      heading("Grow a pattern against good and bad lines"),
      text("We want lines with a telephone number, written either as `0151-442816` or as `(0151) 442816`. Collect good and bad examples first:"),
      code("tel.txt", `
0151-442816
(0151) 442816
(0151 442816
0151442816
99-1`),
      code("First try", `
$ grep -E '^\\(?[0-9]{4}\\)?[ -][0-9]{6}$' tel.txt
0151-442816
(0151) 442816
(0151 442816`),
      text("Each bracket may be missing by itself, so the third line slipped through. The pattern must describe two complete forms:"),
      code("Second try", `
$ grep -E '^(\\([0-9]{4}\\) |[0-9]{4}-)[0-9]{6}$' tel.txt
0151-442816
(0151) 442816`),
      text("Now turn the question round. `grep -Ev` with the same pattern prints all lines that break the rule. This is a quick check of a long list: no output means that all is well."),
      text("`^` and `$` were important. Without them, the pattern would also find a number inside a longer one."),
      heading("Two dialects"),
      text("`grep` and `sed` have an older basic form and an extended form with `-E`. In the basic form, `?`, `+`, `{`, `|` and `(` are ordinary characters. GNU tools give them their special meaning with a backslash."),
      code("The same search twice", `
$ grep '^[0-9]\\{4\\}-' tel.txt
0151-442816
$ grep -E '^[0-9]{4}-' tel.txt
0151-442816`),
      text("`grep 'bean|pea' weights.txt` therefore finds nothing: it looks for a real bar. Older scripts call `egrep` and `fgrep`. Since version 3.8, GNU grep warns about both names. Write `grep -E` and `grep -F`. The search with `/` in `vim` uses the basic form, too, and `less` the extended one."),
      heading("Something seen before"),
      text("Round brackets also remember what they matched. `\\1` means the same text again."),
      code("Double letters", `
$ echo "aa bb" | grep -oE '(.)\\1'
aa
bb`),
      text("`-o` prints only the part that fits, one hit in each line."),
      heading("Groups with names"),
      text("`[[:digit:]]`, `[[:alpha:]]`, `[[:upper:]]`, `[[:space:]]` and `[[:punct:]]` depend on the language settings and include letters such as é when the settings do. The outer brackets are the group, the inner ones belong to the name. `[[:upper:]_]` is a capital letter or an underscore."),
      text("More names are `[[:lower:]]`, `[[:alnum:]]` (letters and digits), `[[:blank:]]` (space and tab), `[[:xdigit:]]` (hexadecimal digits) and `[[:cntrl:]]` (control characters). If you forget the outer brackets, GNU grep stops and says: `character class syntax is [[:space:]], not [:space:]`."),
      heading("A pattern for a whole line"),
      text("A useful form says: one item, then any number of times a separator and one more item. This accepts words with exactly one space between them:"),
      code("Four candidates", `
$ printf '%s\\n' 'This works' 'two  spaces' 'a1 b' 'end ' > lines
$ grep -E '^[[:alpha:]]+( [[:alpha:]]+)*$' lines
This works`),
      text("The space belongs to the repeated part. So there can be none at the start, none at the end, and never two together. The same form fits lists with commas."),
      heading("The same skill elsewhere"),
      list(
        "`find beds -regex '.*/north-[12]/.*'` compares the whole path, so begin with `.*`.",
        "`find . -regex '.*[^-_./0-9a-zA-Z].*'` finds unpleasant names: every path with a character outside this set, such as a space or a question mark.",
        "`zgrep` searches in files packed with gzip. `zgrep -l noclobber /usr/share/man/man1/*.gz` finds all manual pages with this word, here those of `bash`, `dash` and `sh`.",
        "`[[ \"$x\" =~ ^[0-9]+$ ]]` tests a value in a Bash script. Here the expression stands without quotes.",
        "`grep -E '^..j.r$' /usr/share/dict/words` solves a crossword: five letters, the third is j, the last is r. On my list it finds `Major` and `major`. The file comes with a package such as `wamerican`.",
      ),
    ],
    check: {
      question: "Which lines does `grep '[0-9]*' file` print?",
      options: ["Only lines with digits", "Only lines that begin with a digit", "None, the star needs `-E`", "All lines"],
      answer: 3,
      why: "The star allows zero digits, and every line contains zero digits somewhere. Use `[0-9]` to demand one.",
    },
  },
  {
    slug: "tables-made-of-plain-text",
    title: "Tables made of plain text",
    summary: "Sort by any column, cut and paste columns, count groups, and join two files like tables in a database.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A text file with columns is a small database. Here is a harvest book. The columns are separated by a tab: date, plant, weight in kilograms, bed."),
      code("harvest.txt", `
2026-07-03	beans	4.5	north
2026-06-21	peas	2	south
2026-07-03	kale	11	north
2026-06-28	peas	3.2	south
2026-07-10	beans	6	south`),
      text("Tabs and spaces look the same. `cat -A harvest.txt` makes them visible: a tab appears as `^I` and the end of a line as `$`."),
      heading("Sort by a column"),
      code("As text, then as numbers", `
$ sort -k 3 harvest.txt
2026-07-03	kale	11	north
2026-06-21	peas	2	south
2026-06-28	peas	3.2	south
2026-07-03	beans	4.5	north
2026-07-10	beans	6	south
$ sort -k 3,3nr harvest.txt | head -n 2
2026-07-03	kale	11	north
2026-07-10	beans	6	south`),
      text("As text, `11` comes before `2`, because the first characters are compared. `n` compares numbers, and `r` reverses."),
      text("The key `-k 3` means from column 3 to the end of the line. `-k 3,3` means only column 3. Say it exactly, above all with more than one key:"),
      code("By plant, then the heaviest first", `
$ sort -k 2,2 -k 3,3nr harvest.txt
2026-07-10	beans	6	south
2026-07-03	beans	4.5	north
2026-07-03	kale	11	north
2026-06-28	peas	3.2	south
2026-06-21	peas	2	south`),
      text("More tools in the same command:"),
      list(
        "`-t :` sets another separator: `sort -t : -k 3,3n /etc/passwd` sorts users by number.",
        "`-k 1.9,1.10n` uses only characters 9 and 10 of column 1. Here, this is the day of the month.",
        "`-h` understands `4K`, `30M` and `1G`. `-V` puts version 1.9 before 1.10.",
        "`-u` keeps one of several equal lines. `-o file` writes into a file, also into the input itself.",
        "`-f` treats capital and small letters alike. `-b` ignores spaces at the start. `-m` joins files that are already sorted, which is quick for very large ones.",
      ),
      text("The order of letters depends on the language settings. With English settings, `a A b B` is usual. `LC_ALL=C sort` compares plain bytes and gives `A B a b`. Scripts often set this, so that they give the same result everywhere."),
      text("Other commands print tables, too. This shows what takes the most room below a directory, in kilobytes:"),
      code("du writes a number first, so sort can use it", `
$ cd /usr/share
$ du -s ./* | sort -rn | head -n 3
42572	./vim
29504	./doc
23540	./man`),
      text("In the same way, `ls -l | sort -k 5,5nr` sorts by the fifth column of the list, the size."),
      heading("Cut columns out"),
      code("By field, by place, by another separator", `
$ cut -f 2,4 harvest.txt | head -n 2
beans	north
peas	south
$ cut -c 6-10 harvest.txt | head -n 2
07-03
06-21
$ cut -d : -f 1,7 /etc/passwd | head -n 1
root:/bin/bash`),
      text("`cut` counts every single separator. If two spaces stand between words, there is an empty field between them. For columns lined up with spaces, use `awk '{ print $2 }'`, or press the spaces together first with `tr -s ' '`."),
      text("A range may stay open: `cut -c 12-` prints everything from character 12 on. `cut -f 3 --complement` prints all fields except the third. If a table with tabs looks crooked on the screen, `expand -t 12` replaces each tab with enough spaces to reach the next multiple of 12."),
      heading("Count groups"),
      code("How many entries for each plant?", `
$ cut -f 2 harvest.txt | sort | uniq -c | sort -rn
      2 peas
      2 beans
      1 kale`),
      text("`uniq` compares only neighbours. Leave out the first `sort` and you get five groups of one. `-d` shows only lines that occur more than once, `-u` only those that occur once, `-i` treats capital and small letters alike, and `-f 1` ignores the first field in the comparison."),
      heading("Paste side by side"),
      text("`paste` is the opposite of `cut`. It puts files next to each other, line by line. This moves the date to the end:"),
      code("A new order of columns", `
$ cut -f 1 harvest.txt > date
$ cut -f 2,3 harvest.txt > what
$ paste what date | head -n 2
beans	4.5	2026-07-03
peas	2	2026-06-21`),
      text("With `-s`, it writes all lines of a file into one, and `-d` chooses the sign between them. This makes a sum:"),
      code("From a column to a calculation", `
$ cut -f 3 harvest.txt | paste -s -d +
4.5+2+11+3.2+6
$ cut -f 3 harvest.txt | paste -s -d + | bc
26.7`),
      heading("Join two files"),
      text("Another file says something about each plant:"),
      code("colour.txt", `
beans	green
kale	dark
peas	light`),
      text("`join` connects lines with an equal key. By default, the key is the first column of both. Here, it is column 2 of the first file and column 1 of the second:"),
      code("Both files must be sorted by the key", `
$ sort -k 2,2 harvest.txt > by-plant.txt
$ join -1 2 -2 1 by-plant.txt colour.txt
beans 2026-07-03 4.5 north green
beans 2026-07-10 6 south green
kale 2026-07-03 11 north dark
peas 2026-06-21 2 south light
peas 2026-06-28 3.2 south light`),
      text("And without sorting?"),
      code("Rows are missing", `
$ join -1 2 -2 1 harvest.txt colour.txt
beans 2026-07-03 4.5 north green
join: harvest.txt:3: is not sorted: 2026-07-03	kale	11	north
peas 2026-06-21 2 south light
join: input is not in sorted order`),
      text("The result has two lines of five. Take this warning seriously. A list sorted in reverse order fails in the same way. `join -v 2` shows lines of the second file without a partner. This finds plants that nobody harvested."),
      heading("Compare two lists"),
      code("Three columns: only in old, only in new, in both", `
$ comm old new
anna
		ben
		chen
	dora
$ comm -12 old new
ben
chen`),
      text("The numbers switch columns off. So `-12` shows what both have, `-13` what is new, and `-23` what is gone. Again, both files must be sorted."),
      note("If the calculation becomes longer than a line or two, change to `awk`, a database or Python. Text tools are best for a quick question."),
    ],
    check: {
      question: "`sort -k 2 -k 3n` does not sort equal plants by weight. Why?",
      options: ["`n` must stand in front", "`sort` allows only one key", "The first key runs to the end of the line, so it already decides everything", "The file must be sorted before"],
      answer: 2,
      why: "`-k 2` means column 2 and all that follow. Write `-k 2,2 -k 3,3n`.",
    },
  },
  {
    slug: "differences-patches-and-edits-by-command",
    title: "Differences, patches and edits by command",
    summary: "Read a diff, send a change as a patch, translate characters, and edit files with sed without opening an editor.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Programs often change text for you: the same edit in a hundred files, or a correction that you send to a colleague. You need to see a difference, to transport it, and to describe it."),
      heading("See the difference"),
      code("Two versions of a plan", `
$ diff -u plan1 plan2
--- plan1	2026-12-24 13:26:08.830528811 +0000
+++ plan2	2026-12-24 13:26:08.830528811 +0000
@@ -1,4 +1,5 @@
 Soak the seeds.
-Wait one day.
+Wait two days.
 Plant them.
 Water every day.
+Add a label.`),
      text("`-u` gives the unified form, which Git shows, too."),
      list(
        "`---` and `+++` name the old and the new file.",
        "`@@ -1,4 +1,5 @@` means: four lines from line 1 of the old file, five lines from line 1 of the new.",
        "A minus was removed, a plus was added, and a space marks lines around the change, the context.",
      ),
      text("Without `-u`, the old form speaks in commands. `2c2` means that line 2 was changed, and `4a5` that a line was added after line 4. `diff -q` only says whether files differ. `diff -r` compares directories. `sdiff` puts both versions side by side."),
      text("The exit status is useful in scripts: 0 for equal, 1 for different, 2 for a problem."),
      text("You may also meet the context form from `diff -c`. There, `!` marks changed lines, and the old and the new part stand one below the other."),
      heading("Send only the change"),
      code("Make it, test it, use it, take it back", `
$ diff -u plan1 plan2 > fix.patch
$ patch --dry-run plan1 < fix.patch
checking file plan1
$ patch plan1 < fix.patch
patching file plan1
$ patch -R plan1 < fix.patch
patching file plan1`),
      text("A patch is small, and a person can read it before using it. `patch` looks for the context, so it still works if lines above have moved. If it does not find the place, it changes nothing there:"),
      code("The wrong file", `
$ patch other < fix.patch
patching file other
Hunk #1 FAILED at 1.
1 out of 1 hunk FAILED -- saving rejects to file other.rej`),
      text("A hunk is one block of changes. `other.rej` holds what was refused, so that you can do it by hand. For whole directories: `diff -Naur old new > dir.patch`, then in the target `patch -p1 < dir.patch`. `-N` includes new files, and `-p1` cuts the first directory off the names."),
      heading("Translate characters"),
      text("`tr` works on single characters from its input. It does not take file names."),
      code("Change, squeeze, delete", `
$ echo "Beans" | tr a-z A-Z
BEANS
$ echo "aabbccaa" | tr -s ab
abcca
$ echo 'tel: 0151-44' | tr -cd '0-9\\n'
015144`),
      text("`-s` makes one out of several equal neighbours, `-d` deletes, and `-c` means all characters except these."),
      text("Files from Windows end each line with two characters, `\\r\\n`. On Linux, the `\\r` stays in the line and causes strange errors:"),
      code("See it and remove it", `
$ cat -A dos.txt
one^M$
$ tr -d '\\r' < dos.txt > unix.txt`),
      text("`dos2unix` does the same to the file itself. A script with such endings fails with a message about `bash\\r` or `$'\\r': command not found`."),
      heading("sed: a list of small orders"),
      text("`sed` reads line by line, carries out your orders on each line, and prints it. The file itself stays as it was."),
      code("Replace", `
$ echo 'a b a b' | sed 's/b/X/'
a X a b
$ echo 'a b a b' | sed 's/b/X/g'
a X a X
$ echo /usr/bin | sed 's_/_:_g'
:usr:bin`),
      text("The sign after `s` separates the parts. It can be any character. This is handy if the text itself contains slashes."),
      text("An address in front says for which lines the order is meant:"),
      list(
        "`2` or `$`: line 2, or the last line. `2,4`: a range.",
        "`/day/`: lines that contain this. `/seeds/,/Plant/`: from one to the other.",
        "`4,+2`: line 4 and the two after it. `1~3`: line 1 and then every third. These two exist only in GNU `sed`.",
        "`!` behind the address turns it round.",
      ),
      code("Print only some lines, delete, insert", `
$ sed -n '/seeds/,/Plant/p' plan1
Soak the seeds.
Wait one day.
Plant them.
$ sed '2d' plan1 | head -n 2
Soak the seeds.
Plant them.
$ sed '1i\\List for spring' plan1 | head -n 2
List for spring
Soak the seeds.`),
      text("`p` prints, `d` deletes, `i` inserts before, `a` adds after, and `q` stops. `-n` switches off the usual printing. Without it, `p` would print the lines twice."),
      heading("Turn parts around"),
      code("A new order for three parts", `
$ echo 'bean:12:kg' | sed -E 's/([a-z]+):([0-9]+):([a-z]+)/\\2 \\3 \\1/'
12 kg bean
$ echo 'bean 12' | sed -E 's/[0-9]+/<&>/'
bean <12>`),
      text("Each pair of round brackets remembers a part. `\\1` to `\\9` put them back, in any order. `&` is the whole hit."),
      text("Several orders in one line are separated by a semicolon: `sed 's/a/b/; 2d'`. Longer work belongs into a file. This one makes a small report from a harvest book with dates such as `2026-06-21`:"),
      code("report.sed", `
# title, date turned round, capital letters, last line
1i\\
Harvest 2026\\
------------
s/^([0-9]{4})-([0-9]{2})-([0-9]{2})/\\3.\\2.\\1/
y/abcdefghijklmnopqrstuvwxyz/ABCDEFGHIJKLMNOPQRSTUVWXYZ/
$a\\
End of the list`),
      code("Two filters, one report", `
$ sort harvest.txt | sed -E -f report.sed | head -n 4
Harvest 2026
------------
21.06.2026	PEAS	2	SOUTH
28.06.2026	PEAS	3.2	SOUTH`),
      text("The orders are carried out one after another on each line, so a later order sees the result of an earlier one. A backslash at the end of a line says that the inserted text goes on. `y` exchanges single characters, but unlike `tr` it knows no ranges."),
      heading("Change the file itself"),
      code("Keep the old version", `
$ sed -i.bak 's/one day/three days/' plan1
$ diff plan1.bak plan1
2c2
< Wait one day.
---
> Wait three days.`),
      text("`-i` without an ending keeps no copy. First run the command without `-i` and look at the output."),
      heading("Spelling and pieces"),
      text("`aspell list < letter.txt` prints words it does not know, and `aspell check letter.txt` goes through them with you. `split -b 100M big` cuts a file into `xaa`, `xab` and so on, and `cat x?? > big` puts them together again."),
      note("Do not change JSON, XML or HTML with `sed`, except for a very small and certain replacement. A line break in the wrong place already breaks your pattern."),
    ],
    check: {
      question: "`sed '/ERROR/p' app.log` prints every line, and lines with ERROR twice. Why?",
      options: ["The file contains them twice", "`sed` prints each line anyway, and `p` prints the matching ones once more", "`p` means pair", "The pattern needs `-E`"],
      answer: 1,
      why: "Switch the usual printing off with `-n`.",
    },
  },
  {
    slug: "neat-output-for-people",
    title: "Neat output for people",
    summary: "Line up columns with printf, fill paragraphs, number and page text, write a small manual page, and send it to a printer.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Programs like plain lines. People like columns, margins and headings. The last step of many jobs is to make output pleasant to read."),
      heading("printf: exact columns"),
      text("`printf` takes a pattern and values. Each place that starts with `%` is filled with one value."),
      code("Places and their form", `
$ printf '%s costs %d euro\\n' Pot 3
Pot costs 3 euro
$ printf '%-8s|%8.2f|%05d|\\n' pot 2.5 42
pot     |    2.50|00042|`),
      list(
        "`%s` is text, `%d` a whole number, `%f` a number with a point, `%x` hexadecimal, `%o` octal, `%%` a percent sign.",
        "A number is the width: `%8s` fills up on the left, `%-8s` on the right.",
        "`.2` with `f` means two places after the point. With `s`, `%.3s` cuts after three characters.",
        "A `0` in front fills with zeros, and `+` always shows the sign.",
      ),
      text("`printf` adds no line break, so write `\\n`. If there are more values than places, the pattern is used again:"),
      code("One pattern, many values", `
$ printf '%s-%s\\n' a b c
a-b
c-`),
      text("So `printf '%s\\n' *.txt` prints one name in each line. Never put unknown text in the place of the pattern. Write `printf '%s\\n' \"$text\"`, because a percent sign inside `$text` would be read as a place."),
      text("`%d` accepts only whole numbers. `printf '%d\\n' 3x` complains about an invalid number. `printf '%d\\n' 08` complains too, because a zero at the front means the octal system, which has no digit 8."),
      heading("Long lines"),
      code("Break anywhere, or between words", `
$ s="Beans like warm soil and a place with a lot of sun, so wait until the nights are mild."
$ echo "$s" | fold -w 30
Beans like warm soil and a pla
ce with a lot of sun, so wait 
until the nights are mild.
$ echo "$s" | fold -s -w 30
Beans like warm soil and a 
place with a lot of sun, so 
wait until the nights are 
mild.`),
      text("`fold` only breaks. `fmt` also fills: it joins short lines of a paragraph and breaks them again at the wanted width. Empty lines stay as borders between paragraphs. `fmt -w 60 letter.txt` makes a tidy letter."),
      text("With `-p`, it touches only lines with a certain beginning. This tidies comments in a program and leaves the code alone:"),
      code("The code line stays", `
$ printf '# one two three four\\n# five six\\ncode\\n' | fmt -p '# ' -w 60
# one two three four five six
code`),
      heading("Numbers and pages"),
      text("`nl` numbers lines. Unlike `cat -n`, it leaves out empty lines unless you ask with `-b a`. You can choose the form: `nl -b a -n rz -w 3 -s ': ' file` starts lines with `001: `."),
      text("`pr` makes pages with a date, a name and a page number:"),
      code("Columns down, columns across", `
$ seq 1 9 | pr -3 -t -w 30
1	  4	    7
2	  5	    8
3	  6	    9
$ seq 1 9 | pr -3 -a -t -w 30
1	  2	    3
4	  5	    6
7	  8	    9`),
      text("`-t` leaves out the heading, `-l 60` sets the lines of a page, `-h \"Harvest\"` the title."),
      text("`-n` numbers the lines, `-d` leaves an empty line after each, and `-o 5` adds a margin of five spaces."),
      heading("Your own manual page"),
      text("The program behind `man` is called `groff`. It reads text with orders that begin with a dot. A small page is quickly written:"),
      code("water.1", `
.TH WATER 1
.SH NAME
water \\- pour water
.SH SYNOPSIS
.B water
[\\-n] bed`),
      code("Show it", `
$ man -l water.1
WATER(1)                    General Commands Manual                   WATER(1)

NAME
       water - pour water

SYNOPSIS
       water [-n] bed`),
      text("`.TH` is the title with the section, and `.SH` starts a heading. The same tool makes PDF: `man -Tpdf -l water.1 > water.pdf` needs the full `groff` package. For letters and reports, most people now write Markdown and convert it with `pandoc`."),
      heading("A table with a frame"),
      text("A helper of `groff`, called `tbl`, draws tables. The table stands between `.TS` and `.TE`. First come settings, then one line about each kind of row, ending with a dot, then the cells with tabs between them. `sed` can add these orders to any file:"),
      code("table.sed", `
1i\\
.TS\\
center box;\\
cb s s\\
l l n.\\
Harvest\\
_
$a\\
.TE`),
      code("Drawn on the terminal", `
$ cut -f 1-3 harvest.txt | sed -f table.sed | groff -t -Tutf8 | head -n 5
                 ┌───────────────────────────┐
                 │          Harvest          │
                 ├───────────────────────────┤
                 │ 2026-07-03   beans    4.5 │
                 │ 2026-06-21   peas     2   │`),
      text("`cb s s` is one bold centred cell over three columns. `l l n` means left, left, and numbers lined up at the point. `_` draws a line. With `-Tpdf` instead of `-Tutf8`, you get a PDF."),
      heading("To the printer"),
      text("Linux prints through a service called CUPS. A print job waits in the queue of a printer. A filter turns it into the language of the device. Today this work is mostly based on PDF, earlier it was PostScript, a language that describes pages."),
      code("The usual jobs", `
lpstat -p -d                    # printers, and which one is the default
lp -d office -n 2 plan.pdf      # two copies on the printer "office"
lp -P 1-3 -o landscape plan.pdf # pages 1 to 3, turned
lpstat -o                       # what is waiting, with job numbers
cancel office-42                # take a job out
pr -l 60 -h Harvest harvest.txt | lp`),
      text("You will also meet `lpr`, `lpq` and `lprm`. They come from another branch of Unix and do the same. Beware of one letter: `-P` chooses the printer in `lpr` and the pages in `lp`."),
      note("Text printers need a font in which all letters have the same width. If columns do not line up on paper, a proportional font was used."),
    ],
    check: {
      question: "Which command puts names left-aligned in 12 places and prices with two decimals in 7 places?",
      options: ["`printf '%12s %.7f\\n'`", "`printf '%-12d %7s\\n'`", "`printf '%s12 %f7\\n'`", "`printf '%-12s %7.2f\\n'`"],
      answer: 3,
      why: "The minus aligns to the left, 7 is the whole width, and `.2` the places after the point.",
    },
  },
  {
    slug: "programs-from-packages-and-from-source",
    title: "Programs from packages and from source",
    summary: "Look into packages before and after installing them, then build a small program with make and see what it saves.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Most programs come as packages. Sometimes there is none, or you need a newer version. Then you build the program from its source code. In this lesson you do both and see what a package saves you."),
      heading("What a package is"),
      text("A package is an archive with the finished files, a description and a list of other packages it needs, the dependencies. Distributions keep thousands of them on servers, called repositories. Two families are common: `.deb` for Debian, Ubuntu and Mint, and `.rpm` for Fedora, Red Hat and openSUSE."),
      text("The people who write a program and the people who make the package are usually not the same. A package maintainer takes the source, adapts it to the distribution, and passes on security fixes. This is why a package can be a little older than the newest version."),
      text("Each family has two levels of tools. The lower one, `dpkg` or `rpm`, handles single files and does not fetch anything. The upper one, `apt` or `dnf`, searches, downloads and adds dependencies."),
      code("Look first", `
$ apt-cache search '^tree$'
tree - displays an indented directory tree, in color
$ apt-cache depends jq | head -n 3
jq
  Depends: libc6
  Depends: libjq1
$ dpkg -S /usr/bin/ls
coreutils: /usr/bin/ls`),
      text("`dpkg -S` answers which package a file came from. `dpkg -L tree` lists all files of a package, and `dpkg -l` all installed packages."),
      text("`apt show tree` prints the description, the version and the size before you install. `dpkg -s tree` says whether a package is installed."),
      list(
        "Renew the list of packages: `sudo apt update`. Install updates: `sudo apt upgrade`.",
        "Install and remove: `sudo apt install jq`, `sudo apt remove jq`. `sudo apt autoremove` takes away dependencies that nobody needs any more.",
        "A `.deb` file that you downloaded: `sudo apt install ./tool.deb`. The `./` is needed. `dpkg -i tool.deb` does not fetch missing dependencies.",
        "Fedora and Red Hat: `dnf search`, `dnf install`, `dnf remove`, `dnf upgrade`, and `rpm -qa`, `rpm -ql tree`, `rpm -qf /usr/bin/ls`. Older texts write `yum` for `dnf`.",
      ),
      text("Install from other places only if you trust them. A package is installed with the rights of the administrator."),
      heading("Source code becomes a program"),
      text("A processor understands only numbers. A compiler translates source text into this machine language. Each source file becomes an object file. Then the linker joins the object files with libraries, which are collections of finished functions, into one program. Scripts, for example for Bash or Python, are not compiled in this way. An interpreter reads them each time."),
      text("A header is a file ending in `.h`. It tells the compiler which functions exist elsewhere and how to call them. The headers of the system are in `/usr/include`."),
      text("You need a set of tools. On Debian and Ubuntu, `sudo apt install build-essential` brings compiler, linker and `make`."),
      heading("Look before you build"),
      code("An archive from the network", `
$ tar -tzf count-1.0.tar.gz | head -n 3
$ tar -xzf count-1.0.tar.gz
$ cd count-1.0
$ less README`),
      text("Source code usually comes with files named `README` and `INSTALL`. Read them. For many projects, the steps are `./configure`, `make`, `sudo make install`. `./configure` looks at your system, checks whether all needed parts are there, and writes a `Makefile`. If something is missing, the last lines say what. Other projects use `cmake` or `meson` for this step."),
      heading("What make does"),
      text("Our small program counts words. It has two source files, `main.c` and `count.c`, and a header `count.h` that both use. This is its complete `Makefile`:"),
      code("Makefile (the indented lines begin with a tab)", `
PREFIX ?= /usr/local

count: main.o count.o
	$(CC) -o $@ $^

main.o count.o: count.h

install: count
	install -d $(PREFIX)/bin
	install -m 755 count $(PREFIX)/bin/count

clean:
	rm -f count *.o`),
      text("A rule has a target, a colon, and what the target needs. The lines below say how to make it. `$(CC)` is the compiler, `$@` the target, and `$^` everything it needs. How to turn a `.c` file into a `.o` file is known to `make` already."),
      code("Only the necessary work", `
$ make
cc    -c -o main.o main.c
cc    -c -o count.o count.c
cc -o count main.o count.o
$ make
make: 'count' is up to date.
$ touch count.c
$ make
cc    -c -o count.o count.c
cc -o count main.o count.o`),
      text("`make` compares the dates of files. `touch` made `count.c` look newer than `count.o`, so only this part was built again. In a project with thousands of files, this is the difference between seconds and an hour. `make -n` shows the commands without running them."),
      text("If you write spaces instead of the tab, `make` stops in this line and complains about a `missing separator`."),
      heading("Where to install it"),
      code("For everybody, or only for you", `
$ make install
install: cannot create regular file '/usr/local/bin/count': Permission denied
$ make install PREFIX="$HOME/.local"
$ ~/.local/bin/count "two green beans"
3`),
      text("`/usr/local` is the place for programs that did not come as packages, and it needs `sudo`. With another prefix, everything goes into your home directory without special rights. For `./configure`, you write `./configure --prefix=\"$HOME/.local\"`."),
      text("The package manager knows nothing about such programs. It will not update them, not even after a security fix. Keep the source directory, because `make uninstall`, if the project offers it, needs it. This is why a package is the better choice whenever there is one."),
      heading("make for other work"),
      text("`make` does not care about programming languages. It works wherever a file is made from other files:"),
      code("A report from two lists", `
report.txt: north.txt south.txt
	cat north.txt south.txt > report.txt`),
      note("Never run `sudo make install` for code whose origin you do not know. It runs commands from a stranger as administrator."),
    ],
    check: {
      question: "You changed only `count.h`. What does `make` do in this project?",
      options: ["Nothing, headers are not compiled", "It compiles both source files and links again", "It links again without compiling", "It installs the program"],
      answer: 1,
      why: "Both object files name `count.h` among their needs, so both are older than it.",
    },
  },
  {
    slug: "a-first-script-that-grows",
    title: "A first script that grows",
    summary: "Turn commands into a script, store values, write whole blocks of text, and let a program grow from small functions.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A script is a text file with commands. The shell reads it and does what you would have typed. Three steps make a new command: write the file, allow it to run, and put it where the shell finds it."),
      heading("The three steps"),
      code("~/bin/hello", `
#!/usr/bin/env bash
# hello: greet the user and show the day
echo "Good day, $USER."
echo "It is $(date +%A)."        # this part is a comment`),
      code("Make it run", `
$ chmod 755 ~/bin/hello
$ hello
Good day, asha.
It is Thursday.`),
      text("The first line begins with `#!` and names the program that reads the file. It must be the very first line. Everything after another `#` is a comment for people."),
      text("If the shell does not find `hello`, then `~/bin` is not in your `PATH`. `~/.local/bin` is also common for own commands, and `/usr/local/bin` for commands for everybody. While you test in another directory, start a script with `./hello`. Do not name a script `test`, because a builtin has this name already."),
      text("Mode 755 lets everybody run it. Use 700 for a private script. A script must be readable to run, because the shell has to read it."),
      text("In a script, prefer long options: `ls --reverse` explains itself, `ls -r` does not. A long command can be broken with a backslash at the very end of the line."),
      heading("Variables"),
      code("report1", `
#!/usr/bin/env bash
# report1: print a small report as Markdown

TITLE="Garden report"
readonly TITLE
today=$(date +%F)

cat <<END
# $TITLE

Written on $today by $USER.
END`),
      text("A variable is a name for a value. These rules matter:"),
      list(
        "No space around `=`. With `bags = 1`, the shell looks for a command `bags`.",
        "Names consist of letters, digits and `_`, and do not begin with a digit.",
        "Use small letters for your own variables. Capital letters are usual for constants and for the environment.",
        "`readonly` protects a value from changes.",
        "Put quotes around a value with spaces, and around the variable when you use it.",
        "If letters follow directly after a variable, show its end with braces: `\"${name}1.txt\"`. Without them, `\"$name1.txt\"` asks for a variable `name1`.",
      ),
      text("Without a variable, you would write the title in five places, and one day change only four of them."),
      text("A misspelled name is not an error for the shell. It is an empty value, and the message then points somewhere else:"),
      code("No word about the spelling", `
$ target=copy.txt
$ cp a.txt $tarket
cp: missing destination file operand after 'a.txt'
Try 'cp --help' for more information.`),
      text("With `set -u` near the top of a script, the shell stops instead and reports `tarket: unbound variable`."),
      heading("A here document"),
      text("`cat <<END` takes all following lines as its input, up to a line that contains only `END`. You choose the word. This is better than ten `echo` lines, because the text looks as it will be printed. Variables and commands inside are replaced. Quotes are ordinary characters here."),
      text("Any command that reads its input can have a here document, not only `cat`. This hands two lines to the calculator `bc`:"),
      code("Input for another program", `
$ bc <<END
> scale=2
> 10/4
> END
2.50`),
      text("The `>` at the start of the lines is not typed. It is the second prompt of the shell, kept in `PS2`. It means: your command is not complete yet. If it appears by surprise, you have probably forgotten a closing quote. Ctrl+C brings you back."),
      code("Two forms, and below them the output", `
#!/usr/bin/env bash
plant="beans"
cat <<END
"Plant" is '$plant', 2 + 2 is $((2 + 2)), a dollar is \\$5.
END
cat <<'END'
$plant stays as it is: $((2 + 2))
END

"Plant" is 'beans', 2 + 2 is 4, a dollar is $5.
$plant stays as it is: $((2 + 2))`),
      text("With quotes around the word, nothing is replaced. This is right for texts that contain dollar signs, such as another script. The third form, `<<-END`, removes tabs at the start of each line, so that you can indent the text inside a function. It removes only tabs, no spaces. No space may stand after the closing word."),
      heading("From the top down"),
      text("Now the program should grow. Do not start with details. Write down what must happen, in a few large steps, and make each step a function. A function is a named group of commands inside the script."),
      code("report2: a frame, two finished parts and a stub", `
#!/usr/bin/env bash
# report2: the same report, built from functions

TITLE="Garden report"
FILE="harvest.txt"

count_rows() {
    local rows
    rows=$(wc -l < "$FILE")
    echo "Rows in the book: $rows"
}

total_weight() {
    local total
    total=$(cut -f 3 "$FILE" | paste -s -d+ | bc)
    echo "Total weight: $total kg"
}

best_bed() {
    echo "Best bed: not written yet"      # a stub
}

echo "# $TITLE"
echo
count_rows
total_weight
best_bed`),
      code("It runs from the first day", `
$ report2
# Garden report

Rows in the book: 5
Total weight: 26.7 kg
Best bed: not written yet`),
      list(
        "The shell must read a function before you call it, so functions stand at the top.",
        "A body may not be empty. A stub contains at least one harmless command.",
        "`local` keeps a variable inside its function. Without it, the function could change a variable with the same name elsewhere.",
        "What a function prints is its result. `x=$(count_rows)` catches it.",
        "`return 3` sets only the exit status, a number from 0 to 255.",
      ),
      text("Analogy: a stub is an empty room with a label on the door. You can already walk through the whole house and check the plan."),
      text("Run the script after each small change. If something breaks, you know that the last ten lines are to blame."),
      heading("Functions for your shell"),
      text("The same functions work in `~/.bashrc`. They can do more than an alias, because they take arguments: `$1` is the first."),
      code("Make a directory and go there", `
mkcd() { mkdir -p -- "$1" && cd -- "$1"; }`),
      text("This could not be a script. A script runs in its own shell and cannot change the directory of yours."),
    ],
    check: {
      question: "In a script you write `total = 5` and get \"total: command not found\". What is wrong?",
      options: ["The variable needs capital letters", "The script is not executable", "`total` must be created with `local` first", "The spaces: the shell takes `total` as a command and `=` as its first argument"],
      answer: 3,
      why: "Assignments have no spaces around the equals sign.",
    },
  },
  {
    slug: "tests-answers-and-decisions",
    title: "Tests, answers and decisions",
    summary: "Let a script decide by exit status, test files, texts and numbers, ask the user a question, and refuse bad answers.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Every command ends with a number, its exit status. 0 means success, and everything else means some kind of failure. All decisions in the shell rest on this one number."),
      heading("See the number"),
      code("$? holds the last one", `
$ true; echo $?
0
$ ls nope; echo $?
ls: cannot access 'nope': No such file or directory
2
$ nope; echo $?
bash: nope: command not found
127`),
      text("127 means that the command was not found, and 126 that it exists but may not be run. The manual page of a program explains its own numbers. For `grep`, 0 is a hit, 1 is no hit, and 2 is a problem."),
      text("`if` runs a command and looks at the number:"),
      code("No brackets needed", `
if grep -q beans harvest.txt; then
    echo "There are beans."
else
    echo "No beans."
fi`),
      text("Between `if` and `then` may stand several commands. The last one decides."),
      heading("Tests"),
      text("`[[ ... ]]` is a command that tests something and answers only with its status. The spaces inside are necessary."),
      list(
        "Files: `-e` exists, `-f` ordinary file, `-d` directory, `-L` symbolic link, `-s` not empty, `-r`, `-w`, `-x` readable, writable, executable for you.",
        "Two files: `a -nt b` is newer, `a -ot b` older, `a -ef b` the same file under two names.",
        "Texts: `-z` empty, `-n` not empty, `==`, `!=`, `<` and `>` in the order of the alphabet.",
        "Whole numbers: `-eq`, `-ne`, `-lt`, `-le`, `-gt`, `-ge`. Or in double round brackets: `(( bags > 10 ))`.",
      ),
      text("`&&` means and, `||` means or, and `!` turns round."),
      text("Round brackets group: `[[ ! ( $n -ge 5 && $n -le 9 ) ]]` is true for all numbers outside 5 to 9. Without the brackets, `!` would belong only to the first test."),
      text("`[[ -t 1 ]]` asks whether the output goes to a terminal. Programs use this to print colours for people and plain text into files."),
      code("kind: say what a path is", `
#!/usr/bin/env bash
path=$1

if [[ -z "$path" ]]; then
    echo "usage: kind PATH" >&2
    exit 2
fi
if [[ -L "$path" ]]; then
    echo "$path is a symbolic link to $(readlink "$path")"
elif [[ -d "$path" ]]; then
    echo "$path is a directory"
elif [[ -f "$path" && ! -s "$path" ]]; then
    echo "$path is an empty file"
elif [[ -f "$path" ]]; then
    echo "$path is a file"
elif [[ -e "$path" ]]; then
    echo "$path exists, but is something else"
else
    echo "$path does not exist" >&2
    exit 1
fi`),
      code("Some answers", `
$ kind /bin
/bin is a symbolic link to usr/bin
$ kind /dev/null
/dev/null exists, but is something else
$ kind nope; echo $?
nope does not exist
1`),
      text("The order is important. `-f` and `-d` follow a symbolic link, so the question about the link must come first. Messages about errors go to `>&2`, and `exit` hands a number to whoever called the script."),
      heading("Text or number?"),
      code("10 stands before 9 in the alphabet", `
$ [[ 10 > 9 ]] && echo yes || echo no
no
$ (( 10 > 9 )) && echo yes || echo no
yes`),
      text("The older form with single brackets, `[ ... ]`, is an ordinary command. There, `>` would write into a file called `9`. You need `\\>`, quotes around every variable, and no `&&` inside. The manual of `test` calls its options `-a` and `-o` for and/or ambiguous. Use two tests joined by `&&` instead."),
      text("A missing quote can even turn an answer round. If `f` is empty, `[ -f $f ]` is true! Only `[ -f ]` is left, and a single word that is not empty counts as true. `[ -f \"$f\" ]` is false, as it should be."),
      text("You need `[ ]` only in scripts for plain `sh`, the common language of all Unix shells. On Debian and Ubuntu, `/bin/sh` is not Bash but the small shell `dash`, which does not know `[[ ]]`."),
      text("In `(( ))`, 0 counts as false and every other number as true. This is the opposite of the exit status, but the brackets translate it for you."),
      heading("A function that answers"),
      text("Your own functions can be used with `if`, too. `return` ends a function and sets its status, as `exit` does for a script:"),
      code("Three answers from one function", `
inside() {
    [[ "$1" =~ ^[0-9]+$ ]] || return 2      # not a number
    (( 10#$1 >= 5 && 10#$1 <= 9 ))          # the last status counts
}
if inside "$n"; then echo "between 5 and 9"; fi`),
      text("The part `10#` is needed for an input such as `08`. A later lesson explains it."),
      heading("Short decisions"),
      code("Do the second only if ...", `
mkdir -p out && cd out            # the first worked
[[ -d out ]] || mkdir out         # the first failed
cd "$folder" || exit 1            # leave the script if this is impossible`),
      text("The third line belongs behind every `cd` in a script. Avoid `a && b || c` as a replacement for `if`: if `b` fails, `c` runs, too."),
      heading("Ask the user"),
      code("read fills variables", `
$ read -r -p "Name and town: " name town
Name and town: Asha Reed York
$ echo "$town"
Reed York`),
      text("`read` cuts the line at spaces. If there are more words than variables, the last one gets all the rest. If there are fewer, the last ones stay empty. Without any name, the answer is in `REPLY`."),
      list(
        "`-r` leaves backslashes alone. Always use it.",
        "`-p` shows a question, `-s` hides what is typed, `-t 10` waits ten seconds, `-n 1` takes one key.",
        "`-e -i \"$USER\"` offers an answer that can be edited.",
        "`-a words` puts the parts into a list. The lesson about lists shows what you can do with it.",
      ),
      text("Another separator is set with `IFS`, only for this one command:"),
      code("Split a line of /etc/passwd", `
$ line=$(grep '^asha:' /etc/passwd)
$ IFS=: read -r user _ id _ _ home _ <<< "$line"
$ echo "$user has number $id and lives in $home"
asha has number 1001 and lives in /home/asha`),
      text("`<<<` is a here string: it gives one text as input. A pipe would not work here. `echo ben | read -r who` leaves `who` empty, because each part of a pipe runs in its own copy of the shell, and this copy is gone afterwards."),
      heading("Check the answer"),
      text("Never trust what somebody types. Describe what is good, and refuse all the rest."),
      code("ask", `
#!/usr/bin/env bash
read -r -p "Weight in kg: " weight

if [[ -z "$weight" ]]; then
    echo "Nothing typed." >&2
    exit 1
elif [[ "$weight" =~ ^[0-9]+$ ]]; then
    echo "Whole number: $weight"
elif [[ "$weight" =~ ^[0-9]*\\.[0-9]+$ ]]; then
    echo "Number with a point: $weight"
else
    echo "Not a weight: '$weight'" >&2
    exit 1
fi`),
      text("`12`, `4.5` and `.5` are accepted. `4,5`, `-3` and an empty line are not. `=~` compares with a regular expression, which stands without quotes. `==` compares with a wildcard pattern: `[[ \"$f\" == *.jpg ]]`. In quotes, the star would be only a star."),
    ],
    check: {
      question: "What does `if false; true; then echo A; else echo B; fi` print?",
      options: ["A", "B", "A and B", "Nothing"],
      answer: 0,
      why: "`if` looks at the last command in the list, and that is `true`.",
    },
  },
  {
    slug: "loops-menus-and-options",
    title: "Loops, menus and options",
    summary: "Repeat work over numbers, files and lines, offer a menu, and give your own command real options and arguments.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A computer is at its best when it repeats something. This lesson builds up to a complete small command with options, as you know them from `ls`."),
      heading("As long as, and until"),
      code("Two ways to count to three", `
n=1
while [[ $n -le 3 ]]; do
    echo "$n"
    n=$((n + 1))
done

n=1
until (( n > 3 )); do echo "$n"; ((n++)); done`),
      text("`while` repeats as long as its command succeeds. `until` repeats as long as it fails. `break` leaves the loop. `continue` skips the rest of this round and goes on with the next."),
      heading("For each"),
      code("Words, names of files, numbers", `
for bed in north south; do echo "$bed"; done
for file in ./*.txt; do echo "$file"; done
for i in {1..5}; do echo "$i"; done
for ((i = 10; i > 0; i -= 4)); do echo "$i"; done    # 10 6 2`),
      text("If no file matches, the pattern itself becomes the only word. Begin the loop with `[[ -e \"$file\" ]] || continue`. The start `./` protects you from names that begin with a dash."),
      text("If you leave out `in` and the words, the loop goes over the arguments: `for file; do echo \"$file\"; done`."),
      heading("Line by line"),
      code("Users with a number from 1000", `
while IFS=: read -r name _ id _; do
    (( id >= 1000 && id < 60000 )) && echo "$name $id"
done < /etc/passwd`),
      text("The file is connected behind `done`. `read` fails at the end of the file, and this ends the loop. If a command makes the lines, write `done < <(command)` and not `command | while`. After a pipe, everything you counted in the loop is lost. You will find a test of this in the exercises."),
      text("A file made in a careless way may end without a line break. Then `read` fills its variables but still reports failure, and the last line is lost. If this can happen, write `while read -r line || [[ -n \"$line\" ]]; do`."),
      heading("Many cases"),
      text("`case` compares one value with patterns from top to bottom and runs the first that fits."),
      code("menu", `
#!/usr/bin/env bash
while true; do
    cat <<END

1) Who is logged in
2) Free disk space
0) Quit
END
    read -r -p "Your choice: " choice || break
    case "$choice" in
        1)      id -un ;;
        2)      df -h / ;;
        0|q|Q)  break ;;
        *)      echo "Please type 1, 2 or 0." >&2 ;;
    esac
done
echo "Goodbye."`),
      text("The patterns are those for names of files: `*.txt)`, `[[:digit:]])`, `???)`. A bar means or. The last one, `*)`, catches everything else, so a wrong answer never passes silently. The `|| break` ends the menu when the input ends. Without it, the loop would run for ever."),
      text("`;;` ends the choice. `;;&` goes on and tests the following patterns as well. With it, the letter `a` can be reported as a small letter, a letter and a hexadecimal digit."),
      heading("Arguments"),
      code("Four ways to pass them on", `
show() {
    printf '%d:' $#
    printf ' <%s>' "$@"
    printf '\\n'
}
show $*
show "$*"
show $@
show "$@"`),
      code("The script was called with two arguments: \"red bean\" kale", `
3: <red> <bean> <kale>
1: <red bean kale>
3: <red> <bean> <kale>
2: <red bean> <kale>`),
      text("Only `\"$@\"` keeps the arguments as they were given. `$#` is their number, `$0` the name of the script. From the tenth on, you need braces: `${10}`. `shift` throws the first away and moves the others one place forward. A function has its own `$1`, `$2` and `$#`, and `$0` stays the name of the script."),
      text("Two small helpers for paths: `basename /srv/site/plan.txt .txt` prints `plan`, and `dirname /srv/site/plan.txt` prints `/srv/site`."),
      heading("A command with options"),
      text("Our command prints the harvest book. It should understand `-p PLANT`, `-o FILE` and `-h`, also as long words. First the helpers:"),
      code("harvest, part 1", `
#!/usr/bin/env bash
# harvest: print a report about a harvest book
PROGRAM=\${0##*/}

usage() { echo "usage: $PROGRAM [-p PLANT] [-o FILE] BOOK"; }
fail()  { echo "$PROGRAM: $1" >&2; exit 1; }

report() {
    local date plant weight
    printf '%-10s  %-8s %6s\\n' Date Plant kg
    while IFS=$'\\t' read -r date plant weight _; do
        [[ -n "$only" && "$plant" != "$only" ]] && continue
        printf '%-10s  %-8s %6.1f\\n' "$date" "$plant" "$weight"
    done < "$book"
}`),
      text("`${0##*/}` is the name of the script without its directory. If you rename the file, the messages follow. Now the loop over the options:"),
      code("harvest, part 2", `
only=
output=
while [[ $# -gt 0 ]]; do
    case "$1" in
        -h|--help)
            usage
            exit 0 ;;
        -p|--plant)
            [[ $# -ge 2 ]] || fail "$1 needs a value"
            only=$2
            shift ;;
        -o|--output)
            [[ $# -ge 2 ]] || fail "$1 needs a value"
            output=$2
            shift ;;
        --)
            shift
            break ;;
        -*)
            usage >&2
            exit 2 ;;
        *)
            break ;;
    esac
    shift
done`),
      text("Each round looks at `$1` and then shifts it away. An option with a value shifts once more. `--` means that no more options follow, so a file called `-x` is still possible. The first word that is no option ends the loop."),
      code("harvest, part 3", `
[[ $# -eq 1 ]] || { usage >&2; exit 2; }
book=$1
[[ -f "$book" && -r "$book" ]] || fail "cannot read '$book'"

if [[ -n "$output" ]]; then
    [[ -e "$output" ]] && fail "'$output' exists already"
    report > "$output"
else
    report
fi`),
      code("Try the good and the bad cases", `
$ harvest -p peas harvest.txt
Date        Plant        kg
2026-06-21  peas        2.0
2026-06-28  peas        3.2
$ harvest -p
harvest: -p needs a value
$ harvest nofile
harvest: cannot read 'nofile'`),
      text("Because `report` is a function, one line is enough to send it to the screen or to a file. Bash also has `getopts`, which reads short options for you and understands `-vo file`. It knows no long ones."),
    ],
    check: {
      question: "A script calls `rm $@`. It is started with the single argument `my plan.txt`. What happens?",
      options: ["The right file is removed", "Nothing, `$@` is empty", "`rm` tries to remove `my` and `plan.txt`", "The script asks for a name"],
      answer: 2,
      why: "Without quotes, the argument is cut again at the space. Write `rm -- \"$@\"`.",
    },
  },
  {
    slug: "finding-the-fault-in-a-script",
    title: "Finding the fault in a script",
    summary: "Read misleading error messages correctly, defend a script that deletes, choose test cases, and watch a script while it runs.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("All scripts have faults at first. There are two kinds. With a fault in the grammar, the shell stops and complains. With a fault in the thinking, the script runs and does the wrong thing."),
      heading("The message names the wrong line"),
      code("quote: where is the missing quote?", `
 1  #!/bin/bash
 2  bags=1
 3  if [ $bags = 1 ]; then
 4      echo "One bag.
 5  else
 6      echo "Not one bag."
 7  fi
 8  echo "done"`),
      code("The answer of the shell", `
$ bash quote
quote: line 8: unexpected EOF while looking for matching \`"'`),
      text("The fault is in line 4, the message names line 8. An open quote reaches to the next quote, wherever that is. From then on, inside and outside are swapped, until the file ends with a quote still open. EOF means end of file. The colours of your editor show such a fault at once."),
      code("semi: no semicolon before then", `
 3  if [ $bags = 1 ] then
 4      echo "One bag."
 5  else`),
      code("Again a later line", `
$ bash semi
semi: line 5: syntax error near unexpected token \`else'
semi: line 5: \`else'`),
      text("Without the semicolon, `then` is only one more argument of the command `[`. So the shell is still waiting for the real `then` when it meets `else`. Read from the named line upwards."),
      text("`unexpected end of file` means that something was opened and never closed: `fi`, `done`, `esac`, a bracket, or the end of a here document."),
      text("`bash -n script` checks the grammar without running anything."),
      heading("Works today, fails tomorrow"),
      code("An empty value, then a value with spaces", `
$ bags=
$ [ $bags = 1 ] && echo "One bag."
bash: [: =: unary operator expected
$ bags="1 or 2"
$ [ $bags = 1 ] && echo "One bag."
bash: [: too many arguments`),
      text("After the replacement, the first test was `[ = 1 ]`, and the second had five words. With quotes, `[ \"$bags\" = 1 ]`, both work. Such faults hide until the value is unusual one day."),
      text("`shellcheck script` finds these cases without running the script. For the file above, it reports `SC2086: Double quote to prevent globbing and word splitting`, with the line and the repair. Install it as a package and use it for every script."),
      heading("A script that deletes"),
      text("Look at these two lines. They are supposed to empty a directory:"),
      code("Please do not run this", `
cd $folder
rm *`),
      text("What if `$folder` does not exist? `cd` fails, the script goes on, and `rm *` works in the directory where you happen to stand. What if the variable is empty? Then `cd` without an argument goes to your home directory."),
      text("`set -u` would not help with an empty value, only with a variable that was never set."),
      code("A careful draft", `
#!/bin/bash
# clear1: empty a folder, first draft
folder=$1
if [[ ! -d "$folder" ]]; then
    echo "no such folder: '$folder'" >&2
    exit 1
fi
cd "$folder" || exit 1
echo rm -- ./*     # TEST`),
      text("Four defences are at work: the quotes, the test, the `|| exit 1`, and the `./`. A file may have the name `-rf`. A plain `rm *` would take it as an option. `./-rf` cannot be mistaken, and `--` also ends the options."),
      text("The fifth defence is the `echo`. It shows the command and does nothing. The comment `# TEST` marks the line, so you can find it when the time has come."),
      text("For names that work on every system, use only letters without accents, digits, dot, dash and underscore, with no dash at the front."),
      heading("Test cases"),
      text("Do not test only the pleasant case. Think of the borders:"),
      code("Four calls for the draft", `
$ bash clear1 full
rm -- ./-rf ./a ./b
$ bash clear1
no such folder: ''
$ bash clear1 nowhere
no such folder: 'nowhere'
$ bash clear1 empty
rm -- ./*`),
      text("The last case found something: for an empty directory, the star stays a star, and `rm` will complain. You can now decide whether this is good enough. Other useful cases: a name with spaces, a file instead of a directory, a directory without rights, no input at all, one element, very many. Loops often go wrong by one, so check the first and the last round."),
      text("One repair is `shopt -s nullglob`. With it, a pattern without a match becomes nothing at all. Another is to test `[[ -e \"$file\" ]]` in a loop."),
      text("How much testing is enough? For a script you use once on copies, little. For one that runs every night on a server, much."),
      heading("Watch it run"),
      text("Put messages into the script: `echo \"price is '$price'\" >&2`. The quotes inside show spaces at the ends. Send them to the error channel, so that they do not mix with the result."),
      text("The shell can also do it for you. `set -x` prints each command after all replacements, and `set +x` stops it:"),
      code("Around the suspicious part", `
bags=3
price=4
set -x
if [[ "$bags" -gt 2 ]]; then price=3; fi
set +x
echo "Total: $((bags * price))"`),
      code("What you see", `
+ [[ 3 -gt 2 ]]
+ price=3
+ set +x
Total: 9`),
      text("Now you see the values that were really compared. `bash -x script` traces everything. The text before each line is in `PS4`. With the line number, it is much more useful:"),
      code("Line numbers in the trace", `
$ PS4='line $LINENO: ' bash -x trace
line 2: bags=3
line 3: price=4`),
      text("Keep the single quotes. Otherwise the number is filled in now and not for each line."),
      text("To corner a fault, put `#` in front of a group of lines and test again. If the fault is gone, it was in there. Halve the rest again and again."),
      note("A trace prints passwords and tokens, too, because it shows all values. Switch it off around such lines, and do not paste a trace into a public place without reading it."),
    ],
    check: {
      question: "A script of 60 lines ends with \"line 61: syntax error: unexpected end of file\". What do you look for?",
      options: ["A fault in line 60", "Too many blank lines", "An `if`, loop, function or here document that was never closed", "A missing `exit`"],
      answer: 2,
      why: "The shell was still waiting for a closing word when the file ended.",
    },
  },
  {
    slug: "text-numbers-and-lists-inside-bash",
    title: "Text, numbers and lists inside Bash",
    summary: "Cut and change texts without other programs, calculate with whole numbers and fractions, and count with arrays.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Bash can do much of the work of `cut`, `sed` and `wc` by itself. For one short value, this is much quicker than starting a program."),
      heading("Take a path apart"),
      code("# cuts at the front, % cuts at the end", `
$ p=/srv/garden/map.old.png
$ echo "\${p##*/}"
map.old.png
$ echo "\${p%/*}"
/srv/garden
$ echo "\${p##*.}" "\${p%.*}" "\${p%%.*}"
png /srv/garden/map.old /srv/garden/map`),
      text("After the sign stands a wildcard pattern. One sign removes the shortest piece that fits, two remove the longest."),
      code("Pieces, exchange, letters", `
$ echo "\${#p}" "\${p:5:6}" "\${p: -3}"
23 garden png
$ echo "\${p/%png/jpg}"
/srv/garden/map.old.jpg
$ d=2026-07-03; echo "\${d//-/}"
20260703
$ w=beans; echo "\${w^}" "\${w^^}"
Beans BEANS`),
      list(
        "`${#p}` is the length. `${p:5:6}` takes six characters after the first five.",
        "A negative place counts from the end. The space before the minus is necessary, because `:-` means something else.",
        "`/` exchanges the first hit, `//` all of them, `/#` only at the start, and `/%` only at the end.",
        "`^` makes the first letter a capital, `^^` all, and `,` and `,,` make them small. `declare -l name` keeps a variable in small letters for ever. This helps when you compare what people typed.",
      ),
      text("How much quicker is it? I measured 500 rounds of finding a length. With `echo` and `wc`, they took 1.17 seconds, with `${#p}` 0.001 seconds."),
      heading("Missing values"),
      code("Four answers to an empty variable", `
$ unset n
$ echo "[\${n:-none}] [$n]"
[none] []
$ echo "[\${n:=five}] [$n]"
[five] [five]
$ echo "[\${n:+is set}]"
[is set]`),
      text("`:-` gives a replacement for this moment, `:=` also stores it, and `:+` gives a text only if there is a value. `${1:?give a name}` prints the message and ends the script."),
      text("`${!HIST*}` lists the names of all variables that begin with `HIST`."),
      heading("Whole numbers"),
      text("Inside `(( ))` and `$(( ))`, variables need no `$`. `+=`, `-=`, `++` and `--` change a value."),
      code("Division, rest, before and after", `
$ echo $((17/5)) $((17%5)) $((-7/2))
3 2 -3
$ i=5
$ echo $((i++)) $i $((++i)) $i
5 6 7 7`),
      text("`i++` gives the old value and then adds one. `++i` adds first. The rest from `%` is useful for doing something in every tenth round: `if (( i % 10 == 0 ))`."),
      list(
        "`$((0xff))` is 255, and `$((2#1010))` is 10: other number systems. `$((1<<4))` shifts bits and gives 16. `&`, `|`, `^` and `~` work on single bits.",
        "`$((a < 1 ? 10 : 20))` chooses one of two numbers. Assignments inside such a choice need round brackets.",
        "Numbers have 64 bits. Behind 9223372036854775807 comes a negative number, without a warning.",
      ),
      code("The trap with the leading zero", `
$ month=08
$ echo $((month + 1))
bash: 08: value too great for base (error token is "08")
$ echo $((10#$month + 1))
9`),
      text("A zero at the front means octal, base 8, and there is no digit 8. `10#` says that the number is decimal."),
      note("`=` stores and `==` compares. `if (( bags = 5 ))` is always true and overwrites `bags`."),
      heading("Fractions"),
      text("Bash has no numbers with a point. The calculator `bc` does. `scale` is the number of places after the point in a division."),
      code("The price for each of three people", `
$ bc <<< 'scale=2; 10/3'
3.33
$ bc <<< '10/3'
3
$ awk 'BEGIN { printf "%.2f\\n", 10/3 }'
3.33`),
      text("`bc` cuts and does not round. If `bc` is missing on a small system, use `awk`. For money, calculate in cents with whole numbers."),
      heading("A calculation as a script"),
      text("Somebody puts the same amount aside every year. What is it worth at the end? `bc` has variables and loops of its own, so a here document can hold the whole calculation:"),
      code("save", `
#!/usr/bin/env bash
# save: value of a yearly deposit with interest
[[ $# -eq 3 ]] || { echo "usage: \${0##*/} DEPOSIT RATE YEARS" >&2; exit 2; }
for value in "$@"; do
    [[ "$value" =~ ^[0-9]+(\\.[0-9]+)?$ ]] || { echo "not a number: '$value'" >&2; exit 1; }
done
bc <<END
scale = 6
sum = 0
for (y = 1; y <= $3; y++) sum = (sum + $1) * (1 + $2 / 100)
scale = 2
sum / 1
END`),
      code("100 a year, 3 percent, 10 years", `
$ save 100 3 10
1180.77
$ save a 3 10
not a number: 'a'`),
      text("The test comes before the calculation. Otherwise the text of a stranger would become a program for `bc`. The last division by 1 only cuts the result to two places."),
      heading("Lists"),
      text("An array keeps many values under one name. The first has number 0."),
      code("Create, read, extend", `
$ a=(pea "red bean" kale)
$ echo "\${a[1]}"
red bean
$ echo "\${#a[@]}"
3
$ a[9]=corn
$ a+=(leek)
$ echo "\${!a[@]}"
0 1 2 9 10`),
      text("`${#a[@]}` is the number of elements, and `${!a[@]}` lists the numbers in use. There may be gaps. `unset 'a[1]'` removes one element, and the others keep their numbers. `a=` does not empty the list. It only empties element 0. Use `a=()`."),
      text("`\"${a[-1]}\"` is the last element, and `\"${a[@]:0:2}\"` gives the first two."),
      text("Loop with quotes, `for x in \"${a[@]}\"`. Only then does `red bean` stay one element."),
      text("To sort, let `sort` do the work and read the lines back:"),
      code("Sort a list whose values contain spaces", `
$ mapfile -t sorted < <(printf '%s\\n' "\${a[@]}" | sort)`),
      text("You will often see `sorted=($(... | sort))`. It cuts values with spaces apart."),
      heading("A list as a set of counters"),
      text("When are the files of a directory changed? One counter for each hour answers it:"),
      code("hours", `
#!/usr/bin/env bash
dir=\${1:-.}
[[ -d "$dir" ]] || { echo "usage: \${0##*/} [DIRECTORY]" >&2; exit 2; }

for file in "$dir"/*; do
    [[ -f "$file" ]] || continue
    hour=$(date -r "$file" +%H)
    (( ++count[10#$hour] ))
done

for h in "\${!count[@]}"; do
    printf '%02d  %d\\n' "$h" "\${count[h]}"
done`),
      code("Here is a small directory", `
$ hours
08  1
09  2
13  3`),
      text("`date -r` prints the time of the last change. Elements that were never counted do not exist, so they are not printed."),
      heading("Lists with names"),
      text("With `declare -A`, words take the place of numbers. This adds up the weight for each bed, in grams, because Bash has only whole numbers:"),
      code("beds", `
#!/usr/bin/env bash
declare -A grams
while IFS=$'\\t' read -r _ _ kg bed; do
    whole=\${kg%.*}
    tenth=0
    [[ "$kg" == *.* ]] && tenth=\${kg#*.}
    ((grams[$bed] += whole * 1000 + tenth * 100))
done < "$1"
for bed in "\${!grams[@]}"; do
    printf '%-6s %6d g\\n' "$bed" "\${grams[$bed]}"
done | sort`),
      code("Two totals", `
$ beds harvest.txt
north   15500 g
south   11200 g`),
      text("The order of such a list is not fixed, so the result goes through `sort`. The script accepts only one digit after the point. `awk` would do the same in one line, and this is a good moment to change the tool."),
    ],
    check: {
      question: "`file=photo.tar.gz`. What is `${file%.*}`?",
      options: ["`photo`", "`photo.tar`", "`gz`", "`tar.gz`"],
      answer: 1,
      why: "One `%` removes the shortest piece from the end that fits `.*`, and this is `.gz`.",
    },
  },
  {
    slug: "cleaning-up-and-working-side-by-side",
    title: "Cleaning up and working side by side",
    summary: "Group commands, know what a subshell forgets, remove temporary files after any ending, run jobs together, and connect them.",
    level: "advanced",
    minutes: 10,
    body: [
      text("These last tools make a script pleasant for its neighbours: it leaves no rubbish, uses waiting time, and reports honestly how its helpers ended."),
      heading("Groups and subshells"),
      code("One arrow for several commands", `
$ { echo Report; date +%F; wc -l < harvest.txt; } > all.txt
$ cat all.txt
Report
2026-12-24
5`),
      text("Curly brackets collect the output of several commands for one file or one pipe. After `{` stands a space, and before `}` a semicolon or a new line."),
      text("Round brackets look similar, but they start a copy of the shell, a subshell. Everything that is changed in it is forgotten at the end:"),
      code("The outside does not notice", `
$ x=1
$ (x=2; cd /; echo "inside: $x $PWD")
inside: 2 /
$ echo "outside: $x \${PWD##*/}"
outside: 1 lab3`),
      text("Use this on purpose, for example for a short trip into another directory: `(cd build && make)`. It happens without your wish in a pipeline, because each part runs in a subshell. The option `shopt -s lastpipe` keeps the last part in the script's own shell."),
      heading("Output in the place of a file"),
      text("`<(command)` runs a command and gives you a name under which its output can be read."),
      code("What stands there really", `
$ echo <(true)
/dev/fd/63
$ diff <(cut -f 2 harvest.txt | sort -u) <(printf 'beans\\ncorn\\nkale\\n')
1a2
> corn
3d3
< peas`),
      text("So `diff`, which wants two files, can compare two commands. `>(command)` works in the other direction. It is used with `tee`, for example: `./job | tee >(gzip > full.log.gz) | tail -n 5`."),
      text("It also solves the problem with `read` behind a pipe:"),
      code("The loop or the read stays in this shell", `
$ echo ben | read -r who; echo "[$who]"
[]
$ read -r who < <(echo ben); echo "[$who]"
[ben]`),
      text("Write a space between the two `<`. The first connects the input, and the second belongs to `<( )`."),
      heading("Temporary files"),
      text("Do not invent a name such as `/tmp/myscript.tmp`. Everybody can write in `/tmp`. Two runs would use the same file, and an attacker could put a link with this name there before you, which leads your output into another file. `mktemp` creates a file with a random name that only you may read. `mktemp -d` makes a directory."),
      heading("Remove them after any ending"),
      code("safe", `
#!/usr/bin/env bash
tmp=$(mktemp) || exit 1
trap 'rm -f "$tmp"; echo "cleaned up" >&2' EXIT
trap 'echo "stopped by the user" >&2; exit 130' INT
trap 'exit 143' TERM

echo "working in $tmp"
for i in 1 2 3 4 5; do
    echo "step $i"
    echo "$i" >> "$tmp"
    sleep 1
done`),
      text("`trap` stores a command for a later event. `EXIT` is every end of the script. `INT` is Ctrl+C, and `TERM` a normal `kill`."),
      code("Stopped with Ctrl+C after two seconds", `
$ safe
working in /tmp/tmp.AtuFt93LWh
step 1
step 2
^Cstopped by the user
cleaned up`),
      text("The traps for signals call `exit`, and this starts the trap for `EXIT`. So the clean-up stands in one place only. If a trap for `INT` has no `exit`, the script simply goes on, and the user cannot stop it. End with 130 and 143, not with 0. Otherwise the caller believes that all went well."),
      text("Use single quotes, so that `$tmp` is read at the end and not now. Bash runs a trap only after the current command has finished, so the reaction may take a moment. `KILL` cannot be caught."),
      heading("Side by side"),
      text("Two jobs that mostly wait can wait at the same time:"),
      code("parent", `
#!/usr/bin/env bash
job() {
    sleep "$2"
    echo "$1 is ready"
    return "$3"
}
SECONDS=0
job soup 2 0 & soup=$!
job bread 1 3 & bread=$!
echo "both are running"
wait "$soup";  echo "soup ended with $?"
wait "$bread"; echo "bread ended with $?"
echo "after $SECONDS seconds"`),
      code("Two seconds, not three", `
$ parent
both are running
bread is ready
soup is ready
soup ended with 0
bread ended with 3
after 2 seconds`),
      text("`&` sends a job to the background, and `$!` is the PID of the last one. `wait` with a PID waits for this job and returns its exit status, even if the job ended long ago. Without `wait`, you would never learn that the bread failed. `SECONDS` is a clock built into Bash."),
      text("Do not start hundreds of jobs at once. `xargs -P 4` keeps four running."),
      heading("A pipe with a name"),
      text("An ordinary pipe exists only in one line. A named pipe is an entry in a directory that two separate programs can open:"),
      code("Terminal 1 waits until terminal 2 reads", `
$ mkfifo pipe
$ ls -l pipe
prw-r--r-- 1 asha asha 0 Dec 24 13:28 pipe
$ echo "through the pipe" > pipe

$ cat pipe                    # in terminal 2
through the pipe`),
      text("The first letter is `p`. Nothing is stored on the disk, so the size stays 0. The writer is blocked until a reader comes, and the other way round. What went in first comes out first. If a script hangs at such a place, the partner is missing. Remove the pipe with `rm`."),
      note("Before you publish a script, press Ctrl+C in the middle of a run. Then look for files left in `/tmp` and for processes that still run."),
    ],
    check: {
      question: "A trap says `trap 'echo stopping' INT` and nothing more. What happens at Ctrl+C?",
      options: ["The script ends with status 130", "The script ends with status 0", "Nothing is printed", "The text is printed and the script goes on"],
      answer: 3,
      why: "A trap replaces the usual reaction. To end, it must call `exit`.",
    },
  },
];
