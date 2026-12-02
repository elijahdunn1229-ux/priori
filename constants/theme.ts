
export const colors = {
  background: "#090611",
  surface: "#150D24",
  surfaceAlt: "#201530",
  border: "#39294F",

  text: "#F5F0FF",
  muted: "#A99CBE",
  subtle: "#81738F",

  accent: "#B49AFF",
  accentDim: "#352451",

  urgent: "#FF7185",
  important: "#70CFFF",
  low: "#A99CBE",

  galaxyDeep: "#090611",
  galaxyPurple: "#32154F",
  galaxyViolet: "#57258A",
  galaxyGlow: "#783FC4",

  glass: "rgba(21, 13, 36, 0.78)",
  glassBorder: "rgba(180, 154, 255, 0.18)",

  urgentBorder: "#74303E",
  urgentEdge: "#481522",
  urgentCenter: "#100C1B",

  importantBorder: "#284C79",
  importantEdge: "#152E50",
  importantCenter: "#100C1B",

  lowBorder: "#49365E",
  lowEdge: "#201530",
  lowCenter: "#150D24",

  success: "#75D5AC",
  white: "#FFFFFF",
};

export const layout = {
  desktopBreakpoint: 1024,
  sidebarWidth: 140,
  inboxWidth: 430,
  minimumInboxWidth: 280,
  maximumInboxWidth: 600,
  borderRadius: 12,
};

export const densitySizes = {
  compact: {
    padding: 9,
    gap: 4,
    fontSize: 12,
    avatarSize: 24,
  },
  comfortable: {
    padding: 14,
    gap: 7,
    fontSize: 14,
    avatarSize: 34,
  },
  expanded: {
    padding: 20,
    gap: 12,
    fontSize: 15,
    avatarSize: 42,
  },
};

export type InboxDensity = keyof typeof densitySizes;


