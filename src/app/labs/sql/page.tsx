import Link from "next/link";
import { SqlLab } from "@/components/sections/sql-lab";
import { textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { labs } from "@/data/labs";
import { pageMetadata } from "@/lib/metadata";

const lab = labs[2];

export const metadata = pageMetadata(lab.title, lab.summary, lab.href);

export default function LabPage() {
  return (
    <>
      <PageHeader title={lab.title}>Solve 30 tasks on a small shop database, from easy to hard. Your queries run in this browser and follow PostgreSQL&apos;s rules. The lab reads data only, so you cannot break anything.</PageHeader>
      <SqlLab />
      <p className="mt-6">Read the lessons: <Link href="/learn/sql/joins-without-guessing" className={textLink}>Joins without guessing</Link>, <Link href={lab.lesson.href} className={textLink}>{lab.lesson.title}</Link> and <Link href="/learn/sql/subqueries-and-ctes" className={textLink}>Subqueries and CTEs</Link></p>
    </>
  );
}
