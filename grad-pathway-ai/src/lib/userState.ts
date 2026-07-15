// src/lib/userState.ts
export type UserMode = "resume" | "no-resume" | null;

export interface UserState {
  hasResume:   boolean;
  modeChosen:  boolean;
  goals?:      string;
  targetRole?: string;
  experience?: string;
  name?:       string;  // ← added
}

const KEY = "careerpilot_user_state";

const DEFAULT_STATE: UserState = {
  hasResume:  false,
  modeChosen: false,
  name:       "",
};

export function getUserState(): UserState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function setUserState(patch: Partial<UserState>): void {
  const current = getUserState();
  const next = { ...current, ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("userStateChanged"));
}

export function clearUserState(): void {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("userStateChanged"));
}

// ── Avatar helpers ────────────────────────────────────────────────────────────
export function getUserInitial(): string {
  const name = getUserState().name?.trim();
  if (!name) return "A";
  return name.charAt(0).toUpperCase();
}

export function getUserDisplayName(): string {
  return getUserState().name?.trim() || "User";
}