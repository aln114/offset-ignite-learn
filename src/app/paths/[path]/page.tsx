import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PathActions, PathSteps } from "@/components/sections/path-steps";
import { textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { boardPaths } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const generateStaticParams = () => boardPaths.map((path) => ({ path: path.id }));

const find = (id: string) => boardPaths.find((path) => path.id === id);

export async function generateMetadata({ params }: PageProps<"/paths/[path]">): Promise<Metadata> {
  const path = find((await params).path);
  return path ? pageMetadata(`${path.title} path`, `${path.audience} ${path.summary}`, `/paths/${path.id}`) : {};
}

export default async function PathPage({ params }: PageProps<"/paths/[path]">) {
  const path = find((await params).path);
  if (!path) notFound();
  return (
    <>
      <p className="mb-3"><Link href="/paths" className={textLink}>All paths</Link></p>
      <PageHeader title={path.title}>{path.audience} {path.summary}</PageHeader>
      <PathActions path={path} first={path.id === boardPaths[0]?.id} />
      <h2 className="mb-4 text-2xl">The steps</h2>
      <PathSteps path={path} />
    </>
  );
}
