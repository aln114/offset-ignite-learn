import type { ExerciseSet } from "../types";

export const linuxInside: ExerciseSet = {
  "inside-kernel-and-programs": [
    {
      task: "Run `strace -e trace=chdir bash -c 'cd /tmp'`. What do you see, and what does it prove?",
      answer: "One line, `chdir(\"/tmp\") = 0`, and no new program. The shell itself asked the kernel to change its directory. The 0 means success.",
    },
    {
      task: "A friend wants to write a program `goto` that jumps to a project directory. Why will it not work, and what would?",
      answer: "The program would change only its own directory and end. A shell function or an alias works, because it runs inside the shell.",
    },
    {
      task: "Compare `strace -c true` with `strace -c ls /`. Which calls does `ls` add, and what are they for?",
      answer: "Among others, `getdents64`, which reads the names in a directory, and `write`, which prints them. The loading part at the beginning is nearly the same in both.",
    },
  ],
  "inside-messages-and-places": [
    {
      task: "You find `Operation not permitted` and `Permission denied` in the same log. Which one could be solved by changing the rights of a file?",
      answer: "`Permission denied`. The other one means that the action is reserved, so the program needs another user or a special right, or should not do this at all.",
    },
    {
      task: "A service writes its process number to `/run/bakery/pid`. It works until the machine is restarted. Why?",
      answer: "`/run` lies in memory and is empty after each start. The directory that you made by hand is gone. Let the unit file create it with `RuntimeDirectory=bakery`.",
    },
    {
      task: "Write a rule that lets `lena` read the logs of the service `oven` as administrator, without a password, and nothing else.",
      answer: "The options are part of the rule, so only this exact call is allowed. `--no-pager` matters, because a pager can start a shell with root's rights.",
      code: `
lena ALL = (root) NOPASSWD: /usr/bin/journalctl -u oven --no-pager`,
    },
  ],
  "inside-devices": [
    {
      task: "A disk has the value 1048576 in `/sys/block/sdb/size`. How large is it?",
      answer: "1,048,576 times 512 bytes, which is 536,870,912 bytes, or 512 MiB.",
    },
    {
      task: "Write the `dd` command that saves the first 1 MiB of `/dev/sdb` into the file `start.img`, and the one that prints bytes 100 to 109 of a file `f`.",
      answer: "`dd if=/dev/sdb of=start.img bs=1M count=1` and `dd if=f bs=1 skip=100 count=10 status=none`. The first byte has number 0.",
    },
    {
      task: "You connect a small board, and `screen /dev/ttyACM0` says permission denied. What do you check?",
      answer: "`ls -l /dev/ttyACM0` shows the group, often `dialout`. Add yourself with `sudo usermod -aG dialout $USER`, then log out and in again.",
    },
  ],
  "inside-udev": [
    {
      task: "A copied disk and its original are in the same machine. Which names in `/dev/disk` are in danger of being equal, and which not?",
      answer: "`by-uuid` and `by-label`, and with a full copy also `by-partuuid` and `by-partlabel`, because all of them are stored on the disk. `by-id` and `by-path` differ.",
    },
    {
      task: "Write a rule that gives a USB serial adapter with the serial number A50285BI the name `/dev/scale`.",
      answer: "The serial number belongs to the USB device above the port, so `ATTRS` is needed.",
      code: `
SUBSYSTEM=="tty", ATTRS{serial}=="A50285BI", SYMLINK+="scale"`,
    },
    {
      task: "Two of your rules set `MODE` for the same device, one in `50-a.rules`, one in `90-b.rules`. Which wins?",
      answer: "The later one, `90-b.rules`, because `=` overwrites. If the first one had written `MODE:=\"0600\"`, it would win.",
    },
  ],
  "inside-partitions-and-mounts": [
    {
      task: "`fdisk -l` shows a partition from sector 2048 to 4196351. How large is it?",
      answer: "4,196,351 minus 2,048 plus 1 is 4,194,304 sectors. Times 512 bytes, this is 2 GiB.",
    },
    {
      task: "`/sys/block/sdc/sdc1/start` contains 63. Is this good?",
      answer: "No. 63 is not divisible by 8, so the partition does not begin at a 4 KiB border. This comes from very old tools. Small writes are slower than necessary.",
    },
    {
      task: "Write an fstab line for a FAT stick with the number 4478-02C4 that user 1000 may use, that starts no programs, and that is only mounted on request.",
      answer: "`uid=1000` gives the files an owner, and `noauto` waits for the command `mount /media/stick`.",
      code: `
UUID=4478-02C4 /media/stick vfat noauto,user,noexec,uid=1000 0 0`,
    },
  ],
  "inside-a-filesystem": [
    {
      task: "Create three names for one file and a directory with two directories in it. Predict every link count, then check with `stat -c '%h %n' *`.",
      answer: "The file shows 3 under each of its names. The directory shows 4: its name, its `.`, and two times `..`.",
    },
    {
      task: "A service has deleted its own log of 12 GB, and the disk is full. The service must not stop today. What do you do?",
      answer: "Find the process and the descriptor with `lsof +L1`, then empty the file with `: > /proc/PID/fd/NUMBER`. Later, set up log rotation.",
    },
    {
      task: "Why does `mv big.iso /srv/docs/` take a moment within one filesystem and minutes to another one?",
      answer: "Within one, only a name moves from one list to another, and the inode stays. Another filesystem has its own inodes, so all content must be copied and the original removed.",
    },
  ],
  "inside-lvm": [
    {
      task: "A group has extents of 4 MiB. You ask for a volume of 10 MiB. What do you get?",
      answer: "12 MiB, three extents. LVM rounds up and says so.",
    },
    {
      task: "`dmsetup table` prints `0 409600 linear 8:17 2048` for a volume. How large is it, and on which device does it lie?",
      answer: "409,600 times 512 bytes is 200 MiB. 8:17 is major 8 and minor 17, which is `/dev/sdb1`. `lsblk` shows the numbers in the column `MAJ:MIN`.",
    },
    {
      task: "Name the steps to replace a full 500 GB disk under LVM by one of 2 TB without stopping the service.",
      answer: "Connect the new disk, then `pvcreate`, `vgextend vg0 /dev/new`, `pvmove /dev/old`, `vgreduce vg0 /dev/old`, `pvremove /dev/old`. Afterwards grow the volume with `lvextend -r`.",
    },
  ],
  "inside-boot": [
    {
      task: "Find out for your own machine: UEFI or BIOS, the kernel command line, and the size of the initramfs.",
      answer: "Look for `/sys/firmware/efi`, read `/proc/cmdline`, and run `ls -lh /boot`.",
    },
    {
      task: "A colleague added a parameter directly in `/boot/grub/grub.cfg`. After the next kernel update, it is gone. Explain and correct it.",
      answer: "The file is generated again at each kernel update. The parameter belongs into `GRUB_CMDLINE_LINUX_DEFAULT` in `/etc/default/grub`, followed by `update-grub`.",
    },
    {
      task: "How can you try a kernel parameter once, without changing any file?",
      answer: "Press `e` in the GRUB menu, add the parameter to the line that begins with `linux`, and start with Ctrl+X. At the next start, it is gone.",
    },
  ],
  "inside-systemd-graph": [
    {
      task: "Draw a target `evening.target` with three services: `lamp`, `music`, and `door`. `music` waits for `lamp`. Which lines go into which file?",
      answer: "Each service has `WantedBy=evening.target` in `[Install]`. `music.service` also has `After=lamp.service` in `[Unit]`. `door` needs nothing more and starts at the same time.",
    },
    {
      task: "You changed `ExecStart=` with a drop-in, and systemd reports that there is more than one `ExecStart=`. Correct it.",
      answer: "The list must be emptied first:",
      code: `
[Service]
ExecStart=
ExecStart=/usr/local/bin/clock --quiet`,
    },
    {
      task: "What does `systemctl list-dependencies --reverse cron.service` tell you, and when do you need it?",
      answer: "It shows which units pull in `cron`, here `multi-user.target`. You need it before you stop or remove something.",
    },
  ],
  "inside-systemd-on-demand": [
    {
      task: "A backup script needs the name of a disk. Plan one unit file for the disks `red` and `blue`.",
      answer: "Write a template `backup@.service` with `ExecStart=/usr/local/bin/backup %i`. Then start `backup@red` and `backup@blue`.",
    },
    {
      task: "Your script runs well in the terminal. As a service, it says `command not found`. Name two causes.",
      answer: "The `PATH` of a service is short, so your own directory is missing. And no startup file of your shell was read. Write the full path of the command, or set `Environment=PATH=...`.",
    },
    {
      task: "Why should you not simply set `TimeoutStopSec=1` for a database so that the shutdown is fast?",
      answer: "After one second, it would be killed in the middle of its work. At the next start it must repair its data, and this takes longer.",
    },
  ],
  "inside-logs": [
    {
      task: "Show all messages with the level warning or worse from the last 30 minutes, without those of the kernel.",
      answer: "`journalctl -p warning -S -30min` shows them all. The kernel's messages have `_TRANSPORT=kernel`, so choose the other transports: `_TRANSPORT=journal _TRANSPORT=syslog _TRANSPORT=stdout`.",
    },
    {
      task: "`df` shows a full disk. `/var/log/app.log.1` keeps growing, and `/var/log/app.log` is empty. What went wrong?",
      answer: "The file was renamed, but the program was never told. It still writes to the old inode. Add a `postrotate` part that makes it reopen the file, or restart it now.",
    },
    {
      task: "Send a message with a field of your own to the journal and find it again.",
      answer: "`logger --journald` reads the fields from its input:",
      code: `
printf 'MESSAGE=pie done\\nPIE_KIND=apple\\n' | logger --journald
journalctl PIE_KIND=apple -o cat`,
    },
  ],
  "inside-accounts": [
    {
      task: "Create an account for a service `kiln` that nobody can log in to, and check it.",
      answer: "`useradd -r -s /usr/sbin/nologin kiln`, then `getent passwd kiln`. The UID is below 1000, and `su kiln` answers that the account is not available.",
    },
    {
      task: "Somebody put a rule with `sufficient pam_permit.so` at the top of an `auth` list. What does it do?",
      answer: "`pam_permit` always succeeds, and `sufficient` ends the check. So everybody gets in without a password. If you did not write this line, treat the machine as broken into.",
    },
    {
      task: "Why does `ls -l` on a USB disk from another computer sometimes show a wrong owner?",
      answer: "The disk stores only numbers. Number 1001 may be lena on one computer and another person on this one.",
    },
  ],
  "inside-process-ids": [
    {
      task: "You start `sudo sleep 500 &`. Which UIDs does the process `sleep` have, and what does `kill` without `sudo` answer?",
      answer: "All of them are 0. `kill` answers `Operation not permitted`, because neither your real nor your effective UID fits.",
    },
    {
      task: "A colleague gives a shell script the setuid bit so that everybody can restart a service. Why does it not work, and what do you do instead?",
      answer: "Linux ignores the bit for scripts. Allow exactly one command in the sudo configuration, for example `systemctl restart kiln.service`, for one group.",
    },
    {
      task: "Find all processes on your machine whose real and effective users differ.",
      answer: "Most of the time, the list is empty:",
      code: `
ps -eo pid,ruser,euser,comm | awk 'NR == 1 || $2 != $3'`,
    },
  ],
  "inside-time-and-jobs": [
    {
      task: "Write an `OnCalendar=` value for every quarter of an hour between 9 and 17 o'clock from Monday to Friday, and check it.",
      answer: "`systemd-analyze calendar --iterations=5 'Mon..Fri 09..16:00/15'` shows runs from 09:00 to 16:45.",
    },
    {
      task: "A script works in the terminal and does nothing under cron. List what you check, in order.",
      answer: "Did it start? Look at `journalctl -t CRON`. Then send its output to a file. Then look for commands without a full path, for Bash syntax under `/bin/sh`, for relative paths, and for an unescaped percent sign. You can imitate the environment with `env -i HOME=\"$HOME\" PATH=/usr/bin:/bin /bin/sh -c 'your command'`.",
    },
    {
      task: "A program measures 3,600 seconds for a download that took one second. How can this happen?",
      answer: "It used the system clock, and the clock was corrected during the download. It should use the monotonic clock.",
    },
  ],
  "inside-process-resources": [
    {
      task: "A program needs 40 seconds. `time` shows 2 seconds `user` and 1 second `sys`. Does a faster processor help?",
      answer: "No. It waited for 37 seconds. Find out for what, with `strace -r -f` or by looking at disk and network.",
    },
    {
      task: "Load average 9 on a machine with 4 processors, and `vmstat` shows 85 percent idle. What do you look for?",
      answer: "Processes in state `D`: `ps -eo pid,stat,wchan:20,comm | awk '$2 ~ /^D/'`. They wait for a disk or a network filesystem, and the load counts them.",
    },
    {
      task: "Watch how the memory of your browser is promised and used.",
      answer: "Read the two values from the status of the process:",
      code: `
grep -E 'VmSize|VmRSS|VmSwap' /proc/1234/status`,
    },
  ],
  "inside-cgroups": [
    {
      task: "Find out how much memory your SSH service uses, directly from the kernel.",
      answer: "`cat /sys/fs/cgroup/system.slice/ssh.service/memory.current` prints bytes. `memory.peak` beside it shows the highest value so far.",
    },
    {
      task: "A compile job may use all processors at night, but must not disturb the web server. Which setting do you choose?",
      answer: "A low `CPUWeight=`, for example `systemd-run -p CPUWeight=10 make`. A quota with `CPUQuota=` would also slow it down when nobody else needs the processors.",
    },
    {
      task: "In a container, `cat /sys/fs/cgroup/cpu.max` says `50000 100000`. What does it mean for a program that starts 16 threads?",
      answer: "All threads together get half a processor. They use up the share early in each period and wait for the rest of it. Fewer threads are better here.",
    },
  ],
  "inside-network-by-hand": [
    {
      task: "A machine has the routes `default via 10.0.0.1`, `10.0.0.0/8 dev eth0`, and `10.5.0.0/16 via 10.0.0.9`. Which one is used for 10.5.3.2, and which for 10.6.3.2?",
      answer: "10.5.3.2 fits all three, and `/16` is the most exact. 10.6.3.2 goes directly through `eth0`, because `/8` is more exact than the default route.",
    },
    {
      task: "Build the three areas on a test machine and measure the round trip with `ping`. How do you remove everything afterwards?",
      answer: "`ip netns del host`, and the same for `router` and `server`. The virtual cables disappear with the areas.",
    },
    {
      task: "`ping -t 1 203.0.113.80` answers `From 10.44.1.1 Time to live exceeded`. What does this tell you?",
      answer: "A packet may pass only one router with this option, so the first router reports the end. Programs such as `tracepath` use this trick with 1, 2, 3 and so on, to list all routers on the way.",
    },
  ],
  "inside-firewall-names": [
    {
      task: "Add a rule so that only machines from 10.44.1.0/24 may reach SSH, and web pages stay open for all.",
      answer: "Replace the line for the two ports by two lines:",
      code: `
    ip saddr 10.44.1.0/24 tcp dport 22 accept
    tcp dport 80 accept`,
    },
    {
      task: "`ping 203.0.113.80` works, `ping shop.lab` answers that the name is not known. Which three things do you look at?",
      answer: "`getent hosts shop.lab`, then `/etc/resolv.conf` or `resolvectl status` for the server, then `dig shop.lab @SERVER` to ask this server directly.",
    },
    {
      task: "Why is it no gain in security to block all ICMP messages?",
      answer: "Useful error messages get lost, for example about packets that are too large. Connections then hang without a visible reason. In IPv6, even finding neighbours stops.",
    },
  ],
  "inside-network-services": [
    {
      task: "Find out which program listens on port 631 of your machine, and whether it can be reached from other computers.",
      answer: "`ss -ltnp 'sport = :631'` as root shows the program and the address. With `127.0.0.1`, only the machine itself can reach it.",
    },
    {
      task: "You changed `/etc/ssh/sshd_config` on a distant server. Describe a safe order of steps.",
      answer: "Test with `sshd -t`. Check the result with `sshd -T`. Restart the service, but keep the present connection open. Log in from a second window. Only when this works, close the first one.",
    },
    {
      task: "A web page needs four seconds. `curl` shows `connect 0.020` and `first byte 3.950`. Where do you look?",
      answer: "At the program on the server, not at the network. Look at its log and at the services that it asks itself, such as a database.",
    },
  ],
  "inside-moving-files": [
    {
      task: "Copy your directory `notes` to an external disk so that the copy is exact, but look at the changes first.",
      answer: "The same command twice:",
      code: `
rsync -ain --delete ~/notes/ /media/lena/disk/notes/
rsync -ai  --delete ~/notes/ /media/lena/disk/notes/`,
    },
    {
      task: "You need a file from your Linux laptop on a phone in the same private network, once. What is quick?",
      answer: "`python3 -m http.server 8000` in the directory, then open the address of the laptop with `:8000` in the browser of the phone. Everybody in this network can read the directory, so stop it afterwards.",
    },
    {
      task: "A family has two Windows laptops and a Linux box with the photos. Which system do you choose, and why?",
      answer: "Samba. Windows can use it without extra programs, and each person gets an own password. NFS would trust the numbers of users, which Windows does not have.",
    },
  ],
  "inside-session": [
    {
      task: "Write a `.bash_profile` that breaks nothing.",
      answer: "Call `.profile`. On Ubuntu, it calls `.bashrc` in turn:",
      code: `
[ -f ~/.profile ] && . ~/.profile`,
    },
    {
      task: "How do you find out which startup file sets a wrong `PATH`?",
      answer: "`bash -lixc true 2>&1 | grep PATH=` prints every line that is carried out. With `PS4='+$BASH_SOURCE:$LINENO: '` in front, you also see the file and the line.",
    },
    {
      task: "A cron job is meant to open a window on your screen and fails. Give the reason, and a better idea.",
      answer: "cron does not know your session, so the variable for the display is missing. A timer of your own user manager, with `systemctl --user`, belongs to the session.",
    },
  ],
  "inside-from-c-to-program": [
    {
      task: "Build the example yourself. Then remove the line `#include \"jam.h\"` from `main.c`. Which step fails?",
      answer: "The compiler: `implicit declaration of function`. The header had announced the function. With an older compiler, there would have been only a warning.",
    },
    {
      task: "What does the message `cannot execute binary file: Exec format error` mean?",
      answer: "The kernel does not know the format. Often the file was built for another kind of processor. `file name` shows which one.",
    },
    {
      task: "Why is a statically linked program not automatically more secure than one with shared libraries?",
      answer: "It contains a copy of each library. If a hole is found in one, the system's update does not reach this copy. Somebody must build and deliver the program again.",
    },
  ],
  "inside-build-from-source": [
    {
      task: "Write a Makefile rule `install` that copies `tea` to `$(PREFIX)/bin`. The default should be `/usr/local`.",
      answer: "A command line begins with a tab:",
      code: `
PREFIX = /usr/local
install: tea
	install -D tea $(DESTDIR)$(PREFIX)/bin/tea`,
    },
    {
      task: "`configure` says that the library `zlib` is missing, but `libz.so.1` exists on the system. Explain.",
      answer: "Only the part for running is installed. For building, you need the header and the name without a number. On Ubuntu, they are in `zlib1g-dev`.",
    },
    {
      task: "You want to see all differences between the package of Ubuntu and the original. Where do you look?",
      answer: "`apt source hello` fetches the original and the changes. The patches of the distribution are in the directory `debian/patches`. The entries of the type `deb-src` must be switched on for this.",
    },
  ],
  "inside-machines-and-containers": [
    {
      task: "Compare the network of the host with that of a running container by its process number, without a command inside the container.",
      answer: "`readlink /proc/self/ns/net /proc/21097/ns/net` shows two different numbers. `nsenter -t 21097 -n ip -br addr` then lists the addresses in the container.",
    },
    {
      task: "A container stops only after ten seconds, always. What do you check?",
      answer: "Which program is process 1, and whether it handles `TERM`. Often it is a shell that starts the real service and does not pass the signal on. `exec` before the service in the start script replaces the shell. A program that does not handle the signal needs `--init`.",
    },
    {
      task: "In our container, which kinds of protection of a finished container program are still missing?",
      answer: "Limits with a control group, fewer capabilities, a filter for system calls, a user namespace or a normal user, and a private `/dev`. Our root inside is still the real root. So do not use this container for strange code.",
    },
  ],
};
