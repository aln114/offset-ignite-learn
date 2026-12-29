import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const linuxBasics: Lesson[] = [
  {
    slug: "finding-your-way-in-the-shell",
    title: "Finding your way in the shell",
    summary: "Move through folders, copy and remove files, find help and learn which folder holds what on a Linux system.",
    level: "beginner",
    minutes: 9,
    body: [
      text("The shell is a program that reads what you type and starts other programs. On a server there is often nothing else, so half an hour with it pays off for years."),
      code("Where am I, and what is here?", `
pwd                    # print the current folder
ls -lh                 # list with sizes that people can read
ls -la                 # include hidden files, which start with a dot
cd /var/log            # go to a folder; cd alone goes home, cd - goes back
file report.bin        # what kind of file is this?
less syslog            # read page by page: / searches, q quits`),
      text("A path that starts with `/` counts from the top, called the root. Any other path counts from where you are. `.` is this folder, `..` the one above and `~` your home."),
      heading("Work with files"),
      code("Create, copy, move, remove", `
mkdir -p shop/data/2026     # create all missing levels
cp -r shop shop-copy        # copy a folder with its contents
mv old.txt new.txt          # rename or move
rm -i draft.txt             # ask before removing
ln -s /opt/app-1.4 current  # a symbolic link: a signpost to another path`),
      text("There is no recycle bin. Before `rm` with a pattern, run `ls` with the same pattern. A hard link is a second name for the same file, and the data stays until the last name is gone. A symbolic link stores only a path and breaks if the target moves."),
      heading("Patterns"),
      text("The shell replaces patterns before the program starts. `*.log` means all names that end in `.log`, `?` is one character, and `[0-9]` is one digit."),
      heading("Which folder holds what"),
      list(
        "`/etc`: settings of the system.",
        "`/var`: data that changes, such as logs in `/var/log`.",
        "`/usr`: installed programs and libraries. `/usr/local` is for what you install yourself.",
        "`/home`: the users' own folders. `/root` is the administrator's.",
        "`/tmp`: temporary files, often emptied at restart.",
        "`/dev`: devices that look like files. `/proc` and `/sys`: live information from the kernel.",
        "`/boot`: what is needed to start.",
      ),
      heading("Help is built in"),
      text("`man ls` opens the manual, `ls --help` gives a summary, `type cd` says what kind of command something is, and `apropos copy` searches descriptions."),
      heading("Type less"),
      list(
        "Tab completes names. Press it twice to see the choices.",
        "Ctrl+R searches your earlier commands. Ctrl+A and Ctrl+E jump to the start and end of the line.",
        "Ctrl+C stops a program. Ctrl+D says \"no more input\".",
        "`alias ll='ls -lh'` creates a short name. Put it in `~/.bashrc` to keep it.",
      ),
      note("In the `vi` editor, press `i` to write, Esc to stop writing, then type `:wq` to save and leave, or `:q!` to leave without saving."),
    ],
    check: {
      question: "Which folder usually holds system settings?",
      options: ["`/var`", "`/etc`", "`/tmp`", "`/dev`"],
      answer: 1,
      why: "`/etc` contains the configuration files, mostly as plain text.",
    },
  },
];

export const linuxMore: Lesson[] = [
  {
    slug: "users-packages-and-remote-machines",
    title: "Users, packages and remote machines",
    summary: "Change owners and rights, install software, search for files, make archives and work on another machine through SSH.",
    level: "beginner",
    minutes: 9,
    body: [
      text("Linux was made for many people on one machine. Every file and every running program belongs to a user, and only the administrator, called root, may do everything."),
      heading("Users and rights"),
      code("Owners, modes and changing identity", `
id                             # who am I, and in which groups?
sudo chown app:app /srv/app    # change owner and group
chmod 640 app.conf             # owner read and write, group read, others nothing
umask 027                      # what new files must not allow
sudo -u app whoami             # run one command as another user
sudo -i                        # a root shell; leave it soon`),
      text("Accounts are listed in `/etc/passwd`, and scrambled passwords in `/etc/shadow`, which only root can read. Edit the rules for `sudo` with `visudo`, because it checks for mistakes that would lock you out. A program with the setuid bit runs with the rights of its owner. The `passwd` command needs this. Avoid it for your own."),
      heading("Installing software"),
      text("A package holds a program with a list of what it needs. A package manager fetches both from a trusted source."),
      code("The same jobs in two families", `
sudo apt update && sudo apt install jq     # Debian, Ubuntu
sudo dnf install jq                        # Fedora, Red Hat
dpkg -S /usr/bin/jq                        # which package owns this file?
rpm -qf /usr/bin/jq`),
      text("Software from source code is usually built with `./configure`, `make` and `sudo make install`. Use a package if there is one, because it can be updated and removed cleanly."),
      heading("Searching for files"),
      code("find: where, what, and then", `
find /var/log -name '*.log' -size +100M          # large logs
find . -type f -mtime -1                         # changed in the last day
find . -name '*.tmp' -print                      # look first ...
find . -name '*.tmp' -delete                     # ... then delete`),
      heading("Archives and copies"),
      code("Pack, unpack and synchronise", `
tar -czf logs.tar.gz logs/        # create a compressed archive
tar -tzf logs.tar.gz              # list the contents
tar -xzf logs.tar.gz -C /tmp      # unpack somewhere else
rsync -av --dry-run site/ backup/site/   # copy only what changed; try first`),
      heading("Another machine"),
      code("SSH with a key", `
ssh-keygen -t ed25519                         # makes a private and a public half
ssh-copy-id asha@server.example               # put the public half on the server
ssh asha@server.example 'df -h'               # run one command there
scp report.pdf asha@server.example:/tmp/      # copy a file
ssh -L 5433:localhost:5432 asha@server.example  # reach its database through a tunnel`),
      text("On the first connection, SSH shows the server's fingerprint. Compare it with one you got another way. A later warning that the key changed can mean a new installation or an attacker, so find out before you continue."),
      note("Never share the private half of a key, and protect it with a passphrase. On the server, switch off password login once keys work."),
    ],
    check: {
      question: "Which half of an SSH key goes on the server?",
      options: ["The private half", "The public half", "Both", "Neither"],
      answer: 1,
      why: "The public half may be known to anyone. The private one proves who you are and stays with you.",
    },
  },
  {
    slug: "disks-and-filesystems",
    title: "Disks and filesystems",
    summary: "Learn how devices, partitions and filesystems fit together, and how to add, grow and check storage.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Between a disk and a folder with files lie several layers. Knowing them helps when a disk is full, new or broken."),
      heading("The layers"),
      steps(
        "The device, such as `/dev/sda` or `/dev/nvme0n1`. The kernel shows hardware as files.",
        "A partition, which is a slice of the device, such as `/dev/sda1`. The table that lists them is GPT on modern systems and MBR on old ones.",
        "Optionally, LVM: it joins partitions into one pool and cuts flexible volumes from it.",
        "A filesystem, such as ext4 or XFS, which knows files and folders.",
        "A mount point: the folder where the filesystem appears.",
      ),
      code("Look before you touch", `
lsblk -f            # devices, partitions, filesystems, mount points
df -h               # how full is each filesystem?
df -i               # how many files can still be created?
du -xsh /var/*      # which folder is large?`),
      heading("A new disk"),
      code("These commands destroy what is on /dev/sdb1", `
sudo mkfs.ext4 /dev/sdb1
sudo mkdir -p /data
sudo mount /dev/sdb1 /data
sudo blkid /dev/sdb1       # note the UUID for the next step`),
      text("To mount it at each start, add a line to `/etc/fstab`. Use the UUID, a fixed id, because names such as `sdb` can change when disks are added. Test with `sudo mount -a`, since a mistake here can stop the machine from starting."),
      code("/etc/fstab", `
UUID=1f0c...  /data  ext4  defaults,nofail  0  2`),
      heading("Inside a filesystem"),
      text("A file has two parts. The inode holds the owner, rights, times and the places of the data. The folder holds only names with inode numbers. This explains hard links, and it explains \"no space left\" with free space: millions of tiny files can use up all inodes."),
      text("Deleting a file that a program still has open frees nothing until the program closes it. `sudo lsof +L1` shows such files. Restart the program to release the space."),
      heading("Growing"),
      code("With LVM, while it is in use", `
sudo vgs                                  # is there free room in the pool?
sudo lvextend -L +20G --resizefs /dev/vg0/data`),
      heading("Damage and speed"),
      list(
        "Modern filesystems keep a journal of planned changes, so they recover quickly after a power cut.",
        "`fsck` repairs. Never run it on a mounted filesystem.",
        "Data waits in memory before it reaches the disk. `sync` forces it out, and so does a clean unmount.",
        "Swap is disk space used as slow extra memory. A little is normal, and constant use means that memory is too small.",
        "`iostat -x 1` shows how busy each device is.",
      ),
      note("If `umount` says \"target is busy\", `sudo lsof /data` shows who is using it. Often it is your own shell standing in that folder."),
    ],
    check: {
      question: "`df -h` shows free space, but no file can be created. What should you check?",
      options: ["The network", "`df -i`", "The time zone", "`/etc/passwd`"],
      answer: 1,
      why: "The filesystem may have run out of inodes, which happens with very many small files.",
    },
  },
  {
    slug: "boot-services-logs-and-timers",
    title: "Boot, services, logs and timers",
    summary: "Follow a machine from power-on to login, write a systemd service, read the journal and run jobs on a schedule.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("When a server does not come back after a restart, or a job did not run last night, you need to know who starts what."),
      heading("From power to login"),
      steps(
        "The firmware checks the hardware and finds a boot loader, usually GRUB.",
        "The boot loader loads the kernel and a small temporary filesystem with the drivers it needs.",
        "The kernel sets up memory, devices and the real root filesystem.",
        "It starts the first process, number 1. On most systems this is systemd.",
        "systemd starts everything else, in parallel where it can.",
      ),
      text("The kernel is the core that shares processor, memory and devices among programs. Everything else runs in user space and asks the kernel through system calls. If the system does not start, choose an older kernel or recovery mode in the boot menu."),
      heading("A service of your own"),
      code("/etc/systemd/system/shop.service", `
[Unit]
Description=Shop service
After=network-online.target
Wants=network-online.target

[Service]
User=shop
ExecStart=/usr/bin/java -jar /srv/shop/app.jar
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target`),
      code("Start it now and at every boot", `
sudo systemctl daemon-reload
sudo systemctl enable --now shop
systemctl status shop
systemctl list-units --failed`),
      text("`After` sets only the order. `Wants` and `Requires` say that the other unit should be started too, and with `Requires` its failure matters."),
      heading("Logs"),
      code("Ask the journal", `
journalctl -u shop --since "1 hour ago"
journalctl -u shop -f              # follow
journalctl -b -1 -p err            # errors from the previous boot
sudo dmesg -T | tail               # messages from the kernel`),
      text("Some programs write files under `/var/log` instead. `logrotate` renames and compresses them so that they do not fill the disk."),
      heading("On a schedule"),
      code("crontab -e, in five fields: minute, hour, day, month, weekday", `
30 2 * * *   /srv/shop/backup.sh >> /var/log/shop-backup.log 2>&1
*/10 * * * * /srv/shop/check.sh`),
      text("Cron runs with few environment variables, so use full paths. A systemd timer does the same job. It also writes to the journal and can catch up on a run that was missed while the machine was off."),
      heading("The right time"),
      text("Logs from two machines are useful only if their clocks agree. A time service such as chrony corrects small errors all day. Check with `timedatectl`, and run servers in UTC."),
      heading("The environment"),
      text("Environment variables are named values that a program gets from its parent. `PATH` lists the folders in which commands are searched. `export` passes a variable on. A login shell reads `~/.profile`, and other shells read `~/.bashrc`."),
      heading("Limits on a service"),
      text("The kernel can group processes and limit their processor time and memory, through control groups. In a unit file, `MemoryMax=1G` does it. Containers use the same mechanism, along with namespaces that give them their own view of the system. A virtual machine goes further and runs its own kernel."),
    ],
    check: {
      question: "A script works by hand but not from cron. What is the most common reason?",
      options: ["Cron is slower", "Cron has a small environment and a short `PATH`", "Cron allows only Python", "The disk is full"],
      answer: 1,
      why: "Commands are not found or variables are missing. Full paths and a log file show it quickly.",
    },
  },
];
