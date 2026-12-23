"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { hasFile, newHost, removeContainer, startContainer, writeFile, type DockerHost } from "@/lib/toys";
import { box, smallButton, spring, Toy, useMissions } from "./toy";

const missions = [
  { id: "three", text: "Start three containers from one image." },
  { id: "lost", text: "Write a file, delete the container, and lose the file." },
  { id: "kept", text: "Now save a file so well that it survives." },
];

export function DockerToy() {
  const [host, setHost] = useState(newHost);
  const [say, setSay] = useState("You have one image and nothing is running yet.");
  const { done, finish, forget } = useMissions();
  const act = (next: DockerHost, text: string) => { setHost(next); setSay(text); };
  const start = (volume: boolean) => {
    const next = startContainer(host, volume);
    finish("three", next.containers.length === 3);
    finish("kept", volume && host.volumeFile);
    act(next, volume && host.volumeFile ? "A brand new container, and your file is there. It was never inside the old one." : `Container ${next.made} runs. The image was not copied and has not changed.`);
  };
  const remove = (id: number) => {
    const next = removeContainer(host, id), volume = host.containers.find((item) => item.id === id)?.volume;
    finish("lost", next.lost);
    act(next, next.lost ? "The container is gone, and your file with it. There is no way back." : volume && host.volumeFile ? "The container is gone, but the volume still has your file. Start another one with the volume." : "The container is gone. The image is still there.");
  };
  const full = host.containers.length >= 3;
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { act(newHost, "Everything is clean again."); forget(); }}>
      <div className="grid gap-3 @md:grid-cols-[11rem_minmax(0,1fr)]">
        <div className="grid grid-cols-2 content-start gap-3 @md:grid-cols-1">
          <div className="rounded-lg bg-[#1f5c99] p-3 text-white"><strong>Image: web</strong><span className="block text-sm">Read-only. It never changes.</span></div>
          <div className={box}><strong>Volume: data</strong><span className="block text-sm text-soft">Lives outside the containers</span><span className="mt-1 block text-sm">{host.volumeFile ? <strong className="text-good">notes.txt is safe here</strong> : "Empty"}</span></div>
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={full} onClick={() => start(false)} className={smallButton}>Start a container</button>
            <button type="button" disabled={full} onClick={() => start(true)} className={smallButton}>Start with the volume</button>
          </div>
          <ul className="mt-3 grid min-h-42 grid-cols-1 content-start gap-2 @md:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {host.containers.map((container) => (
                <m.li key={container.id} layout initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 32 }} transition={spring} className={`${box} flex flex-wrap items-center justify-between gap-2 border-field @md:block`}>
                  <span><strong>Container {container.id}</strong>
                  <span className="block text-sm">{hasFile(host, container) ? <span className="font-bold text-good">notes.txt</span> : <span className="text-soft">no files yet</span>}{container.volume && <span className="text-soft">, volume</span>}</span></span>
                  <span className="flex flex-wrap @md:mt-2 gap-1.5">
                    <button type="button" disabled={hasFile(host, container)} onClick={() => act(writeFile(host, container.id), container.volume ? "The file went into the volume." : "The file is in this container's own thin layer, and nowhere else.")} className={smallButton}>Write file<span className="sr-only"> in container {container.id}</span></button>
                    <button type="button" onClick={() => remove(container.id)} className={smallButton}>Delete<span className="sr-only"> container {container.id}</span></button>
                  </span>
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </Toy>
  );
}
