import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const linuxInsideLessons: Lesson[] = [
  {
    slug: "inside-kernel-and-programs",
    title: "The kernel and the programs around it",
    summary: "See which work the kernel does, watch a program ask it for help, and learn how one program starts another.",
    level: "beginner",
    minutes: 12,
    body: [
      text("You can use a system for years without knowing what is under the surface. But when something fails, this knowledge decides whether you guess or look. This course opens the machine one part at a time. Each lesson shows real output, and most have something you can try."),
      heading("A machine to play with"),
      text("Many experiments need administrator rights, and some would damage a real system. Use a virtual machine: a pretended computer inside yours. Install a current Linux in it, for example Ubuntu 26.04, and take a snapshot before you begin. A container is not enough for disks and booting, because it has no kernel of its own."),
      text("In the code blocks, `#` or `$` at the start of a line is the prompt and is not typed. `#` means that you work as administrator, also called root. `sudo -i` opens such a shell. A `#` further to the right begins a comment."),
      heading("Three levels"),
      list(
        "At the bottom is the hardware: processors, memory, disks, network cards.",
        "In the middle is the kernel. This is one program that is loaded at the start and stays in memory until you switch off.",
        "At the top are the processes, which are running programs: your shell, a browser, a web server. This level is called user space.",
      ),
      text("The processor itself guards the border. It has a kernel mode, in which every instruction is allowed, and a user mode, in which many are forbidden. Programs run in user mode. They cannot touch the disk, or the memory of other programs. So a crashed program does not pull the others down with it. A fault inside the kernel can stop the whole machine."),
      note("The administrator is not the kernel. A program that root starts still runs in user mode. The kernel only says yes more often when it asks."),
      heading("The kernel has four jobs"),
      steps(
        "Processes: it decides who may use a processor, and for how long.",
        "Memory: it gives each process its own area and keeps the areas apart.",
        "Devices: its drivers speak to the hardware, so that programs need not know which model of disk you have.",
        "Requests: it answers when programs ask for something.",
      ),
      text("Such a request is a system call. Opening a file, reading, sending to the network, starting a program: nothing of this works without the kernel."),
      heading("Listen to the requests"),
      text("The tool `strace` prints the system calls of a program. Here `cat` copies a small file into a pipe. With `-c`, you get only a table:"),
      code("Shortened: calls made by cat for a file of three bytes", `
$ strace -c cat note.txt | cat
hi
 calls    errors syscall
    32           mmap
    12         1 openat
     1           execve
    16           read
    11           close`),
      text("So much for three letters! Most of these calls prepare the program: it loads its libraries (shared code) and asks for memory. Only a few deal with your file. The one error is normal, too. The program looked for a file with translations that does not exist."),
      heading("How a program starts another"),
      text("Two system calls do it. `fork` makes a copy of the running process. `exec` replaces the program inside a process with another one. When you type `ls`, the shell first copies itself, and then the copy turns into `ls`. The original waits."),
      code("A shell runs date | wc -c. Shortened trace", `
execve("/usr/bin/bash", ["bash", "-c", "/bin/date | wc -c; true"] ...) = 0
clone(...) = 502                                  # the first copy
[pid   501] clone(...) = 503                      # the second copy
[pid   502] execve("/bin/date", ["/bin/date"] ...) = 0
[pid   501] wait4(-1 <unfinished ...>
[pid   503] execve("/usr/bin/wc", ["wc", "-c"] ...) = 0
[pid   502] +++ exited with 0 +++
[pid   501] <... wait4 resumed> ... = 502`),
      text("On Linux, `fork` appears in the trace as `clone`, a more general form of it. Every process therefore has a parent. Only process number 1 is started by the kernel itself."),
      text("`exec` can be tried in the shell. The number of the process stays, and only the program in it changes:"),
      code("Same process, different program", `
$ bash -c 'echo $$; exec sh -c "echo \\$\\$"'
456
456`),
      heading("Why cd is no program"),
      text("Each process has its own current directory. A child gets a copy of it. If the child changes its copy, the parent does not notice."),
      code("godir contains: cd /etc; echo \"in the script: $(pwd)\"", `
$ ./godir
in the script: /etc
$ pwd
/root/x`),
      text("If `cd` were a separate program, it would change its own directory, end, and nothing would have happened. So the shell must do it itself. The same rule explains why a script cannot set variables in your shell."),
      heading("Taking turns"),
      text("This small machine has 2 processors and 115 processes. How can all of them run? They take turns. The kernel lets a process work for a very short time, a time slice, and then gives the processor to the next. The change is called a context switch:"),
      steps(
        "A timer in the hardware interrupts the process and hands control to the kernel.",
        "The kernel stores where the process stood.",
        "It does work that has collected, for example data that arrived from the network.",
        "It chooses the next process that is ready.",
        "It prepares the memory view and the processor for that process.",
        "It sets the timer again and goes back to user mode.",
      ),
      code("Count the switches of the whole machine", `
$ grep ctxt /proc/stat; sleep 1; grep ctxt /proc/stat
ctxt 54221
ctxt 54316`),
      text("Even in this idle second there were 95 switches. Most processes sleep and need no turn at all. A process that waits for a key or a disk gives the processor back by itself."),
      heading("Workers inside the kernel"),
      text("The list of processes also contains names in square brackets."),
      code("No memory of their own", `
$ ps -o pid,ppid,rss,stat,args -p 1,2
    PID    PPID   RSS STAT COMMAND
      1       0 15264 Ss   /sbin/init
      2       0     0 S    [kthreadd]`),
      text("These are kernel threads: parts of the kernel that take turns like processes, for example to write data to disks. They have no program file and no user memory, so `RSS` is 0. `kthreadd` starts the others. On this machine, 92 of the 115 were its children. Do not try to end them. If one uses much processor time, look for a problem with a device or a driver."),
      heading("Where the kernel lies"),
      text("`uname -r` shows the version that is running. The file is `/boot/vmlinuz-...`. After the start, it is not needed any more. The kernel can load further parts, its modules, from `/lib/modules/` at any time. Here this directory has 173 MB, while the kernel file has 17 MB."),
      text("Some things look like hardware and are only software: `/dev/null`, or `/dev/urandom`, which gives random bytes. They are called pseudo-devices. Programs open them like files, with the same system calls."),
    ],
    check: {
      question: "A program run by root contains a fault and writes to a forbidden memory address. What happens?",
      options: ["The kernel is overwritten, because root may do everything", "The kernel ends this program, and the others go on", "The machine restarts", "The program receives the right to use the address"],
      answer: 1,
      why: "Root's programs run in user mode too. The hardware stops the access and reports it to the kernel.",
    },
  },
  {
    slug: "inside-messages-and-places",
    title: "Error messages and the map of the system",
    summary: "Translate error messages into the kernel's answer behind them, and know where a file must lie to survive a restart.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Two skills save the most time on a strange system: reading a message completely, and guessing right where something is kept. Both follow simple rules."),
      heading("A message has three parts"),
      code("Who, about what, why", `
cat: /etc/shadow: Permission denied`),
      steps(
        "`cat` is the program that complains. In a script, this is often not the script but one of the commands in it.",
        "`/etc/shadow` is the thing it was working on.",
        "`Permission denied` is the reason. This text usually does not come from the program. The kernel refused a system call and returned an error number, and the program printed the standard text for it.",
      ),
      text("If the second part is missing, look at how the program was called, or let `strace` show the last failed call before the message."),
      note("Solve the first error first. If a service cannot open its settings, thirty more complaints may follow. They all disappear with the first one."),
      text("A warning is different from an error. The program noticed something odd and goes on."),
      heading("The names behind the texts"),
      text("Each error has a number and a short name. Manual pages and traces use the name."),
      code("A few lines of Python ask for impossible things", `
open   nofile         2 ENOENT   No such file or directory
mkdir  /etc          17 EEXIST   File exists
open   /etc/passwd/x 20 ENOTDIR  Not a directory
open   /etc          21 EISDIR   Is a directory          (for writing)
kill   999999         3 ESRCH    No such process`),
      text("Section 2 of the manual describes the system calls. `man 2 open` lists each error that can occur and what it means. This is the exact answer when a message is unclear."),
      list(
        "`No such file or directory` also appears when a directory on the way to the file is missing, or when a script names an interpreter that is not installed.",
        "`Not a directory`: something in the middle of the path is a file. In `a/b`, look at `a` and not at `b`.",
        "`No space left on device`: the space or the number of files is used up. A later lesson shows both.",
        "`Permission denied` (EACCES): the rights of a file or directory forbid it.",
        "`Operation not permitted` (EPERM): the action itself is reserved, for example for the administrator. `chmod` will not help.",
      ),
      code("The difference between the last two, as an ordinary user", `
$ cat /etc/shadow
cat: /etc/shadow: Permission denied
$ kill 1
-bash: kill: (1) - Operation not permitted
$ cp /etc/hostname h; ./h
-bash: ./h: Permission denied`),
      text("In the last case you may read the file, but it has no `x`, so it cannot be started."),
      heading("When a program breaks"),
      text("`Segmentation fault` means that a program used an address that does not belong to it. The kernel sends the signal 11, and the program ends."),
      code("A program with one wrong line", `
$ ./s
Segmentation fault
$ echo $?
139
# dmesg | tail -2
s[439]: segfault at 0 ip 000055b1708dc13d ... error 6 in s[113d,...]`),
      text("139 is 128 + 11. The kernel writes a line about it: the program, its number, and the address, here 0. Address 0 is typical for a forgotten value. This is a fault in the program and not in your settings. Still, an unusual input may trigger it, so note what you gave it. If several different programs break at random, test the memory of the machine."),
      text("`Bus error` is rarer. The address exists, but the access failed, for example because a file was cut short while a program had it mapped into memory."),
      heading("What survives a restart?"),
      text("Some directories look normal and exist only in memory. `findmnt` shows it:"),
      code("Shortened: place and type of filesystem", `
TARGET            FSTYPE
/                 ext4
|-/sys            sysfs
|-/proc           proc
|-/dev            devtmpfs
|-/run            tmpfs
\`-/tmp            tmpfs`),
      list(
        "`/proc` and `/sys` are windows into the kernel. Their files are made at the moment you read them.",
        "`/dev` holds the entries for devices.",
        "`/run` is for facts about this start of the system: process numbers, sockets, locks. It begins empty each time.",
        "`/tmp` lies in memory on many current systems, so it is empty after a restart and a huge file there uses memory.",
        "`/var/tmp` is for temporary files that should survive a restart. Even there, old files may be removed after some weeks.",
        "`/var/lib` is where services keep their real data, and `/var/cache` what can be made again.",
      ),
      text("A script that needs a directory `/run/myjob` must create it at each start. For a service, `RuntimeDirectory=myjob` in its unit file does it."),
      heading("Who owns which place?"),
      list(
        "`/usr` belongs to the package manager. Do not change files there. The next update replaces them.",
        "`/usr/local` belongs to you, the administrator. It has the same inner order: `bin`, `lib`, `share`.",
        "`/etc` holds the settings of this one machine. Your changes belong here.",
        "`/opt` holds complete programs from other sources, each in its own directory.",
        "`/media` and `/run/media` are where a desktop shows a USB stick.",
        "`/usr/share` holds files that are the same for every kind of processor: manuals, icons, time zones.",
      ),
      text("On current systems, `/bin`, `/sbin` and `/lib` are only links: `/bin -> usr/bin`. `/var/run` is a link to `/run`."),
      heading("The path that is not true"),
      text("If you enter a directory through a symbolic link, the shell remembers the name you used:"),
      code("Two answers to: where am I?", `
# mkdir d1; ln -s d1 deep; cd deep
# pwd
/root/x/deep
# pwd -P
/root/x/d1`),
      text("`-P` shows the physical path, without links. Use it before you decide about disk space or rights."),
      text("A classic slip is to swap the two names. `ln -s TARGET NAME` creates `NAME`. If the second word is a directory that already exists, the link is put inside it, without a warning:"),
      code("The second word was an existing directory", `
# mkdir d3; ln -s d3x d3; ls -l d3
lrwxrwxrwx 1 root root 3 Dec 24 22:25 d3x -> d3x`),
      text("The result is a link that points to itself. Remember the order of `cp`: first what exists, then what is new."),
      heading("Who may become administrator?"),
      text("`/etc/sudoers` and the files in `/etc/sudoers.d` answer this. One line has four places:"),
      code("Read: who, on which machine, as whom, which commands", `
User_Alias  BAKERS = lena, omar
BAKERS      ALL = (ALL) ALL
omar        ALL = (root) NOPASSWD: /usr/bin/systemctl restart oven`),
      text("The first `ALL` is any machine, because one file can be used on many. The one in brackets is any user whose identity may be taken. The last is any command. With `NOPASSWD:`, no password is asked. The third line is the better habit: one person, one exact command."),
      text("Edit with `visudo`, or `visudo -f /etc/sudoers.d/bakery`. It checks the grammar before it saves. A broken file would lock everybody out. Each use is logged: `journalctl SYSLOG_IDENTIFIER=sudo`. This is a good reason to use `sudo` for single commands instead of a root shell, in which nobody sees what was done."),
    ],
    check: {
      question: "`touch notes/today` answers `Not a directory`. What do you look at first?",
      options: ["The rights of `today`", "The free space", "What `notes` is, because it exists and is not a directory", "Whether `today` exists already"],
      answer: 2,
      why: "If `notes` were missing, the text would be `No such file or directory`.",
    },
  },
  {
    slug: "inside-devices",
    title: "Devices you can open like files",
    summary: "Read device entries and numbers, follow a disk through /sys, use dd on a harmless file, and know what the names in /dev mean.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A program that wants to use a disk or a terminal opens an entry in `/dev`. The entry looks like a file, but the kernel does not look for data on a disk. It passes the request to a driver."),
      heading("Four letters"),
      code("Four entries that are not ordinary files", `
crw-rw-rw- 1 root root   1, 3 Dec 24 22:24 /dev/null
brw-rw---- 1 root disk 253, 1 Dec 24 22:24 /dev/vda1
srw-rw-rw- 1 root root      0 Dec 24 22:24 /run/systemd/journal/dev-log
prw-r--r-- 1 root root      0 Dec 24 22:26 pp`),
      list(
        "`b`, block device: data in pieces of fixed size, with a known end. A program can go to any place. Disks and partitions are of this kind.",
        "`c`, character device: a stream. What has been read is gone, and nobody can go back. Terminals and `/dev/null` are examples.",
        "`p`, named pipe: like a character device, but on the other side is a process and not a driver.",
        "`s`, socket: a meeting point for two-way talk between programs.",
      ),
      text("Where a file has its size, devices show two numbers. The major number selects the driver, and the minor number tells the driver which of its devices is meant. The name is only for people. We can prove this:"),
      code("A second /dev/null in my own directory", `
# mknod mynull c 1 3
# ls -l mynull
crw-r--r-- 1 root root 1, 3 Dec 24 22:26 mynull
# echo hi > mynull; cat mynull
#`),
      text("`mknod` creates the entry by hand. The text is swallowed, because 1 and 3 lead to the same driver. You never need this in daily work, but it explains a security rule: whoever can create device entries can reach any disk. Therefore only root may do it, and the mount option `nodev` switches such entries off for a filesystem."),
      text("Network cards have no entry in `/dev`. Reading and writing a stream does not fit them well, so the kernel offers sockets for them. `ip link` lists them."),
      heading("Names you will meet"),
      list(
        "`/dev/sda`: a disk that the kernel addresses with SCSI commands, for example SATA and USB. `/dev/nvme0n1`: a fast disk on the PCI bus. `/dev/vda`: a disk of a virtual machine. `/dev/sr0`: a CD or DVD drive.",
        "`/dev/dm-0`: a disk made of others, for example by LVM. `/dev/loop0`: a file that is used as a disk.",
        "`/dev/tty1`: the first text console. Ctrl+Alt+F1 to F6 change between consoles, also when the graphical desktop hangs. `chvt 2` does the same as a command.",
        "`/dev/pts/0`: a terminal window or an SSH session.",
        "`/dev/ttyS0`: a serial port of the machine. `/dev/ttyUSB0` and `/dev/ttyACM0`: adapters and small boards on a USB cable. `screen /dev/ttyACM0 115200` talks to such a board.",
        "`/dev/snd/`: sound. Programs normally talk to a sound service such as PipeWire and not to the device.",
      ),
      text("On very old systems, disks were called `/dev/hda`, and `/dev/lp0` was a printer cable."),
      text("Access is a matter of groups. The entry `/dev/ttyS0` belongs to the group `dialout`, and disks to the group `disk`. To use a serial board without `sudo`, join `dialout`. Do not join `disk`: its members can read every file on the machine by reading the raw disk."),
      text("`/dev/tty` is special. It is always the terminal of the process that opens it, even if its output goes elsewhere:"),
      code("The message reaches the person, the file stays empty", `
$ (echo "to the screen" > /dev/tty) > file; wc -c file
to the screen
0 file`),
      text("Programs that ask for a password use this."),
      heading("/dev to use, /sys to look"),
      text("In `/sys`, the kernel shows each device as a directory with small files, one value in each. The path tells how the device is connected."),
      code("Where does this disk hang, and how large is it?", `
$ readlink -f /sys/block/vdb
/sys/devices/pci0000:00/0000:00:04.0/virtio2/block/vdb
$ cat /sys/block/vdb/dev /sys/block/vdb/size /sys/block/vdb/ro
253:16
614400
0
$ cat /sys/class/net/enp0s2/address
52:54:00:12:34:56`),
      text("`dev` holds the major and minor number. `size` counts units of 512 bytes, whatever the disk uses inside, so 614,400 is 300 MiB. `ro` is 0, so writing is allowed. Network cards are here, too."),
      text("`/proc/devices` shows which driver owns which major number at the moment:"),
      code("Part of the list", `
Block devices:
  7 loop
  8 sd
 11 sr
252 device-mapper
253 virtblk`),
      text("Numbers from about 240 up are given out at the start, so they can differ on your machine."),
      heading("dd: a copy with exact places"),
      text("`dd` copies pieces from one place to another. Its options look odd, because they imitate a language of old mainframes: `name=value`, without a dash. Try it on a file with sixteen letters:"),
      code("Read the third piece of four bytes", `
$ printf 'aaaabbbbccccdddd' > sixteen
$ dd if=sixteen bs=4 skip=2 count=1 status=none; echo
cccc`),
      list(
        "`if=` is the input and `of=` the output. Without them, `dd` uses standard input and output.",
        "`bs=` is the size of a piece. `ibs=` and `obs=` set two different sizes.",
        "`count=` is how many pieces.",
        "`skip=` leaves out pieces of the input. `seek=` leaves out pieces of the output.",
      ),
      text("Many people mix up the last two. And there is a trap when you write into the middle of a file:"),
      code("Without conv=notrunc, the rest is cut off", `
$ printf 'XX' | dd of=sixteen bs=1 seek=4 conv=notrunc status=none; cat sixteen; echo
aaaaXXbbccccdddd
$ printf 'XX' | dd of=sixteen bs=1 seek=4 status=none; cat sixteen; echo
aaaaXX`),
      text("The size of a piece decides the speed, because each piece costs one read and one write call. Ten megabytes in pieces of 512 bytes took 0.26 seconds here, and in pieces of 1 MiB 0.07 seconds."),
      text("With `dd` you can look at places that belong to no file. The second sector of this disk begins with the mark of a modern partition table:"),
      code("Reading a disk is harmless, writing is not", `
# dd if=/dev/vda bs=512 skip=1 count=1 status=none | xxd | head -1
00000000: 4546 4920 5041 5254 0000 0100 5c00 0000  EFI PART....\\...`),
      note("Before `dd` writes to a device, read the line aloud: what is `if`, what is `of`? A swapped pair copies emptiness over your data, and there is no undo."),
      heading("Why a USB stick speaks SCSI"),
      text("SCSI is an old standard for connecting disks. Its cables are gone, but its commands live on. The kernel has three layers for it. The upper layer knows kinds of devices, such as disks (`sd`) and optical drives (`sr`). The middle one keeps the list and passes commands on. The lower one speaks to the real hardware."),
      list(
        "A USB stick understands SCSI commands, wrapped in USB messages. The driver at the bottom only packs and unpacks.",
        "A SATA disk does not understand them. A part of the kernel called `libata` translates each command.",
      ),
      text("An address in this world has four numbers: adapter, bus, target, unit."),
      code("A disk that the kernel module scsi_debug only pretends", `
# modprobe scsi_debug dev_size_mb=8
# readlink -f /sys/block/sda
/sys/devices/pseudo_0/adapter0/host6/target6:0:0/6:0:0:0/block/sda`),
      text("A card reader with four slots shows the use of the last number: one device, four units, four disks. `lsscsi` prints such a list."),
      text("Each of these devices has a second entry, such as `/dev/sg0`, the generic one. Through it, a program sends raw SCSI commands. Burning a DVD works in this way. The complicated work stays in a program, and the kernel stays simple."),
    ],
    check: {
      question: "`ls -l` shows `brw-rw---- 1 root disk 8, 1` for an entry. What are 8 and 1?",
      options: ["Its size in blocks and its number of links", "The priority of the disk and its partition count", "The day and the month of its creation", "The driver and the device that this driver should use"],
      answer: 3,
      why: "Major and minor number stand in the place where other files show their size.",
    },
  },
  {
    slug: "inside-udev",
    title: "From plug to name: udev by experiment",
    summary: "Watch the kernel announce a device, see how rules add names and rights, and write, check and test a rule of your own.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("The kernel names disks in the order in which it finds them. If one is removed, `sdc` may become `sdb` at the next start. A service called udev adds names that stay the same. In this lesson you see how it does so."),
      heading("Two workers, one directory"),
      steps(
        "The kernel finds a device and creates the plain entry, such as `/dev/loop0`. `/dev` is a filesystem in memory of the type devtmpfs, which is made for this.",
        "The kernel sends a message about it, an event.",
        "The program `systemd-udevd` receives the event, reads its rules, sets owner and rights, adds links, and may start something.",
      ),
      text("Why this split? Entries are needed very early, before any program runs, so the kernel makes them. Names and rights are a matter of taste, so a program outside the kernel does that part."),
      heading("Watch an event"),
      text("You need no real stick for this. A file can play a disk, with the help of a loop device. In one window, run the monitor:"),
      code("Window 1", `
# udevadm monitor --property --subsystem-match=block`),
      code("Window 2: a file with a filesystem, then used as a disk", `
# truncate -s 20M /tmp/l.img
# mkfs.ext4 -q -L pears /tmp/l.img
# losetup -f --show /tmp/l.img
/dev/loop0`),
      code("Window 1, shortened: first the kernel, then udev", `
KERNEL[136.645771] change   /devices/virtual/block/loop0 (block)
ACTION=change
DEVNAME=/dev/loop0
DEVTYPE=disk
MAJOR=7
MINOR=0

UDEV  [136.796594] change   /devices/virtual/block/loop0 (block)
ACTION=change
DEVNAME=/dev/loop0
ID_FS_LABEL=pears
ID_FS_UUID=90aa52c7-1bbb-46ba-aaa9-6cb6e8101cb0
ID_FS_TYPE=ext4
DEVLINKS=/dev/disk/by-uuid/90aa52c7-... /dev/disk/by-label/pears ...`),
      text("Each event appears twice. `KERNEL` is the raw message and knows little. `UDEV` is the same event after the rules. In between, a small helper has looked into the device and found a filesystem with the label `pears`. The values `ID_FS_...` come from there."),
      text("The word behind the time is the action: `add`, `remove`, `change` and some more. A real stick causes a whole series of `add` events: for the USB device, the SCSI address, the disk, and each partition."),
      heading("Ask about a device"),
      code("Properties, and only those you want", `
# udevadm info --query=property --name=/dev/loop0 | grep LABEL=
ID_FS_LABEL=pears`),
      text("Without `--query`, the output has a letter in front of each line: `P` is the path in `/sys`, `N` the name in `/dev`, `S` a link, and `E` a property."),
      text("All stable names are links that udev made:"),
      code("Links lead to today's name", `
$ ls -l /dev/disk/by-partlabel
esp -> ../../vda1
root -> ../../vda2`),
      list(
        "`by-uuid` and `by-label` belong to the filesystem. If you copy the disk block by block, the copy has the same ones.",
        "`by-partuuid` and `by-partlabel` belong to the entry in the partition table.",
        "`by-id` contains the maker, the model and the serial number, so it belongs to the hardware.",
        "`by-path` describes the socket. A different disk in the same socket gets the same name.",
      ),
      heading("Read a rule"),
      text("Rules from packages lie in `/usr/lib/udev/rules.d`, and your own in `/etc/udev/rules.d`. All files from both places are read in the order of their names, so numbers stand in front. If two files have the same name, only the one in `/etc` counts."),
      code("One line of the standard rules (60-persistent-storage.rules), shortened", `
ENV{ID_FS_USAGE}=="filesystem|other|crypto", ENV{ID_FS_LABEL_ENC}=="?*",
  SYMLINK+="disk/by-label/$env{ID_FS_LABEL_ENC}"`),
      text("Parts are separated by commas. There are two kinds, and only the sign shows the difference:"),
      list(
        "`==` and `!=` ask. All questions of a rule must be true.",
        "`=`, `+=` and `:=` do something. `=` sets, `+=` adds to a list, and `:=` sets and forbids later changes.",
      ),
      text("So the line says: if this is a filesystem and its label is not empty, add a link with that label. `\"?*\"` is a pattern for at least one character. A rule does not end the work. udev goes on and applies every other rule that fits."),
      text("What can you ask for?"),
      list(
        "`KERNEL`, `SUBSYSTEM`, `ACTION`: name, kind and event.",
        "`ENV{name}`: a property, as shown by the monitor.",
        "`ATTR{name}`: a file in the directory of the device in `/sys`.",
        "`ATTRS{name}`: the same, but it also searches the devices above it, for example the USB plug to which a serial port belongs.",
      ),
      text("`udevadm info --attribute-walk --name=/dev/ttyUSB0` prints all of them in the grammar of a rule. You may mix values of the device itself with values from one single parent, not from two."),
      heading("Write your own"),
      text("Our wish: each disk with the label `pears` gets the name `/dev/orchard/pears`, and the group `users` may read it."),
      code("/etc/udev/rules.d/90-orchard.rules, all in one line", `
SUBSYSTEM=="block", ENV{ID_FS_LABEL}=="pears", SYMLINK+="orchard/pears",
GROUP="users", MODE="0640", RUN+="/usr/bin/logger -t orchard found %k"`),
      text("The block shows two lines only to fit the page. In the file, write one line, or end the first with a backslash."),
      code("Check, load, connect, look", `
# udevadm verify /etc/udev/rules.d/90-orchard.rules
1 udev rules files have been checked.
  Success: 1
  Fail:    0
# udevadm control --reload
# losetup -f --show /tmp/l.img
/dev/loop0
# ls -l /dev/orchard
lrwxrwxrwx 1 root root 8 Dec 24 22:26 pears -> ../loop0
# ls -lL /dev/orchard/pears
brw-r----- 1 root users 7, 0 Dec 24 22:26 /dev/orchard/pears
# journalctl -t orchard -o cat | tail -1
found loop0`),
      text("The link has its own rights, which mean nothing. `ls -lL` follows it and shows the device: group `users`, mode 640. After `losetup -d /dev/loop0`, the link disappears by itself."),
      text("Rules work on events. For a device that is already there, repeat its event: `udevadm trigger --name-match=/dev/loop0`."),
      heading("When a rule does nothing"),
      code("Which file and which line did what?", `
# udevadm test /sys/block/loop0
loop0: .../60-persistent-storage.rules:139 SYMLINK+="disk/by-label/...": Added ...
loop0: /etc/udev/rules.d/90-orchard.rules:1 GROUP="users": Set group ID: 100
loop0: /etc/udev/rules.d/90-orchard.rules:1 MODE="0640": Set mode: 0640`),
      text("If your file is missing in the output, its questions were not all true. Compare each with `udevadm info`."),
      text("The worst mistake is a lost equals sign. `ENV{ID_FS_LABEL}=\"pears\"` does not ask. It sets the label, and the rule now fits every disk of the machine. `udevadm verify` does not complain, because the grammar is right. So read each `==` twice."),
      note("`RUN` is for very short jobs. udev ends programs that run long, and it waits for them before the device counts as ready. To start real work, let the rule start a service: `TAG+=\"systemd\", ENV{SYSTEMD_WANTS}=\"backup.service\"`."),
      text("On a desktop, a further service called udisks listens to the same events and mounts a stick for the user who sits there."),
    ],
    check: {
      question: "A rule contains `SUBSYSTEM==\"block\"` and `GROUP=\"users\"`. What is the difference between the two?",
      options: ["The first asks about the device, the second changes it", "The first is for disks, the second for persons, both ask", "There is none, both forms may be used", "The first is an old form"],
      answer: 0,
      why: "Two equals signs compare, and one sets.",
    },
  },
  {
    slug: "inside-partitions-and-mounts",
    title: "Cut a disk, format it, mount it",
    summary: "Divide an empty disk, read the table and its units, create filesystems and swap, and write an fstab line that cannot stop the start.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A new disk is one long row of blocks. Three steps make it useful: a table divides it, a filesystem gives a part its structure, and a mount places it in your directory tree. The examples use `/dev/vdb`, a second disk of 300 MiB in a virtual machine."),
      note("These commands destroy what is on the disk. Give your virtual machine an extra empty disk for them, and run `lsblk` before each step to be sure of the name."),
      heading("Divide"),
      text("`fdisk` asks questions, and nothing is written until you type `w`. For a repeatable job, `sfdisk` reads a description:"),
      code("Three partitions in one go", `
# printf 'label: gpt\\nname=docs,size=100M,type=L\\nname=swap,size=50M,type=S\\nname=rest,type=L\\n' \\
    | sfdisk /dev/vdb
# sfdisk -l /dev/vdb | tail -4
Device      Start    End Sectors  Size Type
/dev/vdb1    2048 206847  204800  100M Linux filesystem
/dev/vdb2  206848 309247  102400   50M Linux swap
/dev/vdb3  309248 612351  303104  148M Linux filesystem`),
      text("`L` is a Linux filesystem and `S` is swap. A partition without a size gets the rest."),
      list(
        "The numbers count sectors of 512 bytes. 204,800 sectors are 100 MiB. Many people read them as kilobytes and are wrong by a factor of two.",
        "The first partition begins at sector 2048, which is 1 MiB. This is on purpose. Modern disks work inside with pieces of 4 KiB or more. If a partition began in the middle of such a piece, one small write would touch two of them. Test your own: the value in `/sys/block/vdb/vdb2/start` must be divisible by 8.",
        "`gdisk`, `parted` and `gparted` do the same job. `parted` writes at once, without a last question.",
      ),
      text("The tool writes the table with ordinary writes and then asks the kernel to read it again. The kernel reports the result:"),
      code("journalctl -k", `
 vdb: vdb1 vdb2 vdb3`),
      text("If the disk is in use, the kernel may keep the old table until the next start. `cat /proc/partitions` shows what the kernel believes, and `blockdev --rereadpt /dev/vdb` asks again."),
      text("Save the table before you change it. It is a small text: `sfdisk --dump /dev/vdb > vdb.table`. To bring it back: `sfdisk /dev/vdb < vdb.table`. The data between the borders is not touched by this. If you deleted a partition and nothing else, a new one with exactly the same start and end brings the files back."),
      heading("The older table"),
      text("The old kind of table is called MBR or `dos`. It has only four places. To get more, one place becomes an extended partition, a container for logical ones. They always start with number 5:"),
      code("Five partitions, and number 3 is only the container (shortened)", `
Device     Start    End Sectors  Size Id Type
m.img1      2048 206847  204800  100M 83 Linux
m.img2    206848 309247  102400   50M 82 Linux swap / Solaris
m.img3    309248 614399  305152  149M  5 Extended
m.img5    311296 434175  122880   60M 83 Linux
m.img6    436224 614399  178176   87M 83 Linux`),
      text("Every table notes the kind of each partition, here with an `Id`. This is only a label. A partition marked as Linux may contain anything."),
      heading("Format"),
      code("ext4 for files, and a signature for swap", `
# mkfs.ext4 -L docs /dev/vdb1
# mkswap -L spare /dev/vdb2
LABEL=spare, UUID=58ff4ece-5c6e-4cdc-bc79-efd7d115d760`),
      text("`mkfs` is only a front door. `mkfs.ext4` is a link to the real program `mke2fs`, and `mkfs.vfat` a link to `mkfs.fat`. Look into their manual pages for details."),
      text("A new filesystem gets a UUID, a random number that names it for ever. `blkid /dev/vdb1` shows it. FAT is older than this idea, so there you see a short number such as `4478-02C4`."),
      text("A copy made block by block has the same UUID as the original. With both disks in one machine, nobody knows which one is meant. Give the copy a new one while it is not mounted: `tune2fs -U random /dev/sdc1`."),
      heading("Mount"),
      code("Three pieces of information: what, where, how", `
# mkdir -p /srv/docs
# mount -o noexec /dev/vdb1 /srv/docs
# findmnt /srv/docs
TARGET    SOURCE    FSTYPE OPTIONS
/srv/docs /dev/vdb1 ext4   rw,noexec,relatime`),
      text("The mount point is an ordinary directory. What was in it before is hidden for the time of the mount, not deleted. This can be a puzzle: a program filled the directory before the disk was mounted, and now the space is gone, but no file is to be seen. `mount --bind / /mnt` shows the root filesystem at a second place, without anything that is mounted on top of it."),
      text("Options worth knowing:"),
      list(
        "`ro` only for reading, `rw` for both.",
        "`noexec`: programs there cannot be started. `nosuid`: the set-user-ID bit has no effect. `nodev`: device entries do not work. All three are good for places where strangers put files.",
        "`uid=1000`: for FAT sticks, which know no owners. All files then seem to belong to user 1000.",
        "`errors=remount-ro` for ext4: after damage has been noticed, allow only reading.",
      ),
      code("What noexec does, and how to change an option while mounted", `
# /srv/docs/t
bash: /srv/docs/t: Permission denied
# mount -o remount,exec /srv/docs
# /srv/docs/t; echo $?
0`),
      heading("Keep it: /etc/fstab"),
      code("Six fields", `
UUID=c0cb30a4-2914-4b67-a8ba-81a62534b53e /srv/docs ext4 noexec,nosuid,nofail 0 2
LABEL=spare                               none      swap sw                   0 0`),
      steps(
        "What: a UUID or label, not a name such as `/dev/sdb1`, which can change.",
        "Where. For swap there is no place, so `none`.",
        "The type of filesystem.",
        "Options. `defaults` if you want none. `noauto` waits for a command. `user` allows ordinary users to mount this line.",
        "Always 0. It belonged to an old backup tool.",
        "The order of the check at the start: 1 for the root filesystem, 2 for others, 0 for none.",
      ),
      text("`nofail` is important for every disk that the system can live without. If a line without it names a missing disk, the start waits and then stops in an emergency shell. So test before you restart:"),
      code("A line with a disk that does not exist", `
# findmnt --verify
/srv/ghost
   [E] unreachable on boot required target: No such file or directory
   [E] unreachable on boot required source: UUID=1111-2222
0 parse errors, 2 errors, 1 warning
# mount -a
mount: /srv/ghost: can't find UUID=1111-2222.`),
      text("`mount -a` mounts everything that is listed and not yet there. After a change, also run `systemctl daemon-reload`, because systemd turns each line into a unit of its own. `systemctl cat srv-docs.mount` shows the result."),
      heading("Swap, and how much"),
      code("Use it now; -s in older texts means the same as --show", `
# swapon -a
# swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition  50M   0B   -1`),
      text("Swap is room on the disk for memory pages that nobody has used for a while. A file does the same job: create it with `dd`, set mode 600, then `mkswap` and `swapon`. `swapoff` first brings everything back into memory, so it needs enough free memory."),
      text("The old rule of twice the memory comes from the time of small machines. Today, a few gigabytes are a buffer for emergencies. If a machine uses swap all the time, it needs more memory. If it has none at all, the kernel must end a process as soon as memory is full."),
    ],
    check: {
      question: "Your fstab line for a USB backup disk has the options `defaults`. The disk is at home. What happens when the server starts?",
      options: ["The line is skipped silently", "The server mounts an empty disk instead", "The start waits for the disk and ends in an emergency shell", "The kernel creates a new filesystem"],
      answer: 2,
      why: "Without `nofail`, systemd counts the mount as necessary.",
    },
  },
  {
    slug: "inside-a-filesystem",
    title: "Inside a filesystem: names, inodes, blocks",
    summary: "Follow a path to its data, explain four puzzles of a full disk, and repair a filesystem whose first block was destroyed.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A filesystem is a small database on a disk. If you know its tables, you can explain why a disk is full although it seems empty, and you know what a repair can bring back."),
      heading("Three tables"),
      list(
        "Inodes: one record for each file, with a number. It holds the kind, the owner, the rights, the times, the size, and the list of blocks with the content. It does not hold the name.",
        "Directories: lists of names, each with an inode number.",
        "Bitmaps: one bit for each block and each inode, 1 for used and 0 for free.",
      ),
      text("The superblock describes the whole: the sizes, the UUID, the state. It stands near the start."),
      code("A new filesystem with a few entries, listed with ls -lai", `
.:
  2 drwxr-xr-x 4 root root  4096 Dec 24 18:34 .
 14 -rw-r--r-- 2 root root     4 Dec 24 18:34 b
 13 drwxr-xr-x 2 root root  4096 Dec 24 18:34 box
 15 lrwxrwxrwx 1 root root     5 Dec 24 18:34 c -> box/a
 11 drwx------ 2 root root 16384 Dec 24 18:34 lost+found
box:
 13 drwxr-xr-x 2 root root 4096 Dec 24 18:34 .
  2 drwxr-xr-x 4 root root 4096 Dec 24 18:34 ..
 14 -rw-r--r-- 2 root root    4 Dec 24 18:34 a`),
      text("The first column is the inode number. How does the kernel find `box/a`?"),
      steps(
        "It starts at the top of this filesystem. In ext4, this is always inode 2.",
        "It reads the list of inode 2 and finds the name `box` with number 13.",
        "Inode 13 is a directory, so its list is read. There, `a` has number 14.",
        "Inode 14 holds the rights and the places of the data.",
      ),
      text("`b` has number 14 as well. It is a hard link, a second name for the same file."),
      heading("Counting names"),
      text("The number behind the rights is the link count: how many names lead to this inode. `rm` only removes a name and lowers the count. At 0, the inode and its blocks are free again, unless a program still has the file open."),
      text("For directories, the count explains itself, too. `box` has 2: its name in the directory above, and its own entry `.`. Each directory inside adds one more, because its `..` points back. So a directory with count 5 has three directories in it. The top has 4 here: `.` and `..`, which both lead to itself, and the `..` of `box` and of `lost+found`. Some filesystems, such as Btrfs, do not count like this and always show 1."),
      heading("Puzzle 1: large and empty"),
      code("40 MB long, and no block used", `
$ truncate -s 40M s
$ ls -lh s; du -k s
-rw-r--r-- 1 root root 40M Dec 24 18:34 s
0	s`),
      text("The length is a number in the inode. Blocks are used only where something was written. The rest is a hole and reads as zeros. Such a sparse file is typical for disks of virtual machines. `ls` shows the length and `du` the blocks. A careless copy can fill the holes with real zeros, so use `cp --sparse=always` or `rsync -S`."),
      heading("Puzzle 2: room, but no new file"),
      code("A program creates empty files until it fails", `
25583 No space left on device: '/srv/docs/m/25583'
$ df -h /srv/docs
Filesystem      Size  Used Avail Use% Mounted on
/dev/vdb1        90M  676K   83M   1% /srv/docs
$ df -i /srv/docs
Filesystem     Inodes IUsed IFree IUse% Mounted on
/dev/vdb1       25600 25600     0  100% /srv/docs`),
      text("ext4 decides about the number of inodes when it is created, and it cannot be raised later without enlarging the filesystem. For millions of tiny files, ask for more at the start with `mkfs.ext4 -N 200000`. XFS and Btrfs create inodes when they are needed."),
      heading("Puzzle 3: deleted, but still full"),
      code("30 MB remain after rm, because tail reads the file", `
$ df -m /srv/docs | tail -1
/dev/vdb1             90    31        53  37% /srv/docs
$ rm log; df -m /srv/docs | tail -1
/dev/vdb1             90    31        53  37% /srv/docs
$ lsof -nP +L1 | grep log
tail    644 root   6r   REG 253,17 31457280     0   17 /srv/docs/log (deleted)`),
      text("The 0 in front of 17 is the link count. The program still holds inode 17. When it ends, the space comes back. If you cannot stop it, empty the file through the process: `: > /proc/644/fd/6`. And if you need the content, copy it from there: `cp /proc/644/fd/6 rescued`."),
      heading("Puzzle 4: the sum is wrong"),
      code("An ordinary user has filled the disk", `
$ df /srv/docs
Filesystem     1K-blocks  Used Available Use% Mounted on
/dev/vdb1          91840 84160       512 100% /srv/docs`),
      text("84,160 and 512 are not 91,840. ext4 keeps 5 percent for root. When users have filled the disk, the administrator and the system's own services can still write. On a large data disk, 5 percent is a lot. `tune2fs -m 1 /dev/vdb1` lowers it to 1 percent, also while it is mounted."),
      heading("What waits in memory"),
      text("Writes go into memory first, and the kernel brings them to the disk some seconds later. `sync` does it now, and so does `umount`. After a power cut, a half-finished change could leave the tables in disorder: a block marked as free and in use at the same time. Therefore ext4 keeps a journal. It writes down a planned change of its tables, then carries it out. At the next mount, the kernel reads the journal and completes or drops what was open. This happens by itself in seconds."),
      text("The journal protects the structure and not the last words of your letter. A program that must be sure calls `fsync`, as databases do."),
      heading("Look and rescue"),
      text("`debugfs` reads an ext4 filesystem without mounting it. It opens it only for reading unless you add `-w`."),
      code("Ask for an inode, and copy a file out", `
# debugfs -R 'stat <12>' /dev/vdb1
Inode: 12   Type: regular    Mode:  0600   Flags: 0x80000
Links: 1   Blockcount: 256
EXTENTS:
(0-31):2646-2677
# debugfs -R 'dump /box/a /root/a.saved' /dev/vdb1`),
      text("The last line of the first answer says: the parts 0 to 31 of the file lie in the blocks 2646 to 2677."),
      text("Now an accident. The first blocks of a partition are overwritten:"),
      code("Nobody recognises the filesystem any more", `
# mount /dev/vdb3 /srv/rest
mount: /srv/rest: wrong fs type, bad option, bad superblock on /dev/vdb3, ...`),
      text("The filesystem has copies of its superblock at fixed places. `mkfs.ext4 -n` only pretends to create one and prints where they would be. Never forget the `-n`."),
      code("Find the copy, then repair with it", `
# mkfs.ext4 -n /dev/vdb3 | tail -2
Superblock backups stored on blocks:
	32768
# e2fsck -y -b 32768 /dev/vdb3
Pass 1: Checking inodes, blocks, and sizes
Pass 2: Checking directory structure
Pass 3: Checking directory connectivity
Pass 4: Checking reference counts
Pass 5: Checking group summary information
Free blocks count wrong (31342, counted=31341).  Fix? yes
rest: ***** FILE SYSTEM WAS MODIFIED *****`),
      text("The file on it was readable again. A very small filesystem has only one group of blocks and no copy. My partition of 100 MiB was such a case, and there this repair is not possible."),
      text("The five passes follow the tables. The program walks through all inodes and directories, counts for itself, and compares the result with the bitmaps and link counts. Inodes with content but without a name get a number as a name in `lost+found`."),
      text("Which option when?"),
      list(
        "`-n`: only look and answer every question with no. Begin with this.",
        "`-p`: repair the harmless things without asking, and stop at the dangerous ones. This is what runs at the start of the system.",
        "`-y`: yes to everything. Only when you have a copy or nothing to lose.",
      ),
      note("First think about the cause. If a cable is loose or the disk is dying, each repair makes it worse. Copy the whole partition to another disk first, and repair the copy. Never check a filesystem that is mounted for writing."),
    ],
    check: {
      question: "A directory shows the link count 7 on ext4. What do you know?",
      options: ["It contains seven files", "It contains five directories", "It has seven hard links made with `ln`", "It has seven owners"],
      answer: 1,
      why: "One name above, one `.`, and one `..` from each directory inside. Files do not count.",
    },
  },
  {
    slug: "inside-lvm",
    title: "Volumes that grow and move",
    summary: "Join two disks to one pool, cut volumes, enlarge and shrink them, empty a disk while it is in use, and read the map behind it all.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A partition is a fixed piece of one disk. If it is too small, and its neighbour begins directly behind it, you have a problem. The Logical Volume Manager, LVM, puts a layer in between. Then the borders are only entries in a map, and a map is easy to change."),
      heading("Three words"),
      list(
        "Physical volume (PV): a disk or partition given to LVM.",
        "Volume group (VG): the pool made of one or more PVs.",
        "Logical volume (LV): a piece of the pool that you use like a partition.",
      ),
      text("Room is handed out in extents, pieces of usually 4 MiB. Every size is rounded to them."),
      heading("Build it"),
      text("The examples use two empty disks of a virtual machine, 300 and 500 MiB."),
      code("From two disks to one mounted volume", `
# pvcreate /dev/vdb /dev/vdc
# vgcreate barn /dev/vdb /dev/vdc
# lvcreate -n hay -L 400M barn
# lvcreate -n oats -L 200M barn
# mkfs.ext4 -q /dev/barn/hay
# mkdir -p /srv/hay; mount /dev/barn/hay /srv/hay`),
      code("Three short lists: pool, disks, volumes", `
# vgs
  VG   #PV #LV #SN Attr   VSize   VFree
  barn   2   2   0 wz--n- 792.00m 192.00m
# pvs
  PV         VG   Fmt  Attr PSize   PFree
  /dev/vdb   barn lvm2 a--  296.00m  96.00m
  /dev/vdc   barn lvm2 a--  496.00m  96.00m
# lvs -o +devices
  LV   VG   Attr       LSize   Devices
  hay  barn -wi-ao---- 400.00m /dev/vdc(0)
  oats barn -wi-a----- 200.00m /dev/vdb(0)`),
      text("Each disk lost 4 MiB, because LVM keeps its notes at the beginning. In `Attr`, `w` means writable, `a` active, and `o` open, which usually means mounted. `vgdisplay`, `pvdisplay` and `lvdisplay` print the same facts in long form."),
      text("On real disks, people often create one partition first and give that to LVM. Its type in the table then says LVM, and nobody takes the disk for an empty one."),
      heading("The names"),
      code("Two friendly names, one real one", `
/dev/barn/hay         -> ../dm-0
/dev/mapper/barn-hay  -> ../dm-0`),
      text("Use one of the first two. The number in `dm-0` depends on the order of activation. If a name contains a dash, it is doubled in `/dev/mapper`: the volume `root` in the group `my-vg` is called `my--vg-root`."),
      heading("Enlarge while it is in use"),
      text("`oats` is no longer needed, and `hay` shall get the space."),
      code("Remove one, grow the other with its filesystem", `
# lvremove barn/oats
# lvextend -r -L +252M barn/hay
  Size of logical volume barn/hay changed from 400.00 MiB (100 extents) to 652.00 MiB (163 extents).
  Extending file system ext4 to 652.00 MiB (683671552 bytes) on barn/hay...
# df -h /srv/hay
/dev/mapper/barn-hay  598M  156K  566M   1% /srv/hay`),
      text("There are two things to enlarge, the volume and the filesystem in it. `-r` does both. Without it, `df` shows the old size until you run `resize2fs /dev/barn/hay`. `-l +100%FREE` takes everything that is left."),
      note("Look at the slash in `lvremove barn/oats`. With a space instead, `lvremove barn oats` means: all volumes of the group `barn`, and all of a group `oats`. Read the question before you type `y`."),
      text("If the pool is empty, add a disk: `vgextend barn /dev/vdd`."),
      heading("The map"),
      text("The volume is now larger than each disk. Where does its content lie? The kernel part of LVM is called the device mapper. It has a table, and `dmsetup` prints it:"),
      code("Before and after growing", `
# dmsetup table barn-hay
0 819200 linear 253:32 2048
# dmsetup table barn-hay
0 1015808 linear 253:32 2048
1015808 319488 linear 253:16 2048`),
      text("Read the second line of the later table like this: from sector 1,015,808 of the volume, the next 319,488 sectors lie on the device 253:16, which is `/dev/vdb`, beginning at its sector 2048. `linear` means one after another. Encrypted disks and snapshots use the same mechanism with other words in this place."),
      text("The work is divided. Programs outside the kernel understand groups, names and extents. They hand the finished table to the kernel through `/dev/mapper/control`. The kernel only calculates places."),
      heading("A look back in time"),
      code("A snapshot before a risky change", `
# lvcreate -s -n before -L 40M barn/hay
# lvs
  LV     VG   Attr       LSize   Origin Data%
  before barn swi-aos---  40.00m hay    0.04
  hay    barn owi-aos--- 652.00m`),
      text("The snapshot shows `hay` as it was at this moment. It is small because it stores only old versions of the blocks that change from now on. `Data%` says how full it is. At 100, the snapshot becomes useless, so make it large enough and remove it soon. Mount it with `-o ro` to fetch single files. `lvconvert --merge barn/before` takes the whole volume back to the old state. If the volume is in use, this happens only when it is activated the next time, for example after a restart. A snapshot is no backup, because it lies on the same disks."),
      heading("Shrink: the careful direction"),
      code("LVM refuses without help", `
# lvreduce -L 300M barn/hay
  File system size (652.00 MiB) is larger than the requested size (300.00 MiB).
  File system reduce is required (see resize2fs or --resizefs.)`),
      text("If the volume became smaller than its filesystem, the end would be cut off. So the order is reversed: first the filesystem, then the volume. ext4 can shrink only while it is not mounted."),
      code("Unmounted, and with -r", `
# umount /srv/hay
# lvreduce -r -L 200M barn/hay
  File system fsck will be run before reduce.
  Reducing file system ext4 to 200.00 MiB (209715200 bytes) on barn/hay...
  Logical volume barn/hay successfully resized.`),
      text("XFS cannot be made smaller in this way at all. There you copy the data to a new volume. Make volumes small at the beginning and leave free room in the pool. Growing is easy."),
      heading("Empty a disk while people work"),
      text("`/dev/vdb` is old and must leave the machine."),
      code("Move, take out of the pool, clean", `
# pvmove /dev/vdb
  /dev/vdb: Moved: 54.00%
  /dev/vdb: Moved: 100.00%
# vgreduce barn /dev/vdb
  Removed "/dev/vdb" from volume group "barn"
# pvremove /dev/vdb`),
      text("The files stayed readable the whole time. Of course, the other disks need enough free extents."),
      heading("Where the notes are"),
      text("Each PV holds a description of the whole group as readable text:"),
      code("A look into the start of a disk (shortened)", `
# dd if=/dev/vdc bs=1M count=1 status=none | strings | less
LABELONE
barn {
seqno = 17
extent_size = 8192
physical_volumes {
pv0 {
device = "/dev/vdc"`),
      text("So the disks can move to another machine. LVM there scans all devices, finds the notes, and knows by their UUIDs which parts belong together. `seqno` counts the changes. Copies of older notes are in `/etc/lvm/archive`, and `vgcfgrestore` can use them after a mistake."),
    ],
    check: {
      question: "You ran `lvextend -L +20G vg0/data` without `-r`. The volume is larger. What does `df` show?",
      options: ["The new size", "An error, because the volume and the filesystem do not match", "Nothing until the next start", "The old size, because the filesystem was not enlarged"],
      answer: 3,
      why: "The filesystem does not know that there is more room behind its end. `resize2fs` or `xfs_growfs` tells it.",
    },
  },
  {
    slug: "inside-boot",
    title: "From the power button to process 1",
    summary: "Boot a machine by hand from the prompt of the boot loader, cause three failures on purpose, and learn what each message means.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("When a computer is switched on, its memory is empty and Linux is a file on a disk. Something must read that file, and that something must be read as well. So several small programs start one another, and each one can do more than the one before."),
      heading("The chain"),
      steps(
        "The firmware, a program in a chip on the mainboard, tests the hardware and looks for a boot loader.",
        "The boot loader finds the kernel and a second file, the initramfs, and puts both into memory.",
        "The kernel sets up processors, memory and drivers, and unpacks the initramfs as its first filesystem.",
        "A small program in the initramfs finds the real root filesystem and mounts it.",
        "It hands over to `init`, the first program of the real system. On most systems, this is systemd.",
      ),
      note("The later a failure, the more tools you have. So the first question is always: how far did it get?"),
      heading("How the firmware finds the loader"),
      text("Modern firmware follows a standard called UEFI. It can read a FAT filesystem, so the loader is an ordinary file in a special partition, the EFI system partition. On Ubuntu, you see this partition at `/boot/efi`. The firmware has its own memory with a list of entries, each with a name and the path of a file. `efibootmgr` shows this list and changes the order. If no entry works, the firmware tries the fixed path `/EFI/BOOT/BOOTX64.EFI`. USB sticks use this path."),
      text("Older firmware, the BIOS, knows no files. It loads the first sector of the disk and starts it. In this sector there are at most 446 bytes for code, which is only enough to load the next part. On a GPT disk, this next part lives in a small BIOS boot partition without a filesystem."),
      text("Which kind is running? If the directory `/sys/firmware/efi` exists, the machine was started with UEFI."),
      text("Many machines use Secure Boot. The firmware then starts only programs with a signature that it trusts. Distributions let a small signed program called shim start first. It is trusted by the firmware, and it checks the loader and the kernel in turn."),
      heading("A loader with a command line"),
      text("The usual boot loader is GRUB. In its menu, `e` edits an entry for this one start, and `c` opens a prompt. GRUB is a small system of its own, with its own drivers for filesystems. Linux is not running yet."),
      code("GRUB looks at the disk of a test machine", `
grub> ls
(proc) (hd0) (hd0,gpt2) (hd0,gpt1) (cd0)
grub> ls ($root)/boot
System.map-7.0.0-56-generic config-7.0.0-56-generic efi/ grub/ initrd.img
initrd.img-7.0.0-56-generic initrd.img.old vmlinuz vmlinuz-7.0.0-56-generic
vmlinuz.old`),
      text("`(hd0,gpt2)` means the first disk, second partition. Disks count from 0, and partitions from 1. These names belong to GRUB. The kernel will call the same partition `/dev/vda2`."),
      text("This is why there are two different roots, and many people mix them up. The variable `root` of GRUB says on which partition GRUB looks for the kernel file. The parameter `root=` in the line for the kernel says which filesystem Linux takes as `/`. They can be different partitions."),
      text("Three commands start a system by hand:"),
      code("A complete start without any menu", `
linux /boot/vmlinuz root=/dev/vda2 ro console=ttyS0
initrd /boot/initrd.img
boot`),
      text("Everything after the file name is the kernel command line. Later you can read it in `/proc/cmdline`. `ro` mounts the root filesystem for reading only at first, so that it can be checked. What the kernel does not know, it passes on to process 1."),
      heading("Where the menu comes from"),
      text("On Ubuntu and Debian, `/boot/grub/grub.cfg` is a generated file, and your changes in it get lost. Edit `/etc/default/grub` and run `update-grub`. This starts the scripts in `/etc/grub.d` in the order of their numbers, and their joined output becomes the file. One script searches for kernels, another one for other systems. For your own entries, there is a script `40_custom`."),
      text("`update-grub` writes only the menu. `grub-install` puts the loader itself in place, and you need it only when the loader is damaged or the disk is new."),
      text("There are simpler ways. The small loader systemd-boot reads one text file for each menu entry. And the kernel file is itself a valid UEFI program, so the firmware can even start it directly."),
      heading("Why the initramfs exists"),
      text("The kernel must mount the root filesystem to reach its driver modules. But the driver for the disk may be one of these modules. In the kernel of my Ubuntu, the driver for NVMe disks is a module, and so is disk encryption. The initramfs solves this circle. It is an archive with a few programs and exactly the modules that are needed early. `lsinitramfs /boot/initrd.img` lists what is in it."),
      text("On this machine, its `init` is a plain shell script. It mounts `/proc`, `/sys` and `/dev`, loads modules, and waits for the disk. Its last command changes to the real root and replaces itself with the real `init`. The kernel log shows the steps:"),
      code("Selected lines of the kernel log, with seconds since the start", `
[    2.111387] Trying to unpack rootfs image as initramfs...
[    3.202389]  vda: vda1 vda2
[    6.715767] Run /init as init process
[   14.986314] EXT4-fs (vda2): mounted filesystem 6f3c1d52-... ro with ordered data mode.`),
      heading("Failure 1: the kernel finds no root"),
      text("I started the kernel without the `initrd` line and with a wrong device."),
      code("The kernel lists the partitions it knows and gives up", `
[    2.276350]   fd01           65536 vda1 f58d2ba5-83aa-4ae9-b803-39d7820f8926
[    2.276404]   fd02         5242880 vda2 bd36175c-f04f-463b-810f-dc6e28c60f43
[    2.276942] Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)`),
      text("A kernel panic means that the kernel cannot go on. This text in practice often means a missing or broken initramfs, for example because `/boot` was full during an update. Choose an older kernel in the menu, make room, and run `update-initramfs -u -k all`."),
      heading("Failure 2: the initramfs finds no root"),
      text("Now the initramfs is there, but the parameter says `root=/dev/vda7`."),
      code("You land in a small emergency shell", `
Gave up waiting for root file system device.  Common problems:
 - Boot args (cat /proc/cmdline)
 - Missing modules (cat /proc/modules; ls /dev)
ALERT!  /dev/vda7 does not exist.  Dropping to a shell!
(initramfs) blkid
/dev/vda2: LABEL="labroot" UUID="6f3c1d52-0a7e-4c1b-9f65-2d1c8f7b9a10" TYPE="ext4" ...`),
      text("The kernel works, and the disk is visible. Compare `blkid` with `/proc/cmdline`, and you see the mistake. If the disk were missing in the list, you would look for a driver or a cable instead. This is why configurations use `root=UUID=...`: the UUID stays the same when device names change."),
      heading("Failure 3: the system starts, but you cannot get in"),
      text("Add `init=/bin/bash` to the kernel line, and a shell becomes process 1. Nothing else is started: no services, no login, no password."),
      code("Process 1 is a shell, and the disk is read-only", `
# ps -p 1 -o pid,args
  PID COMMAND
    1 /bin/bash
# touch /x
touch: cannot touch '/x': Read-only file system
# mount -o remount,rw /`),
      text("After the last command you can repair a file or set a new password. Then write everything to the disk with `sync` and restart with `reboot -f`, because no service manager is there to do it."),
      text("This also shows something about security. Whoever can sit at the machine and edit the kernel line is root. Protect against it with an encrypted disk, and with a password for the firmware and for GRUB."),
    ],
    check: {
      question: "A machine stops at a prompt `(initramfs)`. What do you know for sure?",
      options: ["The firmware did not find a boot loader", "The kernel file is damaged", "The kernel runs, but the real root filesystem was not mounted", "A service of systemd has failed"],
      answer: 2,
      why: "The prompt comes from a program inside the initramfs, so firmware, loader and kernel have done their work. systemd would come only after the root filesystem.",
    },
  },
  {
    slug: "inside-systemd-graph",
    title: "How systemd decides what to start",
    summary: "Build a small target of your own, see two different kinds of relation between units, and change a service without touching its file.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("systemd is process 1 on most distributions. It does not work through a list from top to bottom. It knows many units, and between them there are relations. From these it works out what must start, in which order, and what can start at the same time."),
      heading("Units and targets"),
      text("A unit is one thing that systemd manages. Its kind is the ending of its name: `.service` for programs, `.mount` for filesystems, `.socket`, `.timer`, and others. A `.target` does nothing itself. It is a name for a state, such as `multi-user.target`: the system runs and people can log in. To start the computer means to start one target, `default.target`, with everything that belongs to it."),
      text("Let us build a target. Two services belong to it. The water needs two seconds, and the stove must wait for it."),
      code("Three files in /etc/systemd/system", `
# kitchen.target
[Unit]
Description=Kitchen open

# water.service
[Unit]
Description=Water
[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/bin/sleep 2
ExecStart=/bin/echo water runs
[Install]
WantedBy=kitchen.target

# stove.service has the same [Install], one ExecStart, and this:
[Unit]
Description=Stove
After=water.service`),
      text("`Type=oneshot` means: this is a task that ends, not a program that keeps running. The unit counts as started when all commands are done. Without `RemainAfterExit=yes`, it would be inactive again right after that."),
      code("Enable, start, and look at the open jobs at once", `
# systemctl daemon-reload
# systemctl enable water stove
Created symlink '/etc/systemd/system/kitchen.target.wants/water.service' → ...
Created symlink '/etc/systemd/system/kitchen.target.wants/stove.service' → ...
# systemctl start --no-block kitchen.target
# systemctl list-jobs
JOB UNIT           TYPE  STATE
974 water.service  start running
897 kitchen.target start waiting
898 stove.service  start waiting`),
      text("Two things become visible. `enable` starts nothing. It only reads the section `[Install]` and creates links in the directory `kitchen.target.wants`. And a request to start becomes several jobs, which wait for each other."),
      text("Some units are `static`. They have no section `[Install]` and cannot be enabled. Another unit pulls them in."),
      heading("Pulling in is not ordering"),
      text("This is the most important idea in systemd. There are two independent questions."),
      list(
        "What else must start? `Wants=` and `Requires=` answer this.",
        "Who waits for whom? `After=` and `Before=` answer this, and nothing else.",
      ),
      text("In a test, the unit `gas.service` always fails. The unit `cook.service` is connected to it in four ways:"),
      code("Does cook start although gas fails?", `
Wants=gas.service                          cook is active
Wants=gas.service and After=gas.service    cook is active
Requires=gas.service                       cook is active
Requires=gas.service and After=gas.service cook does not start`),
      text("The third line surprises many people. Without `After=`, both start at the same moment. When the failure of `gas` is known, `cook` is already running. Only the fourth form means \"first gas, and only if it works, cook\". The message is then `A dependency job for cook.service failed`."),
      text("What happens later, when both run?"),
      list(
        "If you stop the required unit with `systemctl stop`, `cook` is stopped, too.",
        "If the required service crashes, `cook` goes on running with `Requires=`. With `BindsTo=`, it is stopped as well. I tested both by killing the process.",
        "`Requisite=` starts nothing. It fails at once if the other unit is not active yet.",
        "`Conflicts=` means that starting one stops the other.",
      ),
      text("Use `Wants=` with `After=` as your normal choice. A system in which everything is required falls over because of one small fault."),
      heading("Relations that you did not write"),
      code("The stove has more relations than its file says", `
# systemctl show stove -p Requires -p Conflicts -p Before -p After
Requires=sysinit.target system.slice
Conflicts=shutdown.target
Before=kitchen.target shutdown.target
After=basic.target system.slice systemd-journald.socket water.service sysinit.target`),
      text("systemd adds default relations. A normal service starts after the basic system is ready. The conflict with `shutdown.target` is the way services end: at shutdown this target starts, so everything in conflict with it must stop, in the reverse order of the start."),
      text("If two units each want to come after the other, there is no solution. systemd then drops one job to break the ring. In my test, the command even returned 0, and the log said `Found ordering cycle` and `Job b.service/start deleted`. `systemd-analyze verify a.service` reports this before you start."),
      heading("Conditions"),
      text("`ConditionPathExists=/srv/salt` starts the unit only if this path exists. If it does not, this is no error. `systemctl start` returns 0, and nothing runs. The status shows the reason: `skipped, unmet condition check`. With `AssertPathExists=`, the start fails instead."),
      heading("Changing a unit of the distribution"),
      text("Units come from several directories. The two important ones are `/usr/lib/systemd/system` for packages and `/etc/systemd/system` for you. A file in `/etc` with the same name hides the one in `/usr/lib`. But a full copy does not get later corrections from updates. A drop-in is better, a small file that changes only single lines. `systemctl edit cron` creates it."),
      code("One line of my own for cron", `
# cat /etc/systemd/system/cron.service.d/nice.conf
[Service]
Nice=5
# systemctl show cron -p Nice -p DropInPaths -p FragmentPath
FragmentPath=/usr/lib/systemd/system/cron.service
DropInPaths=/etc/systemd/system/cron.service.d/nice.conf
Nice=5`),
      text("Most settings are replaced by the new value. Lists such as `ExecStart=` are extended, and a normal service may have only one. So write an empty `ExecStart=` first, then the new one. `systemctl cat cron` prints the file with all drop-ins, and `systemd-delta` lists every change on the machine."),
      text("`systemctl mask atd` goes further. It creates a link to `/dev/null`, and nobody can start the unit, not even as a relation of another one. `disable` only removes the links for the automatic start."),
      text("Do not confuse two commands. `systemctl daemon-reload` makes systemd read the unit files again. `systemctl reload nginx` asks the service to read its own configuration again."),
      heading("Errors that make no noise"),
      text("A typing error in a key does not stop systemd. It ignores the line. So check every new file:"),
      code("systemd-analyze verify finds the wrong key", `
/etc/systemd/system/bad.service:2: Unknown key 'ExecStrat' in section [Service], ignoring.
bad.service: Service has no ExecStart=, ExecStop=, or SuccessAction=. Refusing.`),
      text("`Type=` must fit the program, too. With `simple`, the unit counts as started when the process exists, even if it needs ten more seconds to be ready. With `notify`, the program itself reports that it is ready, and only then do the waiting units go on. `forking` is for old programs that put themselves into the background."),
      text("And `Restart=on-failure` does not try for ever. My service ended with code 7 each time. After a few quick attempts came the line `Start request repeated too quickly`, and the unit stayed `failed`. The keys `StartLimitBurst=` and `StartLimitIntervalSec=` set the limit, and `systemctl reset-failed` clears the state."),
      heading("A look back"),
      text("Older systems used numbered shell scripts in directories such as `/etc/rc3.d`, one after the other. systemd could read them for many years. Version 260 removed this support, and Ubuntu 26.04 is the last LTS release of Ubuntu that still has it."),
    ],
    check: {
      question: "Service `web` has only `Requires=db.service`. The database fails a second after its start. What happens to `web` at the start?",
      options: ["It never starts, because the database is required", "It starts together with the database and does not wait", "It waits until the database runs", "systemd reports a wrong unit file"],
      answer: 1,
      why: "`Requires=` says what must start, too. Only `After=` makes `web` wait and see the failure.",
    },
  },
  {
    slug: "inside-systemd-on-demand",
    title: "Services on demand, and a clean stop",
    summary: "Let systemd listen for a service that is not running yet, make many units from one file, react to a new file, and see what happens at the stop.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A service does not have to run all the time. systemd can wait in its place and start it at the moment when somebody needs it. The same idea also makes the whole start of a computer faster."),
      heading("A door before there is a house"),
      text("A socket is the end point of a connection. Usually a server creates it, and before that, clients get an error. With systemd, the socket can exist first. Here is a slow service, which needs three seconds before it is ready:"),
      code("Two units with the same name before the dot", `
# slow.socket
[Socket]
ListenStream=/run/slow.sock

# slow.service
[Service]
ExecStart=/usr/local/bin/slow.py`),
      text("Only the socket is started. The service is `inactive`. Now three clients come at once."),
      code("Each client is connected at once and gets its answer when the service is ready", `
client 3 connected after 0.01 s, answer after b'served: q3\\n' 3.3 s
client 2 connected after 0.00 s, answer after b'served: q2\\n' 3.2 s
client 1 connected after 0.00 s, answer after b'served: q1\\n' 3.2 s`),
      text("No client was refused. What happened?"),
      steps(
        "systemd has the socket open, so the kernel accepts the connections and keeps them in a queue.",
        "The first connection wakes systemd, which starts `slow.service`.",
        "The service does not open a socket itself. It receives the open one from systemd, as descriptor number 3.",
        "When it is ready, it takes the waiting connections out of the queue and answers them.",
      ),
      text("A program must be written for this. It must be able to take over descriptor 3. Many servers can do it."),
      text("This helps in another situation, too. If the service is restarted, the socket stays open. New clients wait a moment and see no error."),
      note("`systemctl stop slow.service` alone is not enough. The next connection starts it again. systemd warns you: `its triggering units are still active: slow.socket`. Stop both."),
      text("On Ubuntu, this is how SSH works at the moment: `ssh.socket` is enabled and `ssh.service` is not. So to change the port of SSH there, look at the socket as well. `systemctl list-sockets` shows all doors that systemd keeps open."),
      heading("One process for each connection"),
      text("With `Accept=yes`, systemd also accepts the connection and starts a new process for each one. The connection is then simply the input and output of the program. So even `tr` becomes a network service:"),
      code("A service that does not know what a network is", `
# upper.socket
[Socket]
ListenStream=127.0.0.1:4100
Accept=yes

# upper@.service
[Service]
ExecStart=/usr/bin/tr a-z A-Z
StandardInput=socket`),
      text("Whoever sends `hello` to port 4100 gets `HELLO` back. This is simple, but a new process for each connection is too slow for busy services. Older systems did the same with a program named inetd."),
      heading("One file, many units"),
      text("The name `upper@.service` has an `@` and nothing after it. This is a template. The text between `@` and the dot is the name of the instance. systemd inserts it wherever the file says `%i`. The text consoles use this: `getty@tty1` and `getty@tty2` come from one file."),
      code("A template prints what it knows about itself", `
# env@.service (shortened)
[Service]
Type=oneshot
Environment=COLOR=red
ExecStart=/bin/sh -c "echo color=$COLOR home=$HOME; echo n=%n H=%H i=%i"
# systemctl start env@seven; journalctl -u env@seven -o cat
color=red home=
n=env@seven.service H=labvm i=seven`),
      text("`%n` is the full name of the unit, and `%H` the name of the computer. A single percent sign must be written as `%%`."),
      text("Look at `home=`. It is empty. A system service does not get the environment of your shell: no `HOME`, a short `PATH`, and `/` as its directory. This is the usual reason why a script works in the terminal and fails as a service. Write full paths, and set variables with `Environment=` or `EnvironmentFile=`."),
      heading("Waiting for a file"),
      code("A path unit starts a service of the same name", `
# note.path
[Path]
PathChanged=/srv/inbox

# note.service
[Service]
Type=oneshot
ExecStart=/bin/ls /srv/inbox`),
      text("After `touch /srv/inbox/letter`, the service ran and its log shows `letter`. The kernel reports the change, so nothing has to look every few seconds. If many files arrive quickly, one run may stand for several of them. Therefore the service must always work through everything it finds in the directory."),
      heading("Why the start is fast"),
      text("Imagine 40 services, and many of them write to the log. In the old way, all wait until the log service is ready. With sockets, systemd first creates all sockets, and then starts the services at the same time. If one needs another that is not ready, its message waits in the queue. The kernel sorts out the order by itself, and fewer `After=` lines are necessary."),
      code("Where does the time go?", `
$ systemd-analyze
Startup finished in 16.271s (kernel) + 36.370s (userspace) = 52.641s
$ systemd-analyze blame | head -3
15.242s dev-vda2.device
 7.436s netplan-configure.service
 4.877s qemu-kvm.service`),
      text("`blame` lists the longest first. But many run side by side, so a long one does not always delay the start. `systemd-analyze critical-chain` shows the units that really waited for each other. Begin there. My machine was an emulated one and slow. Yours will show much smaller numbers."),
      heading("Units that nobody wrote"),
      code("Units from other sources", `
$ ls -A /run/systemd/generator
-.mount                 local-fs.target.requires  sockets.target.wants    sshd-unix-local@.service
getty.target.wants      local-fs.target.wants     sshd-unix-local.socket`),
      text("Small programs called generators run early at the start and write unit files into `/run`. One of them reads `/etc/fstab` and makes a mount unit of every line. That is why you can write `After=srv-docs.mount`, and why systemd wants a `daemon-reload` after a change in `fstab`. In the name, `/` becomes `-`, and a real `-` becomes `\\x2d`. `systemd-escape -p /srv/my-disk` calculates the name for you: `srv-my\\x2ddisk`."),
      heading("How a service ends"),
      text("`systemctl stop` sends the signal TERM, a polite request. A good program finishes its work and ends. If it does not, systemd waits, by default 90 seconds, and then sends KILL. I built a service that ignores TERM, and set `TimeoutStopSec=4`:"),
      code("The log of a service that does not listen", `
Stopping deaf.service...
deaf.service: State 'stop-sigterm' timed out. Killing.
deaf.service: Killing process 1843 (sh) with signal SIGKILL.
deaf.service: Killing process 1851 (sleep) with signal SIGKILL.
deaf.service: Failed with result 'timeout'.`),
      text("systemd also killed the `sleep`, a child of the service. It puts every service into its own group of processes, so no child can hide. A later lesson looks at these groups."),
      text("The shutdown of the whole machine is the same for all units:"),
      steps(
        "New logins of normal users are refused for the last minutes before a planned shutdown.",
        "All services are stopped, in the reverse order of the start.",
        "What still runs gets TERM, and then KILL.",
        "Filesystems are unmounted. The root filesystem becomes read-only.",
        "The kernel gets the order to restart or to switch off.",
      ),
      text("When a shutdown hangs with `A stop job is running for ...`, you now know what it means: some service has not reacted to TERM, and the time is running. Look at the end of the last log with `journalctl -b -1 -r` and correct this service."),
    ],
    check: {
      question: "`slow.socket` is active and `slow.service` is not. A client connects. What does it see?",
      options: ["The error `Connection refused`", "An empty answer, because nobody listens", "A normal connection, and a later answer", "A message from systemd to try again"],
      answer: 2,
      why: "The kernel accepts the connection because the socket is open. It waits in the queue until the service, started by systemd, takes it.",
    },
  },
  {
    slug: "inside-logs",
    title: "Logs: finding, trusting, rotating",
    summary: "Search the journal by its fields, notice a forged message, tell a clean shutdown from a crash, and see why a program writes into a renamed file.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A service has no window in which it could show an error. It sends short messages to a central place, the log. To use logs well, you need to know more than how to open them. You need to know who wrote each part of a message."),
      heading("What a message really contains"),
      text("On systems with systemd, the service journald collects the messages of the kernel, of system programs, and everything that services print. You see one line for each message. Behind it stands a small record with many fields."),
      code("One message as a line, then the same one with -o verbose (shortened)", `
$ journalctl -t oven -n 1 -o cat
door open
$ journalctl -t oven -n 1 -o verbose
    PRIORITY=3
    SYSLOG_IDENTIFIER=oven
    MESSAGE=door open
    _UID=0
    _COMM=logger
    _PID=1728
    _BOOT_ID=db9f89a590f64446ad0d6c960fa36764`),
      text("You can search every field. `journalctl _UID=1001` shows what one user's programs wrote. `journalctl -F _COMM` lists all values that occur in a field, and `journalctl -N` lists all fields. Two conditions for different fields must both be true. Two values for the same field mean one or the other."),
      text("Some options are short forms for the most common searches:"),
      list(
        "`-u ssh` for one unit, `-k` for the kernel, `-t oven` for a name.",
        "`-S -2h` for the last two hours, `-S 06:30 -U 07:00` for a piece of the morning.",
        "`-p err` for errors and everything worse, `-p 2..4` for a range.",
        "`-g 'disk.*full'` for a pattern in the text.",
        "`-f` to follow, `-r` for the newest first, `-b -1` for the previous start of the machine.",
      ),
      text("A search for a word shows only the lines with this word. The cause often stands just before and in another unit. So take the time from the match, and look at everything around it: `journalctl -S '2026-12-24 18:39:50' -U '2026-12-24 18:40:10'`."),
      heading("Numbers for urgency"),
      text("The level runs from 0 for the worst case to 7 for details for programmers: `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, `debug`. The writing program chooses the level, and some choose badly. Do not rely on `-p err` alone."),
      text("There is a second number, the facility. It names a field of work, such as `auth` for logins, `mail`, or `cron`. The list comes from the old syslog system and cannot be extended. Only `local0` to `local7` are free for your own use. From your own scripts, `logger -t backup -p local0.warning 'disk almost full'` writes a message."),
      heading("Who says so?"),
      text("Fields that begin with `_` are added by journald, which asks the kernel for them. The writer cannot change them. All other fields are only what the writer claims. I ran a small test program as the ordinary user `lena`, and gave it a false name:"),
      code("Looks like a login of root, but it is not one", `
Dec 24 23:02:47 labvm sshd[1905]: Accepted password for root
    _UID=1001
    SYSLOG_IDENTIFIER=sshd
    SYSLOG_PID=1
    _PID=1905
    _COMM=python3`),
      text("The first line is what you normally see. The name `sshd` comes from the writer. The fields below tell the truth: user 1001 and a Python program. The program even claimed to be process 1, and journald showed the real number instead."),
      note("For questions of security, search by trusted fields. Use `journalctl _UID=0 _COMM=sshd-session` instead of `-t sshd`, and never build an automatic block on the text alone."),
      text("On a system that may be broken into, an attacker with root rights can delete the whole log. Therefore, important machines send their messages to another machine at once."),
      heading("The last minute before the restart"),
      text("A server was restarted in the night. Was it a planned restart, or did the power fail? Read the end of the previous start:"),
      code("Last messages of the previous run, newest first (name of the computer left out)", `
$ journalctl -b -1 -r -n 3
Dec 24 18:50:10 systemd[1]: Finished sysstat-collect.service - system activity accounting tool.
Dec 24 18:50:10 systemd[1]: sysstat-collect.service: Deactivated successfully.
Dec 24 18:50:10 systemd[1]: Starting sysstat-collect.service - system activity accounting ...`),
      text("This log just stops in the middle of ordinary work. There is no line about stopping services, and none like `Journal stopped`. So somebody pulled the plug. In fact, I had stopped this virtual machine from the outside."),
      text("If `-b -1` finds nothing, the journal lives only in memory. It is kept on the disk if the directory `/var/log/journal` exists, or with `Storage=persistent` in the configuration."),
      heading("Text files beside the journal"),
      text("Many distributions also run rsyslog. It takes the same messages and writes text files in `/var/log`. Its rules have two parts, a filter and a target:"),
      code("From the default rules of Ubuntu", `
auth,authpriv.*                 /var/log/auth.log
*.*;auth,authpriv.none          -/var/log/syslog
*.emerg                         :omusrmsg:*`),
      text("The filter is a facility, a dot, and the lowest level. The first line sends all messages about logins to `auth.log`. The second sends everything except them to `syslog`. The minus sign says that the file need not be written to the disk after each line. The last line shows emergencies to all logged-in users."),
      text("Why two systems? The journal is good at searching on one machine. The syslog protocol is old and simple, and routers, printers and log servers understand it. So it remains the common way to bring the logs of many machines to one place."),
      text("Fedora stores logs only in the journal by default. If a guide tells you to look at `/var/log/syslog` and the file does not exist, use `journalctl`."),
      heading("Why a program writes into the wrong file"),
      text("The journal deletes its oldest parts itself when it reaches a limit of size. You see the present size with `journalctl --disk-usage` and set the limit with `SystemMaxUse=` in a file under `/etc/systemd/journald.conf.d/`. Text files grow for ever, so the program `logrotate` renames them regularly. `app.log` becomes `app.log.1`, the old `app.log.1` becomes `app.log.2`, and the oldest is removed."),
      text("There is a trap. My test program opened `app.log` once and writes a line five times per second."),
      code("The file is renamed while the program runs (inode number first)", `
# ls -i app.log
131102 app.log
# mv app.log app.log.1; sleep 1; ls -i app*
131102 app.log.1
# kill -HUP $PID; sleep 1; ls -i app*
131190 app.log
131102 app.log.1`),
      text("After the `mv`, there is no new `app.log`. The program holds the inode and not the name, so it goes on writing into 131102, which is now called `app.log.1`. Only the signal HUP told it to open the file again. Not every program reacts to HUP like this. By default, it simply ends a process, so read the manual of the program first."),
      text("The configuration of `logrotate` handles this:"),
      code("/etc/logrotate.d/oven", `
/var/log/oven.log {
    weekly
    rotate 4
    missingok
    notifempty
    compress
    delaycompress
    postrotate
        systemctl kill -s HUP oven.service
    endscript
}`),
      text("`delaycompress` leaves the newest old file uncompressed until next time, because the program may still write a little into it. If a program cannot reopen its file, `copytruncate` copies the content and empties the original. A few lines written between these two steps are lost. Test a configuration with `logrotate -d /etc/logrotate.d/oven`. It explains what it would do and changes nothing."),
    ],
    check: {
      question: "In the journal you see `sshd[1905]: Accepted password for root`. Which field helps you most to check it?",
      options: ["`MESSAGE`, because it contains the full text", "`SYSLOG_IDENTIFIER`, because it names the program", "`_UID`, because journald gets it from the kernel", "`PRIORITY`, because logins have a fixed level"],
      answer: 2,
      why: "Only fields with an underscore in front are added by journald itself. The others can be chosen freely by the writer.",
    },
  },
  {
    slug: "inside-accounts",
    title: "Who are you? Accounts, names, and login",
    summary: "Follow a login from the number of a user to the check of the password, read the rules of PAM, and find out why a login fails.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("The kernel does not know that you are called `lena`. For it, you are the number 1001. Names, passwords, home directories, and the question whether you may come in are all handled by ordinary programs and files. Three questions have to be kept apart:"),
      list(
        "Identification: who is this? The answer is a user ID, short UID.",
        "Authentication: can you prove it? For example with a password or a key.",
        "Authorisation: what may this user do?",
      ),
      heading("An account is a line in a file"),
      code("One account in three files (numbers from my test machine)", `
/etc/passwd  nora:x:1003:1004::/home/nora:/bin/bash
/etc/shadow  nora:!:20811:0:99999:7:::
/etc/group   nora:x:1004:
             garden:x:1003:lena,omar,nora`),
      text("The first file is readable for everybody, because every `ls -l` needs it to turn numbers into names. Its fields are the name, a placeholder for the password, the UID, the number of the main group, a comment, the home directory, and the shell. The `x` says that the password is in `/etc/shadow`, which only root and the group `shadow` can read."),
      text("In `/etc/group`, members are listed after the last colon. The main group is an exception: nora belongs to group 1004 although the list is empty, because the number stands in `/etc/passwd`. To see all groups of a user, ask `groups nora`. Do not search the file."),
      text("Not every account is a person. UIDs below 1000 are normally for services, on most distributions. They have a shell such as `/usr/sbin/nologin`, which only says `This account is currently not available.` and ends. But this blocks only the shell. The service itself still runs under this UID."),
      text("Change these files with `useradd`, `usermod` and `userdel`. If you must edit by hand, use `vipw`, which locks the file so that nobody else writes at the same time."),
      note("`usermod -aG garden nora` adds a group. Without the `a`, the new list replaces the old one, and all other extra groups of nora are lost."),
      text("A running process keeps its list of groups. So a new group counts only after the next login."),
      heading("What the field of the password says"),
      code("Four kinds of entries", `
lena:$y$j9T$lqsoJ6L9qE...   a password is set
omar:!:20811:...            no password can match
nora:!$y$j9T$nSOj66M...     locked with passwd -l, can be unlocked again
root:*:20780:...            never had a password, logins with it are impossible`),
      text("The password itself is stored nowhere. The system stores the result of a slow calculation that cannot be reversed, a hash. `$y$` names the method, here yescrypt. After it come the settings, a random part called the salt, and the result. At a login, the system repeats the calculation with your input and compares. Because of the salt, two people with the same password have different entries."),
      text("A locked password is not a locked account. A login with an SSH key can still work. To close an account completely, let it expire: `usermod --expiredate 1 nora`. The password was right in my test with an expired account, and the answer was `Your account has expired`."),
      heading("If the number remains and the name does not"),
      text("`userdel nora` removes the lines, but not the files. After that, `ls -l` shows only `1003` as the owner."),
      code("Files without an owner", `
# userdel nora
# ls -ld /home/nora
drwxr-x--- 2 1003 1004 4096 Dec 24 23:03 /home/nora
# find / -xdev -nouser
/home/nora
/home/nora/.profile
...`),
      text("This is a risk. The next new account may get the number 1003 and would then own these files. Remove the home directory with `userdel -r`, and search for the rest with `find`."),
      heading("Where names come from"),
      text("Accounts can also come from a server on the network. Programs do not have to know this. They call a function of the C library, and the library asks the sources listed in `/etc/nsswitch.conf`. This mechanism is called NSS, name service switch."),
      code("strace shows two steps of the search", `
$ strace -e trace=openat getent passwd lena
openat(AT_FDCWD, "/etc/nsswitch.conf", O_RDONLY|O_CLOEXEC) = 3
openat(AT_FDCWD, "/etc/passwd", O_RDONLY|O_CLOEXEC) = 3
lena:x:1001:1001::/home/lena:/bin/bash`),
      text("`getent` asks in the same way as other programs do. So use `getent passwd lena` for a test. `grep` in the file misses users from the network. The same file decides about computer names, too: `hosts: files dns` means first `/etc/hosts`, then the DNS server."),
      heading("The way to a shell"),
      text("On a text console, `agetty` waits and asks for the name. Then it replaces itself with `login`. `login` checks the password, changes to your UID, and replaces itself with your shell. It is one process that changes its program two times. On a graphical screen, a display manager does this work, and over the network the SSH server does it."),
      text("All these programs need the same check. It would be bad if each had its own. Therefore they call a common library, PAM. The name stands for pluggable authentication modules. Each program has a file in `/etc/pam.d`, and the administrator can change the rules without touching the program."),
      heading("Reading PAM rules"),
      text("A rule has a task, a control word, a module, and sometimes options. The four tasks are:"),
      list(
        "`auth`: prove who you are.",
        "`account`: may this account come in now? Here the expiry date is checked.",
        "`password`: set a new password.",
        "`session`: prepare and clean up, such as limits or the keyring.",
      ),
      code("The auth rules for su on Ubuntu, with the included file written out", `
auth  sufficient                    pam_rootok.so
auth  [success=1 default=ignore]    pam_unix.so nullok
auth  requisite                     pam_deny.so
auth  required                      pam_permit.so`),
      text("The rules are read from top to bottom. The control word says what follows from the result:"),
      list(
        "`sufficient`: a success is enough, and the check ends well. A failure is ignored.",
        "`requisite`: a failure ends the check at once.",
        "`required`: a failure decides the result, but the other rules are still read. So the user cannot see which rule failed.",
        "The form in brackets is exact. `success=1` means: after a success, jump over one rule.",
      ),
      text("Now play it through. If root calls `su`, the first rule is enough and no password is asked. If lena calls `su nora`, the second rule asks for nora's password. When it is right, the check jumps over `pam_deny` and arrives at `pam_permit`. When it is wrong, it goes on to `pam_deny`, which always says no."),
      text("On Debian and Ubuntu, the shared parts are in files such as `common-auth`. A tool writes them, `pam-auth-update`. Add your own rules with this tool or in the file of the single program."),
      note("Before you change PAM, open a second root shell and leave it open. Test the login in a third window. One wrong line can lock everybody out, root included."),
      heading("Why does this login fail?"),
      text("Go through the three questions in order:"),
      steps(
        "`getent passwd nora`: does the system know the name? Is the shell valid?",
        "`passwd -S nora`: is there a password (`P`) or is it locked (`L`)? `chage -l nora` shows expiry dates.",
        "`journalctl -S -5min`: which rule of PAM said no? For a wrong password, my log had `pam_unix(su:auth): authentication failure; ... ruser=lena ... user=nora`.",
      ),
      text("The person who tries to log in sees only a general message, on purpose. The details are in the log."),
    ],
    check: {
      question: "`grep omar /etc/passwd` finds nothing, but `getent passwd omar` prints a line. What is the reason?",
      options: ["The file is damaged", "omar has a locked password", "omar comes from another source listed in `/etc/nsswitch.conf`", "`getent` shows accounts that were deleted"],
      answer: 2,
      why: "`getent` asks all sources through the C library. `grep` reads one of these sources only.",
    },
  },
  {
    slug: "inside-process-ids",
    title: "The three user IDs of a process",
    summary: "Watch a program gain, put down, and give up the rights of root, and learn how Linux limits this power today.",
    level: "advanced",
    minutes: 11,
    body: [
      text("`passwd` can write to `/etc/shadow` although you cannot. `sudo` turns you into root. In both cases a process changes its identity. This lesson shows the few rules of the kernel behind it. They explain many strange effects, and they are the basis of secure services."),
      heading("More than one number"),
      text("Each process carries several user IDs at the same time. Three of them matter here:"),
      list(
        "The real UID says who started the process.",
        "The effective UID says with whose rights it acts. The kernel looks at this one when the process opens a file.",
        "The saved UID is a memory. The process may return to this identity later.",
      ),
      text("For nearly all processes, the three are equal. The kernel shows them in `/proc`. The fourth number is used for file access, follows the effective UID, and almost never matters by itself."),
      code("An ordinary process of user 1001", `
$ grep Uid /proc/self/status
Uid:	1001	1001	1001	1001`),
      heading("A program with its own rights"),
      text("A file can have the setuid bit. In `ls -l` it is an `s` in the place of the first `x`. When someone starts such a program, the real UID stays, but the effective and the saved UID become those of the file's owner."),
      text("I wrote a small program that prints its three numbers and tries to open `/etc/shadow`. It belongs to root and has the bit. The user `lena`, number 1001, starts it:"),
      code("One process, four moments", `
start                  real 1001 effective 0 saved 0 shadow yes
after stepping down    real 1001 effective 1001 saved 0 shadow no
stepped up again       real 1001 effective 0 saved 0 shadow yes
given up for good      real 1001 effective 1001 saved 1001 shadow no
seteuid: Operation not permitted`),
      steps(
        "At the start, it acts as root and can open the secret file.",
        "It steps down with `seteuid(1001)`. Now it acts as lena. But the saved UID is still 0.",
        "Because of that, it can come back to root when it needs to.",
        "Then it sets all three to 1001. The way back is closed, and the next try fails.",
      ),
      text("A careful program works in state 2 most of the time and goes to state 4 as early as possible. A program that has only stepped down is not safe yet. If someone takes control of it through a bug, it can step up again."),
      heading("Rules for changing"),
      text("The kernel's rule is short. A process with effective UID 0 may take any identity. Every other process may only choose among the three numbers it already has."),
      text("So how does `su nora` work? The file `su` belongs to root and has the setuid bit. It starts with root's rights, asks PAM for the password, and then sets all numbers to those of nora. Only after that, it starts the shell. The kernel never sees a password. If `su` lost the bit, it would still ask politely, and then fail."),
      text("The SSH server works in the other direction. It is started as root, checks you, and changes its child process to your UID."),
      heading("Who may send a signal?"),
      code("lena starts a copy of sleep with the setuid bit", `
    PID RUSER    EUSER    SUSER    COMMAND
   2204 lena     root     root     snooze
$ kill 2204 && echo killed
killed`),
      text("The process acts as root, and lena can still stop it. For signals, the kernel does not look at the effective UID of the target. Your real or effective UID must be equal to the real or the saved UID of the target. This one was started by lena, so its real UID fits."),
      text("Then why can you not stop a command that you started with `sudo`? Because `sudo` sets the real UID to 0, too. You see all of them with `ps -eo pid,ruser,euser,suser,comm`."),
      heading("Where the bit does not work"),
      text("The setuid bit is powerful, so Linux ignores it in many places. I tested each case with the same program or a short script:"),
      list(
        "Scripts. A shell script with the bit ran as lena, not as root.",
        "Copies. `cp` creates a new file without the bit, and it belongs to you.",
        "Filesystems with the option `nosuid`. It is usual for `/tmp`, `/dev/shm` and USB disks. Otherwise somebody could bring a prepared stick.",
        "Processes with the flag `no_new_privs`. It is passed on to all children and can never be removed.",
      ),
      code("The same file, with and without the flag", `
$ ids | head -1
start                  real 1001 effective 0 saved 0 shadow yes
$ setpriv --no-new-privs ids | head -1
start                  real 1001 effective 1001 saved 1001 shadow no`),
      text("For your own services, one line in the unit is enough: `NoNewPrivileges=yes`. If a program of this service has a bug, it cannot get root's rights with the help of `su` or `sudo`."),
      note("A shell with the setuid bit of root gives everybody full control. If you find one, do not only delete it. Somebody already had root's rights to create it, so treat the machine as broken into."),
      text("Look from time to time for files with the bit, and compare with an earlier list:"),
      code("The files with setuid on a small Ubuntu system", `
# find / -xdev -perm -4000 -type f -printf '%M %u %p\\n'
-rwsr-xr-x root /usr/bin/chsh
-rwsr-xr-x root /usr/bin/mount
-rwsr-xr-x root /usr/bin/passwd
-rwsr-xr-x root /usr/bin/su
...`),
      text("On my system there were twelve, and two of them were my own test programs."),
      heading("A part of root's power"),
      text("For a long time, there were only two kinds of processes: root, who may do everything, and all others. Today the power is divided into about 40 capabilities. One allows ports below 1024, another one allows changing the clock. A process or a file can have a single one."),
      code("A copy of Python may open port 80, and nothing more", `
$ pyweb -c 'import socket; s=socket.socket(); s.bind(("",80))'
PermissionError: [Errno 13] Permission denied
# setcap cap_net_bind_service=ep /usr/local/bin/pyweb
$ pyweb -c 'import socket; s=socket.socket(); s.bind(("",80)); print("bound")'
bound`),
      text("The process keeps UID 1001 and has one extra bit: `CapEff: 0000000000000400` in its status file. Do not give a capability to a general language such as Python on a real system, because every script of every user would get it. For a service, it is better to write `AmbientCapabilities=CAP_NET_BIND_SERVICE` into its unit."),
      text("Containers use the same idea in the other direction. A process there may have UID 0, but most capabilities are taken away."),
      heading("A new user for each start"),
      text("systemd can invent a user for the time while a service runs:"),
      code("The service gets a number that belongs to nobody", `
# systemd-run --wait --pipe -p DynamicUser=yes grep Uid /proc/self/status
Uid:	61594	61594	61594	61594`),
      text("With `DynamicUser=yes` in the unit, no line in `/etc/passwd` is needed. When the service ends, the user is gone. For files that must stay, use `StateDirectory=`, and systemd arranges the owner each time."),
      text("Newer systems also have `run0`. It does the work of `sudo` without any setuid file. It asks systemd to start the command as root, in a clean new environment. Ubuntu has changed its `sudo`, too: since 25.10, it is a new version written in Rust. For you, the commands stay the same."),
    ],
    check: {
      question: "A program with setuid root sets only its effective UID to 1001. What is true?",
      options: ["It has lost root's rights for ever", "It can become root again, because the saved UID is still 0", "Its real UID is now 0", "The kernel stops it at the next system call"],
      answer: 1,
      why: "A process may always return to its real or saved UID. Only when all three are changed is the way back closed.",
    },
  },
  {
    slug: "inside-time-and-jobs",
    title: "Clocks and scheduled jobs",
    summary: "Tell the three clocks of a computer apart, and write jobs that still run correctly after a power cut and on the night when the clock changes.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Many errors with time come from one wrong picture: \"the computer has a clock\". It has several. And a job that worked by hand can fail at night, because it runs in a different environment. Both can be tested in advance."),
      heading("Three clocks"),
      list(
        "The hardware clock, called RTC, has a battery and runs when the computer is off. The kernel reads it at the start.",
        "The system clock is kept by the kernel. It counts seconds since 1 January 1970, 00:00 in UTC, the time of the world without summer time.",
        "The monotonic clock counts from the start of the machine and is never set to a new value.",
      ),
      text("The difference between the last two is easy to see. A program sets the system clock forward by one hour and measures before and after:"),
      code("One jump, two answers", `
wall +3600.000 monotonic +0.001`),
      text("So a program that measures how long something takes must use the monotonic clock. Otherwise a correction of the clock produces an hour that never was, or even a negative time."),
      text("Clocks in computers are not exact. They drift, often by some seconds per week. A service corrects this with the help of time servers, using the protocol NTP. Ubuntu uses chrony now, and many other systems use `systemd-timesyncd`. A small error is corrected gently: the clock runs a little faster or slower until it is right. `timedatectl` tells you whether the clock is synchronised, and `chronyc tracking` shows how large the error is. A wrong clock makes certificates look invalid, and logs of different machines no longer fit together."),
      heading("The time zone is only a way of showing"),
      text("The kernel counts only one number. A time zone changes how it is shown."),
      code("The same moment twice", `
$ date; TZ=Asia/Tokyo date
Thu Dec 24 23:05:19 UTC 2026
Fri Dec 25 08:05:19 JST 2026`),
      text("`/etc/localtime` is a link to a file in `/usr/share/zoneinfo`. This file contains rules, for example when summer time begins. Governments change them, so the package `tzdata` gets updates. Set the zone with `timedatectl set-timezone Europe/Berlin`. Keep the hardware clock in UTC, and set servers to UTC as well."),
      text("In Berlin, the night of 28 March 2027 has no half past two. The clock jumps from 02:00 to 03:00. What does a daily job at 02:30 do?"),
      code("systemd looks for the next two runs, seen from 27 March", `
$ systemd-analyze calendar --base-time='2027-03-27 12:00 UTC' --iterations=2 \\
    '*-*-* 02:30 Europe/Berlin'
    Next elapse: Mon 2027-03-29 00:30:00 UTC
   Iteration #2: Tue 2027-03-30 00:30:00 UTC`),
      text("The run on Sunday is missing. In autumn there is the opposite question, because the hour from two to three comes twice. So plan important jobs in UTC, or not between one and three o'clock."),
      heading("cron in detail"),
      text("`crontab -e` edits your own table. A line has five fields for the time, then the command: minute, hour, day of the month, month, day of the week. Before you save, the syntax is checked. For minute 61, it says `bad minute`."),
      text("Some details surprise even experienced people:"),
      list(
        "If both the day of the month and the day of the week are given, one of them is enough. `0 7 1 * 1` runs on the first day of the month and on every Monday.",
        "A percent sign in a command means a new line. Write `\\%`, for example in `date +\\%F`.",
        "The files `/etc/crontab` and `/etc/cron.d/*` have a sixth field, the user.",
        "If the computer was off at that minute, cron does not run the job later.",
      ),
      text("And the environment is small. I let cron print it:"),
      code("What a cron job of lena knows", `
HOME=/home/lena
LOGNAME=lena
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:...
SHELL=/bin/sh`),
      text("The shell is `/bin/sh` and not Bash. Your `.bashrc` is not read. On other systems, `PATH` is often much shorter. cron wants to send all output to you as a mail. On my system there was no mail program, and the log said `No MTA installed, discarding output`. The error message of the job was lost. So write the output into a file, or into the log:"),
      code("A cron line that leaves traces", `
15 4 * * * /usr/local/bin/backup 2>&1 | logger -t backup`),
      heading("The same with a timer"),
      text("A timer of systemd needs two files. The timer says when, and the service with the same name says what."),
      code("tidy.timer and tidy.service in /etc/systemd/system", `
[Timer]
OnCalendar=*-*-* 03:30
RandomizedDelaySec=10min
Persistent=true
[Install]
WantedBy=timers.target

[Service]
Type=oneshot
ExecStart=/usr/local/bin/tidy`),
      text("Enable the timer and not the service: `systemctl enable --now tidy.timer`. What do you get for the additional file?"),
      list(
        "`Persistent=true` stores the time of the last run on the disk. If the machine was off at 03:30, the job runs soon after the next start.",
        "`RandomizedDelaySec=` moves the start by a random amount, so that a hundred servers do not all begin in the same second.",
        "The output is in the journal, under the name of the unit. The exit code is kept, and `systemctl --failed` shows broken jobs.",
        "You can test the job at any time in the real environment: `systemctl start tidy`.",
        "Two runs of the same job never overlap, because a service that is still running is not started again.",
      ),
      text("`systemctl list-timers` shows the last and the next run of all timers. Test every expression before you use it:"),
      code("Different expressions and the next time, asked on 24 December 2026", `
Mon..Fri 08:00         Fri 2026-12-25 08:00:00 UTC
*:0/20                 Thu 2026-12-24 20:20:00 UTC
*-*-01 04:30           Fri 2027-01-01 04:30:00 UTC
Sun *-*-1..7 04:00     Sun 2027-01-03 04:00:00 UTC
Fri *-*-13             Fri 2027-08-13 00:00:00 UTC`),
      text("Here, the day of the week and the date must both fit. The fourth line is the first Sunday of a month. cron cannot say this directly."),
      text("Besides `OnCalendar=`, a timer can count from an event: `OnBootSec=5min` after the start of the machine, or `OnUnitActiveSec=1h` after the last run. This uses the monotonic clock, so a change of the clock does not matter."),
      heading("Only once"),
      code("Two ways to do something later", `
$ echo 'date > /tmp/at.out' | at now + 1 minute
job 1 at Thu Dec 24 20:01:00 2026
# systemd-run --on-active=2h --unit=egg /bin/echo egg ready
Running timer as unit: egg.timer`),
      text("`at` remembers your present directory and your variables and uses them later. `atq` lists the jobs, and `atrm 1` deletes the first. A timer from `systemd-run` disappears after its run. If you use `--on-calendar`, write the full date. With only a time, it runs every day until the next restart."),
      text("Ordinary users can have timers, too, with `systemctl --user`. But their manager ends when they log out. `loginctl enable-linger lena` keeps it alive."),
      heading("A job must be able to run twice"),
      text("Whichever tool you use, plan for three cases. The job starts while the last one is still running. It stops in the middle. It runs two times. For the first case with cron, there is a lock:"),
      code("The second start gives up at once", `
$ flock -n /tmp/backup.lock sleep 5 &
$ flock -n /tmp/backup.lock echo second; echo $?
1`),
      text("For the others, first write to a temporary name and rename the file at the end. And let the job report success, not only errors. A job that has not run at all sends no error."),
    ],
    check: {
      question: "A cron line begins with `30 6 13 * 5`. When does the job run?",
      options: ["Only on Friday the 13th at 06:30", "On every 13th, and also on every Friday, at 06:30", "On the 13th of May at 06:30", "Never, because the two fields contradict each other"],
      answer: 1,
      why: "If both fields for the day are restricted, cron runs the job when one of them fits. In a timer of systemd, `Fri *-*-13` would mean only Friday the 13th.",
    },
  },
  {
    slug: "inside-process-resources",
    title: "What a process does with CPU, memory, and disk",
    summary: "Watch the system calls of a program, make memory appear only when it is touched, and find out what a slow machine is waiting for.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("\"The computer is slow\" is not a diagnosis. A program always waits for something: the processor, memory, the disk, the network, or another program. This lesson shows how to find out which one it is."),
      heading("Listening to the talk with the kernel"),
      text("Everything a program wants from the outside goes through a system call. `strace` prints them all. This helps when a program fails and does not say why."),
      code("Which file is missing?", `
$ strace -e trace=openat cat nofile.txt
...
openat(AT_FDCWD, "nofile.txt", O_RDONLY) = -1 ENOENT (No such file or directory)
cat: nofile.txt: No such file or directory
+++ exited with 1 +++`),
      text("The number after `=` is the answer. A small number such as 3 is a file descriptor, the number of the open file. `-1` is an error, followed by its name. Look for the last errors before the end. Errors before that are often harmless, because programs try several places."),
      text("Useful options are `-f` to follow child processes, `-p 1234` to join a running process, `-c` for a summary, and `-o file` to save. strace makes a program much slower, so be careful on a busy server. `ltrace` shows calls to libraries in the same way."),
      text("`lsof -p 1234` shows what a process holds open right now:"),
      code("Open files of a small program (shortened)", `
COMMAND  PID USER  FD   TYPE DEVICE SIZE/OFF  NODE NAME
python3 2377 root cwd    DIR  253,2     4096   632 /srv
python3 2377 root txt    REG  253,2  7477160  1167 /usr/bin/python3.14
python3 2377 root mem    REG  253,2  2190608 15130 /usr/lib/x86_64-linux-gnu/libc.so.6
python3 2377 root   0r   CHR    1,3      0t0     5 /dev/null
python3 2377 root   3w   REG  253,2        0 27149 /srv/notes.txt`),
      text("`cwd` is the working directory, `txt` the program, and `mem` a file mapped into memory. The numbers are descriptors: `3w` is open for writing."),
      heading("Processor time"),
      text("Three numbers describe a run. `real` is the time on your watch. `user` is computing time in the program itself, and `sys` is computing time of the kernel for it."),
      code("Waiting and computing", `
$ time sleep 1                               real 1.038  user 0.008  sys 0.031
$ time python3 -c "sum(range(5000000))"      real 0.819  user 0.777  sys 0.042`),
      text("If `real` is much larger than `user` plus `sys`, the program was waiting. If `user` is larger than `real`, several threads were computing at once. Threads are parts of one process that run side by side and share their memory. `ps -eLf` shows them."),
      text("When more programs want to compute than there are processors, the kernel divides the time. The nice value influences this. It goes from -20 to 19, and a higher number means \"let others go first\". Two endless loops had to share one processor for ten seconds:"),
      code("The effect of nice", `
 NI     TIME COMMAND
  0 00:00:09 sh -c while :; do :; done
 10 00:00:01 sh -c while :; do :; done`),
      text("On an idle processor, the second one would run at full speed, too. nice matters only when there is competition. Only root may lower the value."),
      heading("The load average"),
      text("`uptime` shows three numbers, the averages for about 1, 5 and 15 minutes. They count the processes that compute or want to compute. Linux also counts processes in state `D`, which wait for a disk and cannot be interrupted."),
      text("Compare the number with `nproc`. With 2 processors, a load of 2 is just full. A rising first number and small other ones mean that something has just begun. And a high load with an idle processor points to a slow disk or a network filesystem."),
      text("A more exact question is: how long did processes have to wait? The kernel answers it under `/proc/pressure`."),
      code("Three loops on two processors", `
$ cat /proc/pressure/cpu
some avg10=39.16 avg60=11.01 avg300=3.60 total=58485890`),
      text("During 39 percent of the last ten seconds, at least one process was ready and had no processor. The files `memory` and `io` in the same place answer the same question for memory and disks."),
      heading("Memory is promised, not given"),
      text("A process sees its own addresses, divided into pages of 4096 bytes. The processor translates them with a table that the kernel fills. A small C program asks for 100 MiB and later writes one byte into every page:"),
      code("The kernel gives memory only at the first touch", `
after malloc of 100 MiB     VmSize: 105172 kB   VmRSS:   1560 kB
after touching every page   VmSize: 105172 kB   VmRSS: 103956 kB
minor faults: before 5, while touching 25599`),
      text("`VmSize` is what was promised. `VmRSS` is what really lies in memory. At each first touch, the processor finds no entry in the table and calls the kernel. This is a page fault. It sounds bad, but it is normal. The kernel takes a free page, enters it, and the program goes on. 100 MiB are 25,600 pages, and you can almost count them in the output."),
      text("There are two kinds:"),
      list(
        "A minor fault is solved in memory, in a moment.",
        "A major fault must read from the disk first. Many of them in a running program mean trouble.",
      ),
      text("When you look at `top`, read `RES` and not `VIRT`. But do not add up `RES` for all processes. Shared libraries are in memory once and are counted for each process."),
      heading("Free memory is wasted memory"),
      text("I read a file of 200 MB twice:"),
      code("The second time, the file is already in memory", `
first run   5.39 s   4 major faults    buff/cache afterwards 261 MB
second run  0.06 s   0 major faults`),
      text("The kernel keeps in memory what it has read. This cache is given back as soon as programs need the room. So `free` is usually small, and this is good. The column to read is `available`."),
      text("When memory really runs out, the kernel first throws away cache. Then it moves pages that are used rarely to the swap area. If both are not enough, the OOM killer ends a process, usually the one with the most memory. The kernel log then says `Out of memory: Killed process`."),
      text("A little swap in use is harmless. Look at the movement instead: in `vmstat 1`, the columns `si` and `so` should be near 0. If both are busy all the time, the machine moves pages in and out and hardly does any work."),
      heading("One view of everything"),
      code("vmstat 1, while three loops run (the first line is the average since the start)", `
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 4  0      0 1439848  27880 404664    0    0   156   131  294    0  3  3 94  0  0  0
 3  0      0 1439848  27880 404708    0    0     0     0 2079  559 100  1  0  0  0  0
 3  0      0 1439848  27880 404708    0    0     0     0 2030  544 99  1  0  0  0  0`),
      text("Read it from the left. `r` larger than the number of processors: the CPU is the problem. `b`: processes blocked by input or output. `si` and `so`: lack of memory. `bi` and `bo`: traffic of the disks. On the right are percentages: `us` programs, `sy` kernel, `id` idle, `wa` idle while a disk is awaited, `st` time taken by other virtual machines on the same computer."),
      text("Then find the process. `top` shows the largest user of CPU, and pressing `M` sorts by memory. For the disk, use `iotop` or `pidstat -d 1`. In my test, `pidstat` showed the process `dd` with 136,533 kB written per second. `iostat -d 1` shows the disks."),
      text("And if it was slow last night? With the package `sysstat`, the system stores such numbers every few minutes. `sar -u`, `sar -r` and `sar -d` show processor, memory, and disks of the past."),
      note("Look first, then change something. A setting from the internet that speeds up another machine may slow down yours. One measurement before and one after the change tell you more than any list of tips."),
    ],
    check: {
      question: "`free` shows 200 MB free and 6 GB available of 8 GB. What do you do?",
      options: ["Add memory, because only 200 MB are left", "Empty the cache regularly", "Nothing, because most of the used memory is cache", "Switch on more swap"],
      answer: 2,
      why: "The kernel uses idle memory for files it has read. It gives this memory back at once when a program needs it, and `available` includes it.",
    },
  },
  {
    slug: "inside-cgroups",
    title: "Limits for groups of processes: cgroups",
    summary: "Create a control group with nothing but `mkdir` and `echo`, limit memory, CPU and processes in it, and use the same limits in a service.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The nice value asks a single process to be polite. It does not help if a program starts a hundred children. What you want is: these processes together may use at most this much. For that, the kernel has control groups, short cgroups. systemd and every container system use them."),
      heading("A tree in the filesystem"),
      text("There is no special command for cgroups. The kernel shows them as directories below `/sys/fs/cgroup`. A directory is a group. The files in it are switches and meters. Every process is in exactly one group."),
      code("Where am I?", `
$ cat /proc/self/cgroup
0::/system.slice/ssh.service`),
      text("systemd has built the tree on your machine. Services are in `system.slice`, and logged-in users in `user.slice`. `systemd-cgls` prints the tree with all processes, and `systemd-cgtop` shows which group uses how much."),
      text("This is version 2 of the interface. In version 1, there was a separate tree for each kind of limit. Current systems have only version 2: systemd has removed the support for version 1, and with it Ubuntu 26.04."),
      heading("A pen for a hungry program"),
      text("A kind of limit is called a controller: `memory`, `cpu`, `io`, `pids` and some others. A group can only use a controller that its parent passes down. The file `cgroup.subtree_control` of the parent decides this. In the top group of my machine, `cpu`, `memory` and `pids` were already on."),
      code("A group with at most 50 MiB", `
# mkdir /sys/fs/cgroup/pen
# echo 50M > /sys/fs/cgroup/pen/memory.max
# sh -c 'echo $$ > /sys/fs/cgroup/pen/cgroup.procs; exec python3 hog.py'
10 MiB
20 MiB
30 MiB
40 MiB
Killed`),
      text("`mkdir` is enough: the kernel fills the new directory with its files. The shell writes its own number into `cgroup.procs`, so it moves into the group. Then it becomes the Python program, which takes 10 MiB more in each step. A child is always born into the group of its parent. So nothing can escape by starting more processes."),
      code("What the group remembers, and what the kernel log says", `
# cat /sys/fs/cgroup/pen/memory.events
max 37
oom 1
oom_kill 1
# dmesg | tail -1
Memory cgroup out of memory: Killed process 2195 (python3) total-vm:64372kB, anon-rss:50900kB, ...`),
      text("37 times, the group hit its limit and the kernel first tried to free some memory. Then it gave up and killed the process. The rest of the machine had plenty of memory. This is an important difference to a real lack of memory, and the words `Memory cgroup` show it."),
      text("There is a softer limit, `memory.high`. Above it, the processes are slowed down and must give memory back, but nothing is killed."),
      heading("Half a processor, or fewer processes"),
      text("CPU time is limited in periods. `cpu.max` has two numbers in millionths of a second: how much, in which period. An endless loop in the group shows the effect of 20 percent:"),
      code("20,000 out of every 100,000 microseconds", `
# echo '20000 100000' > /sys/fs/cgroup/pen/cpu.max
# grep -E 'nr_|throttled' /sys/fs/cgroup/pen/cpu.stat
nr_periods 80
nr_throttled 78
throttled_usec 5991815
# ps -o pid,%cpu,comm -p 2201
    PID %CPU COMMAND
   2201 20.7 sh`),
      text("In 78 of 80 periods, the group had used up its share and had to wait. This is a common reason for slow services in containers: `top` shows an idle machine, and still the answers are late. So look at `nr_throttled`."),
      text("`cpu.weight` is often the better choice. It limits nothing as long as processors are free. Only when there is competition, a group with weight 200 gets twice as much as one with weight 100."),
      text("`pids.max` limits the number of processes and threads. Beyond the limit, a start fails:"),
      code("A shell in a group with too few process numbers left", `
bash: fork: retry: Resource temporarily unavailable`),
      text("This protects against a script that starts itself again and again by mistake. The machine stays usable, and you can stop the group."),
      heading("Freeze and end"),
      text("Two files act on the whole group. `echo 1 > cgroup.freeze` stops all its processes at the same moment, and `echo 0` lets them go on. They notice nothing, except that the time has jumped. And `echo 1 > cgroup.kill` ends all of them. No child can slip away while you look for its number."),
      text("An empty group is removed with `rmdir`. `rm -r` fails, because the files in it cannot be deleted."),
      heading("The rule that surprises"),
      code("A group is either a branch or a leaf", `
# mkdir /sys/fs/cgroup/pen/kid
# echo +memory > /sys/fs/cgroup/pen/cgroup.subtree_control
bash: echo: write error: Device or resource busy`),
      text("A group that passes controllers on to children must not contain processes itself. Only the groups at the ends of the branches hold processes. First move the processes to `kid`, then the command works. The reason: otherwise, the processes of the parent and the groups of the children would compete, and nobody could say with which weight. The top group is an exception."),
      heading("The same through systemd"),
      text("On a system with systemd, do not create groups by hand next to its tree, except for an experiment like this one. Tell systemd what you want, and it writes the files."),
      code("Limits for a service, and for a single command", `
# systemctl set-property cron.service MemoryMax=80M CPUWeight=50
# cat /sys/fs/cgroup/system.slice/cron.service/memory.max
83886080
# systemd-run --wait -p MemoryMax=50M python3 hog.py
          Finished with result: oom-kill
Main processes terminated with: code=killed, status=9/KILL
               Service runtime: 931ms
                   Memory peak: 50M (swap: 0B)`),
      text("`set-property` works at once and stays after a restart. With `--runtime`, it lasts only until the restart. In a unit file, you write the same names: `MemoryHigh=`, `MemoryMax=`, `CPUQuota=20%`, `CPUWeight=`, `TasksMax=`, `IOWeight=`."),
      text("A good first step is only to measure. `systemctl status` shows the memory, the peak, and the CPU time of a service together with all its children. The kernel counts per group, so processes that ended long ago are included. Choose a limit well above the peak that you have seen, and not a round number that looks nice."),
      note("A limit for memory does not make a program smaller. If a database needs 6 GB and you allow 4, it will be killed. Change the settings of the program first, then set the limit as a safety net."),
    ],
    check: {
      question: "A service is killed with `oom-kill`, but `free` shows 20 GB available. Why?",
      options: ["The kernel has counted the free memory wrongly", "The swap area was full", "The control group of the service had reached its own limit", "The process had a high nice value"],
      answer: 2,
      why: "The limit `memory.max` counts only for the group. When it is reached, the kernel kills inside the group, however much memory the rest of the machine has.",
    },
  },
  {
    slug: "inside-network-by-hand",
    title: "A network with three computers, built by hand",
    summary: "Connect three small machines step by step, break the connection in four ways, and learn to read which part is missing.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Your computer normally gets its network settings by itself. That is comfortable, but you do not see what is needed. In this lesson we set up everything by hand. You do not need three computers. The kernel can create separate network areas, so-called network namespaces, and connect them with virtual cables."),
      heading("The plan"),
      code("Three machines and two networks", `
host 10.44.1.10  ----  10.44.1.1 router 203.0.113.1  ----  203.0.113.80 server`),
      text("The router stands in both networks. The left one plays the role of a home network, the right one that of the internet."),
      code("Create the areas and the cables (as root)", `
for n in host router server; do ip netns add $n; done
ip link add h0 netns host type veth peer name in0 netns router
ip link add s0 netns server type veth peer name out0 netns router`),
      text("A command inside an area begins with `ip netns exec host`. I leave this out in the following examples and write the name of the machine in front."),
      heading("Step 1: an address"),
      text("A network interface is the kernel's name for a connection to a network, such as `h0` here or `enp3s0` for a real card. At first it is switched off and has no address."),
      code("Give the host an address and switch the interface on", `
host# ip addr add 10.44.1.10/24 dev h0
host# ip link set h0 up
host# ip addr show h0
2: h0@if2: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP ...
    link/ether 5e:df:55:8a:7b:18 brd ff:ff:ff:ff:ff:ff link-netns router
    inet 10.44.1.10/24 scope global h0
    inet6 fe80::5cdf:55ff:fe8a:7b18/64 scope link proto kernel_ll`),
      text("`UP` means switched on. `LOWER_UP` means that there is really something at the other end of the cable. If you see `NO-CARRIER`, check the plug first."),
      text("`/24` says that the first 24 of the 32 bits name the network. So all addresses that begin with `10.44.1.` are neighbours, which can be reached directly. The last line is an IPv6 address. The kernel has made it by itself. Addresses with `fe80:` are valid only on this one cable."),
      heading("Step 2: finding a neighbour"),
      text("On the cable, IP addresses do not count. There, every card has a hardware address, the MAC address. To send something to 10.44.1.1, the host must first ask for it:"),
      code("The first ping, seen by tcpdump on h0", `
ARP, Request who-has 10.44.1.1 tell 10.44.1.10, length 28
ARP, Reply 10.44.1.1 is-at 3a:da:19:03:a7:a8, length 28
IP 10.44.1.10 > 10.44.1.1: ICMP echo request, id 2709, seq 1, length 64
IP 10.44.1.1 > 10.44.1.10: ICMP echo reply, id 2709, seq 1, length 64`),
      text("The question goes to all neighbours, the answer comes from one. The kernel remembers it for a while, and `ip neigh` shows the list. `REACHABLE` means recently confirmed, `STALE` means that it will be checked at the next use, and `FAILED` means that nobody has answered. In IPv6, a similar protocol does the same work, and the command is the same."),
      heading("Step 3: a way out"),
      text("Now the host tries to reach the server."),
      code("First failure: no way known", `
host$ ping 203.0.113.80
ping: connect: Network is unreachable`),
      text("Not a single packet has left the machine. The kernel looks into its routing table. There is only one line, which it made from the address: `10.44.1.0/24 dev h0`. The destination does not fit. So we name a router for everything else:"),
      code("The default route, and a question to the kernel", `
host# ip route add default via 10.44.1.1
host$ ip route get 203.0.113.80
203.0.113.80 via 10.44.1.1 dev h0 src 10.44.1.10 uid 0`),
      text("If several lines fit, the most exact one wins, that is, the one with the longest network part. The order in the table does not matter. `ip route get` answers for one destination, and it saves you from guessing."),
      heading("Step 4: a router that passes things on"),
      code("Second failure: silence", `
host$ ping -c 1 203.0.113.80
1 packets transmitted, 0 received, 100% packet loss`),
      text("The packets reach the router, and there they are thrown away. A normal Linux machine does not pass on packets that are meant for others. Switch this on with `sysctl -w net.ipv4.ip_forward=1`. For ever, write the line `net.ipv4.ip_forward = 1` into a file in `/etc/sysctl.d/`."),
      heading("Step 5: the way back"),
      code("Third failure: still silence, but look at the server", `
server# tcpdump -ni s0 icmp
IP 10.44.1.10 > 203.0.113.80: ICMP echo request, id 2061, seq 1, length 64
IP 10.44.1.10 > 203.0.113.80: ICMP echo request, id 2061, seq 2, length 64`),
      text("The requests arrive, and no answer leaves the server. The server does not know a way to 10.44.1.0/24. A connection always needs a route in both directions. With `ip route add 10.44.1.0/24 via 203.0.113.1` on the server, the ping works."),
      text("This is the most important step in searching for errors. Look on both ends. \"Nothing comes back\" can mean that nothing arrives, or that the answer gets lost."),
      heading("Step 6: the way back on the real internet"),
      text("On the internet, you cannot add routes to foreign servers. And addresses that begin with `10.`, with `192.168.`, or lie between `172.16.` and `172.31.` are private. Millions of homes use the same ones, so nobody on the internet can answer to them."),
      text("Therefore, home routers change the packets. This is called NAT, network address translation. With `nft`, the tool for packet rules, it is one line on the router:"),
      code("NAT for everything that leaves through out0", `
table ip lab {
  chain out {
    type nat hook postrouting priority srcnat;
    oifname "out0" masquerade
  }
}`),
      text("Here is the same first packet of a web request, once before and once behind the router:"),
      code("Only the address of the sender is different", `
inside    IP 10.44.1.10.59792 > 203.0.113.80.80: Flags [S], seq 2178062317
outside   IP 203.0.113.1.59792 > 203.0.113.80.80: Flags [S], seq 2178062317`),
      text("The router keeps a table of all connections. When the answer comes to 203.0.113.1, port 59792, it looks up who asked, writes the old address back, and passes it on. The router does not open a connection of its own. Look at the number after `seq`: it is the same packet. If two machines use the same port number, the router changes one of them."),
      text("In the log of the server stands only `203.0.113.1`. So with IPv4, one address can stand for a whole school. And nobody outside can start a connection to 10.44.1.10, because the table has no entry for it. IPv6 has enough addresses for all machines, and normally does without NAT. There, only the firewall protects you."),
      heading("The usual order when something is broken"),
      steps(
        "`ip -br link`: is the interface up? Is the cable or the radio connected?",
        "`ip -br addr`: is there an address? `169.254.x.x` or only `fe80:` means that no server gave one.",
        "`ip route`: is there a default route? Then ping the router.",
        "`ping 1.1.1.1` or another address outside: does the way work without names?",
        "`getent hosts example.com`: does the translation of names work?",
        "`tcpdump` on both ends, if you still do not know.",
      ),
      text("What you type with `ip` is gone after a restart. The next lesson shows the programs that do this work permanently."),
    ],
    check: {
      question: "The host sends a ping. `tcpdump` on the server shows the requests, but no reply leaves the server. What do you check first?",
      options: ["The cable between host and router", "The default route of the host", "The routes of the server", "The hardware address of the host"],
      answer: 2,
      why: "The packets arrive, so the way there is right. The server does not know where to send the answer, or its own firewall stops it.",
    },
  },
  {
    slug: "inside-firewall-names",
    title: "Firewall, names, and automatic settings",
    summary: "Tell a closed port from a blocked one, write a small and complete firewall, and follow a name on its way to an address.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("In the last lesson, packets found their way. Now we decide which ones may come in. Then we look at the two things that a computer gets from its network without asking you: its address, and the translation of names."),
      heading("Three answers of a port"),
      text("A computer has one address but many services. A port is a number that says which service is meant. A server program listens on its port, and a client connects to it. A test shows three results:"),
      code("Four ports of the same server", `
$ nc -vz -w 3 203.0.113.80 80      succeeded!                      0.1 s
$ nc -vz -w 3 203.0.113.80 83      Connection refused              0.1 s
$ nc -vz -w 3 203.0.113.80 82      Connection refused              0.1 s
$ nc -vz -w 3 203.0.113.80 81      timed out                       3.1 s`),
      list(
        "Port 80: a program is listening.",
        "Port 83: nobody is listening. The kernel of the server says so at once. The machine lives, and the way is right.",
        "Port 82: a rule of the firewall refuses politely. From the outside, this looks the same.",
        "Port 81: a rule throws the packet away without a word. The client waits until it gives up.",
      ),
      text("So `refused` means: ask whether the service runs. `timed out` means: look at firewalls and routes. A silent rule gives less information to strangers, but it makes your own search for errors slow."),
      text("If the service runs and is still refused, look at the address it listens on:"),
      code("Two web servers on one machine", `
$ ss -ltnp
State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 0      5            0.0.0.0:80        0.0.0.0:*    users:(("python3",pid=2672,fd=3))
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("python3",pid=2721,fd=3))`),
      text("`0.0.0.0` means all addresses of this machine. `127.0.0.1` can be reached only from the machine itself. For a database behind a web server on the same machine, this is exactly right."),
      heading("A complete firewall in twelve lines"),
      text("The part of the kernel that filters packets is called nftables, and its tool is `nft`. The older command `iptables` still exists, and on current systems it usually writes into the same nftables. Rules stand in chains, and each chain is attached to a place on the way of a packet: `input` for packets to this machine, `output` for its own, `forward` for those that only pass through."),
      code("/etc/nftables.conf for a web server", `
flush ruleset
table inet guard {
  chain input {
    type filter hook input priority filter; policy drop;
    iif lo accept
    ct state established,related accept
    ct state invalid drop
    meta l4proto { icmp, ipv6-icmp } accept
    tcp dport { 22, 80 } accept
    counter
  }
}`),
      text("Read it line by line:"),
      list(
        "`policy drop`: what no rule allows is thrown away. List what is allowed, and not what is forbidden.",
        "`iif lo`: programs on the same machine may talk to each other.",
        "`ct state established,related`: answers to connections that already exist may come in. The kernel remembers all connections. Without this line, you could not even open a web page.",
        "`ipv6-icmp`: IPv6 needs these messages to find neighbours and routers. If you block them, IPv6 stops working after a short time.",
        "`tcp dport { 22, 80 }`: new connections to SSH and to the web server.",
        "`counter`: counts what is left over and dropped. `nft list ruleset` shows the number.",
      ),
      text("`inet` means that the rules are valid for IPv4 and IPv6. Rules for only one of them are a common gap."),
      text("Check the file with `nft -c -f /etc/nftables.conf` before you load it with `nft -f`. Both commands treat the whole file as one step. If there is a mistake, nothing is changed."),
      note("On a distant machine, you can lock yourself out. Before loading, start a way back: `systemd-run --on-active=5min nft flush ruleset`. If everything works, stop this timer."),
      text("On Ubuntu, `ufw` is a simpler tool for the same rules, and on Fedora it is `firewalld`. Use only one of them on a machine. Docker writes its own rules, too, so a published port of a container can be open although `ufw` seems to block it."),
      heading("The first match wins"),
      code("The second rule is never reached", `
ip saddr 203.0.113.0/24 tcp dport 80 drop      # handle 2
ip saddr 203.0.113.1    tcp dport 80 accept    # handle 3`),
      text("The address in the second rule belongs to the network in the first. The packet is dropped, and nobody reads on. In my test, the request ran into its time limit. The same `accept` in front of the `drop` made it work: `nft insert rule ...` puts a rule at the beginning, `nft add rule` at the end. So write the exceptions first and the general rule after them."),
      heading("Where the address comes from"),
      text("A new computer in a network knows nothing, not even whom to ask. So it calls to everybody. The protocol is DHCP, and the router usually answers:"),
      code("A complete request with a small test client", `
udhcpc: broadcasting discover
udhcpc: broadcasting select for 10.44.1.150, server 10.44.1.1
udhcpc: lease of 10.44.1.150 obtained from 10.44.1.1, lease time 3600`),
      text("The address is only lent, here for an hour. After half of the time, the client normally asks to keep it. Together with the address come the network size, the router, and the servers for names. Two DHCP servers in one network cause errors that come and go, for example when somebody plugs in an old home router."),
      text("In IPv6, the router announces only the network, and the host completes the address itself:"),
      code("The host has made its own global address", `
inet6 fd00:44:1:0:5cdf:55ff:fe8a:7b18/64 scope global dynamic mngtmpaddr proto kernel_ra
default via fe80::38da:19ff:fe03:a7a8 dev h0 proto ra metric 1024 expires 1791sec`),
      text("The second half of this address was made from the hardware address. Many systems use random numbers instead, so that a laptop cannot be recognised in every network."),
      text("Which program does all this? On desktops, it is NetworkManager, with the command `nmcli`. It also chooses between cable and Wi-Fi. For Wi-Fi, another program handles the password and the encryption, usually `wpa_supplicant`. Servers often use `systemd-networkd`. On Ubuntu, both get their settings from Netplan, a file in `/etc/netplan`. `netplan try` switches back by itself if you do not confirm, which is very useful from a distance."),
      heading("From a name to an address"),
      code("What a program does when you give it a name (from strace, shortened)", `
openat("/etc/nsswitch.conf") = 3
openat("/etc/resolv.conf") = 3
openat("/etc/hosts") = 3
connect(3, {sin_port=htons(53), sin_addr=inet_addr("10.44.1.1")}) = 0`),
      text("The C library reads in `nsswitch.conf` where to look. `files` stands for `/etc/hosts`, and `dns` for the servers in `/etc/resolv.conf`. The file `hosts` comes first. I wrote a wrong address for `shop.lab` into it, and the right DNS server was not asked any more. Forgotten lines in `/etc/hosts` are a favourite cause of puzzles."),
      text("On many systems, `/etc/resolv.conf` contains only `nameserver 127.0.0.53`. There, `systemd-resolved` runs on your own machine. It remembers answers and knows which server belongs to which connection, for example to a VPN. `resolvectl status` shows the real servers."),
      text("The tools ask in different ways. `getent hosts name` goes the whole way like a normal program. `dig name` and `host name` ask only a DNS server and ignore `/etc/hosts`. If the two disagree, you have found the place of the error."),
    ],
    check: {
      question: "A connection to port 5432 ends with `Connection refused` at once. What is the most probable cause?",
      options: ["A cable is broken", "The name could not be translated", "Nothing listens on this port at this address", "A firewall throws the packets away silently"],
      answer: 2,
      why: "The quick refusal comes from a living machine. A cable or a silent firewall would lead to a long wait. Look with `ss -ltn` on the server.",
    },
  },
  {
    slug: "inside-network-services",
    title: "What a network service does inside",
    summary: "Speak with a web server by hand, watch a server make a new process for each guest, and check a server for open doors.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The kernel brings bytes from one program to another. What these bytes mean is a matter for the two programs. So a network service is an ordinary process that reads and writes. If you have seen this once, no server is a mystery any more."),
      heading("Talking to a web server by hand"),
      text("The web uses the protocol HTTP. A request is a few lines of text and an empty line at the end."),
      code("The request is typed, the answer comes from the server", `
$ printf 'GET / HTTP/1.1\\r\\nHost: bread.lab\\r\\nConnection: close\\r\\n\\r\\n' | nc -N 127.0.0.1 8000
HTTP/1.0 200 OK
Server: SimpleHTTP/0.6 Python/3.14.4
Content-type: text/html
Content-Length: 21

<h1>Bread today</h1>`),
      text("`nc` opens a connection and passes on what it gets. The first line of the answer has a number: 200 means success, 404 means not found, and numbers from 500 are errors in the server. Then come headers, an empty line, and the page. For the kernel, there is no difference between header and page. Only the programs know that the empty line is the border."),
      text("Pages with `https` are encrypted. There, `openssl s_client -connect example.com:443` opens the connection, and then you can type in the same way. For daily work, use `curl -v`. It marks what it sends with `>` and what it receives with `<`. And it can tell where the time goes:"),
      code("The steps of one request in seconds", `
$ curl -s -o /dev/null -w 'dns %{time_namelookup} connect %{time_connect}
  first byte %{time_starttransfer} total %{time_total}\\n' http://127.0.0.1:8000/
dns 0.000342 connect 0.002358 first byte 0.010760 total 0.011761`),
      text("A long time before `connect` points to the network. A long time between `connect` and `first byte` points to the program."),
      heading("Sockets, and why many guests are possible"),
      text("A program does not touch the network card. It asks the kernel for a socket, an end point with a number like that of an open file. I wrote a small server that asks for a name and greets. Two guests came at the same time:"),
      code("One listener and two connections on the same port", `
$ lsof -nP -iTCP:4200
COMMAND  PID USER FD   TYPE DEVICE SIZE/OFF NODE NAME
python3 5564 root 3u  IPv4  27360      0t0  TCP 127.0.0.1:4200 (LISTEN)
python3 5571 root 4u  IPv4  27361      0t0  TCP 127.0.0.1:4200->127.0.0.1:43742 (ESTABLISHED)
python3 5572 root 4u  IPv4  27368      0t0  TCP 127.0.0.1:4200->127.0.0.1:43746 (ESTABLISHED)`),
      text("All three use port 4200. This works because a connection is known by four values together: both addresses and both ports. The guests have different ports, so the kernel can tell them apart."),
      text("What the server does is visible in its system calls:"),
      code("strace of the server while a third guest arrives (shortened)", `
5564  accept4(3, ...) = 4
5564  clone(...) = 5586
5586  sendto(4, "what is your name? ", 19, ...) = 19
5564  accept4(3 <unfinished ...>
5586  recvfrom(4, "eva\\n", 99, ...) = 4
5586  sendto(4, "hello eva, from process 5586\\n", 29, ...) = 29
5586  +++ exited with 0 +++`),
      steps(
        "Socket 3 only listens. `accept` waits for a guest and returns a new socket, number 4, for this one connection.",
        "The server makes a copy of itself with `clone`. The child 5586 inherits socket 4 and speaks with the guest.",
        "The parent goes back to `accept` at once and waits for the next one.",
      ),
      text("OpenSSH works like this. It is simple and safe, because one crashed child does not disturb the others. But a new process for each connection costs time. Busy servers therefore start some workers in advance, or let one process look after thousands of sockets. nginx does the latter."),
      heading("A socket without a network"),
      text("Two programs on the same machine do not need addresses and ports. They can meet at a file, a so-called Unix domain socket:"),
      code("The first letter s stands for socket", `
$ ls -l /run/dbus/system_bus_socket
srw-rw-rw- 1 root root 0 Dec 24 22:24 /run/dbus/system_bus_socket`),
      text("It behaves like a connection, but nothing passes through the network part of the kernel. It is faster and cannot be reached from the outside. And there are two ways to control access. The rights of the file decide who may connect. And the server can ask the kernel which user is at the other end, without a password. Databases, Docker, and the desktop use this. `ss -xl` lists the listening ones."),
      note("Who may write to `/run/docker.sock` can start a container with full rights, and so is practically root. The rights of such a file are as important as a password."),
      heading("The SSH server as an example"),
      code("Check first, then ask for the values that are really used", `
# sshd -t -f /tmp/test_config
/tmp/test_config: line 2: Bad configuration option: PermitRootLogn
/tmp/test_config: terminating, 1 bad configuration options
# sshd -T | grep -E '^(port|permitroot|passwordauth|x11f)'
port 22
permitrootlogin prohibit-password
passwordauthentication yes
x11forwarding yes`),
      text("`sshd -t` finds mistakes before a restart locks you out. `sshd -T` prints the values after all files have been read. This matters because the main file includes `/etc/ssh/sshd_config.d/*.conf` near its top, and for each key, the first value counts. A line at the end of the main file can be without effect."),
      text("For a server on the internet, three lines in a file there are a good start: `PermitRootLogin no`, `PasswordAuthentication no`, and `AllowGroups`, followed by a group of your choice. Before that, make sure that your key works."),
      text("Each server has host keys of its own. At the first visit, your client stores the public one in `~/.ssh/known_hosts`. If it changes later, ssh refuses:"),
      code("The stored key and the present key do not fit", `
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
The fingerprint for the ED25519 key sent by the remote host is
SHA256:Facuar+mOgZkTxUSSsQG16R89vO7g/bjSlCAo2ScIp8.
Offending ED25519 key in /root/.ssh/known_hosts:1`),
      text("Often the server was just installed again. But it can also be another machine that wants your password. So do not simply delete the line. Compare the fingerprint over another way. On the console of the server, `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` prints it. If you replace a server, move the files `/etc/ssh/ssh_host_*` to the new one, and nobody sees a warning."),
      text("Old guides mention keys of the type DSA. OpenSSH has removed them completely."),
      heading("Looking at your own doors"),
      code("Which services wait, seen from inside and from outside", `
# ss -ltnup
# nmap -n 203.0.113.80`),
      text("The first command shows every program that listens, for TCP and UDP. The second tries the ports from another machine, and so it also tests the firewall. The difference between the two lists is what the firewall protects. Use `nmap` only on machines that are yours or where you have permission. Many operators treat a scan as the beginning of an attack."),
      text("Go through the list line by line and ask three questions:"),
      steps(
        "Do I know this service, and do I need it? If not, switch it off with `systemctl disable --now`.",
        "Must it be reachable from everywhere? If not, bind it to `127.0.0.1` or limit it in the firewall.",
        "Does it get security updates? A server on the internet is tried by strangers every day, without anybody meaning you in person.",
      ),
      text("Services such as Telnet and old FTP send passwords in readable form. Do not use them any more. SSH and its file transfer have replaced both."),
    ],
    check: {
      question: "A server listens on port 443, and 500 clients are connected. How many ports does the server use on its side?",
      options: ["One, because connections are told apart by all four values", "500, one for each client", "501, one for listening and one for each client", "Two, one for each direction"],
      answer: 0,
      why: "Every connection has its own socket, but they all have the same local port. The address and the port of the client make the difference.",
    },
  },
  {
    slug: "inside-moving-files",
    title: "Moving and sharing files between machines",
    summary: "Copy only what has changed, avoid the two dangerous details of rsync, and choose between SSHFS, Samba, and NFS.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("There are two different wishes. You want to copy files to another machine, once or every night. Or you want to work with files that stay on the other machine. For the first there is `rsync`, for the second there are network filesystems."),
      heading("One slash decides"),
      text("`rsync` compares a source and a destination and transfers the difference. The destination can be on the same machine or be reached over SSH, as in `lena@garden.lab:backup/`. Begin with the detail that causes most accidents:"),
      code("The same command with and without a slash at the end of the source", `
$ rsync -a photos  out1     makes  out1/photos/a.txt  out1/photos/may/b.txt
$ rsync -a photos/ out2     makes  out2/a.txt         out2/may/b.txt`),
      text("Without the slash, you mean the directory. With it, you mean its content. The key Tab adds this slash without asking, so look at the line before you press Enter. A slash at the end of the destination changes nothing here."),
      text("`-a` takes directories, links, rights, times, and owners. Without it, you only get the message `skipping directory photos`."),
      heading("First rehearse, then delete"),
      text("By default, rsync removes nothing. For an exact copy, you need `--delete`: what is not in the source is deleted in the destination. If you mix this up with the slash or the wrong directory, your files are gone. The option `-n` only shows what would happen:"),
      code("A rehearsal shows the danger", `
$ rsync -an --delete -i photos/ out3
*deleting   precious
>f+++++++++ a.txt
cL+++++++++ link -> a.txt
cd+++++++++ may/
>f+++++++++ may/b.txt`),
      text("`-i` explains each line. `>f` is a file that is transferred, and `+` means that it is new. After a small change, you would see `>f.st......`, because size and time are different. Make it a habit to run every command with `--delete` first with `-ani`."),
      heading("What rsync does not notice"),
      text("How does it know that a file has changed? It compares only the size and the time of the last change. That is fast, and it is almost always right. Here is the exception:"),
      code("Different content, same size, same time", `
$ cat photos/may/b.txt out2/may/b.txt
XX
YY
$ rsync -ai photos/ out2
$ rsync -aic photos/ out2
>fc........ may/b.txt`),
      text("The normal run finds nothing. With `-c`, both sides calculate a checksum of every file, and the difference appears. This reads all the data, so it takes long. Run it now and then to check a backup, not every night."),
      text("When a large file has changed a little, rsync over a network sends only the changed parts. In a file of 30,000,000 bytes, I changed one single byte. rsync sent 27,481 bytes and built the rest from the old copy. Between two local disks, it copies the whole file, because this is faster there."),
      text("More options for every day:"),
      list(
        "`--exclude=.cache` leaves out everything with this name, at any depth. `--exclude=/may` means only `may` at the top of the transfer.",
        "`-z` compresses. It helps with text on a slow line and costs time on a fast one.",
        "`--bwlimit=2000` limits the speed to about 2,000 KiB per second, so that others can still work.",
        "`--partial` keeps a file that was half transferred when the connection broke.",
      ),
      heading("A backup for each day"),
      code("Unchanged files are shared between the copies", `
$ rsync -a photos/ snap1/
$ echo new >> photos/a.txt
$ rsync -a --link-dest=../snap1 photos/ snap2/
$ ls -i snap1 snap2
snap1:  135651 a.txt   135648 link   135649 may
snap2:  135655 a.txt   135648 link   135654 may`),
      text("`--link-dest` compares with the older copy. What is the same becomes a hard link and needs no new room. `link` has the same inode number in both, `a.txt` was changed and is new. Each directory looks like a complete copy, and you can delete any of them. But since unchanged files exist only once, one damaged block hurts all copies. So keep a second backup on another disk."),
      heading("A directory on another machine"),
      text("With a network filesystem, a distant directory looks like a local one. This is comfortable, but each open file means messages over the network. I read 300 tiny files and one of 30 MB, both on the same test machine:"),
      code("Local and through SSHFS", `
300 small files      1.0 s local     2.9 s SSHFS
one file of 30 MB    0.04 s local    4.4 s SSHFS`),
      text("Here, there was not even a real network in between. Over a distant line, the waiting time of each message is added for each small file. So films and documents are fine on a network filesystem. Source code, databases, and mail directories belong on a local disk."),
      text("SSHFS is the simplest. You need only an SSH account: `sshfs lena@garden.lab:photos ~/far`, and `fusermount3 -u ~/far` to end it. It runs in user space, and the connection is encrypted. It is good for one person and occasional work."),
      heading("Samba: for Windows and mixed networks"),
      text("Windows shares files with the protocol SMB, and the server program for it on Linux is Samba. A share is a section in `/etc/samba/smb.conf`:"),
      code("One directory for two people", `
[global]
   server role = standalone server
   interfaces = lo 10.44.1.0/24
   bind interfaces only = yes
[garden]
   path = /srv/garden
   valid users = lena, omar
   read only = no`),
      text("`testparm` checks the file. Samba needs its own password for each person, because Windows uses another method: `smbpasswd -a lena`. The account must also exist in Linux, and in the end, the normal rights of the files count as well. So there are two gates. If a share opens but writing fails, look at `ls -l` on the server."),
      code("Test it, then mount it", `
$ smbclient //localhost/garden -U lena -c ls
# mount -t cifs //localhost/garden /mnt/g -o credentials=/root/smb.cred,uid=1002`),
      text("Put the name and password into a file that only root can read. On the command line, everybody could see them in the list of processes. `uid=1002` decides who appears as the owner on your side."),
      heading("NFS: between Linux servers"),
      code("The server allows a network, the client mounts", `
server# cat /etc/exports
/srv/share 10.44.1.0/24(rw,sync,no_subtree_check)
server# exportfs -ra
client# mount -t nfs4 server:/srv/share /mnt/n`),
      text("NFS is fast and behaves almost like a local disk. But look at how it handles users. Normally, the client just sends the number of the user, and the server believes it."),
      code("A file of user 1001 with the rights rw-------, read through NFS", `
root$ cat /mnt/n/x
cat: /mnt/n/x: Permission denied
lena$ cat /mnt/n/x
hi`),
      text("root of the client is changed to `nobody`, so it has fewer rights than lena. This is called `root_squash`. But root on the client can become user 1001 at any time. So export only to machines that you trust, in a network that you trust. The numbers of the users must be the same everywhere. For stronger rules, NFS works with Kerberos, a system for proofs of identity, or with TLS on new systems."),
      text("If the server disappears, programs on the client hang in state `D` until it is back. Therefore, do not let the start of a computer depend on it. An automount unit mounts the directory only when somebody opens it. In `/etc/fstab`, the options `noauto,x-systemd.automount` create one. In my test, `systemctl` showed the mount as `inactive`, and one `ls` made it `active`."),
      note("A network drive is not a backup. If you delete a file on it, it is deleted. If a malicious program encrypts your files, it encrypts those as well."),
    ],
    check: {
      question: "`rsync -a --delete photos lena@garden.lab:/srv/web/` was started. What happens to old files directly in `/srv/web/`?",
      options: ["They are all deleted", "They stay, because only `/srv/web/photos` is compared", "They are moved to `photos`", "rsync stops with an error"],
      answer: 1,
      why: "Without a slash after `photos`, the transfer concerns the directory `photos` inside the destination. With `photos/`, everything else in `/srv/web/` would have been deleted.",
    },
  },
  {
    slug: "inside-session",
    title: "Your session: shell files, desktop, printing",
    summary: "Find out which startup file is read when, see what stands behind a window, and follow a page to the printer.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("After the login, your personal part of the system starts. In the terminal, small text files decide how it behaves. On the screen, several programs work together, although it looks like one. When something is wrong there, it helps to know the parts."),
      heading("Which file is read?"),
      text("Bash has a rule that few people know by heart. So I put a line with `echo` at the beginning of each file, on Ubuntu, and started Bash in different ways:"),
      code("Every file reports when it is read", `
login and interactive (bash -l -i):  /etc/profile, /etc/bash.bashrc, .profile, .bashrc
login, not interactive (bash -l):    /etc/profile, .profile, .bashrc
new terminal window (bash -i):       /etc/bash.bashrc, .bashrc
script (bash script.sh):             nothing
command over ssh (ssh host true):    /etc/bash.bashrc, .bashrc`),
      text("Two questions decide:"),
      list(
        "Is it a login shell? That is the first shell after a login on the console or over SSH. It reads `/etc/profile` and one file of yours.",
        "Is it interactive? That means that you type into it. Then it reads `.bashrc`.",
      ),
      text("Why does the login shell on Ubuntu read `.bashrc`, too? Because the supplied `.profile` contains a line that calls it. Of the names `.bash_profile`, `.bash_login` and `.profile`, Bash takes only the first one that exists. When I added a `.bash_profile`, `.profile` was no longer read, and `.bashrc` neither. Some installation programs create such a file, and suddenly half of your settings are gone."),
      text("The division that follows from this:"),
      list(
        "Variables that every program should get, such as `PATH`, go into `.profile`, with `export`.",
        "Things for typing, such as aliases, functions, and the prompt, go into `.bashrc`.",
      ),
      text("After a change in `.profile`, you must log in again. A new window is not enough, because it inherits from the old session."),
      heading("Three typical accidents"),
      text("A line that prints something. My `echo` in `.bashrc` broke all file transfers to this account:"),
      code("One harmless line of text and its effect", `
$ rsync -a notes.txt test1@127.0.0.1:
protocol version mismatch -- is your shell clean?
$ scp notes.txt test1@127.0.0.1:
scp: Received message too long 1529832820
scp: Ensure the remote shell produces no output for non-interactive sessions.`),
      text("Both programs start a shell on the other side and expect only their own data. That is why the `.bashrc` of Ubuntu ends early when the shell is not interactive. Write your lines below this test."),
      text("A dot in the `PATH`. With `.` in front, the shell first looks into the present directory. I put a file named `ls` into a download directory, and typing `ls` started this file. Start your own programs with `./name` instead."),
      text("An alias where a function is needed. An alias only replaces the beginning of a line, and it does not exist in scripts. A function can use its arguments:"),
      code("Go up several directories: up 2", `
up() { cd "$(printf '../%.0s' $(seq "\${1:-1}"))"; }`),
      text("If you prepare files for others, test them with a fresh account and with all ways of logging in. Keep them short, and write a comment for each line. The files in `/etc/skel` are copied into every new home directory."),
      heading("What is behind a window"),
      text("A screen shows what lies in a certain part of memory. Several programs want to draw there. Somebody must decide who is in front."),
      text("For more than thirty years, the X server did this. Programs sent it their wishes, and it drew them. X lets every program see all keys and all windows. That was fine in a university of the 1980s, and it is a problem today."),
      text("The present way is called Wayland. Each program draws its window into a piece of memory of its own. A program named compositor puts the pictures together and sends every key only to the window that has the focus. In GNOME, this program is called `gnome-shell`, in KDE Plasma `kwin_wayland`. Ubuntu 26.04 offers only Wayland for its GNOME desktop. Old programs for X still run, because an X server named Xwayland runs as a guest inside the compositor."),
      text("Which one do you have? `echo $XDG_SESSION_TYPE` answers `wayland` or `x11`. Under Wayland, the variable `WAYLAND_DISPLAY` names a socket in `/run/user/1000`. The connection between program and screen is a Unix socket, as you know it from services:"),
      code("The compositor of a test session, and a wrong address", `
# ss -xlp | grep wayland
u_str LISTEN 0  128  /run/user/0/wayland-7  35337  * 0  users:(("weston",pid=8464,fd=12))
$ WAYLAND_DISPLAY=wayland-9 wayland-info
failed to create display: No such file or directory`),
      text("If a program says `cannot open display`, it does not know the socket or may not use it. This is typical for graphical programs started with `sudo`, from cron, or over SSH. Under X, the variable is `DISPLAY`. Never set one of the two in a startup file. The session does it, and a fixed value is wrong the next time."),
      text("`libinput debug-events`, started as root, shows whether a key or a mouse reaches the system at all. If it appears there, the kernel and the cable are fine, and you must search in the desktop."),
      heading("The messenger between programs"),
      text("You plug in a USB disk, and a window opens. The kernel knows nothing about windows. A service sees the new device and sends a message over D-Bus, a kind of central exchange for messages. There are two of them. One is for the system, and each session has one of its own. The desktop listens and reacts."),
      code("A message on the system bus when a service has done its work", `
$ dbus-monitor --system "member='JobRemoved'"
signal ... interface=org.freedesktop.systemd1.Manager; member=JobRemoved
   string "bell.service"
   string "done"
$ busctl get-property org.freedesktop.systemd1 /org/freedesktop/systemd1 \\
    org.freedesktop.systemd1.Manager Version
s "259.9-0ubuntu0.1"`),
      text("`systemctl`, `timedatectl` and the settings of the desktop are only different faces of such messages. `busctl list` shows who is connected."),
      heading("A page on its way to the printer"),
      text("The print system is CUPS. An application gives it a document, today mostly as PDF. CUPS puts it into a queue, converts it into a form that the printer understands, and sends it. Modern printers in the network speak a common protocol, IPP, and describe themselves. So no driver is necessary any more, and the old driver files (PPD) are on their way out."),
      code("A queue for a network printer, a stop, and the waiting job", `
# lpadmin -p porch -E -v ipp://localhost:8631/ipp/print -m everywhere
$ lp -d porch page.txt
request id is porch-1 (1 file(s))
# cupsdisable porch
$ lp -d porch page.txt; lpstat -o
porch-2                 root              1024   Thu Dec 24 23:28:30 2026`),
      text("The printer here was a test program, and it received a PDF file. `-m everywhere` means: ask the printer what it can do. The most common trouble is a queue that stopped after a paper jam. `lpstat -p` shows `Paused` or `disabled`, and `cupsenable porch` starts it again. `cancel porch-2` removes a job. The state is also visible in the browser under `http://localhost:631`. The log is in `/var/log/cups`."),
      text("CUPS listens only on your own machine at first. Do not open its port to the internet."),
    ],
    check: {
      question: "You log in over SSH, and your aliases are missing. In a terminal window on the same machine they exist. What is the probable reason?",
      options: ["SSH does not allow aliases", "The aliases belong into `/etc/passwd`", "A `.bash_profile` exists and does not read `.bashrc`", "`.bashrc` is read only on the first day"],
      answer: 2,
      why: "An SSH login starts a login shell. It takes only the first of its three files. If this is `.bash_profile` without a call of `.bashrc`, the aliases are missing.",
    },
  },
  {
    slug: "inside-from-c-to-program",
    title: "From C text to a running program",
    summary: "Turn two small text files into a program, see what a library is, and repair the error message about a missing `.so` file.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Most tools on a Linux system are written in C or in a similar language. You need not be a programmer to use this lesson. But if you have seen once how a program is made, you understand many error messages at installation and start. On Ubuntu, the package `build-essential` contains the tools."),
      heading("Two files and three steps"),
      text("Our program calculates how many jars are needed for some kilos of fruit. The calculation lives in a file of its own."),
      code("jam.h, jam.c and main.c", `
/* jam.h */
int jars(int kilos);

/* jam.c */
#include "jam.h"
int jars(int kilos) { return kilos * 3; }

/* main.c */
#include <stdio.h>
#include "jam.h"
#define KILOS 5
int main(void) { printf("%d jars\\n", jars(KILOS)); return 0; }`),
      text("Step 1: the preprocessor. It works on the lines with `#` and knows nothing about C. It copies the text of the header files into the file and replaces `KILOS`. `gcc -E main.c` shows the result: my file of four lines became 844 lines long, and the last one contains `jars(5)`. A header such as `jam.h` contains no work. It only announces: there is a function `jars`, it takes a whole number and returns one."),
      text("Step 2: the compiler translates each file into machine code. `gcc -c main.c` makes the object file `main.o`. It cannot run yet, because something is missing:"),
      code("What an object file offers (T) and what it needs (U, undefined)", `
$ nm main.o
                 U jars
0000000000000000 T main
                 U printf
$ nm jam.o
0000000000000000 T jars`),
      text("Step 3: the linker joins the object files and connects each name with its place. `gcc -o jam main.o jam.o` calls it, and `./jam` prints `15 jars`. If you forget a file, the linker complains and not the compiler:"),
      code("A message of the linker", `
/usr/bin/x86_64-linux-gnu-ld.bfd: main.o: in function \`main':
main.c:(.text+0xe): undefined reference to \`jars'
collect2: error: ld returned 1 exit status`),
      text("So you can tell from the text which step has failed:"),
      list(
        "`pears.h: No such file or directory`: the preprocessor did not find a header. The development package is missing, or a directory with `-I`.",
        "`'PEOPLE' undeclared` or `implicit declaration of function`: the compiler does not know a name. Usually an `#include` line is missing. Since GCC 14, the second one is an error and no longer only a warning. That is why old source code sometimes fails today.",
        "`undefined reference`: the linker is missing an object file or a library.",
        "`cannot find -lfruit`: the linker did not find a library. Perhaps `-L` with its directory is missing.",
      ),
      text("Always read the first message. The later ones are often only results of it."),
      heading("Libraries: copied in or fetched at the start"),
      text("A library is a collection of finished functions. There are two kinds."),
      text("A static library, such as `libjam.a`, is a bundle of object files. The linker copies what it needs into the program. After that, the program does not depend on the library any more."),
      text("A shared library, such as `libjam.so.1`, stays a file of its own. The program only notes the name. At each start, a helper called the dynamic linker looks for the file and loads it."),
      text("Then I changed the calculation from `* 3` to `* 4` and built only the shared library again:"),
      code("Two programs that were not built again", `
$ ./jam_r      # uses the shared library
20 jars
$ ./jam_a      # has a copy inside
15 jars`),
      text("This is the great advantage of shared libraries. A correction of a security hole reaches all programs at once. And the code lies in memory only once, even if a hundred programs use it. The price is that a program does not start if the file is missing or does not fit."),
      text("Size shows the difference as well: my program needed 16 KB with the shared C library and 817 KB with everything copied in. Some languages, such as Go, put everything into one file by default. Such a program is easy to copy, but it must be built again for each correction in a library."),
      text("In the call of the linker, the order counts: `gcc main.o -ljam` works, `gcc -ljam main.o` failed in my test with an undefined reference. The linker takes from a static library only what was already missing at that moment. `-ljam` stands for a file named `libjam.so` or `libjam.a`."),
      heading("The most famous start error"),
      code("The program exists, but a part of it is missing", `
$ ./jam_so
./jam_so: error while loading shared libraries: libjam.so.1: cannot open shared object file: ...
$ ldd jam_so
	libjam.so.1 => not found
	libc.so.6 => /usr/lib/x86_64-linux-gnu/libc.so.6`),
      text("`ldd` lists what is needed and where it was found. Use it only for programs that you trust, because in some cases it starts the program. For strange files, `readelf -d file | grep NEEDED` is safe."),
      text("The dynamic linker looks in this order:"),
      steps(
        "In the directories of the variable `LD_LIBRARY_PATH`.",
        "In the directories written into the program itself, called RUNPATH.",
        "In a list of all known libraries, `/etc/ld.so.cache`.",
        "In `/lib` and `/usr/lib`.",
      ),
      text("From this follow the ways to repair it:"),
      list(
        "Usually, install the missing package. `apt-file search libjam.so.1` finds its name.",
        "For a library of your own in `/usr/local/lib`, run `ldconfig` as root. It builds the list again. Most people forget this after an installation by hand.",
        "For a program with its own directory, give the path at build time: `-Wl,-rpath,'$ORIGIN/lib'`. `$ORIGIN` is the place of the program, so you can move the whole directory.",
        "`LD_LIBRARY_PATH=lib ./jam_so` is good for one test. Never set it in a startup file. It counts for all programs, and one of them will load a wrong library.",
      ),
      text("A related message is `symbol lookup error: undefined symbol: jars`. The library was found, but it does not contain the function. So it is a different version. `LD_DEBUG=libs ./jam_r` prints every place where the dynamic linker looks."),
      heading("The number after .so"),
      text("The `1` in `libjam.so.1` is a promise. As long as the number is the same, old programs run with new versions of the library. If the authors change something so that old programs would break, they count up. Then `libjam.so.1` and `libjam.so.2` can live side by side."),
      text("Never create a link from one number to another to make a program start. Often it starts, and then calculates nonsense or crashes later."),
      heading("After an update"),
      text("A program that is running keeps its old library, although the update has replaced the file:"),
      code("Processes that still use a deleted file", `
# lsof | grep -E 'DEL.*libcrypto'
systemd       1   root DEL  REG  253,2   15148 /usr/lib/x86_64-linux-gnu/libcrypto.so.3
sshd        399   root DEL  REG  253,2   15148 /usr/lib/x86_64-linux-gnu/libcrypto.so.3`),
      text("The security hole is closed on the disk but still open in the running `sshd`. Restart these services, or the machine. On Ubuntu, `needrestart` does this check after each update."),
    ],
    check: {
      question: "A program was built without errors. At the start it says `libfruit.so.2: cannot open shared object file`. What do you do first?",
      options: ["Install a compiler", "Build the program again with `-c`", "Look with `ldd` and install the package that contains the library", "Create a link from `libfruit.so.1` to this name"],
      answer: 2,
      why: "The linker had the library at build time, but the dynamic linker does not find it at the start. `ldd` shows all missing files at once.",
    },
  },
  {
    slug: "inside-build-from-source",
    title: "make, source packages, and patches",
    summary: "Read a Makefile, build a real package into your own directory, find the true error in a long output, and apply a patch.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Normally, you install finished packages. Sometimes that is not enough: you need a newer version, an option that the package does not have, or a correction that exists only as source code. The steps are nearly always the same."),
      heading("make: only what is necessary"),
      text("A larger program has hundreds of source files. After one change, you do not want to translate all of them again. `make` reads the file `Makefile`. In it stands what is made from what, and how."),
      code("A complete Makefile", `
CFLAGS = -Wall -O2
OBJS = main.o leaves.o
tea: $(OBJS)
	$(CC) -o $@ $(OBJS)
clean:
	rm -f tea $(OBJS)`),
      text("A rule has a target, a colon, and the files on which it depends. Below, after a tab, stand the commands. `$(OBJS)` inserts the variable, and `$@` means the target. For `main.o` there is no rule, because `make` knows by itself how a `.o` is made from a `.c`."),
      code("Two runs", `
$ make
cc -Wall -O2   -c -o main.o main.c
cc -Wall -O2   -c -o leaves.o leaves.c
cc -o tea main.o leaves.o
$ make
make: 'tea' is up to date.`),
      text("`make` compares only times. If a file on the right side of the colon is newer than the target, the target is built again. This is simple, and it has a gap. I changed a number in the header `cups.h`:"),
      code("make does not know the header", `
$ sed -i 's/CUPS 4/CUPS 6/' cups.h; make; ./tea
make: 'tea' is up to date.
8 spoons`),
      text("The result is wrong, without a warning. Nothing in the Makefile says that the object files depend on `cups.h`. After adding the line `main.o leaves.o: cups.h`, both were built again, and the program printed `12 spoons`. `gcc -MM main.c` prints such lines for you. If a build behaves in a strange way, `make clean` and a new start are a good first test."),
      text("Useful options:"),
      list(
        "`make -n` prints the commands and runs none.",
        "`make -j8` works on up to eight targets at once.",
        "`make CFLAGS=-O0` replaces a variable for this run.",
      ),
      text("Two messages come up often. `missing separator` means that there are spaces instead of a tab at the beginning of a line. `No rule to make target` means that a file is missing or a name is misspelled."),
      heading("A real package in five steps"),
      text("I took the small package `hello` from the source packages of Ubuntu. First, look inside before you unpack:"),
      code("Everything should be in one directory", `
$ tar tf hello_2.10.orig.tar.gz | head -3
hello-2.10/
hello-2.10/COPYING
hello-2.10/tests/
$ tar xf hello_2.10.orig.tar.gz; cd hello-2.10; ls
... INSTALL Makefile.in NEWS README configure configure.ac src tests ...`),
      text("If the names have no common directory, unpack in an empty one. Names that begin with `/` or contain `..` do not belong in a source package. Do not use it. Download only from the site of the project, and check the signature or the checksum if there is one. Building means that you run foreign programs with your rights."),
      code("Configure, build, test, install", `
$ ./configure --prefix="$HOME/.local"
$ make -j2
$ ./hello
Hello, world!
$ make check
# TOTAL: 5
# PASS:  5
$ make -n install | less
$ make install`),
      steps(
        "`configure` examines your system and writes a Makefile that fits. Read `README` and `./configure --help` first, because options are explained there.",
        "`make` builds, still without touching the system.",
        "`make check` runs the tests of the authors, if there are any.",
        "`make -n install` shows where files would go.",
        "`make install` copies them. Only this step may need root, and with a directory of your own not even this one. Never do the other steps as root.",
      ),
      text("Without `--prefix`, the target is `/usr/local`. The package manager leaves this place alone, so nothing is overwritten. For larger programs, a directory for each is better, for example `/opt/hello-2.10`. You can delete it as a whole later. If you did not keep the source directory, there is no `make uninstall`."),
      text("Other packages use other tools with the same idea: `cmake -B build && cmake --build build`, or `meson setup build && ninja -C build`. Python, Rust and others have tools of their own."),
      heading("Finding the true error"),
      text("`configure` stops with a message that explains nothing:"),
      code("The short message, and the reason in config.log", `
$ ../hello-2.10/configure CPPFLAGS=Iinclude
configure: error: C compiler cannot create executables
See \`config.log' for more details
$ grep -n -A1 'conftest.c' config.log | head -2
95:configure:4036: gcc  Iinclude  conftest.c  >&5
96:/usr/bin/x86_64-linux-gnu-ld.bfd: cannot find Iinclude: No such file or directory`),
      text("The compiler was fine. The minus sign in front of `I` was missing. `config.log` contains every small test with its command. The end is full of variables, so search backwards for the word `error`."),
      text("With `make`, the last lines only report that something went wrong:"),
      code("Read from the bottom up to the first complaint", `
src/oven.c:12:10: fatal error: heat.h: No such file or directory
make[3]: *** [Makefile:88: oven.o] Error 1
make[2]: *** [Makefile:41: all] Error 2
make: *** [Makefile:20: all-recursive] Error 2`),
      text("This is a typical picture and not a run of mine. `make` often calls itself in directories below, and the number in brackets is the depth. The deepest one is nearest to the cause, and the line above it is the cause: a header is missing. With `-j`, the output of several jobs is mixed. Then repeat the build without it."),
      text("Headers are in separate packages, named `-dev` on Debian and Ubuntu and `-devel` on Fedora. `apt-file search /heat.h` finds the package. Many libraries bring a small file for `pkg-config`, which knows the right options:"),
      code("The library zlib describes itself", `
$ pkg-config --cflags --libs zlib
-lz
$ pkg-config --libs fruit
Package fruit was not found in the pkg-config search path.`),
      text("If you have the library in an unusual place, name the directory with its `.pc` files in `PKG_CONFIG_PATH`."),
      heading("A patch"),
      text("A patch is a text with the differences between two versions:"),
      code("pot.patch", `
--- tea/src/leaves.c	2026-12-24 23:35:37 +0000
+++ tea-new/src/leaves.c	2026-12-24 23:35:38 +0000
@@ -1,2 +1,2 @@
 #include "cups.h"
-int leaves(int cups) { return cups * 2; }
+int leaves(int cups) { return cups * 2 + 1; }`),
      text("Minus lines go away, plus lines are new, and the others help to find the place. `diff -u old new` creates such a text, and so does `git diff`."),
      code("First rehearse, then apply", `
$ cd tea
$ patch --dry-run -p1 < ../pot.patch
checking file src/leaves.c
$ patch -p1 < ../pot.patch
patching file src/leaves.c`),
      text("`-p1` removes the first part of the path, here `tea/`. If `patch` asks `File to patch:`, you are in the wrong directory, or the number is wrong. `patch -R` takes the change back. If the source is a different version, you may see `Hunk #1 FAILED`. The part that did not fit is then in a file ending in `.rej`, and you must insert it by hand."),
      note("What you install yourself, nobody updates for you. For everything that is open to the network, prefer the package of your distribution. If you build it yourself, subscribe to the news of the project, and write down how you built it."),
    ],
    check: {
      question: "You changed a header file, and `make` says that everything is up to date. What is the reason?",
      options: ["The header has a typing error", "`make` compares the content, and the change was too small", "The Makefile does not say that the object files depend on the header", "Headers are never translated, so a change has no effect"],
      answer: 2,
      why: "`make` knows only the dependencies that are written down or built in. It compares times, and nobody told it about this file.",
    },
  },
  {
    slug: "inside-machines-and-containers",
    title: "Virtual machines, and a container by hand",
    summary: "Look at a machine from inside a virtual machine, build a container from five kernel features, and decide which kind of separation you need.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Virtual means here: something looks like its own machine, disk or network, but shares the real one with others. There are three levels. A virtual machine pretends to be hardware. A container pretends to be a system of its own on the same kernel. A runtime environment only separates the libraries of one program."),
      heading("A machine inside a machine"),
      text("The program that runs virtual machines is the hypervisor. The real machine is the host, and the pretended one is the guest. The guest has its own kernel, which believes that it alone controls the hardware."),
      text("Traditionally, two types are named. Type 1 runs directly on the hardware, such as Xen. Type 2 is a program on a normal system, such as VirtualBox. Linux does not fit well into this picture. Its module KVM turns the kernel itself into a hypervisor, and a normal program such as QEMU supplies the pretended devices. The large cloud provider AWS, for example, uses a small hypervisor based on KVM for its newer machines."),
      text("How can the kernel of a guest run, if it may not really control the hardware? Most instructions are harmless and run directly on the processor, at full speed. The few dangerous ones interrupt the guest, and the hypervisor does something suitable in its place. Modern processors have a special mode for this. It is called VT-x at Intel and AMD-V at AMD. On the host, you see `vmx` or `svm` in `/proc/cpuinfo`, and KVM offers the device `/dev/kvm`. If both are missing, this help is often switched off in the firmware. Then every instruction must be imitated, and that is many times slower."),
      text("A guest can find out where it is:"),
      code("Inside my laboratory machine", `
# systemd-detect-virt
qemu
# lsblk -d -o NAME,TRAN,SIZE
NAME TRAN    SIZE
sr0  sata   1024M
vda  virtio  5.1G
vdb  virtio  300M`),
      text("`qemu` without `kvm` tells me that this guest is imitated completely. The disks are called `vda` and not `sda`. This is `virtio`: the guest knows that it is a guest, and its driver hands whole requests to the host. That is much faster than imitating a real disk controller step by step. This approach is called paravirtualization. For you, it changes only names. Partitions and filesystems work as always."),
      text("The price of a virtual machine is a complete system. It must be started, needs memory for its own kernel, and wants updates like any other machine."),
      heading("A container is a process with a limited view"),
      text("Now we build a container without a container program. We need a directory with the files of a small system. BusyBox is one file that contains many commands and needs no library. So a few links are enough."),
      code("A root directory made of layers (as root, in a virtual machine)", `
# mkdir -p /box/low/bin /box/low/proc /box/up /box/work /box/m
# cp /usr/bin/busybox /box/low/bin/
# for c in sh ls ps ip hostname mount ping; do ln -s busybox /box/low/bin/$c; done
# mount -t overlay overlay \\
    -o lowerdir=/box/low,upperdir=/box/up,workdir=/box/work /box/m`),
      text("The overlay filesystem lays directories on top of each other. The lower one is the image and is never changed. All changes go to the upper one. `workdir` is a place for the kernel to prepare them."),
      text("Then we start a shell in new namespaces. A namespace is a view of one kind of thing: processes, host name, network, mounts."),
      code("One command, five new views, and another root directory", `
# unshare --mount --uts --ipc --net --pid --fork --root=/box/m /bin/sh
/ # hostname crate
/ # mount -t proc proc /proc
/ # ps
PID   USER     COMMAND
    1 0        /bin/sh
    4 0        ps
/ # ip addr
1: lo: <LOOPBACK> mtu 65536 qdisc noop qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
/ # echo hello > /note`),
      text("The shell is process 1. It sees two processes, another host name, and a network with nothing but a loopback that is switched off. `--uts` stands for the host name, and `--ipc` for shared memory. On the host, the same shell is an ordinary process with number 21097. There, you see which namespaces it has:"),
      code("Seen from the host, shortened", `
# lsns -p 21097
        NS TYPE   NPROCS   PID USER COMMAND
4026531835 cgroup    134     1 root /sbin/init
4026531837 user      134     1 root /sbin/init
4026532619 mnt         3 21095 root unshare --mount --uts --ipc ...
4026532620 uts         3 21095 root unshare --mount --uts --ipc ...
4026532622 pid         2 21097 root /bin/sh
4026532623 net         3 21095 root unshare --mount --uts --ipc ...
# ls /box/up
note`),
      text("The first two lines belong to `init`, so these views are shared with the host. Our container has no limits yet and no users of its own. The first is a matter of a control group, as in the lesson about cgroups. The file `note` lies in the upper directory. If you delete a file of the image, the lower layer stays complete, and in the upper one appears a marker that hides it:"),
      code("After rm /box/m/inside.sh, a file of the lower layer", `
# ls -l /box/up
c--------- 2 root root 0, 0 Dec 24 23:39 inside.sh`),
      text("So deleting in an upper layer frees no space. This is why a later line in a Dockerfile cannot make an image smaller."),
      text("`chroot`, the old way, changes only the root directory. It was never a wall against root."),
      heading("A cable into the container"),
      text("A new network namespace is empty. A virtual cable, called veth, has two ends. We leave one on the host and push the other through the wall."),
      code("On the host", `
# ip link add veth0 type veth peer name ceth
# ip link set ceth netns 21097
# ip addr add 10.77.0.1/24 dev veth0; ip link set veth0 up
# nsenter -t 21097 -n sh -c 'ip addr add 10.77.0.2/24 dev ceth; ip link set ceth up'
# ping -c1 10.77.0.2 | tail -2
1 packets transmitted, 1 received, 0% packet loss, time 0ms`),
      text("`nsenter` runs a command of the host in the namespaces of another process, here only in that of the network. This is a useful tool: you can examine a container that contains no tools itself."),
      text("With several containers, their host ends are plugged into a bridge, a switch made of software. Address translation, as in the lesson about firewalls, opens the way to the outside. Container programs build exactly this. When the last process of the namespace ended, the cable disappeared by itself."),
      heading("Process 1 has duties"),
      text("A normal program becomes process 1 in the container, and it is not prepared for this. Two effects surprise people:"),
      code("A sleep as process 1 of a PID namespace, seen from the host", `
# kill -TERM 21243; ps -o pid,stat,args -p 21243
    PID STAT COMMAND
  21243 S    sleep 40`),
      text("The kernel protects process 1: a signal that it does not handle itself has no effect. Therefore some containers need ten seconds to stop, until the container program sends `KILL`. `KILL` from the host always works."),
      text("Second, process 1 inherits all orphans, which are processes whose parent has ended. It must collect their results. If it does not, dead entries remain:"),
      code("A process 1 that never collects", `
  21234   21232 S    python3 -c import os,time ...
  21236   21234 Z    [python3] <defunct>`),
      text("The remedy is a tiny init as process 1. With Docker and Podman, the option `--init` adds it. For several services in one container, use a real process manager, or better, several containers."),
      heading("Without root"),
      text("With a user namespace, a normal user can build a container. The user is root inside and nobody special outside."),
      code("As the user ubuntu, number 1000", `
$ unshare --user --map-root-user --mount --pid --fork sh
# cat /proc/self/uid_map
         0       1000          1
# touch /etc/x
touch: cannot touch '/etc/x': Permission denied
# mount -t tmpfs t /mnt && echo mount ok
mount ok`),
      text("The line in `uid_map` reads: number 0 inside is number 1000 outside, for a length of 1. So \"root\" may mount something in its own view, but it cannot change a file of the real root. For more numbers, `/etc/subuid` reserves a range for each user. Rootless containers use this. For their network, a helper program is needed, because a normal user may not plug a cable into the host. In Podman, this has been `pasta` since version 5."),
      text("Some distributions restrict user namespaces for normal programs, because they give attackers access to more parts of the kernel. If you see `Operation not permitted`, this is the likely reason."),
      heading("Which separation for what"),
      list(
        "A virtual machine: another kernel or another operating system, code of strangers, or experiments with disks and booting.",
        "An application container (Docker, Podman): one service with its libraries, built the same way everywhere, and started in a moment.",
        "A system container (LXC, or Incus, which manages them): a whole Linux with its own init, but without its own kernel. It is treated like a small machine.",
        "A runtime environment: only the libraries of one program. `python3 -m venv pears` creates a directory with its own place for packages. The file `pears/bin/python` is a link to the Python of the system, and nothing is walled off.",
      ),
      text("Containers do not remove work, they move it. Somebody must still update the host. The libraries inside age as well, and they get updates only when the image is built again. Fix the version of the base image, because `latest` can be something else tomorrow. Store data and logs outside. And limit resources: a hundred containers still share one kernel and one disk."),
    ],
    check: {
      question: "You start `uname -r` on the host, in a container and in a virtual machine. What do you expect?",
      options: ["Three different versions", "The same version three times", "Host and virtual machine are the same, the container differs", "Host and container are the same, the virtual machine may differ"],
      answer: 3,
      why: "A container uses the kernel of the host. Only the virtual machine starts its own.",
    },
  },
];
