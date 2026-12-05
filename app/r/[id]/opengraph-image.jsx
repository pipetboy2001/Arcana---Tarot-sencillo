import { ImageResponse } from "next/og";
import pool from "../../../lib/db";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }) {
  const { id } = await params;
  const { rows } = await pool.query(
    "SELECT person, cards, reading_date, created_at FROM readings WHERE id = $1",
    [id]
  );
  const reading = rows[0];
  const person = reading?.person ?? "una persona";
  const cardCount = reading?.cards?.length ?? 0;
  const date = new Date(reading?.reading_date ?? reading?.created_at ?? Date.now()).toLocaleDateString(
    "es",
    { day: "numeric", month: "long", year: "numeric" }
  );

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
          padding: "0 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="#8b5cf6">
            <path
              fillRule="evenodd"
              d="M2 12A8 8 0 1 0 18 12A8 8 0 1 0 2 12Z M7.5 9A7 7 0 1 0 21.5 9A7 7 0 1 0 7.5 9Z M19 2.5L19.9 4.6L22 5.5L19.9 6.4L19 8.5L18.1 6.4L16 5.5L18.1 4.6Z"
            />
          </svg>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: "#8b5cf6" }}>
            Tarot Backup
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 60,
            fontWeight: 700,
            color: "#ece6fa",
            marginTop: 36,
            textAlign: "center",
          }}
        >
          Lectura de tarot para {person}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#c9a86a", marginTop: 24 }}>
          {date} · {cardCount} {cardCount === 1 ? "carta" : "cartas"}
        </div>
      </div>
    ),
    { ...size }
  );
}
