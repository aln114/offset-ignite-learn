import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = site.tagline;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const cells = ["#9a2b3f", "#9a2b3f", "#ffd02e", "#ffffff", "#ffffff", "#ffffff"];
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f5f7fa", color: "#17212f", padding: 72 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 52 }}>
        <svg width="72" height="72" viewBox="0 0 24 24"><path d="M12 2c.6 3.600 6.500 6.400 6.500 12.300A6.600 6.600 0 0 1 12 21a6.600 6.600 0 0 1-6.500-6.700c0-2.700 1.300-4.700 2.700-6 .2 1.600.9 2.600 1.900 3C9.700 7.600 10.600 4.300 12 2z" fill="#17212f" /><path d="M12 12.300c.4 1.700 3 2.700 3 5.200A3 3 0 0 1 12 20.300a3 3 0 0 1-3-2.800c0-2.100 2.400-3.100 3-5.200z" fill="#ffd02e" /></svg>
        {site.name}
      </div>
      <div style={{ display: "flex", fontSize: 76, lineHeight: 1.1, maxWidth: 980 }}>{site.tagline}</div>
      <div style={{ display: "flex" }}>
        {cells.map((color, index) => <div key={index} style={{ display: "flex", width: 176, height: 96, background: color, border: "2px solid #6d7f97" }} />)}
      </div>
    </div>,
    size,
  );
}
