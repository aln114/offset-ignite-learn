import { ImageResponse } from "next/og";
import { site } from "@/data/site";
import { boardPaths, firstRoundOf } from "@/lib/board";

export const alt = site.tagline;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LEFT = 92;
const STEP = 112;
const RISE = 15;

/** The road through the first round: it climbs from the first program to a finished service. */
export default function OpenGraphImage() {
  const stages = firstRoundOf(boardPaths[0]!);
  const place = (index: number) => ({ x: LEFT + index * STEP, y: 520 - index * RISE });
  const last = place(stages.length - 1);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0f1b33", color: "#ffffff", padding: "56px 72px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 44 }}>
        <svg width="60" height="60" viewBox="0 0 24 24"><path d="M12 2c.6 3.600 6.500 6.400 6.500 12.300A6.600 6.600 0 0 1 12 21a6.600 6.600 0 0 1-6.500-6.700c0-2.700 1.300-4.700 2.700-6 .2 1.600.9 2.600 1.900 3C9.700 7.600 10.600 4.300 12 2z" fill="#ff8a4c" /><path d="M12 12.300c.4 1.700 3 2.700 3 5.200A3 3 0 0 1 12 20.300a3 3 0 0 1-3-2.800c0-2.100 2.400-3.100 3-5.200z" fill="#ffc21a" /></svg>
        {site.name}
      </div>
      <div style={{ display: "flex", fontSize: 74, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1056, marginTop: 32 }}>{site.tagline}</div>
      <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M${LEFT} 520L${last.x} ${last.y}`} stroke="#3a4a6b" strokeWidth="8" />
        <path d={`M${LEFT} 520L${place(1).x} ${place(1).y}`} stroke="#ff8a4c" strokeWidth="8" />
        {stages.map((stage, index) => <circle key={stage.title} cx={place(index).x} cy={place(index).y} r="30" fill={index === 0 ? "#ff8a4c" : index === 1 ? "#ffc21a" : "#0f1b33"} stroke={index === 0 ? "#ff8a4c" : index === 1 ? "#ffc21a" : "#8c9bb8"} strokeWidth="5" />)}
      </svg>
      {stages.map((stage, index) => (
        <div key={stage.title} style={{ position: "absolute", left: place(index).x - 30, top: place(index).y - 30, width: 60, height: 60, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: index < 2 ? "#0f1b33" : "#ffffff" }}>{index + 1}</div>
      ))}
      <div style={{ position: "absolute", left: 60, top: 566, display: "flex", fontSize: 26, color: "#c6d0e4" }}>{stages[0]?.title}</div>
      <div style={{ position: "absolute", right: 60, top: 566, display: "flex", fontSize: 26, color: "#c6d0e4" }}>Tested and online</div>
    </div>,
    size,
  );
}
