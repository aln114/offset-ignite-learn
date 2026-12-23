import Link from "next/link";
import { PartitionLab } from "@/components/sections/partition-lab";
import { card, textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { labs } from "@/data/labs";
import { pageMetadata } from "@/lib/metadata";

const lab = labs[0];

export const metadata = pageMetadata(lab.title, lab.summary, lab.href);

export default function LabPage() {
  return (
    <>
      <PageHeader title={lab.title}>Send the same key twice and it lands in the same place. Then add a partition and send it again. Keys are hashed the way the Java producer hashes them.</PageHeader>
      <div className={`${card} p-5 sm:p-8`}><PartitionLab /></div>
      <p className="mt-6">Read the lesson: <Link href={lab.lesson.href} className={textLink}>{lab.lesson.title}</Link></p>
    </>
  );
}
