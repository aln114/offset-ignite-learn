import type { ExerciseSet } from "../types";

export const linux: ExerciseSet = {
  "devices-disks-and-boot-in-detail": [
    {
      task: "Add 20 GB from a new disk `/dev/sdd1` to the volume `data/shop`. Which commands?",
      answer: "`pvcreate /dev/sdd1`, `vgextend data /dev/sdd1`, `lvextend -r -L +20G data/shop`.",
    },
    {
      task: "Which start line would you change to get a system that hangs while starting its services?",
      answer: "In GRUB, press `e`, add `systemd.unit=rescue.target` to the line that begins with `linux`, and start with Ctrl+X.",
    },
    {
      task: "Create two names for one file and show that they share an inode.",
      answer: "`echo hi > a; ln a b; ls -li a b`. The first column is equal, and the link count is 2.",
    },
  ],
  "limits-logins-and-processes-in-detail": [
    {
      task: "Port 8080 is taken. Find the process and its start command.",
      answer: "`lsof -i :8080` or `ss -ltnp 'sport = :8080'` gives the number, then `ps -fp NUMBER`.",
    },
    {
      task: "Explain the PAM line `auth required pam_unix.so`.",
      answer: "When checking identity, the normal password check must succeed. Even if it fails, the other lines are run, so that nobody sees which one refused.",
    },
    {
      task: "Write a cron line: on the first of each month at 03:30.",
      answer: "`30 3 1 * * /path/to/script`.",
    },
  ],
  "networks-and-shares-in-detail": [
    {
      task: "Your computer has the addresses 10.1.2.3/24, router 10.1.2.1. Which way do packets to 10.1.2.99 and to 10.1.3.99 take?",
      answer: "The first directly on the local network, the second through 10.1.2.1.",
    },
    {
      task: "Write an SSH setting so that `ssh shop` connects as `deploy` to 203.0.113.7 on port 2222.",
      answer: "In `~/.ssh/config`: `Host shop`, `HostName 203.0.113.7`, `User deploy`, `Port 2222`.",
    },
    {
      task: "What is the difference between `rsync -a photos host:/backup` and `rsync -a photos/ host:/backup`?",
      answer: "The first creates `/backup/photos`. The second puts the files directly into `/backup`.",
    },
  ],
  "software-from-source-desktops-and-virtual-machines": [
    {
      task: "You change only `part.c` in the Makefile example. What does `make` do?",
      answer: "It compiles `part.c` anew (a built-in rule knows how) and links. `main.o` stays.",
    },
    {
      task: "Virtual machine or container: a test of Windows software on a Linux server, 40 copies of a small web service?",
      answer: "A virtual machine, because it needs another kernel. Containers, because they are small and start fast.",
    },
  ],
  "devices-from-plug-to-name": [
    {
      task: "Make an empty file of 100 MB for a test.",
      answer: "`dd if=/dev/zero of=test.img bs=1M count=100`. Quicker is `fallocate -l 100M test.img`.",
    },
    {
      task: "Find out what your system did when you plugged in a USB stick.",
      answer: "`sudo dmesg | tail -20` or `journalctl -k -n 20` shows vendor, size and name. `udevadm monitor` shows it live.",
    },
  ],
  "filesystems-from-partition-to-repair": [
    {
      task: "A line in `/etc/fstab` is wrong and the server does not start. What do you do?",
      answer: "Start into the emergency shell or from another system, make the root writable with `mount -o remount,rw /`, and correct the line. Next time test with `mount -a`, and use `nofail` for disks that are not essential.",
    },
    {
      task: "Grow a volume by all the free space of its group.",
      answer: "`sudo lvextend -r -l +100%FREE /dev/store/db`.",
    },
  ],
  "from-power-button-to-login": [
    {
      task: "The start takes 90 seconds. How do you find out why?",
      answer: "`systemd-analyze` shows the parts, `systemd-analyze blame` the slowest units, and `systemd-analyze critical-chain` the chain that really held up the rest. 90 seconds is often the standard waiting time for a disk that no longer exists.",
    },
    {
      task: "You forgot the root password of your own machine. How do you get in?",
      answer: "In GRUB, press `e`, add `init=/bin/bash` to the `linux` line and start with Ctrl+X. Then `mount -o remount,rw /`, `passwd`, `sync`, and restart. This shows why a server's console and boot menu need protection.",
    },
  ],
  "logs-time-and-who-you-are": [
    {
      task: "Show all errors of the last start before the current one.",
      answer: "`journalctl -b -1 -p err`.",
    },
    {
      task: "Rotate `/var/log/app/*.log` daily, keep 14, and compress them.",
      answer: "Put this into `/etc/logrotate.d/app` and test it with `logrotate -d`.",
      code: `
/var/log/app/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    copytruncate
}`,
    },
  ],
  "measuring-one-process": [
    {
      task: "A service says only \"configuration not found\". Find out where it looks.",
      answer: "`strace -f -e trace=openat ./service 2>&1 | grep -i conf`. The lines with `ENOENT` show the paths it tried.",
    },
    {
      task: "Limit an existing service to 1 GB of memory for ever.",
      answer: "`sudo systemctl edit name`, write `[Service]` and `MemoryMax=1G`, and restart it. `systemctl set-property name MemoryMax=1G` does the same in one line.",
    },
  ],
  "network-settings-on-a-server": [
    {
      task: "`getent hosts db` gives another address than `dig db`. Why?",
      answer: "`/etc/hosts` probably has an entry. `getent` follows `nsswitch.conf` and reads this file first, but `dig` asks only the name server.",
    },
    {
      task: "Allow PostgreSQL only from the network 10.1.0.0/16.",
      answer: "`ip saddr 10.1.0.0/16 tcp dport 5432 accept`, placed in the input chain with policy drop.",
    },
  ],
  "sharing-files-with-other-machines": [
    {
      task: "Write a safe nightly mirror of `/srv/data` to `nas:/backup/data`.",
      answer: "Stop if the source is empty or not mounted, then copy.",
      code: `
#!/usr/bin/env bash
set -euo pipefail
mountpoint -q /srv/data || { echo "not mounted" >&2; exit 1; }
rsync -a --delete --partial /srv/data/ nas:/backup/data/`,
    },
    {
      task: "Which sharing fits: a mixed office, three Linux servers in one rack, one laptop that needs a folder today?",
      answer: "Samba, NFS, SSHFS.",
    },
  ],
  "desktop-and-printing": [
    {
      task: "A print job hangs. Which commands help?",
      answer: "`lpstat -t` shows state and jobs, `cancel -a` removes all jobs, `cupsenable name` starts a stopped printer, and `journalctl -u cups` tells the reason.",
    },
    {
      task: "Print a list of names with page numbers in three columns.",
      answer: "`sort names.txt | pr -3 -h \"Names\" | lp`.",
    },
  ],
  "virtual-machines-and-containers": [
    {
      task: "Name for each what is separated: `chroot`, container, virtual machine.",
      answer: "Only the view of the files. Then files, processes, network, users and limits, but one kernel. Then everything, including the kernel.",
    },
    {
      task: "Why does a container start in less than a second and a virtual machine in many?",
      answer: "The container is only a new process on a running kernel. The machine must go through firmware, boot loader, kernel and services.",
    },
  ],
  "files-permissions-and-processes": [
    {
      task: "What does `-rw-r-----` allow, and what is it as a number?",
      answer: "The owner reads and writes, the group reads, others nothing: 640.",
    },
    {
      task: "A process ignores `kill 812`. What do you do before `kill -9`?",
      answer: "Wait some seconds and see what it is doing. `-9` gives it no chance to tidy up.",
    },
  ],
  "when-a-server-is-slow": [
    {
      task: "Load average 8 on a machine with 4 cores. Is it bad?",
      answer: "Probably: twice as much wants to run or waits for disk. Check with `vmstat 1` which of the two.",
    },
    {
      task: "`free -h` shows 200 MB free and 6 GB available. Is memory short?",
      answer: "No. The rest serves as a cache and is given back when needed.",
    },
  ],
  "how-a-request-crosses-the-network": [
    {
      task: "How many usable addresses does `10.0.1.0/24` have? Is `10.0.2.5` in it?",
      answer: "254, and no.",
    },
    {
      task: "\"Connection refused\" or \"timed out\": which one hints at a firewall?",
      answer: "Timed out, because the packets vanish. Refused means that nobody listens at the port.",
    },
  ],
  "finding-a-network-fault": [
    {
      task: "A page does not open. Give four checks in a sensible order.",
      answer: "Name (`dig`), way (`ping` or `traceroute`), port (`nc -vz`), answer (`curl -v`).",
    },
    {
      task: "The service answers on the server and not from outside. What do you check first?",
      answer: "`ss -ltnp`: does it listen only on `127.0.0.1`? Then the firewall.",
    },
  ],
  "finding-your-way-in-the-shell": [
    {
      task: "Create `a/b/c` in one step, make three empty files, and delete only those ending in `.tmp`.",
      answer: "`mkdir -p a/b/c`, `touch x.tmp y.tmp z.txt`, `rm -- *.tmp`. Look with `ls *.tmp` first.",
    },
    {
      task: "In which folder do you look for settings, logs, programs and temporary files?",
      answer: "`/etc`, `/var/log`, `/usr/bin`, `/tmp`.",
    },
  ],
  "users-packages-and-remote-machines": [
    {
      task: "Set up a login by key on another machine.",
      answer: "`ssh-keygen -t ed25519`, `ssh-copy-id user@host`, then `ssh user@host`.",
    },
    {
      task: "Find all files over 100 MB in `/var`.",
      answer: "`sudo find /var -type f -size +100M -exec ls -lh {} +`.",
    },
  ],
  "disks-and-filesystems": [
    {
      task: "The disk is full. How do you find the largest folders?",
      answer: "`df -h`, then `sudo du -xh --max-depth=1 / | sort -h`, and go deeper.",
    },
    {
      task: "You deleted a large log, but no space is free. Why?",
      answer: "A program still has it open. Restart it, or find it with `lsof +L1`.",
    },
  ],
  "boot-services-logs-and-timers": [
    {
      task: "Write the core of a unit file for `/opt/shop/run.sh` that restarts after a fault.",
      answer: "`[Service]`, `ExecStart=/opt/shop/run.sh`, `Restart=on-failure`, `User=shop`, and `[Install]`, `WantedBy=multi-user.target`.",
    },
    {
      task: "The service does not start. Which two commands do you use?",
      answer: "`systemctl status shop` and `journalctl -u shop -n 50`.",
    },
  ],
};
