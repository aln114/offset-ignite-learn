import Link from "next/link";
import { BreakerLab } from "@/components/sections/breaker-lab";
import { card, textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { labs } from "@/data/labs";
import { pageMetadata } from "@/lib/metadata";

const lab = labs[1];

export const metadata = pageMetadata(lab.title, lab.summary, lab.href);

export default function LabPage() {
  return (
    <>
      <PageHeader title={lab.title}>Make a few calls while the service is healthy, then break it. Real breakers use a timer for the pause. Here you decide when it ends.</PageHeader>
      <div className={`${card} p-5 sm:p-8`}><BreakerLab /></div>
      <p className="mt-6">Read the lesson: <Link href={lab.lesson.href} className={textLink}>{lab.lesson.title}</Link></p>
    </>
  );
}
