// ============================================================
//  שכבת הנתונים היחידה של המוצר.
//  כל הגישה לשמירה/טעינה עוברת דרך כאן — כדי לעבור בעתיד
//  ל-ASP.NET Core + SQLite צריך להחליף רק את שתי הפונקציות האלה.
// ============================================================
const KEY = "beteavon:data:v1";
const AI_KEY = "beteavon:ai:v1";
const THEME_KEY = "beteavon:theme:v1";
const CLIP_KEY = "beteavon:clipboard:v1";
const INSIGHTS_KEY = "beteavon:insights:v1";
const SEEN_KEY = "beteavon:seenVersion:v1";
export const THEME_MODES = ["system", "light", "dark"];

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function loadAIConfig() {
  try {
    const raw = localStorage.getItem(AI_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAIConfig(cfg) {
  try {
    localStorage.setItem(AI_KEY, JSON.stringify(cfg));
  } catch {}
}

export function loadClipboard() {
  try {
    const raw = localStorage.getItem(CLIP_KEY);
    if (!raw) return null;
    const clip = JSON.parse(raw);
    if (!clip || typeof clip.expiresAt !== "number" || clip.expiresAt <= Date.now()) {
      localStorage.removeItem(CLIP_KEY);
      return null;
    }
    return clip;
  } catch {
    return null;
  }
}

export function saveClipboard(clip) {
  try {
    if (clip) localStorage.setItem(CLIP_KEY, JSON.stringify(clip));
    else localStorage.removeItem(CLIP_KEY);
  } catch {}
}

export function loadTheme() {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return THEME_MODES.includes(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

export function saveTheme(mode) {
  try {
    localStorage.setItem(THEME_KEY, THEME_MODES.includes(mode) ? mode : "system");
  } catch {}
}

export function loadInsights() {
  try {
    const raw = localStorage.getItem(INSIGHTS_KEY);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function saveInsights(map) {
  try {
    localStorage.setItem(INSIGHTS_KEY, JSON.stringify(map || {}));
  } catch {}
}

export function loadSeenVersion() {
  try {
    return localStorage.getItem(SEEN_KEY) || "";
  } catch {
    return "";
  }
}

export function saveSeenVersion(v) {
  try {
    localStorage.setItem(SEEN_KEY, v);
  } catch {}
}
