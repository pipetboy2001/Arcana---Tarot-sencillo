import { ImageResponse } from "next/og";

export const alt = "Tarot Backup";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #140b26 0%, #1e1338 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="90" height="90" viewBox="0 0 24 24" fill="#8b5cf6">
            <path
              fillRule="evenodd"
              d="M2 12A8 8 0 1 0 18 12A8 8 0 1 0 2 12Z M7.5 9A7 7 0 1 0 21.5 9A7 7 0 1 0 7.5 9Z M19 2.5L19.9 4.6L22 5.5L19.9 6.4L19 8.5L18.1 6.4L16 5.5L18.1 4.6Z"
            />
          </svg>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, color: "#8b5cf6" }}>
            Tarot Backup
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#c9a86a", marginTop: 28 }}>
          Registra tus lecturas de tarot
        </div>
      </div>
    ),
    { ...size }
  );
}
