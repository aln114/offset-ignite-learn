import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const dockerMore: Lesson[] = [
  {
    slug: "inside-the-container-engine",
    title: "Inside the container engine",
    summary: "See what happens between typing docker run and a running process, and which parts of Linux make a container.",
    level: "advanced",
    minutes: 7,
    body: [
      text("A virtual machine pretends to be a whole computer with its own operating system. A container is an ordinary process with a limited view. This is why it starts in a moment and why it shares the kernel of the host."),
      heading("What happens on docker run"),
      steps(
        "The `docker` command sends a request to the Docker daemon, a background program.",
        "The daemon handles images, networks and volumes, and asks containerd to start a container.",
        "containerd looks after the life of containers and calls runc for each one.",
        "runc sets up the isolation with the kernel, starts the process and leaves.",
        "A small helper, the shim, stays as its parent. So the daemon can be restarted while containers go on.",
      ),
      text("Images and runtimes follow open standards from the Open Container Initiative, OCI. An image built with Docker also runs with Podman or in Kubernetes, which talks to containerd without Docker."),
      heading("Walls made of kernel features"),
      list(
        "Namespaces give a process its own view: its own process list, network, host name, users and mounted folders.",
        "Control groups limit how much processor, memory and disk traffic it may use.",
        "Capabilities split root's power into pieces. A container gets only some of them.",
        "Seccomp blocks dangerous system calls, and AppArmor or SELinux adds further rules.",
        "An overlay filesystem puts the read-only layers of the image and a thin writable layer on top of each other.",
      ),
      text("Changing a file from the image first copies it to the writable layer. This is called copy on write."),
      heading("Windows and Mac"),
      text("Linux containers need a Linux kernel. Docker Desktop runs a small virtual machine and hides it well. Windows containers exist too, and they need Windows underneath."),
      heading("Everyday control"),
      code("From start to clean-up", `
docker run -d --name web -p 8080:8080 --restart unless-stopped shop:1.4
docker logs -f web
docker exec -it web sh          # a shell inside, if the image has one
docker inspect web              # every setting, as JSON
docker stop web                 # asks politely, then forces after 10 seconds
docker rm web
docker system df                # what uses the disk?`),
      text("A container lives as long as its first process. If this process ignores the stop signal, stopping takes ten seconds and work is lost. Start Java directly with the JSON form, `ENTRYPOINT [\"java\", \"-jar\", \"app.jar\"]`, so that it gets the signal."),
      note("For an image without a shell, `docker debug web` or a second container in the same namespaces, `docker run -it --pid container:web --network container:web busybox`, lets you look around."),
    ],
    check: {
      question: "Which kernel feature limits the memory of a container?",
      options: ["Namespaces", "Control groups", "Seccomp", "Overlay filesystem"],
      answer: 1,
      why: "Namespaces limit what a process sees. Control groups limit what it uses.",
    },
  },
  {
    slug: "sharing-images-and-keeping-data",
    title: "Sharing images and keeping data",
    summary: "Push images to a registry, build for several processors, choose between volumes and bind mounts, and connect hosts.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("An image is useful when others can run it, and a database container is useful only if its data survives."),
      heading("Names and registries"),
      text("A full image name has four parts: `registry.example.com/team/shop:1.4`. Without a registry, Docker Hub is meant, and without a tag, `latest`. That word is only a default name. It does not mean the newest."),
      code("Publish", `
docker build -t registry.example.com/team/shop:1.4 .
docker push registry.example.com/team/shop:1.4
docker image inspect --format '{{.RepoDigests}}' registry.example.com/team/shop:1.4`),
      text("A registry stores layers once, however many images use them. This is why a second push is quick."),
      heading("Several processors"),
      text("Many laptops and cloud servers use ARM processors, and others x86. One tag can hold an image for each, and the right one is chosen on download. The list is called a manifest list."),
      code("Build for both", `
docker buildx build --platform linux/amd64,linux/arm64 \\
  -t registry.example.com/team/shop:1.4 --push .`),
      heading("Where data lives"),
      list(
        "Volume: managed by Docker, independent of any container. The right place for databases.",
        "Bind mount: a folder of the host. Good for source code during development.",
        "tmpfs: only in memory. Good for secrets and scratch files.",
      ),
      code("A volume survives its container", `
docker volume create pgdata
docker run -d --name db -v pgdata:/var/lib/postgresql/data \\
  -e POSTGRES_PASSWORD_FILE=/run/secrets/pw -v ./pw.txt:/run/secrets/pw:ro postgres:17
docker rm -f db                       # the data is still in pgdata
docker run --rm -v pgdata:/data:ro -v "$PWD":/out busybox \\
  tar czf /out/pgdata.tgz -C /data .  # copy it; stop the database first`),
      heading("Kinds of networks"),
      list(
        "Bridge: a private network on one host. Networks that you create give containers names.",
        "Host: the container uses the host's network directly, without isolation.",
        "None: no network at all.",
        "Overlay: one network across several hosts. Packets are wrapped and sent through the real network, in a scheme called VXLAN.",
        "Macvlan: the container appears as a device of its own in the company network.",
      ),
      heading("Several hosts"),
      text("Docker has a simple cluster mode called Swarm. Managers keep the state and agree by majority, so use three or five. You describe services in a Compose file, and `docker stack deploy` keeps the wanted number running and updates them step by step. It is easy to run, but most companies use Kubernetes."),
      note("Files in a new, empty volume are filled from the image. A bind mount does the opposite and hides whatever the image had in that folder."),
    ],
    check: {
      question: "Which kind of storage suits a database container?",
      options: ["The writable layer", "A volume", "tmpfs", "The image itself"],
      answer: 1,
      why: "A volume exists independently of the container, so replacing the container keeps the data.",
    },
  },
  {
    slug: "container-security",
    title: "Container security",
    summary: "Run with few rights, keep secrets out of images, scan what you ship and know who built it.",
    level: "advanced",
    minutes: 6,
    body: [
      text("Containers share one kernel, so their walls are thinner than those of virtual machines. A few settings close the most common gaps."),
      heading("Fewer rights"),
      code("A strict start", `
docker run -d --name shop \\
  --user 10001:10001 \\
  --read-only --tmpfs /tmp \\
  --cap-drop ALL \\
  --security-opt no-new-privileges \\
  --memory 512m --cpus 1 --pids-limit 200 \\
  shop:1.4`),
      list(
        "Do not run as root. A program that breaks out as root is root on the host.",
        "A read-only filesystem stops an attacker from installing tools.",
        "Avoid `--privileged`. It takes down nearly all walls.",
        "Never mount `/var/run/docker.sock` into a container that you do not fully trust. Whoever controls it controls the host.",
      ),
      text("In rootless mode, even the daemon runs as a normal user."),
      heading("Secrets"),
      text("Everything you copy into an image stays in its layers, even if a later step deletes it. `ENV` and `ARG` values can be read by anyone who has the image. Give a password to a build like this, so that it leaves no trace:"),
      code("A secret for one build step", `
# Dockerfile
RUN --mount=type=secret,id=maven,target=/root/.m2/settings.xml mvn -q package

# command
docker build --secret id=maven,src=$HOME/.m2/settings.xml -t shop:1.4 .`),
      heading("What is inside?"),
      list(
        "Start from a small, maintained base image. What is not there cannot be attacked.",
        "Scan images for known weaknesses in the pipeline, and again regularly, because new ones are found in old images.",
        "Rebuild often, so that the base gets its updates.",
        "Pin the base by digest, and let a tool propose newer ones.",
      ),
      heading("Who built it?"),
      text("A software bill of materials, SBOM, lists every part of an image. When a library makes headlines, you can answer in minutes whether you use it. A signature proves that an image comes from your pipeline and was not changed. The cluster can refuse images without one."),
      note("Order the work by effect: not root, small base image, regular rebuilds, no secrets inside. These four prevent more than any special product."),
    ],
    check: {
      question: "A Dockerfile copies a key and deletes it in the next step. Is the key safe?",
      options: ["Yes", "No, it is still in the earlier layer", "Only if the image is small", "Only with a tag"],
      answer: 1,
      why: "Layers are never changed. The deletion only hides the file in a later one.",
    },
  },
];
