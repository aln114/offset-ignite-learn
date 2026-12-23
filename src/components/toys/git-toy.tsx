"use client";

import { LayoutGroup } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { commit, editFile, newRepo, stageFile } from "@/lib/toys";
import { box, smallButton, spring, Toy, useMissions } from "./toy";

const missions = [
  { id: "empty", text: "Try to commit when nothing is in the box." },
  { id: "one", text: "Change both files, but save only one." },
  { id: "twice", text: "Make a second commit." },
];

export function GitToy() {
  const [repo, setRepo] = useState(newRepo);
  const [say, setSay] = useState("Think of packing a parcel: work on your desk, put things into the box, then send it off.");
  const { done, finish, forget } = useMissions();
  const save = () => {
    const next = commit(repo);
    if (next === repo) { finish("empty"); setSay("Git says that there is nothing to commit. Changes on the desk do not count, only what is in the box."); return; }
    finish("one", next.commits.at(-1)?.files.length === 1 && repo.files.some((file) => file.edited && !file.staged));
    finish("twice", next.commits.length === 2);
    setRepo(next);
    setSay(`Saved as ${next.commits.at(-1)?.id}. The box is empty again.${next.files.some((file) => file.edited) ? " The other change is still on your desk." : ""}`);
  };
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { setRepo(newRepo); setSay("A clean desk and an empty history."); forget(); }}>
      <LayoutGroup id="git-toy">
        <div className="grid grid-cols-2 gap-3 @md:grid-cols-3">
          <section className={`${box} col-span-2 @md:col-span-1`}>
            <h3 className="text-base">Your desk</h3><p className="text-sm text-soft">Working directory</p>
            <ul className="mt-3 grid grid-cols-2 gap-3 @md:grid-cols-1">
              {repo.files.map((file) => (
                <li key={file.name}>
                  <span className="flex min-h-7 items-center gap-2">{file.name}{file.edited && <m.span layoutId={`change-${file.name}`} transition={spring} className="rounded-md bg-marker px-2 text-sm font-bold text-[#17212f]">changed</m.span>}</span>
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    <button type="button" disabled={file.edited} onClick={() => { setRepo(editFile(repo, file.name)); setSay(`You changed ${file.name}. Git has noticed, but nothing is saved.`); }} className={smallButton}>Change<span className="sr-only"> {file.name}</span></button>
                    <button type="button" disabled={!file.edited} onClick={() => { setRepo(stageFile(repo, file.name)); setSay(`${file.name} is in the box and will be part of the next commit.`); }} className={smallButton}>git add<span className="sr-only"> {file.name}</span></button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className={`${box} flex flex-col`}>
            <h3 className="text-base">The box</h3><p className="text-sm text-soft">Staging area</p>
            <ul className="mt-3 mb-3 min-h-18 space-y-2">
              {repo.files.filter((file) => file.staged).map((file) => <li key={file.name}><m.span {...(file.edited ? {} : { layoutId: `change-${file.name}` })} transition={spring} className="inline-block rounded-md bg-marker px-2 py-0.5 font-bold text-[#17212f]">{file.name}</m.span></li>)}
              {!repo.files.some((file) => file.staged) && <li className="text-soft">Empty</li>}
            </ul>
            <button type="button" onClick={save} className={`${smallButton} mt-auto`}>git commit</button>
          </section>
          <section className={box}>
            <h3 className="text-base">Sent off</h3><p className="text-sm text-soft">Repository</p>
            <ol className="mt-3 space-y-2">
              {repo.commits.slice(-4).map((item) => <m.li key={item.id} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={spring} className="border-l-4 border-good pl-2"><code className="font-mono text-sm font-bold">{item.id}</code><span className="block text-sm">{item.files.join(", ")}</span></m.li>)}
              {repo.commits.length === 0 && <li className="text-soft">No commits yet</li>}
            </ol>
          </section>
        </div>
      </LayoutGroup>
    </Toy>
  );
}
