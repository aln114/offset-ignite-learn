/** One segment for each lesson: filled when read, yellow where you are. The text next to it says the same. */
export function Segments({ lessons, read, nextId }: { lessons: { id: string }[]; read: string[]; nextId?: string | undefined }) {
  return (
    <span aria-hidden="true" className="flex h-2 gap-1">
      {lessons.map(({ id }) => (
        <span key={id} className={`flex-1 rounded-full ${read.includes(id) ? "bg-(--track)" : id === nextId ? "bg-marker" : "bg-[color-mix(in_oklab,var(--track)_20%,var(--sheet))] dark:bg-line"}`} />
      ))}
    </span>
  );
}
