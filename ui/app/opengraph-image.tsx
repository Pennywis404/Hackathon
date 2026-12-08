import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Aperçu de lien (Slack, WhatsApp, LinkedIn, iMessage…) : reprend le hero noir de la landing.
export const alt = "thread — Onboard your junior with what matters for you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (f: string) => readFile(join(process.cwd(), "assets", f));

export default async function Image() {
  const [sans600, sansItalic, mono, mark] = await Promise.all([
    asset("InstrumentSans-600-normal.ttf"),
    asset("InstrumentSans-400-italic.ttf"),
    asset("IBMPlexMono-400-normal.ttf"),
    readFile(join(process.cwd(), "public", "thread-mark.svg"), "base64"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0a0a0a",
          backgroundImage: "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1.5px)",
          backgroundSize: "12px 12px",
          color: "white",
          fontFamily: "Instrument Sans",
          position: "relative",
        }}
      >
        <img
          src={`data:image/svg+xml;base64,${mark}`}
          width={220}
          height={211}
          style={{ position: "absolute", right: 64, top: 56 }}
        />

        <div style={{ display: "flex", alignItems: "center", fontFamily: "IBM Plex Mono", fontSize: 20, letterSpacing: "0.04em", color: "rgba(255,255,255,0.6)" }}>
          <div style={{ width: 12, height: 12, background: "#1233d6", marginRight: 14 }} />
          FOR LAW FIRMS ONBOARDING THE NEXT GENERATION
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 68, fontWeight: 600, lineHeight: 1.12 }}>
            <div>Onboard your junior with</div>
            <div style={{ display: "flex" }}>
              <span style={{ borderBottom: "7px solid #1233d6", paddingBottom: 4 }}>what matters for you</span>
              <span>.</span>
            </div>
          </div>
          <div style={{ marginTop: 32, fontSize: 30, fontStyle: "italic", color: "rgba(255,255,255,0.6)" }}>
            Let’s make your workforce ready for the AI-native reality.
          </div>
        </div>

        <div style={{ display: "flex", fontFamily: "IBM Plex Mono", fontSize: 22, color: "rgba(255,255,255,0.45)" }}>thread.zheach.com</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Sans", data: sans600, weight: 600, style: "normal" },
        { name: "Instrument Sans", data: sansItalic, weight: 400, style: "italic" },
        { name: "IBM Plex Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
