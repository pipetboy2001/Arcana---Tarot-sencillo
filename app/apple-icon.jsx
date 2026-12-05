import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#140b26",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 24 24" fill="#8b5cf6">
          <path
            fillRule="evenodd"
            d="M2 12A8 8 0 1 0 18 12A8 8 0 1 0 2 12Z M7.5 9A7 7 0 1 0 21.5 9A7 7 0 1 0 7.5 9Z M19 2.5L19.9 4.6L22 5.5L19.9 6.4L19 8.5L18.1 6.4L16 5.5L18.1 4.6Z"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
