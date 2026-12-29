import Link from "next/link";
import { QuestionList } from "@/components/sections/question-list";
import { primaryButton } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { questionCount, tracks } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Interview questions", `${questionCount} interview questions on Java, Spring Boot, Kafka, AWS, Docker, Kubernetes, CI/CD, security and more, each with an answer and a follow-up.`, "/interview",
);

export default function InterviewPage() {
  return (
    <>
      <PageHeader title="Interview questions">One topic at a time. Answer out loud first, then open the question and compare. Rate how it went, and the shaky ones come back.</PageHeader>
      <p className="mb-6"><Link href="/interview/mock" className={primaryButton}>Start a mock interview</Link></p>
      <QuestionList groups={tracks.map(({ id, title, questions }) => ({ id, title, questions }))} />
    </>
  );
}
