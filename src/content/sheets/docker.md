For Docker Engine and Docker Desktop with Compose v2. Words such as `web` and `shop:1.0` are examples for the names of a container and an image.

## The idea

An image is a packed program with everything it needs. A container is an image that runs.

::: flow | You build an image once, and run it anywhere.
a 0,0 box Dockerfile
b 1,0 strong Image
c 2,0 box Container
d 1,1 db Registry
a > b : build
b > c : run
b > d : push
d ..> c : pull and run
:::

| | Virtual machine | Container |
| Brings along | A whole operating system | Only the program and its libraries |
| Kernel | Its own | That of the host |
| Start | Minutes | Seconds or less |
| Size | Gigabytes | Often some megabytes |

::: flow | You talk to the client. The daemon does the work, on the same computer or on another one.
a 0,0 box docker: the client
b 1,0 strong dockerd: the daemon
c 2,0 box Containers
d 1,1 db Images, volumes
e 2,1 db Registry
a > b : command
b > c : starts
b > d
e ..> d : pull
:::

| Word | Means |
| Dockerfile | The text file that says how an image is built |
| Image | The packed program. It never changes |
| Layer | One step of an image. Images share the layers that are the same, which saves space |
| Tag | The version, such as `1.0` in `shop:1.0`. Without one, it is `latest` |
| Container | A running or stopped copy of an image |
| Registry | A store for images, such as Docker Hub |
| Daemon | The program in the background that starts and watches containers. Together with the client it is the Docker Engine |
| Network | A line between containers |
| Volume | A place for data that must stay |
| Host | The computer on which Docker runs |

### Install

- Windows and Mac: Docker Desktop from docs.docker.com/get-started/get-docker. On Windows it uses WSL 2. With Homebrew on a Mac: `brew install --cask docker-desktop`.
- Linux: follow docs.docker.com/engine/install for your system.

```bash Linux: a short way for a test computer
curl -fsSL https://get.docker.com -o get-docker.sh
less get-docker.sh                    # read what you are about to run
sudo sh get-docker.sh
sudo docker run hello-world           # does it work?
```

```bash Ubuntu: the careful way, with updates through apt
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

. /etc/os-release
sudo tee /etc/apt/sources.list.d/docker.sources <<END
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $VERSION_CODENAME
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
END

sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker    # also after every restart
```

`docker version` :: Client and server. If the server is missing, Docker does not run
`docker info` :: Everything about this installation
`docker run --help` :: Help for any command

> `sudo usermod -aG docker $USER` saves you the `sudo`. But whoever is in this group can do everything on the computer, like an administrator.

## The first ten commands

```bash From nothing to a web server and back
docker pull nginx                     # get the image
docker run -d --name web -p 8080:80 nginx
docker ps                             # what runs?
curl localhost:8080                   # the page of nginx
docker logs web                       # what did it write?
docker exec -it web sh                # look inside, leave with exit
docker stop web
docker start web                      # the same container again
docker rm -f web                      # away with it
docker rmi nginx                      # and with the image
```

## Run a container

`docker run nginx` :: Start it in the front. Ctrl+C stops it
`docker run -d nginx` :: In the background
`docker run --name web nginx` :: With a name. Otherwise Docker makes one up
`docker run --rm alpine echo hi` :: Delete the container when it ends
`docker run -it ubuntu bash` :: With a shell, to try something
`docker run -p 8080:80 nginx` :: Port 8080 of the host leads to port 80 inside
`docker run -p 8080:80 -p 8443:443 nginx` :: Two ports. Write `-p` once for each
`docker run -p 127.0.0.1:8080:80 nginx` :: The same, but only from this computer
`docker run -P nginx` :: All ports, with free numbers of the host
`docker run -e NAME=Mina alpine env` :: Set a variable
`docker run --env-file .env alpine env` :: Many, from a file with lines such as `NAME=Mina`
`docker run -v data:/var/lib/data nginx` :: With a volume
`docker run --network shop nginx` :: In this network
`docker run --restart unless-stopped nginx` :: Start again after an error or a restart of the host
`docker run --restart on-failure:3 nginx` :: Only after an error, and at most three times
`docker run --memory 512m --cpus 1.5 nginx` :: Not more memory and processor than this
`docker run --hostname srv nginx` :: The name that it has inside
`docker run --add-host db:10.0.0.5 nginx` :: One more name for an address
`docker run -it --entrypoint sh nginx` :: Start something else than planned
`docker run -u 1000:1000 alpine id` :: Not as administrator
`docker run --read-only --cap-drop ALL alpine ls` :: With as few rights as possible
`docker run --cap-add NET_ADMIN alpine ip link` :: One more right, here for the network. Much better than `--privileged`, which gives all
`docker create --name web nginx` :: Only create it. `docker start web` runs it later

> The order counts: options come before the image, and what stands behind the image is the command inside.

::: flow | The two numbers of -p: outside first, then inside.
a 0,0 person Browser
b 1,0 box Host: port 8080
c 2,0 strong Inside: port 80
a > b
b > c : 8080 to 80
:::

## Look after containers

::: flow | The life of a container. unpause and start bring it back to running. What it wrote is lost only with rm.
a 0,0 box Created
b 1,0 strong Running
c 2,0 box Paused
d 1,1 box Stopped
e 2,1 end Gone
a > b : start
b > c : pause
b > d : stop
d > e : rm
:::

`docker ps` :: Which ones run
`docker ps -a` :: All, also the stopped ones. The long form is `--all`
`docker ps -q` :: Only the numbers. `-aq` for all
`docker ps -s` :: With the size
`docker ps -a -f status=exited` :: Only the stopped ones
`docker ps -f name=web` :: Only names with `web` in them
`docker ps -f health=unhealthy` :: Those whose `HEALTHCHECK` fails
`docker ps --format "{{.Names}}: {{.Status}}"` :: Only what you want to see

`docker stop web` :: Ask it to end, and force it after ten seconds
`docker kill web` :: Force it at once
`docker kill -s HUP web` :: Send another signal
`docker start web` :: Run it again
`docker restart web` :: Stop and start
`docker pause web` :: Freeze it. `docker unpause web` goes on
`docker wait web` :: Wait until it ends, and show its result
`docker rename web shop` :: Another name
`docker update --memory 1g --memory-swap 1g web` :: New limits, while it runs
`docker rm web` :: Delete a stopped one. `-f` also a running one, `-v` also its unnamed volumes
`docker container prune` :: Delete all stopped ones
`docker container prune --filter until=24h` :: Only those that were made more than 24 hours ago

> The long forms do the same: `docker container ls` is `docker ps`, and `docker image rm` is `docker rmi`.

### Look inside

`docker logs web` :: What it has written
`docker logs -f --tail 50 web` :: The last 50 lines, and all new ones
`docker logs --since 10m web` :: The last ten minutes
`docker exec -it web sh` :: A shell inside. `bash`, if the image has it
`docker exec web ls /etc` :: One command inside
`docker exec web env` :: Its variables. Good to see whether a setting arrived
`docker top web` :: The programs that run in it
`docker stats` :: Processor and memory, live. `--no-stream` shows it once
`docker inspect web` :: Everything, as JSON
`docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' web` :: Only the address
`docker port web` :: Which ports lead where
`docker diff web` :: Which files have changed since the start
`docker events` :: What Docker is doing now
`docker attach web` :: Connect to the running program. Leave with Ctrl+P, Ctrl+Q

`docker cp web:/etc/nginx/nginx.conf .` :: Copy a file out
`docker cp index.html web:/usr/share/nginx/html/` :: Copy a file in
`docker export web -o web.tar` :: All files of a container as an archive

## Images

`docker images` :: Which ones are here. The long form is `docker image ls`
`docker images -a` :: Also the unnamed ones from building
`docker images -q` :: Only the numbers
`docker images -f dangling=true` :: Those that lost their name in a new build
`docker pull nginx:1.30` :: Get one version
`docker search nginx` :: Search in Docker Hub
`docker history nginx` :: Its layers
`docker image inspect nginx` :: Everything, as JSON
`docker tag shop:1.0 shop:latest` :: One more name for the same image
`docker rmi shop:1.0` :: Delete it
`docker image prune` :: Delete all without a name. `-a` all that no container uses
`docker commit web shop:test` :: Make an image from a container. Only for a try: nobody can see later how it was made

### Send them to others

`docker login` :: Log in to Docker Hub
`docker login registry.example.com` :: Or to another registry
`docker tag shop:1.0 registry.example.com/team/shop:1.0` :: The name says where it goes. No `https://` in front
`docker push registry.example.com/team/shop:1.0` :: Upload
`docker pull registry.example.com/team/shop:1.0` :: Download
`docker logout` :: Log out

`docker save shop:1.0 -o shop.tar` :: Into a file, without a registry
`docker load -i shop.tar` :: And back out of it
`docker import files.tar shop:flat` :: An image from the files of `docker export`. It has only one layer, and settings such as `CMD` and `ENV` are lost

## Build an image

::: cells | Each line of a Dockerfile makes a layer. After the first line that changed, everything is built again. So copy first what rarely changes.
layer = FROM COPY_package.json RUN_npm_ci COPY_. CMD
your code changed = kept kept kept new* new*
:::

`docker build -t shop:1.0 .` :: From the `Dockerfile` in this folder. The point is the folder that Docker may read
`docker build -f Dockerfile.dev -t shop:dev .` :: From another file
`docker build --build-arg VERSION=2 -t shop:2 .` :: Give a value to `ARG`
`docker build --target test -t shop:test .` :: Only up to this stage
`docker build --no-cache -t shop:1.0 .` :: Everything new
`docker build --pull -t shop:1.0 .` :: Get the newest base image first
`docker build https://github.com/docker/welcome-to-docker.git` :: From a Git address
`docker buildx build --platform linux/amd64,linux/arm64 -t team/shop:1.0 --push .` :: For two kinds of processor
`docker builder prune` :: Delete the memory of earlier builds
`docker buildx create --use` :: A builder of its own. Older installations need it before they can build for two processors

> BuildKit is the normal builder since Docker 23. You no longer need `DOCKER_BUILDKIT=1`.

### All instructions

| Instruction | Does | Example |
| `FROM` | The image to start with | `FROM node:26-alpine` |
| `WORKDIR` | The folder for all lines below | `WORKDIR /app` |
| `COPY` | Files from your folder | `COPY src ./src` |
| `ADD` | Like `COPY`, and also unpacks `tar` and loads addresses | `ADD files.tar.gz /data/` |
| `RUN` | Runs a command while building | `RUN npm ci` |
| `ENV` | A variable, also later in the container | `ENV NODE_ENV=production` |
| `ARG` | A variable only while building | `ARG VERSION=1.0` |
| `EXPOSE` | A note: this port is used. It opens nothing | `EXPOSE 3000` |
| `USER` | Who runs the program | `USER node` |
| `VOLUME` | Data here goes into a volume | `VOLUME /data` |
| `LABEL` | A note about the image | `LABEL version="1.0"` |
| `HEALTHCHECK` | How to see that it is well | `HEALTHCHECK CMD wget -qO- localhost:3000` |
| `ENTRYPOINT` | The program that always runs | `ENTRYPOINT ["java", "-jar", "app.jar"]` |
| `CMD` | What runs if you say nothing else | `CMD ["node", "server.js"]` |
| `STOPSIGNAL` | The signal of `docker stop` | `STOPSIGNAL SIGQUIT` |
| `ONBUILD` | Runs when another image builds on this one | `ONBUILD COPY . /app` |

> `MAINTAINER` is outdated. Write `LABEL org.opencontainers.image.authors="mina@example.com"`.

### ENTRYPOINT and CMD together

```dockerfile Dockerfile
FROM alpine:3.24
ENTRYPOINT ["echo", "Hello"]
CMD ["world"]
```

| You run | You see |
| `docker run hi` | `Hello world` |
| `docker run hi Mina` | `Hello Mina`: your word takes the place of `CMD` |
| `docker run --entrypoint date hi` | The date: both are replaced |

> Write the list with brackets, `["node", "server.js"]`. In the form without them, a shell stands in between, and `docker stop` does not reach your program.

### A small image in two stages

The first stage has all tools. Only the result goes into the second one.

```dockerfile Node.js
FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

```dockerfile A web page with nginx
FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
```

```dockerfile Java
FROM maven:3-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package

FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system app
COPY --from=build /app/target/*.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

```text .dockerignore: what Docker must not read
.git
.env
node_modules
dist
target
*.log
Dockerfile
compose.yaml
```

### A password while building

```dockerfile It does not stay in the image
RUN --mount=type=secret,id=token \
    NPM_TOKEN=$(cat /run/secrets/token) npm ci
```

`docker build --secret id=token,src=token.txt .` :: Give it to the build. With `ARG` or `ENV`, everybody could read it with `docker history`

## Keep data

When a container is deleted, everything in it is gone. What must stay belongs in a volume.

::: flow | Two ways to keep files outside the container.
a 0,0 strong Container
b 1,0 db Volume: Docker looks after it
c 1,1 box Folder of the host
a > b : -v data:/data
a ..> c : -v ./src:/app
:::

`docker volume create data` :: A new volume
`docker volume ls` :: Which ones there are
`docker volume inspect data` :: Where it is
`docker run -v data:/var/lib/postgresql postgres:18` :: Use it. If it does not exist, it is created
`docker run -v "$PWD/site:/usr/share/nginx/html:ro" nginx` :: A folder of yours, here only for reading
`docker run --mount type=volume,src=data,dst=/data alpine ls /data` :: The long form
`docker run --tmpfs /cache nginx` :: Only in memory
`docker volume rm data` :: Delete it, with everything inside
`docker volume prune` :: Delete unnamed ones that nobody uses. `-a` also those with a name

```bash Save a volume in a file, and get it back
docker run --rm -v data:/from:ro -v "$PWD:/to" alpine tar czf /to/data.tar.gz -C /from .
docker run --rm -v data:/to -v "$PWD:/from:ro" alpine tar xzf /from/data.tar.gz -C /to
```

## Connect containers

In a network of your own, containers find each other by name.

::: flow | The shop reaches the database under the name db. Only the shop has an open port.
a 0,0 person Browser
b 1,0 strong shop
c 2,0 db db
a > b : port 8080
b > c : db:5432
:::

`docker network create shop` :: A new network
`docker network ls` :: Which ones there are
`docker network inspect shop` :: Who is in it
`docker run -d --name db --network shop -e POSTGRES_PASSWORD=secret postgres:18` :: Start in it. Others reach it as `db`
`docker network connect shop web` :: Put a running one into it
`docker network disconnect shop web` :: Take it out
`docker network rm shop` :: Delete it. It must be empty
`docker network prune` :: Delete all that nobody uses

| Kind | For |
| `bridge` | Containers on one computer. The usual kind |
| `host` | No wall to the host: the container uses its ports directly |
| `none` | No network |
| `overlay` | Containers on several computers, with Swarm |

```bash An overlay network with its own addresses
docker network create -d overlay --attachable \
  --subnet 10.10.0.0/16 --gateway 10.10.0.1 \
  --ip-range 10.10.1.0/24 wide
```

> Inside a container, `localhost` is the container itself. The host is `host.docker.internal`; on Linux add `--add-host host.docker.internal:host-gateway`.

## Compose: several containers in one file

```yaml compose.yaml
name: shop

services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
    image: shop:1.0
    ports:
      - "8080:3000"              # host:container
    environment:
      DATABASE_URL: postgres://shop:${DB_PASSWORD}@db:5432/shop
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:18
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shop"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  db_data:
```

```text .env, next to it, and never in Git
DB_PASSWORD=change-me
```

`docker compose up` :: Start everything, in the front
`docker compose up -d` :: In the background
`docker compose up -d --build` :: Build the images first
`docker compose up -d --wait` :: Come back only when all are healthy
`docker compose up -d --scale web=3` :: Three copies of one service. It must not have a fixed port of the host, because only one copy can have it
`docker compose ps` :: What runs. `-a` also the stopped ones
`docker compose logs -f web` :: The log of one service, or of all
`docker compose exec web sh` :: A shell in a running service
`docker compose run --rm web npm test` :: A new container for one command
`docker compose build` :: Only build
`docker compose pull` :: Get newer images
`docker compose stop` :: Stop. `docker compose start` goes on
`docker compose restart web` :: Start one again. A changed `compose.yaml` needs `up -d`
`docker compose pause` :: Freeze. `unpause` goes on
`docker compose down` :: Stop, and delete containers and networks. Volumes with a name stay
`docker compose down -v` :: Also delete the volumes, with all data
`docker compose config` :: Show the file with all values filled in. Good for finding mistakes
`docker compose watch` :: Take over your changes while you work. Needs a part `develop` in the file

> The old program was called `docker-compose`, with a hyphen. The line `version:` at the top is no longer needed.

### What else a service can have

```yaml Pieces for compose.yaml
services:
  web:
    image: shop:1.0
    command: ["node", "dist/worker.js"]    # instead of CMD
    entrypoint: ["tini", "--"]             # instead of ENTRYPOINT
    env_file: [.env, .env.local]           # variables from files
    expose: ["3000"]                       # only a note, for other services
    volumes:
      - ./config:/app/config:ro            # a folder of yours
      - cache:/app/cache                   # a volume
    networks: [front, back]
    devices: ["/dev/ttyUSB0:/dev/ttyUSB0"]
    dns: 1.1.1.1
    extra_hosts: ["host.docker.internal:host-gateway"]
    labels:
      com.example.team: shop
    user: "1000:1000"
    read_only: true
    deploy:
      resources:
        limits: { cpus: "1.5", memory: 512M }
    secrets: [db_password]                 # as /run/secrets/db_password
    profiles: [tools]                      # only with --profile tools

  worker:
    extends:                               # take over from another service
      service: web

networks:
  front:
  back:
    internal: true                         # no way to the internet
  company:
    external: true                         # was made outside of this file

secrets:
  db_password:
    file: ./db_password.txt

volumes:
  cache:
```

`docker compose -f compose.yaml -f compose.prod.yaml up -d` :: Two files: the second changes the first

## Clean up

`docker system df` :: How much space is used, and by what
`docker image prune -a --filter until=24h` :: Delete images that no container uses and that are older than 24 hours
`docker system prune` :: Delete stopped containers, unused networks, unnamed images and old build data
`docker system prune -a --volumes` :: Also all unused images and unnamed volumes
`docker stop $(docker ps -q)` :: Stop all containers
`docker rm -f $(docker ps -aq)` :: Delete all containers, also running ones
`docker rmi $(docker images -q)` :: Delete all images

> These commands ask only once, or not at all. Look with `docker ps -a` and `docker volume ls` first.

## Safe images

`docker scout quickview shop:1.0` :: A short overview of known weak points
`docker scout cves shop:1.0` :: The list of them
`docker scout cves --format sarif --output report.json shop:1.0` :: As a file for other tools
`docker scout recommendations shop:1.0` :: Which base image would be better
`docker scout compare --to shop:1.0 shop:1.1` :: What has changed

- Take small and official base images, and name the version, not `latest`.
- Look whether the version still gets repairs. Node.js 14 and PostgreSQL 13, for example, no longer do, but many examples still show them.
- Build them new every few weeks, so that repairs come in.
- `USER` with a normal user, not root.
- No passwords in the image, and `.env` in `.dockerignore`.
- Never give a container `/var/run/docker.sock` or `--privileged`, unless you know why. Both give it the whole computer.

## Swarm: several computers as one

Swarm is part of Docker and simpler than Kubernetes. Most larger teams use Kubernetes.

::: flow | A manager plans, and the workers run the copies.
a 0,1 strong Manager
b 1,0 box Worker 1
c 1,1 box Worker 2
d 1,2 box Worker 3
a > b
a > c
a > d
:::

`docker swarm init --advertise-addr 192.168.10.1` :: Make this computer the first manager
`docker swarm join-token worker` :: Shows the command with which others join. `manager` for more managers
`docker node ls` :: All computers
`docker service create --name web --replicas 3 -p 80:80 nginx` :: Three copies
`docker service ls` :: All services
`docker service ps web` :: Where the copies run
`docker service scale web=5` :: Five copies
`docker service logs -f web` :: The logs of all copies
`docker service update --image nginx:1.30 web` :: A new version, one copy after the other
`docker service update --update-parallelism 1 --update-delay 30s web` :: One at a time, with a pause
`docker service rollback web` :: Back to the version before
`docker stack deploy -c compose.yaml shop` :: A whole file with services
`docker stack services shop` :: Its services. `docker stack ps shop` shows the copies
`docker stack rm shop` :: Delete it. The volumes stay
`docker swarm leave` :: This computer leaves. The last manager needs `--force`

## When it does not work

| You see | Reason and repair |
| Cannot connect to the Docker daemon | Docker does not run. Start Docker Desktop, or `sudo systemctl start docker` |
| permission denied ... docker.sock | You are not in the group `docker`. Use `sudo`, or see Install |
| port is already allocated | Another program has the port. `docker ps`, or take another number: `-p 8081:80` |
| The name "/web" is already in use | An old container has the name. `docker rm web` |
| The container stops at once | Its program has ended. `docker logs web`, and look at `docker ps -a` for the number |
| Exited with a number | See the table below |
| exec: "bash": not found | The image is small and has only `sh` |
| exec format error | The image is for another processor. Build with `--platform linux/amd64` |
| The page does not open | The program listens only on `127.0.0.1` inside. It must be `0.0.0.0` |
| Connection refused to `localhost` | You mean another container. Use its name, such as `db` |
| COPY failed: not found | The file is outside the folder of the build, or in `.dockerignore` |
| no space left on device | `docker system df`, then `docker system prune` |
| Cannot pull an image | Is the name right? Does it need `docker login`? Is there internet? Docker Hub also limits how often you may pull without a login |
| Containers cannot reach each other | Both must be in the same network of your own. The names do not work in the network that is there from the start |
| permission denied in a volume | The user inside has another number than the owner of the folder. Look with `docker exec web id` and `ls -ln` |
| The data is gone | It was not in a volume, or the path inside was wrong. See `Mounts` in `docker inspect web` |

> You often read `sudo chmod 666 /var/run/docker.sock`. Do not do it. Then every user and every program on the computer can do everything, like an administrator.

### What the number at the end means

`docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' web` :: The number, and whether the memory was full

| Number | Means |
| 0 | It ended normally. For a server that is wrong too: it should not end |
| 1 | An error in the program. Read `docker logs web` |
| 125 | Docker itself could not start it, for example because of a wrong option |
| 126 | The command is there, but it may not be run |
| 127 | The command does not exist in the image |
| 137 | It was killed by force: the memory was full, or somebody used `docker kill`, or it did not stop within ten seconds |
| 139 | It crashed while using memory that was not its own |
| 143 | It was asked to stop, and it did. Normal after `docker stop` |

### Step by step

```bash The container does not run
docker ps -a                          # is it there, and with which number?
docker logs --tail 50 web             # what did it say?
docker inspect web                    # settings, ports, volumes
docker run -it --entrypoint sh shop:1.0    # look around in the image
```
```bash The port is taken
docker ps --filter publish=8080       # another container?
sudo ss -ltnp 'sport = :8080'         # Linux: another program?
netstat -ano | findstr :8080          # Windows
lsof -i :8080                         # Mac
```
```bash Two containers do not find each other
docker network inspect shop           # are both in it?
docker run --rm --network shop alpine ping -c 1 db
docker run --rm --network shop alpine nc -zv db 5432
```

Small images often have no `ping` and no `netstat`. So start a second container with the tools in the same network, as above.

## The most important habits

1. One program in one container.
2. Name the version of every image, also in `FROM`.
3. Two stages: tools in the first, only the result in the second.
4. A `.dockerignore`, with `.git` and `.env` in it.
5. Copy what rarely changes first, so that the next build is fast.
6. A normal user, not root.
7. Data in volumes, settings in variables, passwords in secrets.
8. A `HEALTHCHECK`, and limits for memory and processor.
9. Write the log to the screen, not into a file inside. Then `docker logs` shows it.
10. Treat containers as something that you can throw away at any time.
