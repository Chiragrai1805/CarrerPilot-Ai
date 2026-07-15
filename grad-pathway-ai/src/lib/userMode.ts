// lib/userMode.ts
// Shared mode helpers — imported by both __root.tsx and _app.dashboard.tsx

export const MODE_KEY = "careerpilot_mode";
export type UserMode = "resume" | "no-resume" | null;

export const getUserMode = (): UserMode =>
  (localStorage.getItem(MODE_KEY) as UserMode) ?? null;

export const setUserMode = (mode: UserMode) => {
  if (mode) localStorage.setItem(MODE_KEY, mode);
  else localStorage.removeItem(MODE_KEY);
};