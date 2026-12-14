import { ImageResponse } from "next/og";

export const alt = "Pretty Little Picks: Little treats, big smiles";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const heart = "M0 -6C-3-12-14-11-14-2c0 7 9 12 14 17 5-5 14-10 14-17 0-9-11-10-14-4z";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #FFF8FB 0%, #FFC1D6 55%, #D4B3DE 100%)",
        fontFamily: "serif",
      }}
    >
      <svg width="220" height="220" viewBox="0 0 200 200">
        <g transform="translate(100 128)">
          <path d="M-70 -28 L-8 -4 L-8 4 L-62 34 Z" fill="#FFC1D6" stroke="#EC6A9C" strokeWidth="2.5" />
          <path d="M70 -28 L8 -4 L8 4 L62 34 Z" fill="#FFC1D6" stroke="#EC6A9C" strokeWidth="2.5" />
          <circle r="22" fill="#EC6A9C" />
        </g>
        <path transform="translate(100 62) scale(1.5)" fill="#EC6A9C" d={heart} />
        <path transform="translate(40 64) scale(1.15)" fill="#fff" d={heart} />
        <path transform="translate(160 64) scale(1.15)" fill="#A866B4" d={heart} />
      </svg>
      <div style={{ fontSize: 110, fontStyle: "italic", color: "#C93A76", lineHeight: 1 }}>Pretty</div>
      <div style={{ fontSize: 76, fontStyle: "italic", fontWeight: 700, color: "#8E4C9B", lineHeight: 1.1 }}>
        Little Picks
      </div>
      <div
        style={{
          marginTop: 28,
          padding: "12px 34px",
          borderRadius: 999,
          background: "#FDD9C7",
          color: "#6B3A24",
          fontSize: 30,
          fontFamily: "sans-serif",
          fontWeight: 700,
        }}
      >
        Pamper packs for resellers · South Africa
      </div>
    </div>,
    size,
  );
}
