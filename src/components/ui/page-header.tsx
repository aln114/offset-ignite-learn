import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl sm:text-[2.5rem]">{title}</h1>
      {children && <p className="mt-3 max-w-[68ch] text-soft">{children}</p>}
    </header>
  );
}
