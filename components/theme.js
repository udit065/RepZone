export const colors = {
  bg: "#0b1120",
  surface: "#151e31",
  surfaceAlt: "#1e293b",
  border: "#263349",
  text: "#f8fafc",
  textDim: "#94a3b8",
  textMuted: "#64748b",
  accent: "#00ffcc",
  accentSoft: "rgba(0,255,204,0.12)",
};

// Per-category tint + icon. Category names must match keys in data/exercises.js.
export const bodyParts = [
  { name: "Chest", icon: "weight-lifter", tint: "#00ffcc" },
  { name: "Legs", icon: "run-fast", tint: "#38bdf8" },
  { name: "Back", icon: "human-handsdown", tint: "#a78bfa" },
  { name: "Biceps", icon: "arm-flex", tint: "#f472b6" },
  { name: "Triceps", icon: "arm-flex-outline", tint: "#fb923c" },
  { name: "Shoulders", icon: "dumbbell", tint: "#facc15" },
  { name: "Forearm", icon: "hand-back-right", tint: "#4ade80" },
  { name: "Cardio", icon: "heart-pulse", tint: "#f87171" },
];

export const tintFor = (part) =>
  bodyParts.find((p) => p.name === part)?.tint ?? colors.accent;
