For the terminal on Linux. Almost all of it also works on a Mac and in WSL on Windows. Words such as `file` and `folder` stand for your own names.

## How a command is built

::: flow | Name, options, and what it works on. Spaces stand between them.
a 0,0 strong grep
b 1,0 box -r -i
c 2,0 box "error"
d 3,0 box logs/
a > b
b > c
c > d
:::

`man ls` :: The manual of a command. Leave it with `q`
`ls --help` :: A short help
`type cd` :: Is it a program, or a part of the shell?
`which git` :: Where the program is
`whereis git` :: The program, and its manual
`clear` :: An empty screen. Also Ctrl+L

### Keys

| Key | Does |
| Tab | Completes a name. Twice shows all that fit |
| Up and down | Earlier commands |
| Ctrl+R | Searches in earlier commands. Again: the one before |
| Ctrl+C | Stops the running program |
| Ctrl+D | End of input, or leaves the shell |
| Ctrl+Z | Pauses the program |
| Ctrl+A, Ctrl+E | Beginning and end of the line |
| Ctrl+U, Ctrl+W | Deletes to the left, or one word |

### Earlier commands

`history` :: All of them, with numbers
`!!` :: The last command again. `sudo !!` runs it as administrator
`!$` :: The last word of the last command
`!42` :: Number 42
`!git` :: The last one that began with `git`

## Where am I?

::: flow | Everything hangs on one folder, the root. Its name is only a stroke. Your own folder is /home/mina.
r 2,0 strong /
h 0,1 box home
e 1,1 box etc: settings
v 2,1 box var: logs, data
u 3,1 box usr: programs
t 4,1 box tmp
m 0,2 box mina
r > h
r > e
r > v
r > u
r > t
h > m
:::

`pwd` :: The folder in which you are
`ls` :: What is in it
`ls -a` :: Also hidden files. Their names begin with a point
`ls -lh` :: With size, owner and date, sizes easy to read
`ls -lt` :: The newest first
`tree -L 2` :: As a tree, two levels deep
`stat file` :: Everything about one file

`cd folder` :: Go into a folder
`cd ..` :: One up
`cd` or `cd ~` :: Home
`cd -` :: Back to where you were
`pushd folder` :: Go there and remember this place
`popd` :: Back to the remembered place

| Path | Means |
| `/etc/hosts` | From the root. The same everywhere |
| `notes/a.txt` | From where you are |
| `.` and `..` | This folder, and the one above |
| `~` | Your home folder |

## Make, copy, move, delete

`mkdir folder` :: A new folder
`mkdir -p a/b/c` :: With everything above it
`touch file` :: A new empty file, or a new date on an old one
`touch test{1..3}.txt` :: `test1.txt`, `test2.txt` and `test3.txt`
`mktemp` :: A new temporary file. `mktemp -d` makes a folder

`cp a.txt b.txt` :: Copy a file
`cp -r folder copy` :: Copy a folder
`cp -i a.txt b.txt` :: Ask before it overwrites
`mv old.txt new.txt` :: Another name
`mv file folder/` :: Into a folder

`rm file` :: Delete a file
`rmdir folder` :: Delete an empty folder
`rm -r folder` :: Delete a folder with everything inside
`rm -rf folder` :: The same, and never ask

> There is no bin to take it back from. Look first with `ls` at what you are about to delete, above all with `*`.

### Copy only what is new

`rsync -av folder/ backup/` :: What is in `folder` goes into `backup`
`rsync -avn folder/ backup/` :: Only show what would happen
`rsync -av --delete folder/ backup/` :: Also delete what is gone in `folder`
`rsync -avz folder/ mina@server:/backup/` :: To another computer, compressed

> With a stroke at the end, `folder/` means what is inside. Without it, the folder itself is copied too.

### Links

`ln -s target name` :: `name` now leads to `target`
`ln -sfn target name` :: Change an existing link
`readlink -f name` :: Where it really leads

## Read files

`cat file` :: All of it
`less file` :: Page by page. `/word` searches, `n` goes to the next, `G` to the end, `q` leaves
`head -n 5 file` :: The first five lines. 10 if you say nothing
`tail -n 5 file` :: The last five lines
`tail -f log.txt` :: The end, and everything new
`wc -l file` :: How many lines. `-w` counts words, `-c` bytes
`file photo` :: What kind of file it is
`diff a.txt b.txt` :: What is different
`xdg-open file` :: Open it with the usual program. On a Mac: `open file`

## Search

### By name

`find . -name "*.txt"` :: In this folder and below
`find . -iname "readme*"` :: Capital letters do not matter
`find . -type d -name build` :: Only folders. `f` is a file, `l` a link
`find . -type f -size +10M` :: Larger than 10 MB
`find . -type f -mtime +30` :: Not changed for more than 30 days
`find . -type f -mmin -60` :: Changed in the last hour
`find . -name "*.log" -delete` :: Delete what was found. Run it without `-delete` first
`find . -name "*.sh" -exec chmod +x {} +` :: Do something with all of them
`find . -name "*.txt" -print0 | xargs -0 wc -l` :: Hand them to another command
`locate notes.txt` :: Much faster, from a list that `sudo updatedb` makes

### In the text

`grep "error" log.txt` :: The lines with this word
`grep -i "error" log.txt` :: Capital letters do not matter
`grep -r "error" folder` :: In all files of a folder
`grep -rl "error" folder` :: Only the names of the files. `-L`: those without it
`grep -n "error" log.txt` :: With line numbers
`grep -c "error" log.txt` :: How many lines
`grep -v "debug" log.txt` :: The lines without it
`grep -w "cat" pets.txt` :: Only as a whole word
`grep -x "done" log.txt` :: Only if it is the whole line
`grep -C 2 "error" log.txt` :: With two lines before and after
`grep -E "error|warning" log.txt` :: One or the other
`grep -F "a.b" log.txt` :: Take the text as it is, without patterns

## Change text

`sed 's/red/blue/' colours.txt` :: The first `red` of each line becomes `blue`. Only on the screen
`sed 's/red/blue/g' colours.txt` :: All of them
`sed 's/red/blue/gI' colours.txt` :: Capital letters do not matter
`sed -i.bak 's/red/blue/g' colours.txt` :: In the file. The old one stays as `colours.txt.bak`
`sed -n '5,10p' colours.txt` :: Only the lines 5 to 10
`sed '/^#/d' colours.txt` :: Without the lines that begin with `#`

`sort names.txt` :: By alphabet. `-n` as numbers, `-r` backwards
`sort -t, -k2 -n data.csv` :: By the second column, with commas between
`sort names.txt | uniq -c | sort -rn` :: How often each line appears
`cut -d, -f1,3 data.csv` :: Columns 1 and 3
`awk '{ print $1 }' log.txt` :: The first word of each line
`awk -F, '{ sum += $2 } END { print sum }' data.csv` :: Add up the second column
`tr 'a-z' 'A-Z' < names.txt` :: Into capital letters
`paste a.txt b.txt` :: Two files side by side

## Connect commands

::: flow | A pipe hands the output of one command to the next.
a 0,0 box cat log.txt
b 1,0 box grep error
c 2,0 box sort
d 3,0 strong uniq -c
a > b : pipe
b > c : pipe
c > d : pipe
:::

`ls | wc -l` :: The output of the left is the input of the right
`echo "text" > file` :: Into a file. What was there is gone
`echo "text" >> file` :: At the end of the file
`sort < names.txt` :: Take the input from a file
`ls nothing 2> errors.txt` :: Only the errors into a file
`ls > out.txt 2>&1` :: Output and errors. The order matters
`ls &> /dev/null` :: Throw both away
`ls | tee out.txt` :: On the screen and into a file

`make && ./run` :: The second only if the first worked
`make || echo "failed"` :: The second only if the first failed
`cd /tmp; ls` :: One after the other in any case

## Who may do what

::: cells | Three letters each for the owner, the group and all others. r counts 4, w counts 2 and x counts 1, so this is 754.
owner = r w x
group = r . x
others = r . .
:::

| Number | Letters | May |
| 7 | `rwx` | read, write, execute |
| 6 | `rw-` | read, write |
| 5 | `r-x` | read, execute |
| 4 | `r--` | read |
| 3 | `-wx` | write, execute |
| 2 | `-w-` | write |
| 1 | `--x` | execute |
| 0 | `---` | nothing |

`ls -l script.sh` :: Show the rights and the owner
`chmod 644 file` :: You write, all others read. The usual for files
`chmod 755 folder` :: The usual for folders and programs
`chmod 600 key.pem` :: Only you. SSH wants this for keys
`chmod +x script.sh` :: Everybody may run it
`chmod u+x,go-w file` :: `u` the owner, `g` the group, `o` others, `a` all
`chmod -R u+rwX folder` :: Everything below. The capital `X` is only for folders and programs
`sudo chown mina file` :: Another owner
`sudo chown -R mina:staff folder` :: Owner and group, everything below

> For a folder, `x` means that you may go in. `chmod 777` lets everybody change everything, and is almost never the right repair.

### Users

`whoami` :: Your name
`id` :: Your number and groups
`sudo command` :: Run it as administrator
`sudo -i` :: A shell as administrator. Leave it with `exit`
`su - mina` :: Become another user
`passwd` :: Change your password
`sudo adduser mina` :: A new user (Debian, Ubuntu)
`sudo usermod -aG docker mina` :: Into one more group. Without `-a`, all others are lost
`who` :: Who is logged in

## Programs that run

`ps aux` :: All of them
`ps aux | grep java` :: Those with a word
`pgrep -a java` :: The same, with number and command
`top` :: Live. `q` leaves, `P` sorts by processor, `M` by memory
`htop` :: Easier to read, but you must install it

`command &` :: Run it in the background
`jobs` :: What runs in the background here
`fg %1` :: Bring job 1 to the front
`bg %1` :: Let a paused job go on in the background
`nohup command &` :: Goes on when you close the terminal

`kill 1234` :: Ask program 1234 to end
`kill -9 1234` :: Force it. It cannot save anything, so only as the last way
`pkill java` :: By name
`killall java` :: By the exact name

`nice -n 10 command` :: Start it with less right to the processor. -20 is the most, 19 the least
`sudo renice -n 5 -p 1234` :: Change it later
`time command` :: How long it takes
`watch -n 2 df -h` :: Run it again every two seconds
`timeout 10 command` :: Stop it after ten seconds

::: flow | A program between front, pause and background.
a 0,0 strong Front
b 1,0 box Paused
c 2,0 box Background
a > b : Ctrl+Z
b > c : bg
c ..> a : fg
:::

### Who uses this port?

`ss -ltnp` :: All ports that are open here, with their programs. `sudo` shows them all
`lsof -i :8080` :: Who has port 8080
`lsof file` :: Who has this file open

## The computer

`df -h` :: How full the disks are
`du -sh folder` :: How large a folder is
`du -h -d 1 | sort -h` :: Each folder here, the largest last
`free -h` :: Memory. Look at `available`
`uptime` :: Since when it runs, and how busy it is
`uname -a` :: The kernel
`cat /etc/os-release` :: Which Linux
`nproc` :: How many processors
`lscpu` and `lsblk` :: Processor, disks
`lsusb` and `lspci` :: USB devices, cards
`sudo lshw -short` :: All hardware

### Date

`date` :: Now
`date +%F` :: As `2026-12-31`
`date -u +%Y-%m-%dT%H:%M:%SZ` :: In world time, for programs
`date -d "next friday" +%F` :: Count with dates

### Services and logs

`systemctl status nginx` :: Does it run?
`sudo systemctl restart nginx` :: Also `start` and `stop`
`sudo systemctl reload nginx` :: Read the settings again without a stop
`sudo systemctl enable --now nginx` :: Start it now and at each boot
`journalctl -u nginx` :: The log of one service
`journalctl -u nginx -f` :: Live
`journalctl -u nginx --since "1 hour ago"` :: The last hour
`journalctl -xe` :: The newest entries, with explanations
`journalctl -k` :: Messages of the kernel, like `dmesg`
`tail -f /var/log/syslog` :: The old way on Ubuntu. On Red Hat it is `/var/log/messages`

### Switch off

`sudo shutdown now` :: At once. Without `now`, in one minute
`sudo shutdown -r +5 "Update"` :: Start again in five minutes, and tell the others
`sudo shutdown -c` :: No, do not
`sudo reboot` :: Start again

## Install programs

| Do | Debian, Ubuntu | Fedora, Red Hat |
| Get the newest list | `sudo apt update` | does it by itself |
| Search | `apt search wget` | `dnf search wget` |
| Look | `apt show wget` | `dnf info wget` |
| Install | `sudo apt install wget` | `sudo dnf install wget` |
| One version | `sudo apt install wget=1.21` | `sudo dnf install wget-1.21` |
| Which versions? | `apt list -a wget` | `dnf list --showduplicates wget` |
| Renew all | `sudo apt upgrade` | `sudo dnf upgrade` |
| Remove | `sudo apt remove wget` | `sudo dnf remove wget` |

On a Mac: `brew install wget`. On Alpine: `apk add wget`.

## Pack and unpack

`tar -czf backup.tar.gz folder` :: Pack a folder. c is create, z is gzip, f is file
`tar -tzf backup.tar.gz` :: Only look what is inside
`tar -xzf backup.tar.gz` :: Unpack here
`tar -xzf backup.tar.gz -C /tmp` :: Unpack there
`zip -r backup.zip folder` :: As a zip, for Windows
`unzip backup.zip` :: Unpack. `unzip -l` only looks
`gzip file` :: Becomes `file.gz`, and the old file is gone
`gzip -k file` :: Keep the old one
`gunzip file.gz` :: Unpack
`zcat log.gz | grep error` :: Read without unpacking

## Network

`ping -c 4 example.com` :: Does it answer? Four times
`ip addr` :: Your own addresses
`ip route` :: The way out
`traceroute example.com` :: All stations on the way
`mtr example.com` :: The same, live
`dig +short example.com` :: The address behind a name
`dig example.com MX` :: Another entry, here for mail
`host example.com` :: Short form
`cat /etc/resolv.conf` :: Which name server you use
`nc -zv example.com 443` :: Is this port open?
`nmap localhost` :: Which ports are open

> Use `nmap` only on computers that are yours, or with permission.

### Load and send

`curl https://example.com` :: Show an answer
`curl -i https://example.com` :: With status and headers. `-I` only these
`curl -L https://example.com` :: Follow redirects
`curl -o page.html https://example.com` :: Into a file with this name
`curl -O https://example.com/file.zip` :: Into a file with the same name
`curl -fsSL https://example.com` :: For scripts: quiet, and an error when it fails
`curl -H "Accept: application/json" https://example.com` :: With a header
`curl -d "name=Mina" https://example.com` :: Send a form (POST)
`curl -u mina https://example.com` :: With a name. It asks for the password
`wget https://example.com/file.zip` :: Load a file. `-O other.zip` gives it a name, `-c` goes on after a break

```bash Send JSON
curl -X POST https://api.example.com/books \
  -H "Content-Type: application/json" \
  -d '{"title": "Linux", "price": 20}'
```

## Other computers

`ssh mina@server` :: Log in
`ssh -p 2222 mina@server` :: Another port. 22 if you say nothing
`ssh -i key.pem mina@server` :: With this key
`ssh mina@server "df -h"` :: Only one command
`ssh -L 5432:localhost:5432 mina@server` :: The port of the server becomes your own
`ssh-keygen -t ed25519` :: Make a key
`ssh-copy-id mina@server` :: Put it on the server, then you need no password
`scp file mina@server:/tmp/` :: Copy there. Turn it round to copy here. `-r` for folders

```text ~/.ssh/config: then "ssh shop" is enough
Host shop
  HostName 203.0.113.10
  User mina
  Port 2222
  IdentityFile ~/.ssh/id_ed25519
```

### Go on when the connection breaks

`tmux new -s work` :: A session with a name
Ctrl+B, then D :: Leave it. Everything goes on
`tmux ls` :: Which ones are there
`tmux attach -t work` :: Back into it
`screen` and `screen -r` :: The older program. Ctrl+A, then D leaves it

> A session lives on when you log out, but not when the computer starts again.

## At fixed times

::: cells | Five places, then the command. A star means every.
place = 30 6 * * 1
means = minute hour day month weekday
:::

`crontab -e` :: Change your list
`crontab -l` :: Show it

| Line | When |
| `* * * * * command` | Every minute |
| `*/15 * * * * command` | Every 15 minutes |
| `0 * * * * command` | At each full hour |
| `15 6 * * * command` | Each day at 6:15 |
| `30 6 * * 1 command` | Mondays at 6:30 |
| `0 9 * * 1-5 command` | Monday to Friday at 9:00 |
| `0 0 1 * * command` | On the first of each month, at midnight |
| `@reboot command` | At each start |

> Cron knows only a short `PATH`. Write the full path of the program, and put the output into a file: `/home/mina/backup.sh >> /home/mina/backup.log 2>&1`.

`echo "/home/mina/backup.sh" | at 23:00` :: Once, tonight
`at -l` :: What is planned
`at -r 1` :: Not number 1

## Make it your own

In `~/.bashrc`, or `~/.zshrc` on a Mac. Then run `source ~/.bashrc`, or open a new terminal.

```bash ~/.bashrc
alias ll='ls -lah'
alias df='df -h'
alias rm='rm -i'                  # ask before deleting

export EDITOR=nano
export PATH="$HOME/bin:$PATH"     # your own programs first

mkcd() {                          # make a folder and go in
  mkdir -p "$1" && cd "$1"
}
```

`echo $PATH` :: Where the shell looks for programs
`env` :: All variables of the environment
`export NAME=value` :: For this terminal and what you start from it
