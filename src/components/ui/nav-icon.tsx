const paths = {
  dashboard: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  lessons: "M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14",
  interview: "M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5",
  labs: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8",
  plan: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  paths: "M5 5h3v3H5zM16 16h3v3h-3zM8 6.500h6a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 5h6",
  flow: "M3 12h4M10 12h4M17 12h4M7 9h3v6H7zM14 9h3v6h-3z",
  project: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9",
  sheets: "M6 3h12v18H6zM9 7h6M9 11h6M9 15h3",
  problems: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  data: "M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3",
  notes: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
} as const;

export type NavIconName = keyof typeof paths;

export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
