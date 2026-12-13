/**
 * LIFE OS Stage 2 Editorial Design Tokens
 * Warm cream, soft parchment, muted terracotta, and charcoal ink.
 */
export const LIFE_OS_TOKENS = {
  colors: {
    mainBackground: "#F7EDE3",
    secondarySurface: "#FCF9F4",
    linenSurface: "#FAF4EC",
    softPeach: "#F4D9C9",
    terracotta: "#B96F56",
    terracottaHover: "#A45D46",
    charcoal: "#413A35",
    mutedInk: "#8D7D72",
    border: "#E8D9CC",
    borderStrong: "#D9C5B4",
  },
  radii: {
    card: "0.5rem", // 8px — restrained, architectural editorial corners
    control: "0.5rem",
    pill: "9999px",
  },
  shadows: {
    card: "0 1px 2px rgba(65, 58, 53, 0.04)",
    elevated: "0 8px 24px rgba(65, 58, 53, 0.06)",
    emblem: "0 18px 34px rgba(65, 58, 53, 0.10)",
  },
} as const;
