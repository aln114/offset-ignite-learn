import { ProjectSteps } from "@/components/sections/project-progress";
import { PageHeader } from "@/components/ui/page-header";
import { projectSteps } from "@/data/project";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Guided project", "Build a small order system step by step with Spring Boot, PostgreSQL, Kafka and Docker, and end with a project you can show.", "/project");

export default function ProjectPage() {
  return (
    <>
      <PageHeader title="Build an order system">Reading is half of it. In this project you write a small shop backend yourself: it accepts orders, saves them, tells other parts through Kafka, and runs in Docker. Every step ends with something that works.</PageHeader>
      <ProjectSteps steps={projectSteps.map(({ slug, title, summary, minutes }) => ({ slug, title, summary, minutes }))} />
    </>
  );
}
