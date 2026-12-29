import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const linuxDetail: Lesson[] = [
  {
    slug: "devices-disks-and-boot-in-detail",
    title: "Devices, disks and booting in detail",
    summary: "Meet hardware as files, build flexible storage with LVM, and follow a computer from its firmware to the first process.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Almost everything in Linux looks like a file, even the hardware."),
      heading("Devices"),
      list(
        "`/dev/sda` and `/dev/nvme0n1` are disks, with block access. `/dev/tty` and `/dev/random` give a stream of characters. In `ls -l`, a `b` or `c` stands first.",
        "`/dev/null` swallows everything, and `/dev/zero` gives zeros for ever.",
        "`/sys` shows devices as a tree with their properties. `udevadm info /dev/sda` tells more.",
        "When you plug something in, the kernel reports it, and `udev` creates the file, gives a fixed name such as `/dev/disk/by-id/...`, and may start something. Rules lie in `/etc/udev/rules.d`.",
        "`lsblk`, `lspci`, `lsusb` and `dmesg` show what is there.",
      ),
      text("`dd if=image.iso of=/dev/sdX bs=4M` copies block by block. One wrong letter destroys a disk, so check with `lsblk` first."),
      heading("Partitions and more"),
      text("`parted -l` or `fdisk -l` show the table: old MBR or modern GPT. Changing a partition does not change its filesystem."),
      code("Flexible storage with LVM", `
pvcreate /dev/sdb1 /dev/sdc1          # make disks usable
vgcreate data /dev/sdb1 /dev/sdc1     # one pool
lvcreate -n shop -L 50G data          # a piece of it
mkfs.ext4 /dev/data/shop
lvextend -r -L +20G data/shop         # larger, with its filesystem, while in use`),
      text("Swap is space on disk for memory pages that are rarely used: `mkswap`, `swapon`, or a file. Constant swapping means that memory is missing."),
      text("Inside a filesystem, an inode holds rights, owner, times and places of blocks, but not the name. The name is in the folder. That is why two names (hard links) can share an inode, and why a disk with free space can still be full: `df -i`. After `fsck`, saved pieces lie in `lost+found`. Never check a mounted filesystem."),
      heading("From power to login"),
      list(
        "Firmware: BIOS reads the first sector. UEFI reads a program from a special partition (ESP), and with secure boot only signed ones.",
        "Boot loader: GRUB shows a menu. Press `e` to change the kernel's line once. Permanent changes go into `/etc/default/grub`, followed by `update-grub`.",
        "Kernel, with parameters such as `root=UUID=... ro quiet`. See `/proc/cmdline`.",
        "A small starter system in memory (initramfs) brings drivers for the real disk.",
        "The first process, usually systemd, brings up targets such as `multi-user.target`.",
      ),
      text("For repair, add `systemd.unit=rescue.target`, or `init=/bin/bash` for a bare shell."),
      note("Older systems start scripts in `/etc/init.d` one after another, in levels 0 to 6. systemd starts units side by side by their dependencies."),
    ],
    check: {
      question: "`df` shows 40 % used, but nobody can create a file. What do you check?",
      options: ["The network", "`df -i`, because the inodes may be used up", "The kernel version", "The swap space"],
      answer: 1,
      why: "Millions of tiny files use an inode each, while hardly using any space.",
    },
  },
  {
    slug: "limits-logins-and-processes-in-detail",
    title: "Limits, logins and processes in detail",
    summary: "Measure what a program really uses, limit groups of processes, and see how a login is decided.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Watching a system means asking the kernel the right questions."),
      heading("Follow a process"),
      list(
        "`ps -eLf` shows threads. `top -H` too.",
        "`lsof -p 812` lists open files, and `lsof -i :8080` who uses a port.",
        "`strace -p 812` prints every request to the kernel, `ltrace` calls to libraries. `strace -c` counts. In production, use them briefly, because they slow the program down.",
        "`time` splits time into `real`, `user` and `sys`. If `real` is much larger than the other two, it waited.",
        "`vmstat 1`: `r` waits for a processor, `b` for disk, `si/so` is swapping, `cs` switches, `wa` waiting for disk. `iostat -x 1` for disks, `pidstat 1` for each process.",
      ),
      text("A minor page fault finds the page in memory. A major one must read the disk and is costly."),
      heading("Priorities and groups"),
      text("`nice -n 10 command` gives way to others, from -20 (first) to 19 (last). `renice` changes it later."),
      text("Control groups count and limit all processes of a group together. systemd puts each service into one."),
      code("A memory limit for one command", `
systemd-run --scope -p MemoryMax=500M -p CPUQuota=50% ./import.sh
cat /sys/fs/cgroup/system.slice/shop.service/memory.current
systemd-cgtop`),
      text("Containers use exactly this."),
      heading("Who may log in?"),
      list(
        "`/etc/passwd`: name, number, group, home, shell. `/etc/shadow`: password hashes, only for root. Service users have `/usr/sbin/nologin`.",
        "The kernel knows only numbers. A program with the setuid bit, such as `passwd`, runs as its owner. The process then has a real and an effective user.",
        "PAM decides how somebody is checked. Files in `/etc/pam.d` have lines with type (`auth`, `account`, `password`, `session`), control (`required`, `requisite`, `sufficient`) and module.",
        "`/etc/nsswitch.conf` says where names are looked up: files, directory, DNS.",
        "`sudo` writes who did what. `visudo` checks the syntax before saving.",
      ),
      heading("Logs and time"),
      text("Programs report to the journal: `journalctl -u shop -p err --since \"1 hour ago\"`, `-f` to follow, `-k` for the kernel, `-b -1` for the previous start. Classic syslog sorts by facility and severity into files in `/var/log`, and `logrotate` keeps them small. The kernel counts seconds since 1970 in UTC. Zones are only for display."),
      code("Fields of cron", `
15 09 * * 1-5   /home/asha/bin/report     # minute hour day month weekday`),
      text("`at 22:30` runs something once. A timer unit does both and writes to the journal."),
      note("Never give full rights with `chmod 777`. Find out which user needs which right."),
    ],
    check: {
      question: "`real 10s, user 0.2s, sys 0.1s`. What did the program do?",
      options: ["Calculate hard", "Wait, for example for disk, network or a lock", "Use many threads", "Crash"],
      answer: 1,
      why: "Only 0.3 of 10 seconds were spent on a processor.",
    },
  },
  {
    slug: "networks-and-shares-in-detail",
    title: "Network settings, firewalls and shares",
    summary: "Set up addresses and routes, build a small firewall and router, and share files in three ways.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You know how to find faults. Here you set things up yourself."),
      heading("Addresses and ways"),
      code("By hand, until the next restart", `
ip addr add 192.168.5.10/24 dev eth0
ip link set eth0 up
ip route add default via 192.168.5.1
ip neigh                      # who has which hardware address (ARP, or NDP for IPv6)`),
      text("NetworkManager, systemd-networkd or Netplan keep settings for good. `nmcli device status` shows them. IPv6 gives each card an address beginning with `fe80:` that works only on this link, and others through the router's messages. `iw dev wlan0 link` shows Wi-Fi, and `wpa_supplicant` handles its encryption."),
      text("Names: `/etc/hosts` first, then the servers in `/etc/resolv.conf`, often through a local cache (`resolvectl status`)."),
      heading("Your computer as a router"),
      code("Two networks, one way out", `
sysctl -w net.ipv4.ip_forward=1
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE`),
      heading("A firewall"),
      text("Rules are checked from top to bottom, in chains: `INPUT` for me, `OUTPUT` from me, `FORWARD` through me."),
      code("Close everything except what is needed", `
iptables -P INPUT DROP
iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -p icmp -j ACCEPT
iptables -A INPUT -p tcp --dport 22 -s 192.168.5.0/24 -j ACCEPT`),
      text("If you are connected remotely, add the accepting rules first, or you lock yourself out. `nft` is the successor, and `ufw` and `firewalld` are easier faces."),
      heading("Services"),
      list(
        "`sshd`: in `/etc/ssh/sshd_config` set `PermitRootLogin no` and `PasswordAuthentication no` once keys work. `~/.ssh/config` stores short names. A changed host key gives a warning. Find out why before you delete it.",
        "`ss -tulpn` shows open doors. Close what nobody needs.",
        "`curl -v` shows each step, `nc -l 9000` listens, `nmap` lists open ports of your own machines.",
      ),
      text("Local programs can also talk through a file, a Unix socket, such as `/run/docker.sock`. Whoever may write to it has its power."),
      heading("Sharing files"),
      list(
        "`rsync -a --delete --dry-run src/ host:dst/`. A slash at the end means the content, and without it the folder itself. `--exclude`, `--bwlimit`, `-z` help. First try with `--dry-run`.",
        "Samba for Windows: shares in `smb.conf`, users with `smbpasswd`, mount with `mount -t cifs`.",
        "NFS between Unix machines: `mount -t nfs server:/data /mnt`. Rights go by user number.",
        "SSHFS: `sshfs host:/data ~/remote`. Easy, and slow with many files.",
        "`python3 -m http.server` for a quick copy at home.",
      ),
      note("A network disk that does not answer can block programs. Mount with `nofail` and a time limit."),
    ],
    check: {
      question: "You set the policy `INPUT DROP` over SSH before any accepting rule. What happens?",
      options: ["Nothing", "Your own connection is cut", "SSH gets faster", "Only pings are blocked"],
      answer: 1,
      why: "The packets of your session fall into the policy at once.",
    },
  },
  {
    slug: "software-from-source-desktops-and-virtual-machines",
    title: "Source code, desktops and virtual machines",
    summary: "Build programs from source, follow shared libraries, and understand windows, printers, containers and virtual computers.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A complete picture includes the parts you see and the ones you build."),
      heading("Building C programs"),
      code("From source to program", `
cc -Wall -o hello hello.c          # both steps at once
cc -c main.c && cc -c part.c       # object files
cc -o prog main.o part.o -lm       # join them, with the maths library`),
      list(
        "Header files (`-I`) declare, and libraries (`-L`, `-l`) contain the code. `.a` is copied in, and `.so` is loaded at the start.",
        "`ldd prog` shows which shared ones are needed. \"not found\" can be repaired by `/etc/ld.so.conf` and `ldconfig`, or by a path fixed in the program (`-Wl,-rpath=`). `LD_LIBRARY_PATH` is a last resort for tests.",
      ),
      text("`make` reads rules: goal, needs, command with a tab. It builds only what is older than its needs."),
      code("A small Makefile", `
OBJS = main.o part.o
prog: $(OBJS)
	$(CC) -o prog $(OBJS)
clean:
	rm -f prog $(OBJS)`),
      heading("Someone else's source"),
      text("`tar xf pkg.tar.gz`, read `README`, `./configure --prefix=/usr/local`, `make`, `make check`, `sudo make install`. Newer ones use CMake or Meson. Look first with `tar tf` where files would go. Own programs belong in `/usr/local`, so that packages do not overwrite them. Packages are better, because they can be removed. `patch -p1 < fix.diff` applies changes. If `configure` fails, read `config.log`, and look for a missing `-dev` package."),
      heading("Windows on the screen"),
      text("X has a server that draws and clients that ask. A window manager places windows. Wayland joins both in a compositor. A desktop such as GNOME sits above. Programs talk by D-Bus: `busctl` watches. Printing goes through CUPS: a queue, a filter that translates, and the printer. `lpr file`, `lpq`, `lprm`."),
      heading("A computer inside a computer"),
      list(
        "A virtual machine imitates hardware through a hypervisor, directly on the hardware or as a program. Good for other systems and strong walls.",
        "Snapshots go back in seconds. Clones need new names and machine numbers.",
        "A container shares the kernel. It is quick and small, and its walls are thinner. LXC containers feel like whole small systems, and Docker packs a single application.",
      ),
      text("Before the cloud, somebody bought and mounted servers. Now you rent them, prepare images, and describe everything as code."),
      note("Home files that begin with a dot are settings. Put aliases and prompt into `~/.bashrc`, and environment and `PATH` into `~/.profile`. Never put `.` at the front of `PATH`."),
    ],
    check: {
      question: "`./prog` says: error while loading shared libraries: libfoo.so.1. What do you do first?",
      options: ["Compile the kernel", "`ldd ./prog` to see what is missing, then install or make it known", "`chmod +x`", "Restart"],
      answer: 1,
      why: "The program is fine. The loader does not find one of its parts.",
    },
  },
  {
    slug: "devices-from-plug-to-name",
    title: "Devices, from the plug to the name",
    summary: "What happens when you plug in a disk: the kernel, udev, device files and the family of SCSI names.",
    level: "advanced",
    minutes: 10,
    body: [
      text("In Linux, nearly everything looks like a file, even a disk or a keyboard. These files live in `/dev`."),
      heading("Device files"),
      code("Look at a few", `
ls -l /dev/sda /dev/tty /dev/null
brw-rw---- 1 root disk 8, 0  /dev/sda
crw-rw-rw- 1 root tty  5, 0  /dev/tty
crw-rw-rw- 1 root root 1, 3  /dev/null`),
      list(
        "`b` is a block device: data in fixed pieces, at any place, such as a disk.",
        "`c` is a character device: a stream, such as a keyboard or terminal.",
        "`p` is a pipe and `s` a socket.",
      ),
      text("The two numbers tell the kernel which driver (major) and which device (minor) is meant."),
      text("Useful ones: `/dev/null` swallows everything, `/dev/zero` gives endless zeros, `/dev/urandom` random bytes, `/dev/pts/0` your terminal window."),
      heading("Names of disks"),
      list(
        "`/dev/sda`, `sdb`: SATA and USB disks. `sda1` is the first partition.",
        "`/dev/nvme0n1`: fast disks on the PCI bus. Partitions end with `p1`.",
        "`/dev/vda`, `/dev/xvda`: disks of virtual machines.",
        "`/dev/sr0`: CD and DVD drives. `/dev/mapper/...`: LVM and encrypted disks. `/dev/ttyUSB0`: a serial adapter.",
      ),
      text("The letters are given in the order of discovery and can change at the next start. So use the UUID in configuration files. `lsblk -f` and `blkid` show it."),
      heading("Why USB sticks are called sd"),
      text("SCSI is an old standard for connecting disks. Its language of commands is still used, so the kernel treats SATA and USB disks as SCSI disks. There are three layers: the upper one knows disks, drives and generic devices (`/dev/sg0`), the middle one passes on commands, and the lower one speaks to the hardware. `lsscsi` lists them."),
      heading("udev"),
      steps(
        "The kernel finds a device and creates its file in a memory filesystem called devtmpfs.",
        "It sends an event to `systemd-udevd`.",
        "This program reads rules from `/usr/lib/udev/rules.d` and `/etc/udev/rules.d`, sets rights, and makes links such as `/dev/disk/by-uuid/...`.",
      ),
      code("Watch and ask", `
udevadm monitor                              # then plug something in
udevadm info --query=all --name=/dev/sda     # everything udev knows
udevadm test /sys/block/sda                  # what would the rules do?`),
      code("/etc/udev/rules.d/70-scanner.rules", `
SUBSYSTEM=="tty", ATTRS{idVendor}=="0403", SYMLINK+="scanner", GROUP="staff", MODE="0660"`),
      text("`==` compares, `=` and `+=` set. Run `sudo udevadm control --reload` afterwards."),
      text("`/sys` shows devices as a tree of folders, sorted by how they are connected. `/dev` is for using them."),
      heading("dd"),
      text("`dd` copies blocks: `dd if=image.iso of=/dev/sdb bs=4M status=progress conv=fsync`. `if` is the source, `of` the target, `bs` the block size, `count` the number of blocks, `skip` leaves out blocks at the source."),
      note("`dd` overwrites the target without a question. Check the name with `lsblk` just before."),
    ],
    check: {
      question: "A server has two disks. After a restart, `sda` and `sdb` have changed places. What avoids trouble?",
      options: ["Never restart", "Use UUIDs in `/etc/fstab`", "Rename the files in `/dev`", "Use only one disk"],
      answer: 1,
      why: "The UUID belongs to the filesystem and does not depend on the order.",
    },
  },
  {
    slug: "filesystems-from-partition-to-repair",
    title: "Filesystems, from partition to repair",
    summary: "Divide a disk, create and mount filesystems, resize with LVM, add swap, and repair after a crash.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A new disk needs three steps before you can store files: partition, filesystem, mount."),
      heading("Partition tables"),
      text("MBR is the old kind: at most four primary partitions and 2 TB. A fifth needs an extended partition with logical ones inside. GPT is the modern kind, with room for 128, and a copy at the end of the disk."),
      code("Look, then change", `
sudo parted -l                  # all disks, kind of table, partitions
sudo fdisk /dev/sdb             # m help, p print, g new GPT, n new, w write, q quit
sudo mkfs.ext4 /dev/sdb1
sudo mkdir /data && sudo mount /dev/sdb1 /data`),
      text("`fdisk` changes nothing until you press `w`. `parted` works at once. Let partitions begin at a multiple of 1 MiB. Otherwise one write can touch two blocks of a solid-state disk. The tools do this by themselves."),
      heading("Kinds of filesystem"),
      text("ext4 is the solid standard. XFS is good for big files and cannot shrink. Btrfs and ZFS have snapshots and checksums. FAT and exFAT suit sticks for every system. tmpfs lives in memory, `/proc` and `/sys` are views into the kernel, and squashfs and overlay are used by packages and containers."),
      heading("/etc/fstab"),
      code("One line for each filesystem", `
# device                                  place   type  options            dump check
UUID=1b2c...-9f                           /       ext4  defaults           0    1
UUID=7d3e...-21                           /data   ext4  noexec,nosuid,nofail  0  2`),
      text("`noexec` forbids running programs, `nosuid` ignores the set-user-ID bit, `ro` allows only reading, `noauto` waits for you, `nofail` lets the system start without the disk. After a change, run `sudo mount -a` and look for errors before you restart. To change options of a mounted one: `mount -o remount,ro /data`."),
      text("Writing is delayed: data waits in memory. `sync` writes it down, and `umount` does this too. \"Target is busy\" means that a program still uses it. `lsof +D /data` finds it."),
      heading("Inside: inodes"),
      text("A file's name is only an entry in a folder. It points to an inode, which holds owner, rights, times and the places of the data. `ls -i` shows its number. A hard link is a second name for the same inode. The data is freed when the last name is gone and no program has it open. A symbolic link is a small file with a path in it."),
      text("`df -h` shows free space, `df -i` free inodes. A disk with millions of tiny files can run out of inodes first."),
      text("The superblock holds the main facts of the filesystem. Copies are spread over the disk."),
      heading("Repair"),
      text("`sudo fsck /dev/sdb1` checks a filesystem. Never run it on a mounted one. A journal, as in ext4, writes down changes first, so after a crash it needs only seconds. If the superblock is damaged: `e2fsck -b 32768 /dev/sdb1` uses a copy. Pieces without a name land in `lost+found`. If the disk itself fails, copy it first with `ddrescue`, and look at `smartctl -a`."),
      heading("LVM: disks like clay"),
      text("Physical volumes are joined to a volume group, from which you cut logical volumes."),
      code("From two disks to one volume, and more room later", `
sudo pvcreate /dev/sdb1 /dev/sdc1
sudo vgcreate store /dev/sdb1 /dev/sdc1
sudo lvcreate -L 50G -n db store
sudo mkfs.ext4 /dev/store/db
sudo lvextend -r -L +20G /dev/store/db      # -r also grows the filesystem`),
      text("`vgs`, `lvs` and `pvs` give an overview. Space is handed out in extents of usually 4 MiB. `lvcreate -s` makes a snapshot. Below it works the device mapper, which you can ask with `dmsetup table`."),
      heading("Swap"),
      text("When memory is full, the kernel moves quiet pages to swap. `fallocate -l 2G /swapfile`, `chmod 600`, `mkswap`, `swapon`, and a line in `fstab`. It gives time in an emergency. If a system swaps all the time, it needs more memory."),
    ],
    check: {
      question: "`rm` deleted a log file of 20 GB, but `df` shows no more free space. Why?",
      options: ["`df` is slow", "The disk is broken", "A program still has the file open", "The inodes are full"],
      answer: 2,
      why: "The data is freed only when the last user closes it. Find it with `lsof +L1` and restart the program.",
    },
  },
  {
    slug: "from-power-button-to-login",
    title: "From the power button to the login",
    summary: "Firmware, boot loader, kernel, systemd: follow the start of Linux, stop it properly, and rescue a system that hangs.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A computer starts in small steps, each a little smarter than the one before."),
      heading("Five steps"),
      steps(
        "The firmware tests the hardware and finds a boot loader.",
        "The boot loader (GRUB) loads the kernel and a small helper filesystem.",
        "The kernel finds the hardware and mounts the root filesystem.",
        "The kernel starts process number 1: `systemd`.",
        "systemd starts everything else, up to the login.",
      ),
      heading("BIOS and UEFI"),
      text("The old BIOS reads the first 512 bytes of the disk, the MBR. That is too little for a boot loader, so GRUB hides the rest behind it. UEFI can read files: it looks into the EFI system partition, a small FAT partition usually mounted at `/boot/efi`. `efibootmgr -v` lists the entries. Secure Boot starts only signed boot loaders. Own kernel modules must then be signed too."),
      heading("GRUB"),
      text("Hold Shift or press Esc at the start to see the menu. `e` edits an entry for this one start, `c` opens a command line."),
      text("Do not edit `grub.cfg`. Change `/etc/default/grub` and run `sudo update-grub`, or `grub2-mkconfig -o ...` on other systems. With another operating system on the disk, GRUB can hand over to its boot loader. This is called chainloading."),
      text("Kernel parameters stand in `/proc/cmdline`: `root=UUID=...` says where the root is, `ro` mounts it read-only first, `quiet` hides messages, `systemd.unit=rescue.target` starts small."),
      text("The initramfs is a small filesystem in memory with the drivers that are needed to reach the real root, for example for LVM or encryption. `lsinitramfs` shows its content."),
      heading("systemd: units and order"),
      text("Units have kinds: `.service`, `.socket`, `.mount`, `.timer`, `.target` (a group). `systemctl list-dependencies` shows the tree, `systemd-analyze blame` the slow ones."),
      list(
        "`Requires=`: without the other, I fail. `Wants=`: I would like it, but go on.",
        "`After=` and `Before=` are only about order. You usually need both kinds.",
        "`Conflicts=`: not together. `Condition...=`: only if something is true.",
        "`systemctl enable` writes a link from the target, using the `[Install]` part. It does not start anything. `--now` does both.",
        "`Type=simple` counts as started at once, `notify` waits for the program to report, `forking` is for old programs that go to the background, `oneshot` runs and ends.",
      ),
      text("Units from packages lie in `/usr/lib/systemd/system`. Your changes go to `/etc/systemd/system`, best with `systemctl edit name`, which writes only the difference."),
      text("On demand: with a `.socket` unit, systemd listens itself and starts the service at the first connection. A unit with `@` in its name is a pattern: `getty@tty2.service` puts `tty2` where `%I` stands."),
      heading("The older world"),
      text("System V init used runlevels: 0 off, 1 one user, 3 network without graphics, 5 with graphics, 6 restart. Scripts named `S20name` in `/etc/rc3.d` were called in the order of their numbers. systemd still understands `init 3` and scripts in `/etc/init.d`. `runlevel` shows the state."),
      heading("Stopping"),
      text("`sudo shutdown -h now` switches off, `-r +10 \"Update\"` restarts in ten minutes and warns everybody, `-c` cancels. Every process first gets TERM, then KILL, then disks are unmounted. Pulling the plug skips all that."),
      heading("Rescue"),
      list(
        "`rescue.target`: one user, disks mounted. `emergency.target`: hardly anything, root read-only.",
        "If this fails, start from a USB stick, mount the root at `/mnt`, bind `/dev`, `/proc` and `/sys`, and use `chroot /mnt`.",
      ),
    ],
    check: {
      question: "A service must start after the database and cannot work without it. What do you write?",
      options: ["Only `After=postgresql.service`", "Only `Requires=postgresql.service`", "Both", "`Conflicts=postgresql.service`"],
      answer: 2,
      why: "One gives the order, the other the need.",
    },
  },
  {
    slug: "logs-time-and-who-you-are",
    title: "Logs, time and who you are",
    summary: "Read the journal like an expert, keep clocks right, and understand users, passwords and PAM.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Three quiet services decide whether you can work on a server at night: logs, time and login."),
      heading("The journal"),
      code("Ask exact questions", `
journalctl -u nginx --since "1 hour ago" -p err
journalctl -b -1 -e          # the end of the previous start
journalctl -k -f             # kernel messages, live
journalctl _UID=1000 -o json-pretty -n 5
journalctl -F _SYSTEMD_UNIT  # which values exist?`),
      text("Levels go from 0 `emerg` to 7 `debug`. The journal lies in `/var/log/journal`. If this folder is missing, it is kept only in memory. `journalctl --disk-usage` and `--vacuum-size=500M` keep it small."),
      text("Before that there was syslog, with a facility (from where) and a severity (how bad). `rsyslogd` still writes files such as `/var/log/syslog` and can send them to another machine. `logger \"text\"` writes a line."),
      text("Files must be rotated: `logrotate` renames `app.log` to `app.log.1`, compresses old ones and deletes the oldest. With `postrotate` it tells the program to open a new file. With `copytruncate` it copies and empties the file, and a few lines may be lost."),
      heading("Time"),
      text("The kernel counts seconds since 1 January 1970 in UTC. The time zone is only for display: `/etc/localtime` is a link into `/usr/share/zoneinfo`. `timedatectl set-timezone Asia/Kolkata` changes it, and `TZ=UTC date` shows another for one command."),
      text("`systemd-timesyncd` or `chrony` corrects the clock over the network. Wrong clocks break logins, certificates and the comparison of logs. The hardware clock should run in UTC. `hwclock --systohc --utc` sets it."),
      heading("Users in files"),
      code("/etc/passwd: seven fields", `
asha:x:1000:1000:Asha R:/home/asha:/bin/bash
name:password:user id:group id:comment:home:shell`),
      text("`x` means that the password's hash is in `/etc/shadow`, which only root may read. `*` or `!` there means that no password works. `/etc/group` lists groups. Edit with `vipw`, `passwd`, `usermod -aG docker asha` and `chsh`, not by hand. User 0 is root. Users such as `www-data` own a service and cannot log in, and `nobody` owns nothing."),
      heading("Which user is a process?"),
      text("A process has a real user ID, who started it, and an effective one, whose rights count. For a program with the set-user-ID bit, such as `passwd`, they differ: you start it, and it works with root's rights. `ps -eo pid,user,ruser,cmd` shows both. This is why such programs must be written with great care. `find / -perm -4000 -type f 2>/dev/null` lists them."),
      text("Knowing who you are is identification, proving it is authentication, and what you may do is authorization."),
      heading("PAM"),
      text("Programs do not check passwords themselves. They ask PAM, which reads `/etc/pam.d/<program>`."),
      code("Lines from a PAM file", `
auth     sufficient  pam_rootok.so
auth     required    pam_unix.so
account  required    pam_nologin.so
session  optional    pam_motd.so`),
      list(
        "`auth`: is it really you? `account`: may you now? `password`: change it. `session`: before and after.",
        "`required`: must succeed, but the others are still asked. `requisite`: fails at once. `sufficient`: success is enough. `optional`: hardly matters.",
      ),
      text("Keep a second root session open when you change these files, or you may lock yourself out."),
      text("At the text console, `getty` shows the login line and starts `login`. SSH does it by itself."),
      note("`last` shows who logged in, `lastb` failed attempts, `who` who is here now."),
    ],
    check: {
      question: "`/etc/shadow` shows `!` as the password of a user. What does this mean?",
      options: ["The password is `!`", "There is no password, and everybody can enter", "No password fits, but an SSH key may still work", "The user is deleted"],
      answer: 2,
      why: "To close all ways, also remove the key or set the shell to `/usr/sbin/nologin`.",
    },
  },
  {
    slug: "measuring-one-process",
    title: "Measuring one process",
    summary: "Watch what a program really does: its system calls, files, memory, disk use and its limits in a control group.",
    level: "advanced",
    minutes: 11,
    body: [
      text("`top` tells you which process is busy. These tools tell you why."),
      heading("What does it ask the kernel for?"),
      code("strace", `
strace -f -e trace=openat,connect ./app      # -f follows children
strace -p 4711 -T                            # attach, show the time of each call
strace -c ./app                              # only a table of counts and times`),
      text("`openat(\"/etc/app.conf\") = -1 ENOENT` says at once which file is missing. `ltrace` shows calls of shared libraries. Both slow a program down a lot, so be careful in production. `perf trace` is lighter."),
      text("Every new process begins with `fork`, which copies the parent, and `exec`, which loads another program."),
      heading("What does it have open?"),
      text("`lsof -p 4711` lists files, libraries and connections. `lsof /var/log/app.log` asks the other way round. `lsof -i :8080` finds who uses a port. Everything also lies in `/proc/4711`: `cmdline`, `environ`, `fd/`, `limits`, `status`."),
      heading("Time and priority"),
      text("`time ./app` shows three values: `real` is the clock on the wall, `user` is work in the program, and `sys` is work of the kernel for it. If real is much larger than the sum, the program waited."),
      text("`nice -n 10 ./report` starts with less priority, and `renice` changes it. From -20 (first) to 19 (last). `ps -eLf` or `top -H` shows threads."),
      heading("Memory"),
      text("A process sees its own addresses. The kernel maps them to real memory page by page. A minor page fault only connects a page. A major one must load it from disk, and this is slow. `RES` in `top` is memory in use, `VIRT` is only promised, `SHR` is shared. `/usr/bin/time -v` counts faults."),
      heading("The whole machine over time"),
      code("vmstat 2 (shortened)", `
 r  b   swpd   free   si   so    bi    bo   us sy id wa
 5  0      0  81200    0    0     3    20   92  6  2  0     processor is the limit
 0  6  40960  10240  850  910  9200  8800    4  9  5 82     swapping, waiting for the disk`),
      text("`r` waits for a processor, `b` waits for the disk, `si` and `so` are swap in and out, `wa` is waiting. `iostat -xz 2` shows each disk: `r_await` and `w_await` are waiting times. `iotop -o` shows which process writes, `pidstat -d -p 4711 1` one process over time. `sar` keeps a history."),
      heading("Control groups"),
      text("A control group (cgroup) limits a set of processes. systemd and containers build on it. In version 2, there is one tree in `/sys/fs/cgroup`."),
      code("Ask and limit", `
cat /proc/self/cgroup
systemd-cgtop                                 # use by group
sudo systemd-run --scope -p MemoryMax=500M -p CPUQuota=50% ./app
cat /sys/fs/cgroup/system.slice/nginx.service/memory.current`),
      text("Controllers are `cpu`, `memory`, `io` and `pids`. Above `memory.max`, the kernel ends a process of the group. `memory.events` counts this, and it is the \"OOMKilled\" of Kubernetes. Version 1 had one tree for each controller, and you still find it on old systems."),
    ],
    check: {
      question: "`time` shows real 10 s, user 0.4 s, sys 0.1 s. What is the program doing?",
      options: ["Calculating", "Mostly waiting, for example for the network or disk", "Using ten processors", "Swapping, surely"],
      answer: 1,
      why: "Only half a second was work. `strace -T` shows on what it waits.",
    },
  },
  {
    slug: "network-settings-on-a-server",
    title: "Network settings on a server",
    summary: "Set addresses, routes and names, turn a machine into a router, build a firewall, and listen to the wire.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You know how a request travels. Now set up the machine at which it arrives."),
      heading("Address, route, name"),
      code("For now, until the next restart", `
ip addr add 192.0.2.10/24 dev eth0
ip link set eth0 up
ip route add default via 192.0.2.1
ip route get 198.51.100.7        # which way would it go?`),
      text("Lasting settings belong to a manager: Netplan and systemd-networkd on Ubuntu servers, NetworkManager on desktops and Red Hat. `nmcli device status` and `nmcli con mod ...` work in the terminal."),
      text("Names are looked up in the order of `/etc/nsswitch.conf`: usually first `/etc/hosts`, then DNS from `/etc/resolv.conf`. This file is often written by `systemd-resolved`, so ask `resolvectl status`. `getent hosts name` uses the real order, `dig` only DNS."),
      text("IPv6 machines find their address themselves from the router's announcements. Link-local addresses start with `fe80`. `ip -6 addr` shows them."),
      text("With DHCP, a client asks everybody, a server offers an address, the client accepts, and the server confirms. The address is a loan with an end, and it is renewed at half time."),
      heading("A machine as router"),
      code("Share one connection with a private network", `
sudo sysctl -w net.ipv4.ip_forward=1
sudo nft add table nat
sudo nft 'add chain nat post { type nat hook postrouting priority 100; }'
sudo nft add rule nat post oifname "eth0" masquerade`),
      text("The private side uses addresses such as `192.168.0.0/16` or `10.0.0.0/8`, which do not exist on the internet. The router replaces the sender and remembers the port."),
      heading("Firewall"),
      text("Rules are read from top to bottom. The good habit: forbid everything, then allow what you need."),
      code("/etc/nftables.conf", `
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    iif "lo" accept
    ip protocol icmp accept
    ip6 nexthdr icmpv6 accept
    tcp dport { 22, 80, 443 } accept
  }
}`),
      text("The same with the older tool: `iptables -P INPUT DROP`, `iptables -A INPUT -m state --state ESTABLISHED -j ACCEPT`, and so on. `DROP` is silent, `REJECT` answers. Allow SSH before you close the rest, and test from a second session. `ufw allow 22` is a simple cover for it."),
      heading("SSH and unwanted visitors"),
      text("In `/etc/ssh/sshd_config`: `PasswordAuthentication no`, `PermitRootLogin no`. Test with `sshd -t`. `fail2ban` reads the logs and blocks addresses after several failed attempts."),
      text("Switch off what you do not need. `ss -tlnp` shows who listens. Old services such as telnet and rlogin send passwords in clear text. `inetd` and `xinetd` were older ways to start a service only when somebody connects, as systemd sockets do today."),
      heading("Listen and test"),
      code("Tools for the wire", `
sudo tcpdump -ni eth0 'tcp port 443 and host 192.0.2.7' -w trace.pcap
nc -vz db.internal 5432            # is the port open?
nc -l 9000                         # listen; the other side: nc host 9000
nmap -p 1-1000 192.0.2.10          # which ports are open? Only on your own machines
rpcinfo -p                         # services of the older RPC system, for example NFS
ip neigh                           # which hardware address belongs to which IP`),
      text("Not everything uses the network. A Unix domain socket is a file, such as `/run/postgresql/.s.PGSQL.5432`, through which two programs on the same machine talk. It is quicker, and file rights protect it. `ss -xl` lists them."),
      text("Wi-Fi: `iw dev wlan0 scan` shows networks, and `wpa_supplicant` or NetworkManager does the login."),
    ],
    check: {
      question: "You set `policy drop` over SSH and forgot port 22. What happens?",
      options: ["Nothing", "Your session may live on, but you cannot log in again", "The server restarts", "All files are locked"],
      answer: 1,
      why: "Rules for established connections keep the old one alive. Repair it from there, or you need the console.",
    },
  },
  {
    slug: "sharing-files-with-other-machines",
    title: "Sharing files with other machines",
    summary: "Copy folders cleverly with rsync, and share them with Samba, NFS and SSHFS.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Copy, or share? A copy is independent. A share is one place that several machines see."),
      heading("A quick copy"),
      text("`python3 -m http.server 8000` serves the current folder to everyone who can reach you. Good for five minutes, without any protection. `scp file host:folder/` is safe for single files."),
      heading("rsync"),
      text("rsync compares both sides and sends only what is different."),
      code("The usual forms", `
rsync -av photos/ backup:/data/photos/             # content of photos
rsync -av photos backup:/data/                     # the folder itself
rsync -avn --delete photos/ backup:/data/photos/   # only show what would happen
rsync -avz --bwlimit=2000 --exclude='*.tmp' src/ host:/srv/src/`),
      list(
        "`-a` keeps rights, times and links, `-v` tells what it does, `-z` compresses on the way.",
        "The slash at the end of the source matters: with it, the content is copied. Without it, the folder.",
        "`--delete` removes at the target what is missing at the source. An empty source then empties the target. Try with `-n` first.",
        "It compares size and time. `-c` compares checksums, which is slower. `--partial` keeps half files after a break. `--link-dest` makes daily copies in which unchanged files take no space.",
      ),
      text("Only one side may be remote. The other must be local."),
      heading("Samba: for Windows and mixed offices"),
      code("/etc/samba/smb.conf", `
[global]
  workgroup = OFFICE
  map to guest = never
[plans]
  path = /srv/plans
  valid users = @staff
  read only = no`),
      text("Samba has its own passwords: `sudo smbpasswd -a asha`. `testparm` checks the file. `smbd` shares files, and `nmbd` helps with old names. `[homes]` shares each user's own folder, `[printers]` the printers."),
      code("As a client", `
smbclient -L //server -U asha
sudo mount -t cifs //server/plans /mnt/plans -o credentials=/root/.smb,uid=asha`),
      heading("NFS: between Linux machines"),
      text("The server lists folders in `/etc/exports`: `/srv/data 10.1.0.0/16(rw,sync,root_squash)`, then `exportfs -ra`. The client uses `mount -t nfs4 server:/srv/data /mnt`. Simple NFS trusts the user numbers of the client, so use it only in a trusted network, or with Kerberos. `root_squash` turns a foreign root into `nobody`. If the server is gone, programs hang. An automounter connects only when somebody looks."),
      heading("SSHFS: without any setup"),
      text("`sshfs asha@host:/srv/data ~/remote` needs only SSH. `fusermount3 -u ~/remote` ends it. Slower, but good for occasional work."),
      note("Programs that need locks, such as databases, should not keep their files on a network share."),
    ],
    check: {
      question: "`rsync -a data /backup` and `rsync -a data/ /backup`: what is the difference?",
      options: ["None", "The first makes `/backup/data`, the second puts the content directly into `/backup`", "The second deletes more", "The first is slower"],
      answer: 1,
      why: "The slash means \"the content of\".",
    },
  },
  {
    slug: "desktop-and-printing",
    title: "The desktop and printing",
    summary: "Windows, buttons and paper on Linux: Wayland and X, D-Bus, printers with CUPS, and text made ready for print.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Servers have no screen. But if you use Linux on your own computer, it helps to know its parts."),
      heading("Layers of a desktop"),
      text("The kernel offers a framebuffer, a piece of memory that the graphics card shows. Nobody wants to paint there directly, so there are layers:"),
      list(
        "Display server: decides what is shown where. Wayland or the older X.",
        "Window manager: frames, moving, closing.",
        "Toolkit: buttons and text fields for programs, such as GTK or Qt.",
        "Desktop environment: all together, such as GNOME or KDE.",
      ),
      heading("X and Wayland"),
      text("In X, one server draws for all programs and hands out events. Programs can run on another machine: `ssh -X host xterm`. Any program can also read the keys of the others."),
      text("In Wayland, each program draws its own window, and the compositor puts them together. Programs are separated from each other. Old programs run through XWayland. `echo $XDG_SESSION_TYPE` says which one you have."),
      text("Looking inside: `xwininfo` and `xev` for windows and events in X, `xinput` for devices, and `libinput list-devices` for both."),
      heading("D-Bus"),
      text("Programs tell each other things over D-Bus: a new Wi-Fi, a headset, \"show this message\". There is a system bus and one for each session. `busctl --user list` and `dbus-monitor --system` let you listen."),
      heading("Printing"),
      text("CUPS receives print jobs, converts them and sends them to the printer. Its page is `http://localhost:631`."),
      code("From the terminal", `
lpstat -p -d                 # printers and the standard one
lp -d office -n 2 -P 1-3 report.pdf      # two copies, pages 1 to 3
lpr -#2 report.pdf           # the same number in the other style
lpq                          # what is waiting?
cancel 42                    # or: lprm 42`),
      text("There are two families of commands with the same task, `lp` from System V and `lpr` from BSD. Printers in the network are usually found by themselves through IPP. Pages used to be sent as PostScript, today mostly as PDF, and filters translate them for the printer."),
      text("`lp -o landscape -o fit-to-page -o number-up=2` turns, fits, and puts two pages on one sheet."),
      heading("Text ready for paper"),
      code("From long lines to pages", `
fmt -w 65 letter.txt               # fill lines up to 65 signs
fold -s -w 40 letter.txt           # break long lines between words
pr -l 60 -h "List" -2 names.txt    # pages with title, in two columns
nl -ba program.sh                  # number all lines
printf '%-20s %8.2f\\n' Lamp 19.5   # columns with fixed width`),
      text("For real typesetting there is `groff`, which also makes the manual pages: `man -t ls > ls.ps`. `a2ps` prints program text nicely. For tables, `tbl` prepares data for groff. Today people often write Markdown and use `pandoc report.md -o report.pdf`, or LaTeX for formulas."),
    ],
    check: {
      question: "Which one draws the content of a window in Wayland?",
      options: ["The kernel", "The printer", "The program itself", "The window manager"],
      answer: 2,
      why: "The compositor only puts the finished windows together.",
    },
  },
  {
    slug: "virtual-machines-and-containers",
    title: "Virtual machines and containers",
    summary: "Two ways to share one computer: a whole pretended machine, or only separate rooms for processes.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Why run one computer inside another? To try systems, to keep things apart, and to use hardware better."),
      heading("Virtual machines"),
      text("A hypervisor pretends to be a complete computer. The guest has its own kernel and does not need to know it."),
      list(
        "Type 1 runs directly on the hardware, such as ESXi, Xen, Hyper-V, or KVM as part of Linux.",
        "Type 2 is a program on your system, such as VirtualBox.",
      ),
      text("Processors help with special instructions. Disks and network cards are often paravirtual: the guest uses drivers that know that they are in a virtual machine (`virtio`), which is quicker."),
      code("With KVM", `
virt-install --name test --memory 2048 --vcpus 2 --disk size=20 --cdrom ubuntu.iso --os-variant ubuntu24.04
virsh list --all
virsh snapshot-create-as test before-update`),
      text("Disadvantages: each guest needs its own updates, memory and start time, and a slow neighbour can take your disk."),
      heading("Containers"),
      text("All containers share one kernel. Each has its own view through namespaces, limits through control groups, and its own filesystem from an image."),
      code("A room with its own process numbers", `
sudo unshare --pid --fork --mount-proc bash
ps aux          # you see only your own processes`),
      text("`chroot` was the first step: another root folder, nothing more. LXC containers behave like small machines with many processes. Docker and Podman containers hold one program. Podman works without a central service and without root."),
      heading("Which one?"),
      list(
        "Another kernel, Windows, or guests you do not trust: a virtual machine.",
        "Many copies of your own programs, quick starts: containers.",
        "Both: cloud providers run containers inside small virtual machines.",
      ),
      text("Containers are not a safe wall by default: root inside is close to root outside. They also hide problems, such as an old image that nobody updates, and they are short-lived, so data belongs in volumes."),
      heading("Smaller separations"),
      text("A language can bring its own packages for one project: `python3 -m venv .venv` for Python, `node_modules` for Node. This keeps versions apart, but gives no protection."),
    ],
    check: {
      question: "You must run software for a different kernel version. What do you need?",
      options: ["A container", "A virtual machine", "`chroot`", "A Python environment"],
      answer: 1,
      why: "Containers always use the kernel of the host.",
    },
  },
];
