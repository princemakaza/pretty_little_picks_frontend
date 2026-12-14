// Line icons for "What's inside", matched to item names by keyword.
const common = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const icons: Record<string, React.ReactNode> = {
  lotion: (
    <g {...common}>
      <path d="M9 3h6l-.5 3h-5z" />
      <path d="M8.5 6h7l1 14a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1z" />
      <path d="M9 11h6" />
    </g>
  ),
  tissue: (
    <g {...common}>
      <rect x="3" y="9" width="18" height="11" rx="2" />
      <path d="M9 9c0-3 1.5-5 3-6 1.5 1 3 3 3 6" />
      <path d="M8 13h8" />
    </g>
  ),
  wipes: (
    <g {...common}>
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <path d="M12 9.5c-1 1.4-1.8 2.4-1.8 3.3a1.8 1.8 0 0 0 3.6 0c0-.9-.8-1.9-1.8-3.3z" />
    </g>
  ),
  gloss: (
    <g {...common}>
      <path d="M14 3l7 7-9 9-4 1 1-4z" />
      <path d="M12 5l7 7" />
    </g>
  ),
  balm: (
    <g {...common}>
      <ellipse cx="12" cy="8" rx="8" ry="3" />
      <path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8" />
    </g>
  ),
  ribbon: (
    <g {...common}>
      <circle cx="9" cy="12" r="5" />
      <circle cx="15" cy="12" r="5" />
    </g>
  ),
  scrunchie: (
    <g {...common}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5v2M12 17v2M5 12h2M17 12h2M7 7l1.4 1.4M15.6 15.6L17 17M7 17l1.4-1.4M15.6 8.4L17 7" />
    </g>
  ),
  perfume: (
    <g {...common}>
      <rect x="6" y="9" width="12" height="12" rx="3" />
      <path d="M10 9V6h4v3M9 4h6" />
      <path d="M17 4l2-1M17 6h2" />
    </g>
  ),
  default: (
    <g {...common}>
      <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" />
    </g>
  ),
};

function match(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("lotion") || n.includes("cream")) return "lotion";
  if (n.includes("tissue")) return "tissue";
  if (n.includes("wipe")) return "wipes";
  if (n.includes("gloss")) return "gloss";
  if (n.includes("balm")) return "balm";
  if (n.includes("ribbon") || n.includes("hair tie")) return "ribbon";
  if (n.includes("scrunch")) return "scrunchie";
  if (n.includes("perfume") || n.includes("spray") || n.includes("mist")) return "perfume";
  return "default";
}

export function InsideIcon({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false">
      {icons[match(name)]}
    </svg>
  );
}
