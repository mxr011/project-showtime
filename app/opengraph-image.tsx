import { ImageResponse } from "next/og";
import { site, PRODUCTION_URL } from "@/content/site";
import { OG as C, ogFonts } from "@/lib/og";

/**
 * Site-wide share card (homepage, /work, /about, /contact; project pages use their own
 * thumbnail). Echoes the homepage hero: the name in expanded Archivo, and the reel's
 * opening window (clip-path inset 14% 5% 40% 46%) drawn as a single Signal frame.
 */
export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { width: W, height: H } = size;
  const meta = { fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: "0.14em", textTransform: "uppercase" as const };
  const [first, ...rest] = site.name.split(" ");

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", background: C.carbon, color: C.bone }}>
        {/* The reel window */}
        <div
          style={{
            position: "absolute",
            left: W * 0.46,
            top: H * 0.14,
            width: W * (1 - 0.46 - 0.05),
            height: H * (1 - 0.14 - 0.4),
            border: `3px solid ${C.signal}`,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "flex-end",
            padding: 16,
          }}
        >
          <div style={{ ...meta, color: C.signal, fontSize: 18 }}>Showreel</div>
        </div>

        <div style={{ position: "absolute", left: 64, top: 52, ...meta, color: C.concrete }}>{site.kicker}</div>

        <div
          style={{
            position: "absolute",
            left: 56,
            bottom: 92,
            display: "flex",
            flexDirection: "column",
            fontFamily: "Archivo",
            fontWeight: 800,
            fontSize: 156,
            lineHeight: 0.9,
            letterSpacing: "-0.02em",
          }}
        >
          <div>{first}</div>
          <div>{rest.join(" ")}</div>
        </div>

        <div style={{ position: "absolute", left: 64, right: 64, bottom: 44, display: "flex", justifyContent: "space-between", ...meta, fontSize: 18, color: C.concrete }}>
          <div>{site.location}</div>
          <div style={{ textTransform: "none", letterSpacing: "0.04em" }}>{new URL(PRODUCTION_URL).host}</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
