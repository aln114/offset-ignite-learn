import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const dockerDetail: Lesson[] = [
  {
    slug: "builds-debugging-and-trust",
    title: "Builds, debugging and trust",
    summary: "Build for several processors, use caches and secrets, look into tiny containers, and prove where an image comes from.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The simple `docker build` hides a powerful tool."),
      heading("Build better"),
      code("Cache, secret and two processors", `
# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -q dependency:go-offline
COPY src src
RUN --mount=type=cache,target=/root/.m2 --mount=type=secret,id=token mvn -q package

FROM eclipse-temurin:21-jre
COPY --from=build /src/target/app.jar /app.jar
USER 1000
ENTRYPOINT ["java", "-jar", "/app.jar"]`),
      list(
        "`docker buildx build --platform linux/amd64,linux/arm64 -t shop:1.4 --push .` makes one name for both.",
        "Emulation is slow. Build on real machines of each kind or in a cloud service if needed.",
        "Stages can also be targets: `--target build`. Independent stages run side by side.",
        "Order: rarely changing things first. A changed line makes everything after it new.",
        "`CMD` is a default that you replace by writing something after the image name. `ENTRYPOINT` stays, unless you use `--entrypoint`. Use the form with brackets, so that the program gets signals directly.",
        "`COPY` for files, `ADD` only to unpack archives. `ARG` exists only while building, `ENV` also later. `HEALTHCHECK` tells whether it works.",
      ),
      heading("Look inside"),
      list(
        "`docker logs -f --since 10m`, `docker inspect`, `docker stats`, `docker events`, `docker history`, `docker diff`.",
        "`docker exec -it app sh`. If the image has no shell: `docker debug`, or `docker run --rm -it --network container:app --pid container:app nicolaka/netshoot`.",
        "Exit codes: 0 fine, 1 error in the program, 125 Docker itself, 126 not executable, 127 not found, 137 killed (often memory), 143 stopped politely.",
        "`docker init` writes a first Dockerfile and Compose file for your project.",
        "`docker system df` and `docker system prune` for space. Read what will be deleted.",
      ),
      text("Restart rules: `no`, `on-failure:3`, `always`, `unless-stopped`."),
      heading("Trust"),
      list(
        "`docker scout cves shop:1.4` or Trivy lists known weaknesses. Rebuild often, because the base gets repairs.",
        "An SBOM lists the content, and provenance how it was built: `--sbom=true --provenance=true`.",
        "Sign images, for example with Cosign, and let the cluster accept only signed ones. Docker's older Content Trust is over: Docker announced the end of its signing server for 8 December 2026. Remove `DOCKER_CONTENT_TRUST=1` from old scripts.",
        "Fewer rights: not root, `--cap-drop ALL`, `--read-only`, `--security-opt no-new-privileges`, seccomp and AppArmor profiles, user namespaces or a rootless engine.",
      ),
      heading("New kinds of content"),
      list(
        "WebAssembly: small programs in a sandbox, started in milliseconds, for some workloads. Docker Desktop has marked its own support for them as deprecated, so do not plan new work on it.",
        "AI models: Docker can fetch and run models and offers a local address like the usual ones. In Compose, a service can say that it needs a model. The size of the model must fit your memory.",
      ),
      note("The engine itself consists of parts: the command talks to a daemon, which uses containerd, which uses runc. So containers can live on while the daemon is updated."),
    ],
    check: {
      question: "A container ends with code 137. What do you check first?",
      options: ["The spelling of the command", "Whether it was killed for using too much memory", "The port", "The image name"],
      answer: 1,
      why: "137 is 128 + 9, the kill signal. `docker inspect` shows `OOMKilled`.",
    },
  },
  {
    slug: "networks-volumes-swarm-in-detail",
    title: "Networks, volumes and Swarm in detail",
    summary: "Choose a network driver, see how names and ports work inside, keep data, and run stacks on several hosts.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Compose hides these parts. When something fails, it helps to know them."),
      heading("Networks"),
      list(
        "`bridge`: an inner switch on one host. Containers in your own network find each other by name. The default one has no names.",
        "`host`: no wall, ports directly on the host. `none`: nothing.",
        "`overlay`: one network over several hosts. Packets travel inside others (VXLAN, UDP 4789).",
        "`macvlan` and `ipvlan`: the container gets an address in the real network, like its own computer.",
      ),
      text("Each container has its own network space, connected by a virtual cable to the switch. A small DNS server at 127.0.0.11 answers names. Rules in the kernel translate published ports."),
      code("Look at it", `
docker network create --subnet 172.30.0.0/16 shopnet
docker network inspect shopnet
docker run -d --name db --network shopnet --network-alias database postgres:17
docker port web`),
      text("`EXPOSE` is only a note. `-p 127.0.0.1:8080:80` opens only for your own computer."),
      heading("Data"),
      text("The layers of an image are read-only, and a thin one for writing lies on top. A change copies the whole file up first (copy on write). For databases, use a volume, which goes past that."),
      list(
        "Volume: managed by Docker. Bind mount: a folder of the host. `tmpfs`: only in memory.",
        "Backup: `docker run --rm -v data:/d -v \"$PWD\":/b alpine tar czf /b/data.tgz -C /d .`",
        "One volume used by two databases at the same time destroys data.",
      ),
      heading("Compose in detail"),
      code("Parts worth knowing", `
services:
  web:
    build: .
    depends_on: { db: { condition: service_healthy } }
    environment: { DB_HOST: db }
    secrets: [db_password]
    deploy: { resources: { limits: { memory: 512M } } }
    profiles: [full]
  db:
    image: postgres:17
    environment: { POSTGRES_PASSWORD_FILE: /run/secrets/db_password }
    volumes: [data:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD", "pg_isready", "-U", "postgres"], interval: 5s }
secrets: { db_password: { file: ./db_password.txt } }
volumes: { data: {} }`),
      text("`docker compose up -d --build`, `ps`, `logs`, `exec`, `down` (`-v` also deletes data), `watch` to follow code changes. Several files are combined with `-f`."),
      heading("Swarm"),
      text("Several Docker hosts as one. `docker swarm init`, and others join with a token. Use 3 or 5 managers. The connection between them is encrypted, and certificates are renewed by themselves. Lock it, so that a stolen disk is worthless."),
      list(
        "`docker service create --replicas 3 -p 80:8080 shop:1.4`. Every host answers on the port and passes on.",
        "`docker service update --image shop:1.5 --update-parallelism 1 --update-delay 10s web`, `docker service rollback web`.",
        "`docker stack deploy -c compose.yaml shop` uses the same file with a `deploy` part.",
        "Secrets are stored encrypted, and shown only in memory at `/run/secrets`.",
      ),
      text("Swarm is simple and rare today. Most larger places use Kubernetes."),
    ],
    check: {
      question: "Two containers in the default bridge network do not find each other by name. What is the reason?",
      options: ["Docker is broken", "Only networks you create yourself have name lookup", "They need `EXPOSE`", "They need the same image"],
      answer: 1,
      why: "Create a network and put both in it, or use Compose, which does it for you.",
    },
  },
  {
    slug: "new-uses-and-small-images",
    title: "Local AI models, Wasm and very small images",
    summary: "Newer things that Docker can run, a quick test machine, and images with nothing but your program.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Containers began with web servers. Here is what else you will meet."),
      heading("Very small images"),
      list(
        "`alpine`: a tiny Linux of a few megabytes. It uses another C library (musl), which sometimes causes surprises.",
        "Distroless: only the libraries that a language needs. No shell, no package manager.",
        "`scratch`: empty. For programs that need nothing, such as a static Go binary.",
      ),
      text("Less inside means fewer security reports and quicker starts. But you cannot open a shell. `docker debug name` brings its own tools, and so does a second container in the same rooms:"),
      code("Look into a container without a shell", `
docker run -it --rm --pid container:shop --network container:shop nicolaka/netshoot`),
      heading("AI models on your machine"),
      text("Docker Model Runner loads language models like images and offers them through an API in the style of OpenAI. The model runs directly on the host, not in a container, so that it can use the graphics chip."),
      code("Get, ask, use", `
docker model pull ai/smollm2
docker model run ai/smollm2 "Explain a volume in one sentence"
docker model ls`),
      text("A Compose file can list a model beside the services that use it, and Compose passes on its address. Model names change quickly, so look at the catalogue first. A small model fits into a few gigabytes of memory and is good for trying things."),
      heading("WebAssembly"),
      text("Wasm is a compact form of programs that runs in a sandbox on any processor. It starts in milliseconds and is much smaller than a Linux container. Docker can build and start such programs with a special runtime."),
      code("Dockerfile for a Wasm program", `
FROM scratch
COPY app.wasm /app.wasm
ENTRYPOINT ["/app.wasm"]`),
      text("Good for small functions at the edge and for plugins. Not yet for everything: access to network and files goes through a young standard. Docker Desktop has marked its Wasm support as deprecated and will remove it, so use this part to understand the idea. For real work, look at a Wasm runtime of its own, such as Wasmtime or Spin, or at Kubernetes with a Wasm shim."),
      heading("A machine to play with"),
      text("Multipass gives you an Ubuntu machine in one command, on Windows, macOS and Linux: `multipass launch docker --name test`, `multipass shell test`, `multipass delete --purge test`. Good for exercises with several machines, such as Swarm."),
      heading("Where the standards come from"),
      text("The Open Container Initiative describes three things: the image, the running of a container, and the registry. So an image made with Docker also runs with Podman, containerd and Kubernetes."),
    ],
    check: {
      question: "A distroless container behaves strangely. How do you look inside?",
      options: ["`docker exec -it shop bash`", "With `docker debug` or a second container that shares its rooms", "It is impossible", "Install a shell with `apt`"],
      answer: 1,
      why: "There is no shell and no package manager in it, so the tools must come from outside.",
    },
  },
  {
    slug: "docker-from-zero",
    title: "Docker from zero: install and first container",
    summary: "Learn why containers exist, get Docker on your machine, and start, look at and remove your first container.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Start here if you have never typed a Docker command. The other lessons of this course build on it."),
      heading("Why containers exist"),
      text("Once, each program got its own server. Nobody knew how strong it had to be, so people bought too much, and most machines were nearly idle."),
      text("Virtual machines improved this. One strong server pretends to be many small ones. But each of them has a complete operating system that uses memory, needs updates, may need a licence, and takes time to start."),
      text("Containers leave out that part. All containers on a machine share its one operating system kernel. Each gets only its own view: own files, own processes, own network. So they are small, start in a moment, and run the same on a laptop, on a server and in the cloud."),
      text("Analogy: virtual machines are separate houses, each with its own heating and water. Containers are flats in one house. They share the pipes, so building one is cheap, but the walls are thinner."),
      heading("Three words to know"),
      list(
        "Image: the finished package. It does not run, and it never changes.",
        "Container: a running copy of an image. You can start many from one image.",
        "Registry: the store on the network where images are kept. Docker Hub is the best known.",
      ),
      text("The daily work is a chain: write a program, build an image, push it to a registry, and run it as a container somewhere else."),
      heading("Get Docker"),
      list(
        "Windows: install Docker Desktop. It uses WSL 2, a small Linux inside Windows. In a company, check the licence terms, because larger companies must pay.",
        "Mac: install Docker Desktop too. It starts a small hidden Linux machine, because Linux containers need a Linux kernel.",
        "Linux: install Docker Engine from the instructions for your distribution. No hidden machine is needed.",
        "Only want to try? Playgrounds in the browser, such as Play with Docker or Killercoda, give you a test machine for a short time.",
      ),
      text("On Linux, the command first needs `sudo`. Many guides tell you to add yourself to the group `docker`. This is comfortable, but know what it means: whoever can control Docker can get full rights on that machine. Do it on your own computer, not for everyone on a server."),
      heading("Is it there?"),
      code("Ask both halves", `
docker version`),
      text("The answer has two parts, Client and Server. The client is the command that you type. The server, also called daemon or engine, does the work. If only the client answers and the rest says \"failed to connect to the docker API\", the engine is not running. Start Docker Desktop, or on Linux `sudo systemctl start docker`."),
      text("The two talk through an API, so they do not even have to be on the same computer."),
      heading("Your first container"),
      code("Say hello", `
docker run --name one alpine:3.22 echo hello
docker ps
docker ps -a`),
      text("The first line prints `hello`. If the image is not on your machine yet, Docker fetches it first. `docker ps` then shows nothing, and `docker ps -a` shows `one` with the state `Exited (0)`."),
      text("Nothing went wrong. A container lives as long as its main process. `echo` was finished, so the container was, too."),
      heading("One that stays"),
      code("A web server in the background", `
docker run -d --name web -p 8080:80 nginx:1.29-alpine
docker ps`),
      text("Open `http://localhost:8080` in your browser. You see the welcome page of nginx, a web server that you never installed."),
      list(
        "`-d` runs it in the background and gives you your prompt back.",
        "`--name web` is a name for later commands. Without it, Docker invents one.",
        "`-p 8080:80`: port 8080 on your computer leads to port 80 in the container.",
        "`nginx:1.29-alpine` is the image, with its version after the colon.",
      ),
      heading("Look inside and clean up"),
      code("Inside, then away", `
docker exec -it web sh        # a shell inside the container
  ls /usr/share/nginx/html
  exit
docker logs web
docker stop web
docker rm one web             # the containers
docker rmi nginx:1.29-alpine  # the image`),
      text("Leaving this extra shell does not stop the web server, because the shell was not the main process."),
      text("Remove the containers first and the image after them. Docker refuses to remove an image that a container still uses."),
      note("Reading alone does not help here. Type each block, then change one thing: another port, another name, two servers at once."),
    ],
    check: {
      question: "`docker run alpine:3.22 echo hello` printed its text, and `docker ps` shows no container. Why?",
      options: ["The image is broken", "Docker removes every container after one second", "The main process has ended, so the container has stopped", "It only runs on Linux"],
      answer: 2,
      why: "A container lives as long as its main process. `docker ps -a` also shows the stopped ones.",
    },
  },
  {
    slug: "images-names-layers-digests",
    title: "Images from the inside: names, layers and digests",
    summary: "Take an image apart, see why a deleted file still costs space, and learn why the same tag can give you another program.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Everything shown here was run with Docker 29. Your numbers will differ a little."),
      heading("Read a name"),
      code("The full name of an image", `
ghcr.io / garden / shop : 1.5
registry  owner   name   tag`),
      text("What you leave out, Docker fills in. No registry means `docker.io`. No tag means `latest`. No owner means the official images, so `redis` is really `docker.io/library/redis:latest`."),
      text("Official images are looked after by Docker together with the makers. Images of verified publishers come from known companies. Everything else can be put there by anybody. Treat it like a program from an unknown website."),
      heading("A stack of layers"),
      text("Here is a Dockerfile that does something silly on purpose:"),
      code("Dockerfile", `
FROM alpine:3.22
COPY big.bin /big.bin
COPY hours-old.txt /hours.txt
COPY hours-new.txt /hours.txt
RUN rm /big.bin
ENV SHOP=garden
CMD ["cat", "/hours.txt"]`),
      code("Look at its history", `
docker build -t hours:1 .
docker history --format '{{.Size}}  {{.CreatedBy}}' hours:1

0B      CMD ["cat" "/hours.txt"]
0B      ENV SHOP=garden
4.1kB   RUN /bin/sh -c rm /big.bin
8.19kB  COPY hours-new.txt /hours.txt
8.19kB  COPY hours-old.txt /hours.txt
5.01MB  COPY big.bin /big.bin
0B      CMD ["/bin/sh"]
8.97MB  ADD alpine-minirootfs-3.22.8-x86_64.tar.gz /`),
      text("Read it from the bottom up. It tells three things:"),
      list(
        "Instructions that bring files make layers: `FROM`, `COPY`, `RUN`, and a tiny one for `WORKDIR`. `ENV`, `EXPOSE`, `CMD` and `ENTRYPOINT` only write a note, so they show 0B.",
        "The container prints the new hours. Both files exist, but the upper layer hides the lower one.",
        "`big.bin` cannot be seen any more, and still the image carries its 5 MB. The delete only adds a mark on top. Whoever unpacks the image finds the file. This is why a password must never enter a layer.",
      ),
      text("Files that you create and delete within one `RUN` line leave nothing behind. So write `RUN fetch && unpack && rm`, all in one line."),
      heading("Layers are shared"),
      text("Ten images on the same base keep that base once on the disk. When you pull, Docker says `Already exists` for each layer that is there. When you push a second version, only the changed layers travel. The registry stores each layer once, too."),
      text("How the layers become one file system is the job of a storage part, on Linux nearly always overlay. You do not have to choose anything."),
      heading("A tag is a sticker"),
      text("Now the part that causes real outages. We push our image as `hours:1.5` to a small test registry on our own machine, change the file, and push again with the same tag."),
      code("The same tag twice", `
docker run -d --name reg -p 127.0.0.1:5000:5000 registry:3
docker tag hours:1 localhost:5000/hours:1.5
docker push localhost:5000/hours:1.5
docker images --digests localhost:5000/hours      # note sha256:579d...

# change hours-new.txt, then
docker build -t localhost:5000/hours:1.5 .
docker push localhost:5000/hours:1.5              # now sha256:7f98...

docker run --rm localhost:5000/hours:1.5
  Closed for holidays, back on Monday
docker run --rm localhost:5000/hours@sha256:579d...
  Open from 8 to 20, Sunday closed`),
      text("Nobody warned us. The tag now points to the new image. The old one can still be fetched, but only by those who noted its digest."),
      text("Imagine that 1.5 had a security hole and you pushed the repair as 1.5 again. Some servers run the bad 1.5, others the good one, and both report the same name. So give every build a new tag, and never use one twice. Many registries can forbid overwriting. Switch that on."),
      text("A digest is a fingerprint of the content. Change one letter, and it is another digest. For a base image that must not move, write `FROM alpine:3.22@sha256:...` in the Dockerfile. A tool such as Renovate or Dependabot can propose newer ones."),
      text("`latest` is an ordinary tag, too. It is only the default word. If nobody moved it to the newest version, it points to an old one."),
      heading("One name for many processors"),
      code("Ask the registry", `
docker buildx imagetools inspect alpine:3.22

Name:      docker.io/library/alpine:3.22
MediaType: application/vnd.oci.image.index.v1+json
Manifests:
  Platform:  linux/amd64
  Platform:  linux/arm/v6
  ...`),
      text("Behind one tag stands a list. For each kind of processor, it names a manifest, and that one names the settings and the layers. Your machine reads the list and takes its own line. That is why the same command works on a Mac with an ARM chip and on a server with an Intel chip. If your kind is missing, you get \"no matching manifest\"."),
      text("Lines with `unknown/unknown` are no strange computers. They hold extra documents about the build, such as the list of parts."),
      heading("Throw away"),
      text("`docker rmi name:tag` removes the tag, and the layers go when nobody needs them any longer. After many builds, images without any name may remain. They are called dangling. `docker image prune` removes these, and `docker image prune -a` removes every image that no container uses."),
    ],
    check: {
      question: "A Dockerfile copies a 5 MB file and deletes it in the next `RUN`. How large is the image?",
      options: ["Without the 5 MB, because the file is gone", "It still contains the 5 MB, because the earlier layer stays", "Exactly the size of the base image", "That depends on the registry"],
      answer: 1,
      why: "Layers are never changed. The later one only hides the file.",
    },
  },
  {
    slug: "the-life-of-a-container",
    title: "The life of a container",
    summary: "Start, stop, change and restart containers, understand what decides the start command, and choose the right restart rule.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A container is created, runs, stops, may start again, and is removed at some point. Know what happens in each step, and most surprises disappear."),
      heading("What does it start?"),
      text("Three places can decide it:"),
      code("Dockerfile of a small greeting", `
FROM alpine:3.22
ENTRYPOINT ["echo", "Hello"]
CMD ["world"]`),
      code("The same image, three ways", `
docker build -t greet .
docker run --rm greet                          # Hello world
docker run --rm greet Asha                     # Hello Asha
docker run --rm --entrypoint date greet +%Y    # 2026`),
      list(
        "`ENTRYPOINT` is the program.",
        "`CMD` holds the arguments. What you write after the image name replaces it.",
        "Without an `ENTRYPOINT`, `CMD` is the whole command, and what you write replaces all of it.",
      ),
      text("You may read that an entry point cannot be changed from outside. It can, with `--entrypoint`, as the last line shows. This is useful for looking into an image that ends at once: `docker run -it --rm --entrypoint sh image`."),
      text("To see what an image would do, ask it: `docker image inspect --format '{{.Config.Entrypoint}} {{.Config.Cmd}}' greet`."),
      heading("Process number 1"),
      text("Inside, the first process has the number 1. When it ends, the container stops, however many others are running."),
      code("Who is in there?", `
docker run -d --name two alpine:3.22 sleep 1000
docker exec two ps
PID   USER     TIME  COMMAND
    1 root      0:00 sleep 1000
    6 root      0:00 ps`),
      text("`docker exec` starts an extra process beside it. With `-it` you get a shell to type in. If you attached yourself to the main process instead, `exit` would end it and the container with it. Leave without ending it by pressing Ctrl+P and then Ctrl+Q."),
      heading("Stopping politely"),
      text("`docker stop` sends the signal TERM: please finish. After ten seconds, it sends KILL. Measured:"),
      code("Two ways to stop", `
docker stop two                 10.2 seconds, exit code 137
docker run -d --init --name ini alpine:3.22 sleep 1000
docker stop ini                  0.3 seconds, exit code 143`),
      text("Why did `sleep` not listen? The kernel protects process 1. A signal that this process does not handle itself has no effect. `--init` puts a tiny parent in front that passes signals on and cleans up after dead children. Java handles TERM itself, so a Java service needs no such help, as long as no shell stands in between."),
      text("137 is 128 + 9, for KILL. 143 is 128 + 15, for TERM. So 143 after a stop is good news."),
      heading("Stopped is not gone"),
      text("Every container has its own thin layer for writing. It stays when you stop the container and is lost when you remove it."),
      code("What survives?", `
docker run -d --init --name desk alpine:3.22 sleep 1000
docker exec desk sh -c 'echo "3 roses" > /note'
docker stop desk && docker start desk
docker exec desk cat /note       # 3 roses
docker diff desk                 # A /note
docker rm -f desk                # now the note is lost`),
      text("`docker diff` lists what has changed against the image: A for added, C for changed, D for deleted. If it shows something that you want to keep, you need a volume. If it shows a repair that somebody made by hand, put it into the Dockerfile."),
      heading("Who starts it again?"),
      code("Restart rules, tried out", `
rule             ends with error   ends well   you stop it   engine restarts
no               stays down        stays       stays         stays down
on-failure:2     2 more tries      stays       stays         starts, if it ended with an error
always           starts again      starts      stays         starts, even if you stopped it
unless-stopped   starts again      starts      stays         starts, but not if you stopped it`),
      text("Set it with `docker run -d --restart unless-stopped ...` or in Compose with `restart: unless-stopped`."),
      text("In a test, a container that ends after one second was restarted five times within nine seconds by `always`. The pauses grow each time, so that a broken program does not eat the whole machine. An odd detail from the same test: after `docker stop`, the exit code is 143, which counts as an error. So `on-failure` starts such a container again when the engine restarts."),
      text("Docker restarts the same container and does not make a new one. `docker inspect --format '{{.RestartCount}}' name` tells how often."),
      note("A restart rule hides trouble. The service seems to be up, but falls over every minute. Watch the restart count, not only the state."),
      heading("No shell inside?"),
      text("Small images have no shell and no tools. That is good for safety and bad for you when something fails. Two ways:"),
      list(
        "`docker debug name` brings a shell with its own set of tools, and leaves the image alone. In a running container, changes to its files are real. For an image or a stopped container, they vanish when you leave. It comes with Docker Desktop. The command `entrypoint` in it shows and tests the start command.",
        "Everywhere else: `docker run -it --rm --pid container:name --network container:name busybox`. It shares processes and network with the other container.",
      ),
    ],
    check: {
      question: "A container uses `--restart always`. You stop it by hand. Later, the server restarts. What happens?",
      options: ["It stays down, because you stopped it", "It starts again", "Docker asks you", "It is removed"],
      answer: 1,
      why: "`always` forgets that you stopped it as soon as the engine starts again. `unless-stopped` remembers.",
    },
  },
  {
    slug: "package-an-app-step-by-step",
    title: "Package an app, step by step",
    summary: "Take a small Java program from source code to a tested image, watch the cache work, and build only the part you need.",
    level: "beginner",
    minutes: 15,
    body: [
      text("You need nothing but Docker for this. Java does not have to be on your machine, because the compiler runs in a container, too."),
      heading("The program"),
      text("Make a folder with a subfolder `src` and this file in it. It has no library, only what Java brings."),
      code("src/Shop.java", `
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

public class Shop {
    public static void main(String[] args) throws Exception {
        String redis = System.getenv("REDIS_HOST");
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
        server.createContext("/", exchange -> {
            String text = redis == null
                ? "Hello from the garden shop\\n"
                : "Visits: " + count(redis) + "\\n";
            byte[] body = text.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        Runtime.getRuntime().addShutdownHook(
            new Thread(() -> System.out.println("Closing the shop")));
        server.start();
        System.out.println("Open on port 8080");
    }

    static String count(String host) throws IOException {
        try (Socket socket = new Socket(host, 6379)) {
            socket.getOutputStream().write(
                "INCR visits\\r\\n".getBytes(StandardCharsets.UTF_8));
            String answer = new BufferedReader(
                new InputStreamReader(socket.getInputStream())).readLine();
            return answer.substring(1);
        }
    }
}`),
      text("The part with Redis sleeps for now. The next lesson wakes it."),
      heading("The recipe"),
      code("Dockerfile", `
FROM eclipse-temurin:25-jdk-alpine AS build
WORKDIR /work
COPY src/ src/
RUN javac -d classes src/Shop.java

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
RUN adduser -D shop
COPY --from=build /work/classes/ ./
USER shop
EXPOSE 8080
ENTRYPOINT ["java", "Shop"]`),
      list(
        "Two `FROM` lines are two stages. The first has the compiler. The second has only what is needed to run.",
        "`WORKDIR` makes the folder and moves into it.",
        "`COPY --from=build` fetches the result out of the first stage. All else of that stage stays behind.",
        "`USER shop`: from here on without administrator rights.",
        "`EXPOSE` is a note for the reader.",
      ),
      text("Put a `.dockerignore` beside it with the lines `.git` and `*.md`. What stands there is not even sent to the builder."),
      text("No idea how to begin for your own project? `docker init` asks a few questions and writes a first Dockerfile, a `.dockerignore` and a Compose file. Read them before you trust them."),
      heading("Build"),
      code("The first image", `
docker build -t shop:1.0 .`),
      text("The dot at the end is easy to forget. It names the build context: the folder whose files the build may use. Nothing outside it can be copied."),
      text("In the output, you see the steps of both stages. Steps that do not wait for each other run at the same time."),
      heading("Run and test"),
      code("Does it work?", `
docker run -d --name shop -p 5005:8080 shop:1.0
curl localhost:5005          # Hello from the garden shop
docker logs shop             # Open on port 8080
docker exec shop id          # uid=1000(shop) ...
docker stop shop
docker logs shop             # ... Closing the shop`),
      text("The last line proves that the stop signal reached Java. Write the `ENTRYPOINT` without brackets, try again, and see what changes."),
      text("If the page does not open, check in this order: Is it running (`docker ps -a`)? Is the port mapping there? What does the log say? Is a firewall in between?"),
      heading("Watch the cache"),
      text("Build a second time without a change: all six steps say `CACHED`, and it takes 0.3 seconds. Now change one word in the program and build `shop:1.1`:"),
      code("What is done again", `
[build 2/4] WORKDIR /work             CACHED
[build 3/4] COPY src/ src/            new
[build 4/4] RUN javac ...             new
[stage-1 2/4] WORKDIR /app            CACHED
[stage-1 3/4] RUN adduser -D shop     CACHED
[stage-1 4/4] COPY --from=build ...   new`),
      text("For `COPY`, the builder compares the content of the files. For `RUN`, it compares only the text of the line and what lies under it. So `RUN apk upgrade` from last month counts as unchanged, although newer packages exist. When you want them, build with `--no-cache` or with `--pull`, which looks for a newer base."),
      text("From the first new step on, everything below it in that stage is new. That is why slow and rarely changed things stand on top."),
      heading("Only one part"),
      text("The stages can be asked for by name:"),
      code("Targets", `
docker build --target build -t shop:build .
docker images shop
shop:1.0     314MB
shop:build   426MB`),
      text("With two programs in one repository, use one Dockerfile with a common first stage, and a final stage for each. `--target` picks one, and the builder skips stages that nobody needs. In a test, two stages of four seconds each, on a common start of one second, took 5.6 seconds together and not nine."),
      heading("Send it on its way"),
      code("To a registry", `
docker login
docker tag shop:1.0 your-name/shop:1.0
docker push your-name/shop:1.0`),
      text("The name decides where it goes. A plain `shop:1.0` would go to the official images of Docker Hub, and there you may not write. `docker tag` copies nothing. It adds a second name to the same image."),
      text("On Docker Hub, a new repository is public unless you choose otherwise. Check that nothing secret is inside."),
      heading("Who builds?"),
      text("`docker build` is a client called Buildx. The work is done by BuildKit, the builder. `docker buildx ls` lists your builders. You can add one in a container of its own, `docker buildx create --driver docker-container --name big --use`, which can also build for other processors by imitating them. That is slow for compilers. Builders on real machines of the other kind, or a paid cloud builder with a cache for the whole team, are quicker."),
    ],
    check: {
      question: "You change one line of Java and build again. Which step comes from the cache?",
      options: ["`COPY src/ src/`", "`RUN javac`", "`RUN adduser -D shop`", "None"],
      answer: 2,
      why: "It stands in the other stage, above the copied result, and nothing under it has changed.",
    },
  },
  {
    slug: "a-visit-counter-with-compose",
    title: "A visit counter with Compose",
    summary: "Run the shop with a store for its data, see which command deletes what, and find a mistake that loses data silently.",
    level: "beginner",
    minutes: 13,
    body: [
      text("This lesson continues with the program from \"Package an app, step by step\". Copy its folder and add one file."),
      heading("The file"),
      code("compose.yaml", `
services:
  web:
    build: .
    ports:
      - "5001:8080"
    environment:
      REDIS_HOST: store
    networks: [shop-net]
  store:
    image: redis:8-alpine
    networks: [shop-net]
    volumes:
      - visits:/data

networks:
  shop-net:

volumes:
  visits:`),
      text("Three blocks at the left edge: `services` for the programs, `networks` for the connections, `volumes` for the data. Only `services` is required. Without a network block, Compose makes one for all."),
      text("`web` is built from your Dockerfile, `store` is fetched. `REDIS_HOST: store` works because each service can be reached by its name."),
      heading("Start and count"),
      code("Up", `
docker compose up -d --build
curl localhost:5001     # Visits: 1
curl localhost:5001     # Visits: 2
curl localhost:5001     # Visits: 3
docker compose ps
NAME            SERVICE   STATUS         PORTS
stack-store-1   store     Up 2 seconds   6379/tcp
stack-web-1     web       Up 2 seconds   0.0.0.0:5001->8080/tcp`),
      text("`stack` is the name of my folder. Compose uses it as project name and puts it before everything: `stack-web-1`, the network `stack_shop-net`, the volume `stack_visits`, the image `stack-web`. If two folders have the same name, they get in each other's way. Set `name: shop` at the top of the file to be safe."),
      text("The store has no published port. Only the other services can reach it, and that is right for a store."),
      heading("Which command takes what away?"),
      code("After three visits", `
command                         containers   network   volume    next visit
docker compose stop             stopped      stays     stays     4
docker compose down             removed      removed   stays     4
docker compose down -v          removed      removed   removed   1
docker compose down --rmi all   removed      removed   stays     4, images fetched again`),
      text("`stop` is a pause. `down` clears up and keeps the data. `-v` is for good, and nobody asks you \"are you sure?\"."),
      heading("Changed the file? `restart` does not read it"),
      text("Change the port to `\"5002:8080\"` and try both commands:"),
      code("Two commands that sound alike", `
docker compose restart
docker compose ps       # still 5001
docker compose up -d
docker compose ps       # now 5002, only web was made anew`),
      text("`restart` stops and starts the containers as they are. `up` compares the file with what is running and replaces what differs. The counter went on at 5, because the store was not touched."),
      heading("Three copies?"),
      code("Scaling", `
docker compose up -d --scale web=3
... Bind for 0.0.0.0:5002 failed: port is already allocated`),
      text("One port on your computer can lead to only one container. Leave out the fixed port, `ports: [\"8080\"]`, and each copy gets a free one. Or put a proxy in front. Compose works on one machine. Copies on several machines are the job of Swarm or Kubernetes."),
      heading("The silent mistake"),
      text("Somebody writes `visits:/app` instead of `visits:/data`. What happens?"),
      code("Everything looks fine", `
docker compose up -d
curl localhost:5002     # Visits: 1
curl localhost:5002     # Visits: 2
docker compose down
docker compose up -d
curl localhost:5002     # Visits: 1`),
      text("No error, no warning. The volume exists and is mounted. But Redis writes to `/data`, and there is no volume of yours there."),
      text("How to notice it: read on the page of the image where it keeps its data. Look at the container with `docker inspect --format '{{json .Mounts}}' stack-store-1`. And test it: write something, `down`, `up`, read it again. Do this before real data is in there."),
      note("A backup or a volume that nobody has tested is a hope."),
      heading("Useful around it"),
      list(
        "`docker compose logs -f web` follows one service, `docker compose exec store sh` goes inside.",
        "`docker compose top` shows the processes, `docker compose ls` all projects on the machine.",
        "`docker compose -f other.yaml up` uses another file.",
        "`docker compose config` prints the file as Compose understands it, with all variables filled in. The first help for strange errors.",
      ),
      text("Keep the file in Git. It is also the best description of your system: which parts, which versions, which ports, where the data lives."),
    ],
    check: {
      question: "You changed a port in `compose.yaml`. Which command applies it?",
      options: ["`docker compose restart`", "`docker compose stop` and `start`", "`docker compose up -d`", "`docker compose ps`"],
      answer: 2,
      why: "`up` compares the file with the running containers. `restart` only starts the old ones again.",
    },
  },
  {
    slug: "volumes-in-practice",
    title: "Volumes in practice",
    summary: "Follow data from one container to the next, see what `prune` really deletes, and prevent two writers from losing an update.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A container is meant to be replaced. So everything that matters must live outside it. This lesson tries that out, with the mistakes included."),
      heading("Data that outlives its container"),
      code("Write, delete, read", `
docker run -d --name desk --mount source=orders,target=/data alpine:3.22 \\
  sh -c 'echo "3 roses" > /data/today; sleep 1000'
docker volume rm orders     # refused: volume is in use
docker rm -f desk
docker run --rm --mount source=orders,target=/data,readonly alpine:3.22 cat /data/today
3 roses`),
      text("The volume `orders` was never created on purpose. If the name does not exist, Docker makes the volume. That is comfortable, and a trap: a typing mistake gives you a new, empty volume and no error."),
      text("`readonly` protects the data from a container that only reads. A try to write ends with \"Read-only file system\"."),
      heading("`-v` or `--mount`?"),
      text("Both do the same. `-v orders:/data` is short. `--mount source=orders,target=/data` is longer and stricter. With a folder of the host, the difference counts:"),
      list(
        "`-v /nope:/x` creates the missing folder `/nope`, empty and owned by root.",
        "`--mount type=bind,source=/nope,target=/x` stops with \"bind source path does not exist\".",
      ),
      text("For folders of the host, the strict way finds your mistakes."),
      heading("Where is it?"),
      code("Ask Docker", `
docker volume inspect orders
  "Driver": "local",
  "Mountpoint": "/var/lib/docker/volumes/orders/_data",
  "Scope": "local"`),
      text("On Linux, root can look into this folder. On Windows and Mac, it lies inside the hidden Linux machine. Do not work in it directly. Use a container for that, so that rights and paths are right."),
      text("`local` means: only on this machine. If the container moves to another host, the volume does not come along."),
      heading("Volumes without a name"),
      text("A Dockerfile can contain `VOLUME /data`. Whoever starts this image without giving a volume gets one with a long random name. The same happens with `-v /data` alone. Such volumes pile up, and nobody knows whose they are."),
      code("What prune deletes", `
docker volume prune         # only unused volumes without a name
docker volume prune --all   # every unused volume, also "orders"`),
      text("Unused means: no container has it, not even a stopped one. So right after `docker compose down`, your carefully named database volume is \"unused\". `prune --all` then removes it for good."),
      note("Before any `prune`, run `docker volume ls` and read the list. Better still, have a backup."),
      heading("Several machines, one storage"),
      text("A volume can also lie on a storage system that several hosts reach. The built-in driver can use a network folder:"),
      code("A folder from a file server", `
docker volume create --driver local \\
  --opt type=nfs --opt o=addr=files.example.com,rw \\
  --opt device=:/exports/orders orders-shared`),
      text("For cloud storage or storage networks, there are extra drivers. Check who maintains them. This file server example was not run for this lesson, because it needs such a server."),
      text("Now containers on different hosts can write to the same files. That opens a new problem."),
      heading("Two tills, one stock"),
      text("Two containers each sell one item. Each reads the number, thinks for two seconds, and writes the number minus one."),
      code("Lost update", `
echo 10 > n
two containers at the same time:  n=$(cat n); sleep 2; echo $((n-1)) > n
cat n
9`),
      text("Two items sold, and only one is missing in the stock. Both had read 10. The second one wrote over the first, and neither noticed."),
      code("With a lock", `
flock /d/lock sh -c 'n=$(cat /d/n); sleep 2; echo $((n-1)) > /d/n'
cat n
8`),
      text("Now one waits for the other. A program that keeps changes in memory and writes later has the same problem, even worse: it believes that its data is on the disk."),
      text("Storage does not solve this for you. Either one program owns the files and all others ask it, as with a database, or all of them use locks. Locks over network storage do not work everywhere. And never give the same data folder to two database servers."),
    ],
    check: {
      question: "You run `docker compose down` and later `docker volume prune --all`. What happens to the named database volume?",
      options: ["It is protected by its name", "It is deleted, because no container uses it now", "Docker makes a backup first", "Only its anonymous part is deleted"],
      answer: 1,
      why: "With `--all`, names do not protect. After `down`, no container exists that uses the volume.",
    },
  },
  {
    slug: "container-networks-by-hand",
    title: "Container networks by hand",
    summary: "Build two networks, see who can reach whom, follow a packet to its container, and learn where to look when it does not arrive.",
    level: "intermediate",
    minutes: 15,
    body: [
      text("Compose hides networks well. Here you build them yourself, so that you know what can break."),
      heading("Three parts"),
      list(
        "Each container has a network room of its own: interfaces, addresses, routes, ports, name settings.",
        "A network is a switch in software. On one host, it is a Linux bridge.",
        "Between them lies a cable in software, called veth. One end is in the container and is called `eth0`. The other end is plugged into the bridge.",
      ),
      text("A container can have several cables, and so be in several networks. A part of Docker called libnetwork manages all this. Drivers do the real work: `bridge` on one host, `overlay` across hosts, `macvlan` into the network of your building."),
      heading("Two networks and a bridge builder"),
      code("A web server must not reach the database", `
docker network create front
docker network create back
docker run -d --name web --network front alpine:3.22 sleep 1d
docker run -d --name api --network front alpine:3.22 sleep 1d
docker network connect back api
docker run -d --name db --network back alpine:3.22 sleep 1d`),
      code("Who reaches whom?", `
docker exec web ping -c1 api          64 bytes from 172.18.0.3
docker exec api ping -c1 db           64 bytes from 172.19.0.3
docker exec web ping -c1 db           ping: bad address 'db'
docker exec web ping -c1 172.19.0.3   100% packet loss`),
      text("`api` stands in both networks. `web` does not know the name `db`, and even with the address, nothing arrives. That is a cheap and strong protection: if the web server is broken into, the database is still one step away."),
      text("`docker network create --internal back` goes further. Containers in it cannot reach the internet, either."),
      heading("How names are found"),
      code("Inside web", `
cat /etc/resolv.conf
nameserver 127.0.0.11`),
      steps(
        "The program asks for `api`. Its own network room sends the question to 127.0.0.11.",
        "There, the small DNS server of Docker answers. It knows the containers of the networks in which the asker stands.",
        "Is it a name from outside, such as `example.com`? Then it asks the servers of the host, or those that you give with `--dns`.",
      ),
      text("The first network that Docker makes at installation is called `bridge`, too, and has no such names. A container started without `--network` lands there, and `ping d1` ends with \"bad address\". So always create your own."),
      text("With `--dns-search shop.example`, a short name such as `mail` is tried as `mail.shop.example`."),
      heading("Ports to the outside"),
      code("One port, one container", `
docker run -d --name n1 -p 5005:80 nginx:1.29-alpine
docker port n1
80/tcp -> 0.0.0.0:5005
docker run -d --name n2 -p 5005:80 nginx:1.29-alpine
... Bind for 0.0.0.0:5005 failed: port is already allocated`),
      text("0.0.0.0 means every address of your machine. Rules in the kernel pass packets on. On many Linux servers, these rules come before those of a simple firewall tool such as `ufw`. A port that you believed closed may be open. Bind it to 127.0.0.1, or test from another machine."),
      heading("A real address in the building"),
      text("Sometimes a container must look like a device of its own in the network, for example for old software that expects a fixed address. That is `macvlan`:"),
      code("Into VLAN 100 of the office", `
docker network create -d macvlan \\
  --subnet 192.168.50.0/24 --gateway 192.168.50.1 \\
  --ip-range 192.168.50.128/25 \\
  -o parent=eth0.100 office
docker run -d --name printer-helper --network office alpine:3.22 sleep 1d`),
      list(
        "`parent` is the network card of the host. The ending `.100` selects the VLAN, a separated part of the same cable.",
        "`ip-range` is the part that Docker may give away. Docker does not check whether somebody else uses an address, so ask the network team to keep this part free.",
        "It is quick, since nothing is translated. But the network card must accept packets for several hardware addresses, and most clouds forbid that.",
        "The host itself cannot reach these containers directly. That surprises nearly everyone.",
      ),
      text("This block is an example for a network with VLANs and was not run for this lesson."),
      heading("Where to look when it is silent"),
      steps(
        "Is the container running, and on which networks? `docker network inspect front`.",
        "What does the program say? `docker logs web`. A container's log is what it writes to standard output and standard error. A file inside it is not shown.",
        "Does it listen on 0.0.0.0, or only on 127.0.0.1?",
        "Does the name resolve, does the address answer, does the port answer? In this order.",
        "What does the engine say? `journalctl -u docker` on Linux. For more detail, write `{\"debug\": true, \"log-level\": \"debug\"}` into `/etc/docker/daemon.json` and restart Docker. Take it out again later.",
      ),
      heading("Logs fill disks"),
      text("By default, Docker writes each container's output into a JSON file without any limit. A talkative service can fill the disk in a few weeks. Limit it for all, in `/etc/docker/daemon.json`:"),
      code("At most 30 MB for each container", `
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}`),
      text("It counts for containers that are created after the restart. Other drivers send the logs elsewhere, for example `journald`. With some of them, `docker logs` shows less or nothing, so test it."),
      note("Clean up: `docker rm -f web api db n1 n2`, then `docker network rm front back`. Docker refuses to remove a network while containers are in it."),
    ],
    check: {
      question: "Two containers were started without `--network`. Why does `ping` with the name fail?",
      options: ["`ping` is forbidden in containers", "The default network has no name lookup", "Both have the same address", "They need published ports"],
      answer: 1,
      why: "Only networks that you create yourself offer names. With the address, the ping would work.",
    },
  },
  {
    slug: "what-isolates-a-container",
    title: "What isolates a container",
    summary: "Look at the walls one by one with real commands: views, limits, single rights and forbidden calls to the kernel.",
    level: "advanced",
    minutes: 13,
    body: [
      text("\"A container is just a process.\" This lesson lets you see it. The outputs come from a Linux machine with Docker 29. On Windows and Mac, do it inside a Linux machine."),
      heading("Seen from both sides"),
      code("One process, two numbers", `
docker run -d --name box --hostname till alpine:3.22 sleep 1000
docker exec box ps
    1 root      0:00 sleep 1000
docker inspect --format '{{.State.Pid}}' box
6311
ps -o pid,cmd -p 6311
 6311 sleep 1000`),
      text("Inside, `sleep` is number 1 and alone. On the host, it is number 6311 among all others. The host sees everything, the container sees only itself. `uname -r` gives the same kernel version on both sides."),
      heading("Walls for the view: namespaces"),
      code("Compare the rooms", `
ls -l /proc/6311/ns   and   ls -l /proc/self/ns   (as root on the host)

kind   container    host         what is separate
pid    4026532304   4026531836   list of processes
net    4026532305   4026531833   cards, addresses, ports
mnt    4026532301   4026531832   files
uts    4026532302   4026531838   host name
ipc    4026532303   4026531839   shared memory
user   4026531837   4026531837   nothing: the same!`),
      text("A different number is a different room. Look at the last line. By default, Docker does not separate users. Number 0 in the container is number 0 on the host. If a process breaks out, it is root."),
      text("You often read that every container has its own users. That is only so if you switch it on, with `\"userns-remap\": \"default\"` for the engine, or with a rootless engine. Then root inside is a powerless user outside. Until then, `USER` in the Dockerfile matters all the more."),
      heading("Walls for use: control groups"),
      code("Give it little and see", `
docker run --name big --memory 64m alpine:3.22 tail /dev/zero
echo $?                                              137
docker inspect --format '{{.State.OOMKilled}}' big   true

docker run -d --name small --pids-limit 50 alpine:3.22 sleep 1000
docker exec small sh -c 'for i in $(seq 1 80); do sleep 5 & done'
sh: can't fork: Resource temporarily unavailable`),
      text("Without limits, one container can take all memory, and the kernel then kills somebody, perhaps your database. `--cpus 0.5` slows a container down. Too much memory kills it. That is the difference between the two."),
      text("Analogy: rooms in a hotel are separate, but all share the hot water. Control groups are the meter that stops one guest from using it all."),
      heading("Root's power in pieces: capabilities"),
      text("Linux splits the power of root into about forty single rights. Docker gives a container a small part of them."),
      code("Root, but not quite", `
docker run --rm alpine:3.22 date -s '2020-01-01'
date: can't set date: Operation not permitted
docker run --rm alpine:3.22 chown nobody /etc/hostname          works
docker run --rm --cap-drop CHOWN alpine:3.22 chown nobody /etc/hostname
chown: /etc/hostname: Operation not permitted`),
      text("Even root in the container may not set the clock. The best rule for your own services: take everything, then give back what is needed."),
      code("As little as possible", `
docker run -d --cap-drop ALL --cap-add NET_BIND_SERVICE ...`),
      text("Many services need nothing at all. Try it with `--cap-drop ALL`, and read the error if one is missing. `--privileged` does the opposite. It gives all rights and switches off other walls."),
      heading("Forbidden calls: seccomp"),
      text("Programs ask the kernel for everything through system calls. There are more than 300, and a normal service needs far fewer. Docker's default filter blocks some dozens of dangerous ones."),
      code("With and without the filter", `
docker run --rm alpine:3.22 unshare -U true
unshare: Operation not permitted
docker run --rm --security-opt seccomp=unconfined alpine:3.22 unshare -U true
(works)`),
      text("Leave the filter on. If a program needs a blocked call, allow this one call with a profile of your own."),
      text("On top, AppArmor or SELinux may add rules about which files a process can touch. Your distribution decides which one, and Docker brings a usual profile for it."),
      heading("Why so many?"),
      text("Each wall has had holes. Together, an attacker needs several at once. Still, all containers talk to the same kernel. For code from strangers, use stronger walls: a small virtual machine for each container, or a layer such as gVisor."),
      note("Do not turn a wall off to get rid of an error. Find out which single right is missing."),
    ],
    check: {
      question: "By default, who is user 0 in a Docker container, seen from the host?",
      options: ["A powerless user", "Also user 0, root, but with fewer capabilities", "The person who started Docker", "Nobody"],
      answer: 1,
      why: "User namespaces are off unless you switch them on. So run as a normal user inside.",
    },
  },
  {
    slug: "a-cluster-of-three-with-swarm",
    title: "A cluster of three with Swarm",
    summary: "Build a small cluster on one laptop, deploy, update, roll back, lose a machine, and hand a password to one service only.",
    level: "advanced",
    minutes: 16,
    body: [
      text("Most companies use Kubernetes for this. Swarm is still a good first cluster: it is part of Docker, needs ten minutes, and shows the ideas that Kubernetes also uses. All outputs here come from a real test with three nodes."),
      heading("Three nodes without three computers"),
      text("Docker can run Docker. Each of these containers plays a computer:"),
      code("Only for practice", `
docker network create lab
for n in node1 node2 node3; do
  docker run -d --privileged --name $n --hostname $n --network lab \\
    -e DOCKER_TLS_CERTDIR= docker:29-dind
done
sleep 20
docker exec node1 docker swarm init --advertise-addr eth0`),
      text("These containers have far too many rights for anything but play. Virtual machines, for example with Multipass, are closer to real life."),
      text("The answer contains a line `docker swarm join --token SWMTKN-1-... 172.18.0.2:2377`. Run it on `node2` and `node3`."),
      code("Who is in?", `
docker exec node1 docker node ls
HOSTNAME   STATUS   AVAILABILITY   MANAGER STATUS
node1 *    Ready    Active         Leader
node2      Ready    Active
node3      Ready    Active`),
      text("From now on, commands about the cluster run on `node1`. A worker refuses them: \"This node is not a swarm manager\"."),
      heading("Managers and workers"),
      text("Managers keep the list of what should run and decide where. Workers only run it. By default, managers run programs, too."),
      text("Managers agree by majority. With three, one may fail. With two, none may:"),
      code("Two managers, one stopped", `
docker service scale shop_web=3
Error: The swarm does not have a leader. It's possible that
too few managers are online.`),
      text("Your programs go on running, but nothing can be changed any more. So use one manager for play, three or five for work, and put them in different rooms or zones."),
      heading("Say what you want"),
      code("stack.yaml", `
services:
  web:
    image: nginx:1.29-alpine
    networks: [shop-net]
    ports: ["8080:80"]
    deploy:
      replicas: 4
      update_config:
        parallelism: 2
        delay: 5s
        failure_action: rollback
      restart_policy:
        condition: on-failure
        max_attempts: 3
        window: 120s

networks:
  shop-net:
    driver: overlay`),
      text("`window` is the time after which a start is judged as good or bad. It is not a time limit for all attempts together."),
      code("Deploy", `
docker stack deploy -c stack.yaml shop
docker stack ps shop
shop_web.1   node3   Running
shop_web.2   node1   Running
shop_web.3   node2   Running
shop_web.4   node2   Running`),
      text("You did not say where. The managers compare the wish with the reality, again and again, and close the gap. This idea is called desired state."),
      heading("The colleague who helped quickly"),
      text("Friday, much to do. A colleague types `docker service scale shop_web=10`. All is well, 10/10. On Monday, you change one small line in `stack.yaml` and deploy:"),
      code("The file wins", `
docker service ls     web   10/10
docker stack deploy -c stack.yaml shop
docker service ls     web   4/4`),
      text("The file still said four, so six copies are gone in the middle of the day. Commands that change something directly are fine for an emergency. Then write it into the file at once. The file, in Git, is the truth."),
      heading("Update and roll back"),
      text("Change the image to a new version and the replicas to 6, and deploy again. The two extra ones start at once with the new version. The four old ones are replaced two at a time, with five seconds between."),
      text("Then a mistake: an image that does not exist."),
      code("It repairs itself", `
docker service update --image shop-web:404 shop_web
docker service inspect shop_web --format '{{json .UpdateStatus}}'
{"State":"rollback_completed", ...}`),
      text("This worked only because the file says `failure_action: rollback`. The usual setting is to pause. By hand, `docker service rollback shop_web` does it. An image that starts well and answers nonsense is not noticed, unless it has a health check."),
      heading("A node dies"),
      text("We stopped `node3`. After about 15 seconds, the list says `Down`, and its copies start on the others. Later, `node3` came back, and got nothing of its old work. Swarm does not move running containers just to spread them. `docker service update --force shop_web` spreads them again."),
      text("This holds for programs without data. A database with a volume on `node3` does not find its data on `node1`."),
      heading("Who may join?"),
      text("Whoever has the token. It has four parts:"),
      code("SWMTKN - 1 - cluster - secret", `
worker    SWMTKN-1-3sx0p7xq...-1smh5mqu...
manager   SWMTKN-1-3sx0p7xq...-bgyif25f...`),
      text("Only the last part differs. The fixed beginning is useful: search your repositories for `SWMTKN`. Did one get out? `docker swarm join-token --rotate worker` makes a new one. Nodes that are already in stay in."),
      text("Each node gets a certificate with the cluster, its role and its own number. All talk is encrypted, and both sides prove who they are. The certificates last 90 days and are renewed by themselves. `docker swarm update --cert-expiry 720h` shortens that to 30 days. With `--autolock=true`, a manager that restarts asks for a key first, so a stolen disk gives nothing away. Keep that key somewhere else."),
      heading("A password for one service"),
      code("Secrets", `
docker secret create db_password password.txt
docker service create --name vault --secret db_password alpine:3.22 sleep 1d
docker service create --name nosy alpine:3.22 sleep 1d

in vault:  cat /run/secrets/db_password     roses-2026
           mount                            tmpfs on /run/secrets/db_password (ro)
in nosy:   ls /run/secrets                  No such file or directory`),
      text("The managers store it encrypted and send it only to nodes that run the service. There, it lies in memory and never on the disk. Inside the container, it is readable, because the program must read it. `docker secret inspect` shows the name, never the content. A secret cannot be changed. Create `db_password_2` and point the service to it."),
    ],
    check: {
      question: "A service has four copies in the file. Somebody scaled it by command to ten. What does the next `docker stack deploy` do?",
      options: ["It keeps ten", "It goes back to four", "It asks which number is right", "It adds four more"],
      answer: 1,
      why: "The file describes the wanted state completely. What is not in it does not count.",
    },
  },
  {
    slug: "one-network-over-many-machines",
    title: "One network over many machines",
    summary: "See how containers on different hosts talk as if they stood side by side, and which ports and settings that needs.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Container A runs on one machine, container B on another. The machines are in different networks, with routers in between. And yet A reaches B by name, as if both hung on the same switch. That is an overlay network."),
      heading("Try it"),
      text("In the cluster of the previous lesson:"),
      code("A network for the whole cluster", `
docker network create -d overlay --attachable shop-net2
docker service create --name test --network shop-net2 --replicas 3 nginx:1.29-alpine`),
      code("From a container on node1 to one on node3", `
ping 10.0.1.3
64 bytes from 10.0.1.3: seq=0 ttl=64 time=0.555 ms
traceroute 10.0.1.3
 1  10.0.1.3  0.007 ms`),
      text("One step, although real machines lie in between. The containers know nothing about them."),
      text("Two details that confuse people:"),
      list(
        "`docker network ls` on `node2` does not show the network until a container there needs it. This saves chatter in large clusters.",
        "A container started by hand cannot join: \"network not manually attachable\". Only services may, unless you create the network with `--attachable`.",
      ),
      heading("A letter in a letter"),
      text("How does it work? The method is called VXLAN. The machines do not learn anything new. They only see normal packets."),
      steps(
        "A sends a packet to B, address 10.0.1.3. It goes through the virtual cable to a small switch on node1, which exists only for this network.",
        "The switch knows from the cluster's gossip on which machine B lives. New containers are announced to all nodes that need to know.",
        "At the end of the tunnel, the VTEP, the whole packet is put into a new one. On the outside: from node1 to node3, UDP, port 4789. Also a number that says which network it belongs to, the VNI.",
        "Routers carry it like any other packet.",
        "On node3, the other VTEP opens it, reads the number, and gives the inner packet to the right switch, which gives it to B.",
      ),
      text("Analogy: you put a letter for your colleague, with only the first name on it, into a large envelope with the address of the other office. The post reads only the envelope. The secretary there opens it and hands over the letter."),
      text("The network below is called underlay, the one on top overlay. The number keeps two overlay networks apart, even if both use the address 10.0.1.3."),
      heading("The envelope needs room"),
      text("The outer packet costs 50 bytes. So the largest inner packet is smaller, usually 1450 instead of 1500. With encryption, our test showed 1424. If small requests work and large ones hang, think of this limit, called MTU. The network between your machines may allow less than you think, for example in a VPN."),
      heading("Doors that must be open"),
      code("Between the nodes", `
2377/tcp           orders from the managers
7946/tcp and udp   gossip: who is where
4789/udp           the packets themselves
50 (ESP)           a protocol of its own, only for encrypted networks`),
      text("The classic fault: names resolve, but no connection comes about. Then 7946 is open, and 4789 is blocked."),
      text("Do not open these ports to the internet, only between your nodes. 4789 has no protection of its own."),
      heading("Encryption"),
      text("Orders between the nodes are always encrypted. The traffic of your programs is not. `docker network create -d overlay -o encrypted secret-net` switches that on. It uses IPsec with keys that change by themselves, and costs some speed. Measure how much with your own load."),
      text("Or encrypt in the programs with TLS. Then the way does not matter."),
      heading("From outside to the right place"),
      text("A service with `ports: [\"8080:80\"]` can be reached on port 8080 of every node, even of those without a copy. This is the ingress mode: a hidden overlay network called `ingress` passes the request on to one of the copies. A load balancer in front can use all nodes and need not know where the copies are."),
      text("The other mode is `host`. Then only nodes with a copy answer:"),
      code("Host mode, tried out", `
docker service create --name h --replicas 1 \\
  --publish published=9090,target=80,mode=host nginx:1.29-alpine

node1:9090   refused
node2:9090   refused
node3:9090   Welcome to nginx!`),
      text("Host mode saves a step and shows your program the true address of the caller. In exchange, each node can have only one copy on this port."),
      text("Inside the network, the name `web` leads to one address for the whole service, and requests are spread behind it. `tasks.web` gives the addresses of all copies."),
      note("For the spreading, Docker needs a part of the Linux kernel called IPVS. Our test machine had a kernel without it: names worked and direct addresses worked, but the service address and ingress did not. The log of the engine said why. On usual servers, it is there."),
    ],
    check: {
      question: "Names resolve across two nodes, but every connection times out. What do you check first?",
      options: ["The image version", "Port 2377", "Whether UDP port 4789 is open between the nodes", "The number of managers"],
      answer: 2,
      why: "Names travel with the gossip on 7946. The packets themselves need 4789.",
    },
  },
  {
    slug: "a-chatbot-on-your-own-machine",
    title: "A chatbot on your own machine",
    summary: "Download a language model with Docker, ask it through an API, and connect it to an app with Compose, without sending data away.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A language model on your own computer costs nothing for each question, works without internet, and keeps private texts private. It is also smaller and weaker than the large ones in the cloud. For learning and for simple tasks, that is often enough."),
      text("The commands here follow Docker's documentation. They were not run for this lesson, because our test machine has no Docker Model Runner. The answers will differ on your machine."),
      heading("Why not in a container?"),
      text("Models are quick on graphics chips. A container on a Mac cannot reach the chip at all, and on other systems only with extra work. So Docker Model Runner runs the model directly on your computer, beside the containers, and offers it to them over an address."),
      text("You keep the usual habits: models have names and tags, come from a registry, and are listed and removed with commands that look like the ones for images."),
      heading("Get one"),
      text("Switch on Model Runner in the settings of Docker Desktop, on the page for AI. With Docker Engine on Linux, install the package `docker-model-plugin`. Then:"),
      code("First steps", `
docker model status
docker model pull ai/smollm2
docker model ls
docker model run ai/smollm2 "What is a container? One sentence."`),
      text("Read the page of the model before you pull. It names the size, the memory it needs, the licence, and the date up to which it knows the world."),
      text("Names such as `4B-Q4_K_M` tell two things. 4B stands for four billion parameters, the numbers that the model has learned. Q4 means that each is stored in about 4 bits instead of 16. This is quantization: much smaller, a little less exact."),
      code("A rule of thumb for the size", `
4 billion x 4 bits / 8 = 2 GB on the disk, and somewhat more in memory
4 billion x 16 bits / 8 = 8 GB`),
      heading("Ask it from a program"),
      text("The address follows the style of OpenAI, so most libraries can use it. You only change the base address."),
      code("With curl", `
curl -s http://localhost:12434/engines/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "ai/smollm2",
    "messages": [
      {"role": "system", "content": "Answer in one sentence."},
      {"role": "user", "content": "How many legs does a spider have?"}
    ],
    "temperature": 0.2,
    "max_tokens": 200
  }'`),
      list(
        "`system` sets the behaviour for the whole talk. `user` is the question.",
        "`temperature` near 0 gives steady answers, higher values more varied ones.",
        "`max_tokens` limits the length.",
      ),
      text("The port 12434 is open by default with Docker Engine on Linux. In Docker Desktop, first allow access over TCP in the settings. From a container, use `http://model-runner.docker.internal/engines/v1`."),
      note("If you open this port to your network, everybody there can use your model. It has no password."),
      heading("It has no memory"),
      text("Ask \"How many legs does a spider have?\" and then \"And a beetle?\". If you send only the second question, the model does not know what you want to hear about the beetle. A chat remembers because the program sends all earlier messages along each time."),
      code("The second request", `
"messages": [
  {"role": "user", "content": "How many legs does a spider have?"},
  {"role": "assistant", "content": "Eight."},
  {"role": "user", "content": "And a beetle?"}
]`),
      text("This makes each request longer. The space is limited, and it is called the context. Programs shorten or drop old messages when it is full."),
      heading("With Compose"),
      code("compose.yaml", `
services:
  chat:
    build: .
    ports: ["3000:3000"]
    models:
      helper:
        endpoint_var: MODEL_URL
        model_var: MODEL_NAME

models:
  helper:
    model: ai/smollm2
    context_size: 4096`),
      text("`docker compose up` fetches the model if it is missing, and gives your program two variables: the address and the name. To change the model, you change one line. We checked with `docker compose config` that Compose v5 accepts this file."),
      text("In older examples you find a service with `provider: { type: model }` instead. The new form is shorter and does not pretend that the model is a service."),
      text("If you prefer a ready-made interface, look at Open WebUI. It is a web page for chats, runs as a container, and needs only the address of the model. Give it a volume, or your chats are gone with the container."),
      heading("Test before you trust"),
      text("Small models state wrong things with full confidence. Write down twenty questions from your real work with the right answers, and let each model try. Numbers on the page of the maker say little about your task. Do not let a model act on its own answers without a check."),
    ],
    check: {
      question: "Why does Docker Model Runner run models outside containers?",
      options: ["Containers are too small for large files", "So that the model can use the graphics chip directly", "Models are not allowed in registries", "It makes the answers more exact"],
      answer: 1,
      why: "Containers reach graphics chips only in some cases and with extra work.",
    },
  },
];
