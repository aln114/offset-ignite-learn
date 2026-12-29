import { ProjectSteps, SmallProjects } from "@/components/sections/project-progress";
import { PageHeader } from "@/components/ui/page-header";
import { projectSteps } from "@/data/project";
import { hours, type SmallProject } from "@/data/projects";
import { firstRound } from "@/data/projects/first-round";
import { laterRounds } from "@/data/projects/later-rounds";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Projects", "Build an order system step by step with Spring Boot, Kafka and Docker, or start with a small project for the stage you are in.", "/project");

const cards = (projects: SmallProject[]) => projects.map(({ slug, title, summary, minutes }) => ({ slug, title, summary, time: hours(minutes) }));

export default function ProjectPage() {
  return (
    <>
      <PageHeader title="Build an order system">Reading is half of it. In this project you write a small shop backend yourself: it accepts orders, saves them, tells other parts through Kafka, and runs in Docker. Every step ends with something that works.</PageHeader>
      <ProjectSteps steps={projectSteps.map(({ slug, title, summary, minutes }) => ({ slug, title, summary, minutes }))} />
      <SmallProjects groups={[
        { title: "Small projects for beginners", text: "One for each stage of the first round. Most of them continue the one before, and each has a solution to compare with. Start here if the order system is still too large.", projects: cards(firstRound) },
        { title: "Projects for later rounds", text: "Larger tasks without a ready solution, one for each stage of the second and third round.", projects: cards(laterRounds) },
      ]} />
    </>
  );
}
