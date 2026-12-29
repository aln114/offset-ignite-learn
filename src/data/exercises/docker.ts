import type { ExerciseSet } from "../types";

export const docker: ExerciseSet = {
  "builds-debugging-and-trust": [
    {
      task: "A password is needed only while building. Why not `ARG`?",
      answer: "It stays visible in the image's history. `RUN --mount=type=secret` shows it only to this one command.",
    },
    {
      task: "Rewrite `CMD java -jar app.jar` so that `docker stop` reaches Java.",
      answer: "`CMD [\"java\", \"-jar\", \"app.jar\"]`. Without brackets, a shell stands in between and may not pass the signal on.",
    },
    {
      task: "Each code change downloads all libraries again. What is wrong in the Dockerfile?",
      answer: "`COPY . .` comes before fetching libraries. Copy only `pom.xml` first, fetch, then the source.",
    },
  ],
  "networks-volumes-swarm-in-detail": [
    {
      task: "Restore the backup from above into a new volume `data2`.",
      answer: "`docker run --rm -v data2:/d -v \"$PWD\":/b alpine tar xzf /b/data.tgz -C /d`.",
    },
    {
      task: "The web container starts before the database is ready. Which two parts repair that?",
      answer: "A `healthcheck` on the database and `depends_on` with `condition: service_healthy`. Even so, the application should try again by itself.",
    },
  ],
  "new-uses-and-small-images": [
    {
      task: "Write a two-stage Dockerfile for a Java service on a distroless image.",
      answer: "Build with a full JDK, run with only the Java runtime. Check the maker's list for the current tags.",
      code: `
FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY . .
RUN ./mvnw -q package -DskipTests

FROM gcr.io/distroless/java21-debian12:nonroot
COPY --from=build /src/target/app.jar /app.jar
CMD ["/app.jar"]`,
    },
    {
      task: "Compare container, virtual machine and Wasm in one line each.",
      answer: "A container shares the kernel of the host. A virtual machine brings its own. A Wasm program brings no system at all, only its own instructions in a sandbox.",
    },
  ],
  "docker-from-zero": [
    {
      task: "Start two web servers from the same image at the same time and open both in the browser.",
      answer: "Give each its own name and its own port on your computer: `docker run -d --name web1 -p 8081:80 nginx:1.29-alpine` and `docker run -d --name web2 -p 8082:80 nginx:1.29-alpine`. Inside, both use port 80, and that is no problem, because each has its own network.",
    },
    {
      task: "`docker version` shows a Client part and then an error. What is missing?",
      answer: "The engine. The command is installed, but no daemon answers. Start Docker Desktop or the service `docker`.",
    },
    {
      task: "Why does Docker on a Mac need a hidden Linux machine and Docker on Linux does not?",
      answer: "Containers share the kernel of the machine they run on. Linux containers need a Linux kernel, and macOS has another one.",
    },
  ],
  "images-names-layers-digests": [
    {
      task: "Two servers run `shop:1.5` and behave differently. How do you prove that they run different images?",
      answer: "Compare the digests on both: `docker image inspect --format '{{.RepoDigests}}' shop:1.5`, or the image ID of the running container with `docker inspect --format '{{.Image}}' shop`. Different digests mean different content, whatever the tag says.",
    },
    {
      task: "Rewrite as one step: `RUN wget -O jdk.tgz https://example.com/jdk.tgz`, `RUN tar xzf jdk.tgz`, `RUN rm jdk.tgz`.",
      answer: "`RUN wget -O jdk.tgz https://example.com/jdk.tgz && tar xzf jdk.tgz && rm jdk.tgz`. All three happen in one layer, so the archive is never stored.",
    },
    {
      task: "Write the full name of `nginx`.",
      answer: "`docker.io/library/nginx:latest`.",
    },
    {
      task: "On your ARM laptop, the image of a colleague ends with \"exec format error\". What happened?",
      answer: "The image was built only for another processor. Build for both with `docker buildx build --platform linux/amd64,linux/arm64 --push`.",
    },
  ],
  "the-life-of-a-container": [
    {
      task: "An image ends with an error at once, so `docker exec` is impossible. How do you look at its files?",
      answer: "Start it with another program: `docker run -it --rm --entrypoint sh image`. If it has no shell, `docker debug image`, or `docker create --name x image` and then `docker cp x:/app ./app`.",
    },
    {
      task: "`docker stop` on your service always takes ten seconds. Name two likely reasons.",
      answer: "The start command is written without brackets, so a shell is process 1 and does not pass the signal on. Or the program gets TERM and does not react to it. Brackets, a handler for the signal, or `--init` help.",
    },
    {
      task: "A colleague edited a settings file inside the running container. It works. What will happen, and what do you do?",
      answer: "With the next new container, the change is lost. Look at it with `docker diff`, put it into the image or into a mounted file, and replace the container.",
    },
  ],
  "package-an-app-step-by-step": [
    {
      task: "Why is `shop:build` larger than `shop:1.0`, although the second contains the finished program, too?",
      answer: "The first stage holds the full Java kit with the compiler. The final image takes only the class files and stands on the smaller base for running.",
    },
    {
      task: "Add a file `price.txt` that the program should read, and it must be possible to change it without compiling again. Where do you copy it?",
      answer: "In the final stage, after the class files or before, but not in the stage `build`: `COPY price.txt ./`. A change then renews only this layer. Or mount it when you start, and the image stays the same.",
    },
    {
      task: "The build says that `../common/Tools.java` cannot be found, but the file is there. Why?",
      answer: "It lies outside the build context. Run the build from the folder above and name the file: `docker build -f shop/Dockerfile .`, and change the paths in `COPY`.",
    },
    {
      task: "You want to be sure that the newest base image is used. Which option?",
      answer: "`docker build --pull ...`. Without it, the builder may use the base that is already on your machine.",
    },
  ],
  "a-visit-counter-with-compose": [
    {
      task: "The counter begins at 1 after each `down` and `up`. Name two possible reasons.",
      answer: "Somebody uses `down -v`, or the volume is mounted at a folder in which the store does not write.",
    },
    {
      task: "Extend the file so that `web` starts only when the store answers.",
      answer: "Give the store a health check, `healthcheck: { test: [\"CMD\", \"redis-cli\", \"ping\"], interval: 3s }`, and `web` the block `depends_on: { store: { condition: service_healthy } }`.",
    },
    {
      task: "Two students share a server. Both have the folder `shop` with this file. What goes wrong?",
      answer: "Both projects are called `shop`, so the second `up` changes the containers of the first. Different names help: `docker compose -p shop-ravi up -d`, or `name:` in the file. They also need different ports.",
    },
    {
      task: "Which containers does Compose replace when you change only `REDIS_HOST`?",
      answer: "Only `web`. The settings of `store` are the same, so it goes on running.",
    },
  ],
  "volumes-in-practice": [
    {
      task: "You start a database with `-v pgdta:/var/lib/postgresql` instead of `pgdata`. What do you see?",
      answer: "An empty, fresh database and no error. The old data is still in `pgdata`. Stop, remove the container, and start it with the right name.",
    },
    {
      task: "Which kind of storage: source code while you develop, the files of a database, a password file that must not reach the disk?",
      answer: "A bind mount, a volume, and tmpfs.",
    },
    {
      task: "Two web servers write visitor numbers into one file on a shared volume. Suggest two repairs.",
      answer: "Let both send the numbers to one service that writes, for example a database or Redis with its counting command. Or lock the file for each read-and-write. The first is simpler to run.",
    },
  ],
  "container-networks-by-hand": [
    {
      task: "Draw the way of a request from your browser to `n1`: which stations does it pass?",
      answer: "Browser, port 5005 of your computer, the kernel rule that translates it, the Linux bridge, the veth cable, `eth0` in the container, port 80, nginx.",
    },
    {
      task: "`api` can reach `db`, and `web` can reach `api`. Can `web` reach `db` through `api`?",
      answer: "Not by itself. `api` does not pass packets on between its two networks. Only if the program in `api` asks the database and answers `web`. This is what you want.",
    },
    {
      task: "A service writes its log to `/var/log/app.log`, and `docker logs` is empty. Two ways to repair it?",
      answer: "Let the program write to standard output. Or, if you cannot change it, make the file a link to it in the Dockerfile: `RUN ln -sf /dev/stdout /var/log/app.log`.",
    },
  ],
  "what-isolates-a-container": [
    {
      task: "A container is killed again and again. How do you see whether memory was the reason, and what are two answers to it?",
      answer: "`docker inspect --format '{{.State.OOMKilled}}' name` says `true`, and the exit code is 137. Raise the limit if the need is real, or find out why the program uses so much, for example a heap that is larger than the limit.",
    },
    {
      task: "Which wall is at work: a) the container cannot see the processes of the host, b) it cannot start its 51st process, c) root inside cannot set the clock?",
      answer: "a) The pid namespace. b) Control groups, by `--pids-limit`. c) Capabilities, since the right SYS_TIME is missing.",
    },
    {
      task: "Somebody runs a service with `--privileged`, because it must open port 80. What do you suggest?",
      answer: "`--cap-drop ALL --cap-add NET_BIND_SERVICE`, or let the service listen on 8080 inside and publish it with `-p 80:8080`. Then it needs no special right at all.",
    },
  ],
  "a-cluster-of-three-with-swarm": [
    {
      task: "You have five managers. How many may fail, and what happens with one more?",
      answer: "Two. Three of five are still a majority. With three lost, nothing can be changed, though the running containers go on.",
    },
    {
      task: "You find a line with `SWMTKN-1-` in a public repository. What do you do?",
      answer: "Rotate the token at once, for workers and managers if you are not sure which it is. Then look at `docker node ls` for nodes that you do not know. Removing the line from the repository is not enough, since the history keeps it.",
    },
    {
      task: "Write the part of a stack file that updates one copy at a time, waits 30 seconds, and goes back after an error.",
      answer: "`deploy: { update_config: { parallelism: 1, delay: 30s, failure_action: rollback } }`.",
    },
    {
      task: "Why do teams put the stack file in Git although a command is quicker?",
      answer: "The next deploy uses the file, so a change by command gets lost. In Git, you also see who changed what and why, and you can go back.",
    },
  ],
  "one-network-over-many-machines": [
    {
      task: "Which addresses does a router between node1 and node3 see when A sends to B?",
      answer: "Only those of node1 and node3, with UDP port 4789. The addresses of A and B are inside.",
    },
    {
      task: "A page of 500 bytes arrives, one of 5 MB hangs, and only between two particular nodes. What do you suspect?",
      answer: "The MTU. Large packets with the extra envelope do not fit through the network between the nodes, and are dropped. Lower the MTU of the overlay with `--opt com.docker.network.driver.mtu=1400` and test again.",
    },
    {
      task: "Your program must log the true address of the visitor, and you use Swarm. Which mode do you choose, and what does it cost?",
      answer: "Host mode, with at most one copy per node and a load balancer that knows which nodes have one. Or a proxy in front that passes the address on in a header.",
    },
  ],
  "a-chatbot-on-your-own-machine": [
    {
      task: "Roughly how large is a model with 8 billion parameters at 4 bits?",
      answer: "8 billion times 4 bits is 32 billion bits, or 4 billion bytes: about 4 GB, and some more in memory while it runs.",
    },
    {
      task: "Your chatbot forgets the first question after a while. Give two reasons.",
      answer: "The program sends only the last message, or the talk has grown longer than the context and the oldest part was cut.",
    },
    {
      task: "Your app in a container calls `http://localhost:12434` and gets no answer. What do you change?",
      answer: "In the container, `localhost` is the container itself. Use `http://model-runner.docker.internal/engines/v1`, or the variable that Compose sets.",
    },
  ],
  "images-and-containers": [
    {
      task: "Start nginx on port 8080, look at its log, and remove it.",
      answer: "`docker run -d --name web -p 8080:80 nginx`, `docker logs web`, `docker rm -f web`.",
    },
    {
      task: "You wrote a file in a container and then recreated it. Where is the file?",
      answer: "Gone. Only volumes and mounted folders remain.",
    },
  ],
  "a-good-dockerfile": [
    {
      task: "Sort these lines for a good cache: copy source, install libraries, base image, copy the list of libraries.",
      answer: "Base image, list, install, source.",
    },
    {
      task: "Your image has 900 MB. Name three ways to make it smaller.",
      answer: "Two stages, a smaller base with only the runtime, and a `.dockerignore`.",
    },
  ],
  "a-system-with-compose": [
    {
      task: "The application connects to `localhost:5432` and fails, though the database runs in Compose. Why?",
      answer: "`localhost` is its own container. Use the service's name, such as `db:5432`.",
    },
    {
      task: "Stop everything, once with and once without deleting data.",
      answer: "`docker compose down -v` and `docker compose down`.",
    },
  ],
  "how-containers-reach-each-other": [
    {
      task: "What does `-p 9000:8080` mean?",
      answer: "Port 9000 on your computer leads to 8080 in the container.",
    },
    {
      task: "A program in a container listens on `127.0.0.1`. Why can nobody reach it?",
      answer: "It accepts only its own container. Listen on `0.0.0.0`.",
    },
  ],
  "inside-the-container-engine": [
    {
      task: "Which kernel feature: own list of processes; at most 512 MB; layers of files?",
      answer: "Namespaces, control groups, a union filesystem.",
    },
    {
      task: "See the wall yourself: compare `ps aux` in a container and on the host.",
      answer: "Inside, you see only a few, beginning with number 1. On the host, the same processes have other numbers.",
    },
  ],
  "sharing-images-and-keeping-data": [
    {
      task: "Explain the parts of `ghcr.io/shop/api:1.4`.",
      answer: "Registry, owner, repository, tag.",
    },
    {
      task: "Give your image a second name, and publish it.",
      answer: "`docker tag api:1.4 ghcr.io/shop/api:1.4`, `docker login ghcr.io`, `docker push ghcr.io/shop/api:1.4`.",
    },
  ],
  "container-security": [
    {
      task: "Start a container with as few rights as possible.",
      answer: "`docker run --user 1000 --read-only --cap-drop ALL --security-opt no-new-privileges image`.",
    },
    {
      task: "Why is it dangerous to mount `/var/run/docker.sock`?",
      answer: "Whoever may use it can start containers with full access to the host.",
    },
  ],
};
