import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";
import { dockerMore } from "./more/docker";
import { dockerDetail } from "./detail/docker";

export const docker: Track = {
  id: "docker",
  title: "Docker",
  description: "What images and containers are, how to build small and safe ones, and how to run a whole system on your laptop.",
  lessons: [
    {
      slug: "images-and-containers",
      title: "Images and containers",
      summary: "Learn what a container really is, how images are layered, and where data goes when a container is removed.",
      level: "beginner",
      minutes: 8,
      body: [
        text("A container is an ordinary process with a limited view. The Linux kernel gives it its own file system, network and process list, and can limit its memory and processor time. It is not a small virtual machine, because it shares the kernel with its host."),
        text("An image is the package a container starts from: files, settings and a start command. One image can run as many containers. Images never change. A new version is a new image."),
        code("The everyday commands", `
docker run -d --name web -p 8080:80 nginx   # start in the background
docker ps                                   # what is running
docker logs -f web                          # follow its output
docker exec -it web sh                      # open a shell inside
docker stop web && docker rm web            # stop, then remove`),
        text("In `-p 8080:80`, the first number is the port on your computer and the second is the port in the container."),
        heading("Layers"),
        text("An image is a stack of read-only layers. A running container adds one thin layer on top for its changes. Ten containers from one image share everything except that top layer, so they start quickly and use little space."),
        heading("Data does not stay"),
        text("When a container is removed, its top layer goes with it. Anything worth keeping needs a volume."),
        code("Keep a database's files", `
docker volume create orders-data
docker run -d --name db -e POSTGRES_PASSWORD_FILE=/run/secrets/db \\
  -v "$PWD/db-password.txt:/run/secrets/db:ro" \\
  -v orders-data:/var/lib/postgresql postgres:18`),
        heading("Tags move, digests do not"),
        text("`postgres:18` is a label that can point to a new image tomorrow. `latest` is only the default label, and does not promise the newest version. If two machines must run exactly the same image, refer to it by digest, such as `postgres@sha256:...`."),
        note("Do not repair a running container by hand. The change is lost with the next start, and nobody will know that it existed. Change the image and start a new container."),
      ],
      check: {
        question: "You remove a database container that had no volume. What happens to the data?",
        options: ["It stays in the image", "It is gone", "It moves to the next container", "Docker saves it for 30 days"],
        answer: 1,
        why: "The data was in the container's own writable layer, which is deleted together with the container.",
      },
    },
    {
      slug: "a-good-dockerfile",
      title: "A good Dockerfile",
      summary: "Build a small, quick and safe image for a Java service by ordering layers well and using two stages.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Docker runs a Dockerfile from top to bottom and reuses a layer if nothing it depends on has changed. After the first change, everything below is built again. So put what rarely changes at the top."),
        code("Dockerfile for a Spring Boot service", `
FROM eclipse-temurin:25-jre AS builder
WORKDIR /builder
COPY target/*.jar application.jar
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

FROM eclipse-temurin:25-jre
WORKDIR /application
RUN useradd --system --no-create-home app
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "application.jar"]`),
        list(
          "Two stages: the first unpacks the jar, and only the results reach the final image.",
          "Separate layers: your libraries change rarely and take most of the space. After a code change, only the small last layer is new.",
          "`USER app`: a break-in then does not begin with administrator rights.",
          "The square brackets in `ENTRYPOINT` start Java directly. Without them a shell sits in between, and the stop signal may never reach your service.",
        ),
        heading("Memory"),
        text("Java sees the container's memory limit and by default takes a quarter of it for the heap. `MaxRAMPercentage` changes that. Leave room, because threads and class data live outside the heap. A container that goes over its limit is killed at once."),
        heading("What not to include"),
        text("Everything in the build folder can be copied into the image by mistake. Exclude `.git`, local settings and files with passwords in a `.dockerignore` file. Many ready-made examples also exclude `target`. With the Dockerfile above, that hides the jar it needs, and `COPY` fails with \"not found\"."),
        text("Never copy a password into an image, not even to delete it in a later step. Every layer remains and can be read. If a build needs a secret, use a build secret mount."),
        code("A secret for one step only", `
# in the Dockerfile
RUN --mount=type=secret,id=maven_settings,required=true,target=/root/.m2/settings.xml \\
  ./mvnw -q package

# when you build
docker build --secret id=maven_settings,src=$HOME/.m2/settings.xml .`),
        text("The secret exists only while that step runs. `required=true` stops the build if you forget to pass it. Without it the step runs anyway, and you get a confusing error later."),
        note("`EXPOSE` is documentation. It opens nothing. You publish ports when you start the container."),
      ],
      check: {
        question: "Why copy the libraries before the application code?",
        options: ["Docker requires that order", "The library layer can be reused when only your code changes", "It makes the libraries safer", "Java loads them first"],
        answer: 1,
        why: "Layers are reused until the first change. Code changes daily, and libraries rarely do.",
      },
    },
    {
      slug: "a-system-with-compose",
      title: "A whole system with Compose",
      summary: "Describe a service and its database in one file, connect them by name, and solve common container problems.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A real service needs a database and perhaps a broker. Compose describes them all in one file, so a new colleague can start everything with one command."),
        code("compose.yaml", `
services:
  orders:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/orders
      SPRING_DATASOURCE_USERNAME: orders
      SPRING_DATASOURCE_PASSWORD: local-only
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18
    environment:
      POSTGRES_DB: orders
      POSTGRES_USER: orders
      POSTGRES_PASSWORD: local-only
    volumes:
      - orders-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U orders -d orders"]
      interval: 5s
      retries: 10

volumes:
  orders-data:`),
        code("Using it", `
./mvnw package                 # the Dockerfile copies the finished jar
docker compose up -d --build   # build the image and start
docker compose logs -f orders
docker compose down            # stop and remove, keep the volume
docker compose down -v         # also delete the data`),
        text("Services find each other by name. The host in the database address is `db`, because that is what the service is called here."),
        text("Inside a container, `localhost` means that container. An application that looks for its database on `localhost` finds nothing. This is the most common mistake in a first Compose file."),
        text("`depends_on` alone waits only until the database container has started. With `service_healthy`, it waits until the health check passes. Your service should still retry its first connection, because in production nobody waits for it."),
        text("The `-h localhost` in the health check matters. On its first start, the Postgres image runs a temporary server that answers only inside its own container, through a socket. Without `-h`, the check reaches that server and reports success too early, and your service gets \"connection refused\"."),
        heading("When a container stops at once"),
        code("Three questions", `
docker compose ps -a                   # which exit code?
docker compose logs orders             # what did it say last?
docker inspect --format '{{.State.OOMKilled}}' <container>`),
        text("Exit code 0 means that the main process simply finished. 137 means that it was killed, often for using too much memory. 127 means that the command was not found."),
        note("The passwords in this file are for your laptop only. Compose suits development and small setups. For many machines, you need an orchestrator such as Kubernetes."),
      ],
      check: {
        question: "A service in Compose cannot reach the database at `localhost:5432`. Why?",
        options: ["The port is wrong", "`localhost` is the service's own container; the host name should be the database service's name", "Compose blocks databases", "The database needs a public address"],
        answer: 1,
        why: "Each container has its own loopback address. Compose provides the service names as host names.",
      },
    },
    {
      slug: "how-containers-reach-each-other",
      title: "How containers reach each other",
      summary: "Understand container networks, published ports and why localhost inside a container is not your machine.",
      level: "beginner",
      minutes: 7,
      body: [
        text("The most common Docker question is some form of \"it works on my machine, but the container cannot connect\". The cause is nearly always the same: `localhost` inside a container means that container, not your computer."),
        heading("Networks and names"),
        text("Containers on the same network find each other by name. Docker runs a small DNS server for every network that you create."),
        code("Two containers on one network", `
docker network create shop
docker run -d --name db --network shop -e POSTGRES_PASSWORD=local-only postgres:18
docker run --rm --network shop postgres:18 pg_isready -h db   # repeat if db is still starting`),
        text("The second container connects to `db`, the name of the first. Compose creates a network for each project, so its services reach each other by service name without any extra work."),
        heading("Publishing a port"),
        text("Traffic from outside needs a published port. In `-p 8080:80`, the first number is the port on your machine and the second is the port inside the container. Containers on the same network ignore this mapping and use the inner port."),
        code("Where am I calling from?", `
from your machine              localhost:8080
from another container         web:80
from a container to your PC    host.docker.internal:8080`),
        text("Docker Desktop provides the name `host.docker.internal`. On Linux, add `--add-host=host.docker.internal:host-gateway`."),
        heading("Listening on the right address"),
        text("A program that listens on `127.0.0.1` inside a container accepts connections only from that same container, even if the port is published. It must listen on `0.0.0.0`. Spring Boot does so by default, but many development servers do not."),
        heading("Finding the fault"),
        code("Four checks, in order", `
docker ps                                   # is it running, and which ports are published?
docker logs web                             # which address and port does it listen on?
docker network inspect shop                 # are both containers on this network?
docker run --rm --network shop curlimages/curl -sv http://web:80`),
        note("`-p 5432:5432` publishes a port on every network interface, so others on your network may reach that database. For local work, write `-p 127.0.0.1:5432:5432`."),
      ],
      check: {
        question: "A service in Compose cannot reach the database at `localhost:5432`. The database service is called `db`. What should the address be?",
        options: ["`127.0.0.1:5432`", "`db:5432`", "`host.docker.internal:5432`", "`0.0.0.0:5432`"],
        answer: 1,
        why: "Services in one Compose project share a network and find each other by service name. localhost would be the calling container itself.",
      },
    },
    ...dockerMore,
    ...dockerDetail,
  ],
  questions: [
    { id: "docker-1", question: "How does a container differ from a virtual machine?", answer: ["A virtual machine runs a complete operating system with its own kernel. A container shares the host's kernel and isolates only processes, files and network.", "Containers start faster and use less memory. Virtual machines separate more strongly, so code you do not trust is often run in a container inside its own small virtual machine."], followUp: "What does this mean for running Linux containers on Windows?" },
    { id: "docker-2", question: "What is the difference between `CMD` and `ENTRYPOINT`?", answer: ["`ENTRYPOINT` is the program that runs. `CMD` provides default arguments, or the whole command if there is no entry point. Arguments after `docker run image` replace `CMD`.", "Write both with square brackets. Otherwise a shell is process 1, and the stop signal may not reach your program."], followUp: "What happens when a container ignores SIGTERM?" },
    { id: "docker-3", question: "How would you make an image smaller?", answer: ["Use several stages and copy only the result. Choose a smaller base image. Clean up in the same `RUN` step that made the mess, because a later step cannot shrink an earlier layer.", "Smaller images start sooner on a new machine and contain fewer packages that can have security holes."], followUp: "What do you give up with an image that has no shell?" },
    { id: "docker-4", question: "How do you keep container images secure?", answer: ["Start from a maintained base image and rebuild it regularly, even when your code has not changed. Scan for known vulnerabilities in the pipeline. Run as a normal user, and drop rights you do not need.", "Know where the image came from: pin it by digest, and sign the ones you build."], followUp: "What would you do about a serious finding that has no fix yet?" },
    { id: "docker-5", question: "What is the difference between a volume and a bind mount?", answer: ["A volume is storage that Docker manages. A bind mount shows a folder of the host inside the container.", "Use volumes for data such as databases. Use bind mounts in development, for example to see code changes at once. A bind mount depends on the paths and permissions of that particular machine."], followUp: "How would you back up a volume?" },
    { id: "docker-6", question: "Why does `localhost` not work between two containers?", answer: ["Each container has its own network interfaces, so `localhost` is the container itself. Put both on the same network and use the other container's name.", "From a container to a program on the host, Docker Desktop offers `host.docker.internal`."], followUp: "Why can a container on the same network connect to a port that was never published?" },
    { id: "docker-7", question: "How does the build cache work, and how do you make good use of it?", answer: ["Docker reuses a layer if the instruction and the files it copies have not changed. After the first changed layer, everything below it is built again.", "So copy what changes rarely first. Copy the build file and download the libraries, then copy the source code. A code change then does not download everything again."], followUp: "How do you keep a cache between runs on a build server that starts empty?" },
    { id: "docker-8", question: "Why should a container run only one main process?", answer: ["Docker watches the first process. If that one stops, the container stops and can be restarted. With several processes, one can die without anybody noticing.", "Separate containers can also be scaled, updated and limited one by one. Helpers that belong together, such as a proxy beside a service, go into the same pod in Kubernetes."], followUp: "What does process number 1 have to do with signals and zombie processes?" },
    { id: "docker-9", question: "What is the difference between a tag and a digest, and which one do you deploy?", answer: ["A tag is a label that can be moved to other content. A digest is computed from the content, so it always means the same image.", "Give every build its own tag and never overwrite it. Where it must be certain, deploy by digest."], followUp: "How do you find out which image a running container really uses?" },
    { id: "docker-10", question: "Compare the restart rules `on-failure`, `always` and `unless-stopped`.", answer: ["`on-failure` starts again only after an error, and you can limit the tries. `always` starts again after every end, and also after a restart of the engine if you had stopped it by hand. `unless-stopped` remembers that you stopped it.", "None of them repairs a broken program, so watch the restart count."], followUp: "Why can a restart rule hide a fault for weeks?" },
    { id: "docker-11", question: "Is root inside a container the same as root on the host?", answer: ["By default, yes: it has the same user number, but fewer capabilities, a system call filter and its own view of files and processes. User namespaces or a rootless engine change that.", "So run as a normal user, drop all capabilities that you do not need, and never use `--privileged` for convenience."], followUp: "Which files on the host would you never mount into a container?" },
    { id: "docker-12", question: "How does an overlay network connect containers on different hosts?", answer: ["The packet of the container is wrapped into a UDP packet from host to host and unwrapped there. The method is called VXLAN and uses port 4789. A number in the header keeps several networks apart.", "The routers in between see only the hosts. The wrapping costs about 50 bytes, so the largest inner packet is smaller."], followUp: "Small requests work and large ones hang. What do you suspect?" },
    { id: "docker-13", question: "Why should you change a running system through its file and not by command?", answer: ["The next deploy makes reality equal to the file. A change by command that is not in the file is lost then, perhaps in the middle of the day.", "A file in Git also shows who changed what and why, and gives you a way back."], followUp: "When is a direct command still right?" },
  ],
};
