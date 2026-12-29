import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { linuxBasics, linuxMore } from "./more/linux";
import { linuxDetail } from "./detail/linux";

export const linux: Track = {
  id: "linux",
  title: "Linux and networking",
  description: "The commands and network basics you need when a service on a server or in a container does not behave.",
  lessons: [
    ...linuxBasics,
    {
      slug: "files-permissions-and-processes",
      title: "Files, permissions and processes",
      summary: "Read permissions with confidence, understand what a process is, and stop one without losing its work.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Almost everything on Linux is a file or a process. If you can read who owns a file and what a process is doing, most \"it works on my machine\" problems become clear."),
        heading("Reading permissions"),
        code("One line of ls -l", `
-rw-r----- 1 orders app 2048 Mar  1 09:00 config.yml
# type, then owner, group, everyone else
# owner "orders" may read and write, group "app" may read, others nothing`),
        text("Numbers mean the same thing: read is 4, write is 2, execute is 1. So 640 is `rw-r-----`. On a directory, execute means permission to enter it. A file can be readable and still out of reach, because a folder above it cannot be entered."),
        code("Changing them", `
chmod 640 config.yml          # set by number
chmod u+x deploy.sh           # let the owner run it
sudo chown orders:app config.yml`),
        text("`chmod 777` makes an error disappear by letting everyone change the file. Find out which user the process runs as, and give that user what it needs."),
        heading("Processes and signals"),
        code("Look, then ask politely", `
ps aux | grep '[o]rders'     # the brackets keep grep itself out of the list
kill 4711                    # SIGTERM: please finish and stop
kill -9 4711                 # SIGKILL: stopped at once, no clean-up`),
        text("SIGTERM lets a program finish requests and close files. SIGKILL gives it no chance. Wait a while before you use the second. Docker and Kubernetes do the same: they send SIGTERM, wait, then send SIGKILL."),
        heading("Services"),
        code("With systemd", `
systemctl status orders
sudo systemctl restart orders
journalctl -u orders --since "10 min ago"`),
        note("Run services as their own user without special rights. If someone breaks into the service, they get that user's access and no more."),
      ],
      check: {
        question: "A file has mode 644, but the service gets \"Permission denied\" reading it. What is a likely cause?",
        options: ["The file is too large", "The service may not enter one of the directories above it", "644 prevents reading", "The file needs execute permission"],
        answer: 1,
        why: "Reaching a file needs execute permission on every directory in its path.",
      },
    },
    {
      slug: "when-a-server-is-slow",
      title: "When a server is slow",
      summary: "Check processor, memory, disk and open files in a fixed order, and tell a real limit from a harmless number.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A slow server is short of something. Check the possible shortages in the same order each time, and write down what you see before you restart anything. A restart removes the evidence."),
        code("A first look, in about a minute", `
uptime                 # load average over 1, 5 and 15 minutes
free -h                # memory
df -h                  # disk space
df -i                  # number of files left (inodes)
top                    # which process uses what
dmesg -T | tail        # messages from the kernel, such as killed processes`),
        heading("Load average"),
        text("It counts processes that are running, waiting for a processor, or stuck waiting for a disk. Compare it with the number of cores, which `nproc` prints. A load of 8 is fine on 16 cores and heavy on 2. High load with idle processors points to the disk."),
        heading("Memory"),
        text("Linux uses spare memory to cache files, so \"free\" is nearly always low. Look at the \"available\" column. If memory really runs out, the kernel picks a process and kills it. Your service then vanishes without a line in its own log, and `dmesg` shows \"Out of memory\"."),
        heading("Disk"),
        code("Find what fills it", `
sudo du -xh /var --max-depth=2 | sort -h | tail
sudo lsof +L1          # deleted files that a process still holds open`),
        text("The second command solves a classic puzzle. Someone deletes a huge log, and the disk stays full. The space comes back only when the process closes the file or restarts."),
        heading("Too many open files"),
        text("Each connection and each file uses a descriptor, and every process has a limit. \"Too many open files\" usually means that connections are never closed. Raising the limit buys time while you look for the leak."),
        note("Take the numbers when everything is well, too. Without them, you cannot tell whether a load of 6 is the problem or a normal Tuesday."),
      ],
      check: {
        question: "`free` shows only 200 MB free, but 9 GB available. What should you do?",
        options: ["Add memory at once", "Nothing: Linux is using spare memory as a cache", "Restart the server", "Turn off the cache"],
        answer: 1,
        why: "The cache is given up as soon as programs need the memory. The available column already counts it.",
      },
    },
    {
      slug: "how-a-request-crosses-the-network",
      title: "How a request crosses the network",
      summary: "Follow a request through DNS, TCP and TLS, and learn what each step looks like when it fails.",
      level: "beginner",
      minutes: 9,
      body: [
        text("When you open `https://shop.example.com`, four things happen in order. Each has its own way of failing, and the error message usually tells you which one it was."),
        steps(
          "DNS turns the name into an IP address.",
          "TCP opens a connection to that address and a port, here 443.",
          "TLS checks the certificate and agrees on encryption.",
          "HTTP sends the request and receives the answer.",
        ),
        heading("Addresses and ranges"),
        text("`10.0.4.0/24` describes a range. The number after the slash says how many of the 32 bits are fixed. With 24 fixed, 8 are left, which gives 256 addresses. A `/16` has 65,536. The ranges `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16` are private and cannot be reached from the internet."),
        text("A service listening on `127.0.0.1` accepts connections only from the same machine. Inside a container, that means only from the container itself. Listen on `0.0.0.0` to accept others."),
        heading("Refused or timed out?"),
        list(
          "\"Connection refused\": you reached the machine, and nothing listens on that port. Check that the service runs and uses the port you expect.",
          "\"Connection timed out\": nobody answered. Usually a firewall, a security group or a missing route dropped the packets.",
          "\"Could not resolve host\": DNS failed, so no connection was even tried.",
          "\"Certificate has expired\" or \"does not match\": the network is fine, and TLS is not.",
        ),
        heading("TCP and UDP"),
        text("TCP sets up a connection, delivers everything in order and sends lost packets again. UDP sends and forgets. Most services use TCP. DNS mostly uses UDP, and HTTP/3 builds its own reliability on top of UDP."),
        note("DNS answers are cached for the lifetime set in the record. Lower it a day before you move a service, and the change will reach everyone quickly."),
      ],
      check: {
        question: "A call to another server times out instead of being refused. What do you check first?",
        options: ["The TLS certificate", "Firewall and security group rules", "The HTTP status code", "The application's log level"],
        answer: 1,
        why: "A refusal means the machine answered. Silence usually means that something on the way dropped the packets.",
      },
    },
    {
      slug: "finding-a-network-fault",
      title: "Finding a network fault",
      summary: "Test one layer at a time with a handful of commands, and find out where a connection really breaks.",
      level: "intermediate",
      minutes: 7,
      body: [
        text("Test from the machine that has the problem. A connection that works from your laptop says little about the path between two servers."),
        code("One layer at a time", `
getent hosts shop.example.com                    # 1. does the name resolve here?
nc -vz shop.example.com 443                      # 2. can I open the port?
curl -v https://shop.example.com/health          # 3. what do TLS and HTTP say?`),
        text("Stop at the first step that fails. Everything after it will fail too, and only distracts you."),
        heading("Is it listening?"),
        code("On the server itself", `
ss -ltnp                               # listening TCP ports and their processes
curl -s http://127.0.0.1:8080/health   # does it answer locally?`),
        text("If it answers locally and not from outside, look at the address it listens on, then at the firewall."),
        heading("Where does the time go?"),
        code("Timing one request", `
curl -s -o /dev/null -w 'dns %{time_namelookup}  connect %{time_connect}  tls %{time_appconnect}  first byte %{time_starttransfer}  total %{time_total}\\n' https://shop.example.com/`),
        text("The numbers add up from the start of the request. If \"connect\" is quick and \"first byte\" is slow, the network is fine and the application needs the time."),
        heading("When you need to see the packets"),
        code("Capture briefly", `
sudo tcpdump -ni any host 10.0.4.17 and port 5432 -c 20`),
        text("If you see your packets go out and none come back, the fault is beyond this machine. Captures can contain personal data, so keep them short and delete them afterwards."),
        note("`ping` proves less than people think. Many networks block it while everything else works. Test the port you actually need."),
      ],
      check: {
        question: "`curl` to `127.0.0.1:8080` works on the server, but other machines are refused. What is most likely?",
        options: ["DNS is wrong", "The service listens only on `127.0.0.1`", "The certificate has expired", "The disk is full"],
        answer: 1,
        why: "Bound to the loopback address, it accepts only local connections. Others reach the machine and find nothing listening.",
      },
    },
    ...linuxMore,
    ...linuxDetail,
  ],
  questions: [
    { id: "linux-1", question: "What is the difference between a process and a thread on Linux?", answer: ["A process has its own memory. Threads inside it share that memory, so they can exchange data directly and can also damage each other's.", "If a process crashes, others carry on. A crash in one thread usually ends the whole process."], followUp: "Why do containers show only their own processes?" },
    { id: "linux-2", question: "What is a zombie process?", answer: ["It is a process that has ended but whose parent has not yet collected its exit code. It uses no memory or processor time, only an entry in the process table.", "You cannot kill it, because it is already dead. Fix or restart the parent. In containers, a small init process collects such leftovers."], followUp: "What happens to a process whose parent ends first?" },
    { id: "linux-3", question: "What is the difference between a hard link and a symbolic link?", answer: ["A hard link is a second name for the same file. The data stays until every name is removed. A symbolic link is a small file that contains a path, and it breaks if the target moves.", "Hard links work only within one file system and normally not for directories."], followUp: "How can symbolic links make a release switch almost instant?" },
    { id: "linux-4", question: "What does a load balancer at layer 4 do differently from one at layer 7?", answer: ["Layer 4 works with addresses and ports. It forwards connections without looking inside, so it is quick and works with any protocol.", "Layer 7 understands HTTP. It can choose by path or header, end TLS and retry a request, at the price of more work for each one."], followUp: "How does the application learn the visitor's address in each case?" },
    { id: "linux-5", question: "What happens in the TCP handshake, and why does it matter for performance?", answer: ["The client sends SYN, the server answers SYN-ACK, and the client confirms with ACK. That costs one round trip before any data flows, and TLS adds at least one more.", "Across an ocean, each round trip can take 100 ms or more. Reusing connections, through keep-alive or a pool, avoids paying it every time."], followUp: "What does a large number of connections in TIME_WAIT tell you?" },
    { id: "linux-6", question: "What do the load average numbers mean?", answer: ["They are the average number of processes that were running or waiting, over 1, 5 and 15 minutes. On Linux, processes waiting for the disk count as well.", "Compare the number with the count of processor cores. A load of 8 is relaxed on 16 cores and busy on 4. A high load with an idle processor points to a slow disk."], followUp: "Which command would you use next to tell processor load from disk load?" },
    { id: "linux-7", question: "The disk is full, but the files you can see do not add up. What is going on?", answer: ["A process may still hold a deleted file open. Its space is freed only when the last process closes it. `lsof +L1` lists such files, and restarting the process releases them.", "Other causes are a folder hidden beneath a mount point, or a file system that has run out of inodes, which `df -i` shows."], followUp: "How would you free the space without restarting the process?" },
    { id: "linux-8", question: "What is the difference between `kill` and `kill -9`?", answer: ["`kill` sends SIGTERM, which asks the program to stop. It can finish requests, save data and close connections. `kill -9` sends SIGKILL, which the kernel carries out at once. The program gets no chance to clean up.", "Send the first, wait, and use the second only if nothing happens. Docker and Kubernetes work the same way when they stop a container."], followUp: "What should a Spring Boot service do when it receives SIGTERM?" },
  ],
};
