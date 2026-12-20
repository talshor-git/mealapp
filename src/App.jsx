import { useState, useEffect, useRef, useMemo, Component } from "react";
import { createPortal } from "react-dom";
import {
  Plus, X, ChevronRight, ChevronLeft, Sunrise, Sun, Moon, Cookie,
  BookOpen, CalendarDays, LayoutGrid, User, Sparkles, Copy, Check,
  Star, Trash2, Download, Upload, ArrowRight, ArrowLeft, Pencil, Save,
  ListChecks, Text, Send, Loader2, RefreshCw, KeyRound, Share2, Image as ImageIcon,
  Droplet, Flame, Target, Lightbulb, Gift,
} from "lucide-react";
import { loadData, saveData, loadAIConfig, saveAIConfig, loadTheme, saveTheme, loadClipboard, saveClipboard, loadInsights, saveInsights, loadSeenVersion, saveSeenVersion } from "./storage.js";
import { sendToModel } from "./ai.js";

/* ============================================================
   בְּתֵאָבוֹן — יומן ארוחות בעברית
   מיושם לפי מסמך האפיון + מערכת העיצוב (קורל→ורוד→סגול)
   ============================================================ */

// ---- Design tokens — שתי פלטות צבעים ----
const PALETTES = {
  // פלטת ברירת המחדל — ירוק וכתום (מדגימת תמונת המיתוג)
  green: {
    coral: "#2C6E57", rose: "#2C6E57", violet: "#2C6E57",
    gradPrimary: "#2C6E57",
    gradWarm: "#E4F5B0",
    protein: "#3E6BF2", carbs: "#F59E0B", fat: "#EC4E8A",
    proteinL: "#E8EEFE", carbsL: "#FEF3DC", fatL: "#FDE7F0",
    proteinT: "#2F5BDA", carbsT: "#8A5400", fatT: "#B4246E",
    ink: "#1F3A2E", text2: "#4F5E55", text3: "#66756B",
    border: "#E3E8DA", surface: "#FFFFFF", page: "#FFFFFF",
    soft: "#EDF0E6", pillBg: "#EDF0E6", pillText: "#2C6E57",
    emptyFrom: "transparent", emptyTo: "transparent", emptyBorder: "#D3D9CC",
    ringTrack: "#FFFFFF", navBg: "#FFFFFF", navIdle: "#7A887F",
    overlayBg: "rgba(31,58,46,.38)", starOn: "#E9B300", starOff: "#DCE3D3",
    over: "#E2891F",
    water: "#19B5D8", waterSoft: "#FFFFFF", waterEdge: "#A9DCEA", waterCard: "#E4F6FB", waterText: "#0B6E86",
    lime: "#C8F04A", limeSoft: "#E4F5B0", limeText: "#2F4420", limeTrack: "#F3FBD9",
    good: "#DDF3E6",
    dangerGrad: "#C2316F", dangerShadow: "none",
    shCard: "none",
    shRaised: "none",
    shWarm: "none",
    shGlow: "0 10px 22px rgba(44,110,87,.22)",
    shFab: "0 8px 18px rgba(150,190,40,.45)",
    shFrame: "0 0 60px rgba(44,110,87,.06)",
    accent: "#2C6E57", accentRing: "rgba(44,110,87,.15)",
    // גרסה כהה — דורסת את צבעי המשטחים והטקסט
    dark: {
      coral:"#7FD3A8", rose:"#7FD3A8", violet:"#7FD3A8", gradPrimary:"#358468",
      protein:"#6F93FF", carbs:"#F5B23D", fat:"#F27EB4",
      proteinL:"#1A2440", carbsL:"#33270F", fatL:"#3A1626",
      proteinT:"#A9BEFF", carbsT:"#FFC566", fatT:"#FF9CC4",
      ink:"#EAF2E7", text2:"#B3C3B6", text3:"#8FA295",
      border:"#2A4033", surface:"#1E3128", page:"#15241D",
      soft:"#24382E", pillBg:"#24382E", pillText:"#C8F04A",
      emptyFrom:"transparent", emptyTo:"transparent", emptyBorder:"#34483B",
      ringTrack:"#1E3128", navBg:"#1E3128", navIdle:"#8FA295",
      overlayBg:"rgba(0,0,0,.55)", starOn:"#E9B300", starOff:"#33463A",
      over:"#F0B44E", accent:"#C8F04A", accentRing:"rgba(200,240,74,.2)",
      water:"#57D4F2", waterSoft:"#1E3128", waterEdge:"#2F6676", waterCard:"#0F2A33", waterText:"#6FDBF2",
      limeSoft:"#2E3F17", limeText:"#DDF59A", limeTrack:"#3A4E1D", good:"#1E3A2C",
      shGlow:"0 10px 22px rgba(0,0,0,.35)", shFab:"0 8px 18px rgba(0,0,0,.45)",
      shFrame:"0 0 60px rgba(0,0,0,.35)",
    },
  },
  // הפלטה הקודמת — קורל, ורוד וסגול
  coral: {
    coral: "#FF7E5F", rose: "#FF4E7E", violet: "#8B44E8",
    gradPrimary: "linear-gradient(135deg,#FF7E5F 0%,#FF4E7E 48%,#8B44E8 100%)",
    gradWarm: "linear-gradient(135deg,#FF9A5A,#FF5E7E)",
    protein: "#0E9E76", carbs: "#F59700", fat: "#D6337E",
    proteinL: "#E6F6EF", carbsL: "#FCF0DA", fatL: "#FBE4EF",
    ink: "#1C1826", text2: "#4A4458", text3: "#9A93A8",
    border: "#EEECF3", surface: "#FFFFFF", page: "#F7F7FB",
    soft: "#FFF1F5", pillBg: "#F1ECFB", pillText: "#8B44E8",
    emptyFrom: "#FFF6F2", emptyTo: "#FDF0F6", emptyBorder: "#FFB3A0",
    ringTrack: "#F3F1F7", navBg: "rgba(255,255,255,.92)", navIdle: "#B7B1C4",
    overlayBg: "rgba(28,24,38,.4)", starOn: "#F5B301", starOff: "#E4E0EA",
    over: "#D6337E",
    water: "#3EC5EC", waterSoft: "#ECF8FD", waterEdge: "#AFD8E6",
    dangerGrad: "linear-gradient(135deg,#FF5E7E,#D6337E)", dangerShadow: "0 14px 34px rgba(214,51,126,.34)",
    shCard: "0 6px 16px rgba(20,16,31,.05)",
    shRaised: "0 8px 20px rgba(20,16,31,.06)",
    shWarm: "0 6px 14px rgba(255,94,126,.32)",
    shGlow: "0 14px 34px rgba(255,78,126,.34)",
    shFab: "0 10px 22px rgba(255,78,126,.42)",
    shFrame: "0 0 60px rgba(124,58,237,.08)",
    accent: "#FF4E7E", accentRing: "rgba(255,78,126,.12)",
    proteinT: "#0B7A5C", carbsT: "#8A5400", fatT: "#B4246E",
    waterCard: "#ECF8FD", waterText: "#0B6E86",
    lime: "#FFB3C7", limeSoft: "#FFE3EC", limeText: "#7A1F45", limeTrack: "#FFF4F8", good: "#E6F6EF",
    // גרסה כהה — דורסת את צבעי המשטחים והטקסט
    dark: {
      coral:"#FF9A82", rose:"#FF7EA6", violet:"#B08CF5",
      protein:"#3FC79E", carbs:"#F5B23D", fat:"#F27EB4",
      proteinL:"#14251F", carbsL:"#2A2113", fatL:"#2A1722",
      ink:"#F1EDF7", text2:"#BFB8CD", text3:"#857D99",
      border:"#2C2638", surface:"#1B1726", page:"#120F1A",
      soft:"#2A1F2E", pillBg:"#2A2340", pillText:"#C4A9F5",
      emptyFrom:"#241722", emptyTo:"#251A2C", emptyBorder:"#7A4A63",
      ringTrack:"#2A2536", navBg:"rgba(18,15,26,.92)", navIdle:"#6A6280",
      overlayBg:"rgba(0,0,0,.62)", starOn:"#F5B301", starOff:"#332D42",
      over:"#FF7EA6", accent:"#FF7EA6", accentRing:"rgba(255,78,126,.2)",
      proteinT:"#6FE0B8", carbsT:"#FFC566", fatT:"#FF9CC4", waterCard:"#152A34", waterText:"#6FDBF2",
      limeSoft:"#3A1F2C", limeText:"#FFC2D6", limeTrack:"#4A2A38", good:"#14251F",
      water:"#57D4F2", waterSoft:"#152A34", waterEdge:"#3A5A66",
      shCard:"0 6px 16px rgba(0,0,0,.45)", shRaised:"0 8px 20px rgba(0,0,0,.5)",
      shGlow:"0 14px 34px rgba(255,78,126,.35)", shFab:"0 10px 22px rgba(0,0,0,.5)",
      shFrame:"0 0 60px rgba(0,0,0,.35)",
    },
  },
};
const PALETTE_LABELS = [["green","ירוק וכתום"],["coral","קורל וסגול"]];
const THEME_OPTIONS = [["system","🖥️","מערכת"],["light","☀️","בהיר"],["dark","🌙","כהה"]];
let PALETTE_NAME = "";
let MODE_NAME = "";
let T = PALETTES.green;

const RF = "'Varela Round','Heebo',system-ui,sans-serif";

const MEAL_TYPES = {
  breakfast: { label: "ארוחת בוקר", icon: Sunrise, emoji: "🍳" },
  lunch: { label: "ארוחת צהריים", icon: Sun, emoji: "🥗" },
  dinner: { label: "ארוחת ערב", icon: Moon, emoji: "🍽️" },
  snack: { label: "נשנוש", icon: Cookie, emoji: "🍪" },
};
const TYPE_ORDER = ["breakfast", "lunch", "dinner", "snack"];
// גישה בטוחה לסוג ארוחה — נופל ל"נשנוש" אם הסוג חסר/לא ידוע
const mealType = (t) => MEAL_TYPES[t] || MEAL_TYPES.snack;
// סוג ארוחה אוטומטי לפי השעה ביום
// 06:00–11:59 בוקר · 12:00–17:59 צהריים · 18:00–05:59 ערב
const mealTypeByTime = (d = new Date()) => {
  const h = d.getHours();
  if (h >= 6 && h < 12) return "breakfast";
  if (h >= 12 && h < 18) return "lunch";
  return "dinner";
};
const MODEL_OPTIONS = [
  { id:"deepseek/deepseek-v4.1-flash", label:"DeepSeek V4.1 Flash", provider:"OpenRouter", reasoning:true },
  { id:"gemini-3.6-flash",       label:"Gemini 3.6 Flash",      provider:"Gemini" },
  { id:"gemini-3.5-flash",       label:"Gemini 3.5 Flash",      provider:"Gemini" },
  { id:"gemini-3.5-flash-lite",  label:"Gemini 3.5 Flash Lite", provider:"Gemini" },
  { id:"gemini-3.1-pro",         label:"Gemini 3.1 Pro",        provider:"Gemini" },
];
const MODEL_IDS = MODEL_OPTIONS.map(m=>m.id);
const DEFAULT_MODEL = MODEL_OPTIONS[0].id;
// רמות מאמץ חשיבה (effort) — נתמך במודלי reasoning (למשל DeepSeek)
const EFFORT_OPTIONS = [["low",null,"נמוך"],["medium",null,"בינוני"],["high",null,"גבוה"]];
const EFFORT_IDS = EFFORT_OPTIONS.map(o=>o[0]);
const DEFAULT_EFFORT = "high";
// יעד שתיית מים יומי — כוס = 200 מ״ל
const CUP_ML = 200;
const DEFAULT_WATER_CUPS = 8;
const MAX_WATER_CUPS = 20;
const modelHasEffort = (id)=> !!MODEL_OPTIONS.find(m=>m.id===id)?.reasoning;
const UNITS = ["גרם", "מ״ל", "יחידה", "כף", "כוס", "פרוסה"];
const HE_DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
const HE_DAYS_SHORT = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
const HE_MONTHS = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
const APP_VERSION = "2.1";
// מזהה תוכן הפופ-אפ "מה חדש" — מתעדכן רק כשיש חדשות להציג
const WHATS_NEW_ID = "2.0";
// משך תוקף "לוח ההעתקה" — ארוחה מועתקת ניתנת להדבקה למשך דקה בלבד
const CLIP_TTL_MS = 60 * 1000;

// ---- date helpers ----
const key = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parseKey = (k) => { const [y,m,dd]=k.split("-").map(Number); return new Date(y,m-1,dd); };
const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const startOfWeek = (d) => addDays(d, -d.getDay());
const isSameDay = (a,b) => key(a)===key(b);
const uid = () => Math.random().toString(36).slice(2,10);

// ---- UI state (לסשן) — לשמור על אותו מסך גם אחרי רענון/עדכון גרסה ----
const UI_SESSION_KEY = "beteavon:ui:v1";
const readUI = ()=>{ try { return JSON.parse(sessionStorage.getItem(UI_SESSION_KEY)) || {}; } catch { return {}; } };
const writeUI = (patch)=>{ try { sessionStorage.setItem(UI_SESSION_KEY, JSON.stringify({ ...readUI(), ...patch })); } catch {} };


// ---- nutrition math ----
const macroCals = (n) => (n ? (n.protein||0)*4 + (n.carbs||0)*4 + (n.fat||0)*9 : 0);
const dayTotals = (day) => {
  const meals = day?.meals || [];
  const t = { calories:0, protein:0, fat:0, carbs:0, healthSum:0, healthN:0 };
  meals.forEach(m => {
    const n = m.nutrition || {};
    t.calories += n.calories||0; t.protein += n.protein||0;
    t.fat += n.fat||0; t.carbs += n.carbs||0;
    if (n.health) { t.healthSum += n.health; t.healthN++; }
  });
  t.health = t.healthN ? t.healthSum/t.healthN : 0;
  return t;
};

// ---- goals timeline ----
// היסטוריית יעדים: כל רשומה {from, calories, protein, carbs, fat} תקפה מ-from והלאה (כולל).
// שינוי יעד יוצר/מעדכן את הגרסה של היום, כך שימים קודמים שומרים על היעד שהיה בתוקף בזמנם.
const goalsFromUser = (user)=>({
  calories: user?.goal||0, protein: user?.goalProtein||0,
  carbs: user?.goalCarbs||0, fat: user?.goalFat||0,
});
const normalizeGoals = (g)=>({
  calories: Math.max(0, Math.round(+g?.calories||0)),
  protein: Math.max(0, Math.round(+g?.protein||0)),
  carbs: Math.max(0, Math.round(+g?.carbs||0)),
  fat: Math.max(0, Math.round(+g?.fat||0)),
});
// מיפוי לשמות השדות הישנים (לתאימות לאחור)
const flatGoals = (g)=>({ goal:g.calories, goalProtein:g.protein, goalCarbs:g.carbs, goalFat:g.fat });
// היעד התקף בתאריך נתון — הגרסה האחרונה עם from <= dateKey
const goalsForDate = (user, dateKey)=>{
  const hist = user?.goalHistory;
  if (!Array.isArray(hist) || hist.length === 0) return goalsFromUser(user);
  let best = null;
  for (const v of hist) {
    if (!v || typeof v.from !== "string") continue;
    if (v.from <= dateKey && (!best || v.from >= best.from)) best = v;
  }
  // תאריך מוקדם מכל הגרסאות — נשתמש בגרסה המוקדמת ביותר
  if (!best) best = hist.reduce((a,b)=> (!a || (b?.from < a?.from)) ? b : a, null);
  return normalizeGoals(best || goalsFromUser(user));
};
// מוודא שלמשתמש יש ציר יעדים; אם אין — זורע גרסה אחת מהערכים הנוכחיים
const withGoalHistory = (user, from)=>{
  if (!user || (Array.isArray(user.goalHistory) && user.goalHistory.length)) return user;
  return { ...user, goalHistory: [{ from: from || key(new Date()), ...normalizeGoals(goalsFromUser(user)) }] };
};

// ============================================================
//  ERROR BOUNDARY — מונע "מסך לבן" ונותן דרך חזרה
// ============================================================
export class ErrorBoundary extends Component {
  constructor(props){ super(props); this.state = { error:null }; }
  static getDerivedStateFromError(error){ return { error }; }
  componentDidCatch(error, info){ console.error("בְּתֵאָבוֹן crashed:", error, info); }
  render(){
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight:"100dvh", display:"flex", flexDirection:"column", alignItems:"center",
        justifyContent:"center", gap:14, padding:"32px 24px", textAlign:"center", direction:"rtl",
        fontFamily:"'Heebo',system-ui,sans-serif", background:T.page, color:T.ink }}>
        <div style={{ fontSize:46 }}>😵‍💫</div>
        <h2 style={{ margin:0, fontSize:20, fontWeight:700 }}>משהו השתבש</h2>
        <p style={{ margin:0, fontSize:14, color:T.text2, maxWidth:300 }}>
          קרתה תקלה לא צפויה. אפשר לרענן ולהמשיך — הנתונים שלך שמורים במכשיר.
        </p>
        <button onClick={()=>location.reload()} style={{ ...primaryBtn, marginTop:4 }}>רענון</button>
      </div>
    );
  }
}

// ============================================================
//  CONFIRM DIALOG — וידוא לפני פעולה בלתי הפיכה (מחיקה / יציאה)
// ============================================================
// מונע גלילת רקע כשהמגע מתחיל מחוץ לפופ-אפ (שכבת גיבוי, בעיקר ל-iOS)
const blockBackdropScroll = (e)=>{ if (e.target === e.currentTarget) e.preventDefault(); };

function ConfirmDialog({ title, message, confirmLabel="אישור", cancelLabel="ביטול", danger=true, onConfirm, onCancel }) {
  return (
    <div style={{ ...overlay, zIndex:60, alignItems:"center", justifyContent:"center", padding:"0 24px" }}
      onTouchMove={blockBackdropScroll}>
      <div style={{ background:T.surface, borderRadius:22, padding:"22px 20px", width:"100%", maxWidth:360,
        boxShadow:"0 20px 50px rgba(0,0,0,.28)", textAlign:"center", animation:"rise .2s ease" }}>
        <div style={{ fontSize:38, marginBottom:6 }}>{danger ? "🗑️" : "⚠️"}</div>
        <h3 style={{ margin:0, fontSize:18, fontWeight:700, color:T.ink }}>{title}</h3>
        {message && (
          <p style={{ margin:"8px 0 0", fontSize:14, color:T.text2, lineHeight:1.6 }}>{message}</p>
        )}
        <div style={{ display:"flex", gap:10, marginTop:20 }}>
          <button onClick={onCancel} style={{ ...softBtn, flex:1, background:T.pillBg, color:T.text2 }}>{cancelLabel}</button>
          <button onClick={onConfirm} style={{ ...primaryBtn, flex:1,
            ...(danger ? { background:T.dangerGrad, boxShadow:T.dangerShadow } : {}) }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  THE PLATE — dual ring (outer: calories vs goal, inner: macros)
// ============================================================
function Plate({ totals, goal, health, goals }) {
  const consumed = Math.round(totals.calories);
  const ratio = goal ? consumed/goal : 0;
  const R = 50, C = 2*Math.PI*R;
  const fill = Math.min(ratio,1) * C;
  const g = Math.round(goal || 0);
  const remaining = g - consumed;
  const over = g > 0 && remaining < 0;
  const items = [
    { label:"חלבון",   val:totals.protein, goal:goals?.protein },
    { label:"פחמימות", val:totals.carbs,   goal:goals?.carbs },
    { label:"שומן",    val:totals.fat,     goal:goals?.fat },
  ];
  return (
    <div style={{ width:"100%", background:T.limeSoft, borderRadius:30, padding:18, boxSizing:"border-box",
      display:"flex", flexDirection:"column", gap:14 }}>
      <div style={{ display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ position:"relative", width:120, height:120, flexShrink:0 }}>
          <svg viewBox="0 0 120 120" width="120" height="120" style={{ transform:"rotate(-90deg)" }}
            role="img" aria-label={`${consumed} מתוך ${g} קלוריות`}>
            <circle cx="60" cy="60" r={R} fill={T.limeTrack} stroke={T.ringTrack} strokeWidth="9"/>
            <circle cx="60" cy="60" r={R} fill="none" stroke={over ? T.over : T.gradPrimary} strokeWidth="9"
              strokeLinecap="round" strokeDasharray={`${fill} ${C-fill}`}/>
          </svg>
          <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontFamily:RF, fontSize:24, color:T.ink, lineHeight:1 }}>{consumed.toLocaleString("he-IL")}</span>
            <span style={{ fontSize:11, color:T.limeText, marginTop:3 }}>מתוך {g.toLocaleString("he-IL")} קק״ל</span>
          </div>
        </div>
        <div style={{ flex:1, minWidth:0, display:"grid", gridTemplateColumns:"repeat(3, minmax(0, 1fr))", gap:6 }}>
          {items.map(it=>(
            <div key={it.label} style={{ minWidth:0 }}>
              <div style={{ fontFamily:RF, fontSize:22, color:T.ink, lineHeight:1.1 }}>{Math.round(it.val||0)}</div>
              <div style={{ fontSize:12, color:T.limeText }}>/{it.goal||0} ג׳</div>
              <div style={{ fontSize:13, color:T.limeText, fontWeight:500, marginTop:2 }}>{it.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8,
        background:"rgba(255,255,255,.65)", borderRadius:999, padding:"8px 14px" }}>
        <span style={{ fontSize:14, fontWeight:600, color: over ? T.over : T.gradPrimary }}>
          {over ? `עברת את היעד ב-${Math.abs(remaining).toLocaleString("he-IL")} קק״ל`
                : `נותרו לך ${Math.max(remaining,0).toLocaleString("he-IL")} קק״ל היום`}
        </span>
        <Stars value={health} size={14}/>
      </div>
    </div>
  );
}

// ============================================================
//  BARS — תצוגה חלופית: קלוריות שנותרו + פס מקטעים
// ============================================================
function Bars({ totals, goal, health }) {
  const [sel, setSel] = useState(null);   // 'protein' | 'carbs' | 'fat' | null
  const consumed = Math.round(totals.calories || 0);
  const g = Math.round(goal || 0);
  const over = g > 0 && consumed > g;
  const remaining = Math.max(g - consumed, 0);
  const base = Math.max(g, consumed, 1);

  const macros = [
    { key:"protein", label:"חלבון",   color:T.protein, grams:Math.round(totals.protein||0), cals:Math.round((totals.protein||0)*4) },
    { key:"carbs",   label:"פחמימות", color:T.carbs,   grams:Math.round(totals.carbs||0),   cals:Math.round((totals.carbs||0)*4) },
    { key:"fat",     label:"שומן",    color:T.fat,     grams:Math.round(totals.fat||0),     cals:Math.round((totals.fat||0)*9) },
  ];
  const mSum = macros.reduce((s,m)=>s+m.cals, 0);
  const segs = mSum > 0 ? macros.map(m=>({ ...m, w:m.cals/mSum })) : [{ key:"none", color:T.rose, w:1 }];
  const consumedPct = Math.min(consumed / base, 1) * 100;
  const selected = macros.find(m=>m.key===sel);
  const tap = (k)=>{ if (k && k!=="none") setSel(v=>v===k?null:k); };

  return (
    <div style={{ width:"100%", boxSizing:"border-box", background:T.limeSoft, borderRadius:30, padding:"18px 18px 16px" }}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:10 }}>
        <div style={{ minWidth:0 }}>
          <p style={{ margin:0, fontSize:13, color:T.limeText }}>{over ? "מעל היעד" : "נותרו היום"}</p>
          <p style={{ margin:"4px 0 0", display:"flex", alignItems:"baseline", gap:6 }}>
            <span style={{ fontFamily:RF, fontSize:44, color:over?T.over:T.ink, lineHeight:1 }}>
              {(over ? consumed-g : remaining).toLocaleString("he-IL")}
            </span>
            <span style={{ fontSize:15, fontWeight:500, color:T.text3 }}>קק״ל</span>
          </p>
        </div>
        {/* דירוג בריאות היום — בפינה השמאלית העליונה שבתוך כרטיס הקלוריות */}
        <div style={{ paddingTop:2, flexShrink:0 }}><Stars value={health} size={16}/></div>
      </div>

      {/* פס המקטעים — כל צבע ניתן ללחיצה לפירוט מספרי */}
      <div style={{ display:"flex", height:22, borderRadius:999, overflow:"hidden", background:T.surface, marginTop:14 }}>
        {segs.map((s,i)=>(
          <button key={s.key||i} onClick={()=>tap(s.key)} aria-label={s.label||""}
            style={{ width:`${consumedPct*s.w}%`, height:"100%", background:s.color, border:"none", padding:0,
              cursor:(s.key&&s.key!=="none")?"pointer":"default",
              opacity: sel && sel!==s.key ? .35 : 1, transition:"opacity .15s ease" }}/>
        ))}
        <div style={{ flex:1 }}/>
      </div>

      {selected ? (
        <p style={{ margin:"10px 0 0", fontSize:13, fontWeight:500, color:selected.color }}>
          <span style={{ display:"inline-block", width:9, height:9, borderRadius:"50%", background:selected.color, marginLeft:6 }}/>
          {selected.label}: {selected.grams.toLocaleString("he-IL")} ג׳ · {selected.cals.toLocaleString("he-IL")} קק״ל
        </p>
      ) : (
        <p style={{ margin:"10px 0 0", fontSize:12, color:T.limeText }}>
          {over ? `מתוך ${g.toLocaleString("he-IL")} קק״ל · ${consumed.toLocaleString("he-IL")} נצרכו`
                : `${consumed.toLocaleString("he-IL")} מתוך ${g.toLocaleString("he-IL")} קק״ל`}
          {mSum > 0 && <> · הקישי על צבע לפירוט</>}
        </p>
      )}
    </div>
  );
}

// כיתוב הקלוריות שנותרו — בין התרשים לכוכבים
function RemainingCaption() { return null; }

function Stars({ value, size=18, onChange }) {
  const full = Math.round(value||0);
  return (
    <div style={{ display:"flex", gap:3, direction:"ltr" }}>
      {[1,2,3,4,5].map(i=>(
        <Star key={i} size={size}
          onClick={onChange ? ()=>onChange(i) : undefined}
          style={{ cursor:onChange?"pointer":"default", color:i<=full?T.starOn:T.starOff, fill:i<=full?T.starOn:"none" }}/>
      ))}
    </div>
  );
}

// כוס מים — לחיצה ממלאת/מרוקנת. נראית טוב גם במצב בהיר וגם בכהה (טוקנים water/waterSoft/waterEdge)
function CupButton({ filled, onClick, label }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={filled}
      style={{ flex:"1 1 0", minWidth:0, maxWidth:34, aspectRatio:"34 / 40", height:"auto", padding:0, cursor:"pointer", WebkitTapHighlightColor:"transparent",
        border:"none", borderRadius:"10px 10px 14px 14px",
        background: filled ? T.water : T.waterSoft,
        boxShadow: filled ? "inset 0 -12px 0 rgba(255,255,255,.18)" : `inset 0 0 0 1.5px ${T.waterEdge}` }}/>
  );
}

function WaterCups({ count, goal, onSet }) {
  const g = Math.min(MAX_WATER_CUPS, Math.max(1, goal || DEFAULT_WATER_CUPS));
  const c = Math.min(Math.max(count || 0, 0), g);
  return (
    <div style={{ width:"100%", boxSizing:"border-box", background:T.waterCard, borderRadius:28, padding:"14px 16px",
      display:"flex", flexDirection:"column", gap:12 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, flexWrap:"wrap" }}>
        <span style={{ display:"flex", alignItems:"center", gap:7, fontSize:15, fontWeight:600, color:T.waterText }}>
          <Droplet size={17}/> שתייה
        </span>
        <span style={{ fontSize:12.5, color:T.waterText }}>
          <span style={{ fontFamily:RF, fontSize:16 }}>{c}/{g}</span> כוסות · {(c*CUP_ML).toLocaleString("he-IL")} מתוך {(g*CUP_ML).toLocaleString("he-IL")} מ״ל
        </span>
      </div>
      <div style={{ display:"flex", flexWrap:"nowrap", alignItems:"flex-end", justifyContent:"space-between", gap: g>14 ? 3 : g>10 ? 4 : 7 }}>
        {Array.from({ length:g }, (_,i)=>(
          <CupButton key={i} filled={i < c}
            onClick={()=> onSet && onSet(i+1 === c ? i : i+1)}
            label={`כוס מים ${i+1} מתוך ${g}`}/>
        ))}
      </div>
    </div>
  );
}

function MacroGoalInput({ color, label, value, onChange }) {
  return (
    <div>
      <label style={{ ...lbl, fontSize:12, color, marginBottom:5 }}>{label}</label>
      <input style={{ ...input, textAlign:"center", padding:"10px 6px" }} inputMode="numeric"
        value={value} onChange={e=>onChange(parseInt(e.target.value)||0)}/>
    </div>
  );
}

function MacroLegend({ totals, goals }) {
  const items = [
    { label:"חלבון",   color:T.protein, tint:T.proteinL, text:T.proteinT, val:totals.protein, goal:goals?.protein },
    { label:"פחמימות", color:T.carbs,   tint:T.carbsL,   text:T.carbsT,   val:totals.carbs,   goal:goals?.carbs },
    { label:"שומן",    color:T.fat,     tint:T.fatL,     text:T.fatT,     val:totals.fat,     goal:goals?.fat },
  ];
  return (
    <div style={{ width:"100%", display:"grid", gridTemplateColumns:"repeat(3, minmax(0, 1fr))", gap:8 }}>
      {items.map(it=>{
        const pct = it.goal ? Math.min((it.val||0)/it.goal, 1)*100 : 0;
        return (
          <div key={it.label} style={{ border:`1px solid ${T.border}`, borderRadius:22, padding:12, background:T.surface, minWidth:0 }}>
            <div style={{ fontSize:12, fontWeight:600, color:it.text }}>{it.label}</div>
            <div style={{ marginTop:4 }}>
              <span style={{ fontFamily:RF, fontSize:20, color:T.ink }}>{Math.round(it.val||0)}</span>
              <span style={{ fontSize:11.5, color:T.text3 }}> /{it.goal||0} ג׳</span>
            </div>
            <div style={{ height:6, borderRadius:9, background:it.tint, marginTop:8, overflow:"hidden" }}>
              <div style={{ width:`${pct}%`, height:"100%", borderRadius:9, background:it.color }}/>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
//  MEAL CARD
// ============================================================
function MacroCols({ n }) {
  const cols = [
    { label:"חלבון", color:T.protein, v:Math.round(n.protein||0) },
    { label:"פחמימות", color:T.carbs, v:Math.round(n.carbs||0) },
    { label:"שומן", color:T.fat, v:Math.round(n.fat||0) },
  ];
  const max = Math.max(1, ...cols.map(c=>c.v));
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(3, minmax(0, 1fr))", gap:8 }}>
      {cols.map(c=>(
        <div key={c.label} style={{ display:"flex", alignItems:"stretch", gap:8, minWidth:0 }}>
          <span style={{ width:4, borderRadius:4, background:T.soft, position:"relative", overflow:"hidden", flexShrink:0 }}>
            <span style={{ position:"absolute", bottom:0, left:0, right:0, height:`${Math.max(c.v/max*100, 12)}%`, background:c.color, borderRadius:4 }}/>
          </span>
          <span style={{ minWidth:0 }}>
            <span style={{ display:"block", fontFamily:RF, fontSize:15, color:T.ink }}>{c.v} ג׳</span>
            <span style={{ display:"block", fontSize:12, color:T.text3 }}>{c.label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const circleBtn = (bg)=>({ width:36, height:36, borderRadius:"50%", border:"none", background:bg,
  display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0, padding:0 });

function MealCard({ meal, onDelete, onEdit, onClick }) {
  const type = MEAL_TYPES[meal.type] || MEAL_TYPES.snack;
  const n = meal.nutrition || {};
  return (
    <div onClick={onClick} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:26,
      padding:"14px 16px 16px", display:"flex", flexDirection:"column", gap:14, marginBottom:10,
      cursor:onClick?"pointer":"default" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ fontSize:38, lineHeight:1, flexShrink:0 }}>{meal.emoji || type.emoji}</span>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ margin:0, fontFamily:RF, fontSize:16.5, color:T.ink, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{meal.name}</p>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:4, fontSize:13, color:T.text3 }}>
            <Flame size={14} color="#F08A3C"/>{Math.round(n.calories||0)} קק״ל
            {n.health ? <><span style={{ width:3, height:3, borderRadius:"50%", background:T.text3, opacity:.6 }}/><Stars value={n.health} size={12}/></> : null}
          </div>
        </div>
        {(onEdit || onDelete) && (
          <div style={{ display:"flex", gap:6, flexShrink:0 }}>
            {onEdit && (
              <button onClick={(e)=>{ e.stopPropagation(); onEdit(); }} aria-label="עריכה" style={circleBtn(T.soft)}>
                <Pencil size={15} color={T.text2}/>
              </button>
            )}
            {onDelete && (
              <button onClick={(e)=>{ e.stopPropagation(); onDelete(); }} aria-label="מחיקה" style={circleBtn(T.soft)}>
                <Trash2 size={15} color={T.text2}/>
              </button>
            )}
          </div>
        )}
      </div>
      <MacroCols n={n}/>
    </div>
  );
}

const iconBtn = { background:"transparent", border:"none", cursor:"pointer", padding:6, borderRadius:10, display:"flex" };

// ============================================================
//  MEAL DETAILS MODAL — view what was entered
// ============================================================
function MealDetailsModal({ meal, onClose, onEdit, onCopy, aiConfig, onTipUpdate, onRename }) {
  const type = MEAL_TYPES[meal.type] || MEAL_TYPES.snack;
  const n = meal.nutrition || {};
  const ings = (meal.ingredients || []).filter(i=>(i.name||"").trim());
  const [tipLoading, setTipLoading] = useState(false);
  const [tipError, setTipError] = useState("");
  const [tipExpanded, setTipExpanded] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(meal.name || "");
  const tipChecked = isTipChecked(meal);
  const checkTip = async ()=>{
    if (!aiConfig?.apiKey) { setTipError("לא הוגדר מפתח API — הוסיפי אותו בעמוד הפרופיל."); return; }
    setTipLoading(true); setTipError("");
    try {
      const t = await fetchTip(meal, aiConfig);
      if (onTipUpdate) onTipUpdate(t);
    } catch (err) {
      setTipError(err?.message || "השליחה למודל נכשלה, נסי שוב.");
    } finally {
      setTipLoading(false);
    }
  };
  return (
    <div style={overlay} onClick={onClose} onTouchMove={blockBackdropScroll}>
      <div style={sheet} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
          <h3 style={{ margin:0, fontFamily:RF, fontSize:21, fontWeight:400, color:T.ink }}>פרטי הארוחה</h3>
          <button onClick={onClose} aria-label="סגירה" style={closeBtn}><X size={22} color={T.text2}/></button>
        </div>

        <div style={{ overflowY:"auto", flex:1, minHeight:0, overscrollBehavior:"contain", paddingLeft:2, marginTop:14 }}>
          <ResultCard meal={meal} nameSlot={<div>{editingName ? (
                  <form onSubmit={e=>{ e.preventDefault(); const name=draftName.trim(); if (!name) return; onRename(name); setEditingName(false); }}>
                    <label htmlFor="meal-name-edit" style={{ display:"block", fontSize:12, marginBottom:6, color:T.limeText }}>שם הארוחה</label>
                    <input id="meal-name-edit" autoFocus value={draftName}
                      onChange={e=>setDraftName(e.target.value)}
                      onKeyDown={e=>{ if(e.key==="Escape") { e.preventDefault(); setEditingName(false); } }}
                      style={{ ...input, width:"100%", minWidth:0, boxSizing:"border-box" }}/>
                    <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginTop:8 }}>
                      <button type="submit" disabled={!draftName.trim()}
                        style={{ ...softBtn, padding:"8px 12px", opacity:draftName.trim()?1:.5 }}>שמירה</button>
                      <button type="button" onClick={()=>setEditingName(false)}
                        style={{ ...softBtn, padding:"8px 12px" }}>ביטול</button>
                    </div>
                  </form>
                ) : (
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <p style={{ margin:0, fontFamily:RF, fontSize:18, minWidth:0, overflowWrap:"anywhere" }}>{meal.name}</p>
                    {onRename && <button onClick={()=>{ setDraftName(meal.name || ""); setEditingName(true); }}
                      aria-label="שינוי שם הארוחה" style={{ ...circleBtn(T.surface), width:40, height:40, color:T.gradPrimary }}>
                      <Pencil size={17}/>
                    </button>}
                  </div>
                )}</div>}/>

          {meal.source==="manual" && !tipChecked ? (
            <div style={{ ...card2, marginBottom:16, background:T.carbsL, border:`1px solid ${T.carbs}` }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ fontSize:18, flexShrink:0 }}>🤖</span>
                <span style={{ fontSize:13, color:T.text2, flex:1 }}>לא נבדק על ידי מודל — הערכים הוזנו ידנית מהאריזה.</span>
              </div>
              {(meal.tip||"").trim() && (
                <p style={{ margin:"8px 0 0", fontSize:12.5, color:T.text3, lineHeight:1.5 }}>טיפ ראשוני: {meal.tip}</p>
              )}
              {tipError && (
                <p style={{ margin:"8px 0 0", fontSize:12, color:T.fat, background:T.fatL,
                  borderRadius:10, padding:"8px 12px", textAlign:"center" }}>{tipError}</p>
              )}
              <button onClick={checkTip} disabled={tipLoading}
                style={{ ...softBtn, width:"100%", marginTop:10, opacity:tipLoading?.6:1,
                  cursor:tipLoading?"wait":"pointer" }}>
                {tipLoading ? <Loader2 size={16} className="spin"/> : <Sparkles size={16}/>}
                {tipLoading ? "בודקת במודל…" : "בדיקת טיפ במודל"}
              </button>
            </div>
          ) : (meal.tip||"").trim() && (
            <div onClick={()=>setTipExpanded(v=>!v)} role="button" tabIndex={0}
              onKeyDown={e=>{ if(e.key==="Enter"||e.key===" ") { e.preventDefault(); setTipExpanded(v=>!v); } }}
              style={{ ...card2, marginBottom:16, display:"flex", alignItems:tipExpanded?"flex-start":"center", gap:10,
              background: meal.tipGood ? T.good : T.carbsL, cursor:"pointer",
              border:`1px solid ${meal.tipGood ? T.gradPrimary : T.carbs}` }}>
              <span style={{ fontSize:20, flexShrink:0 }}>{meal.tipGood ? "🎉" : "💡"}</span>
              <span style={{ flex:1, minWidth:0, fontSize:13.5, fontWeight:500, color:T.ink,
                whiteSpace: tipExpanded ? "normal" : "nowrap", overflow:"hidden",
                textOverflow: tipExpanded ? "clip" : "ellipsis", lineHeight:1.5 }}>{meal.tip}</span>
            </div>
          )}

          {(ings.length>0 || (meal.freeText||"").trim()) && (
            <div style={{ ...card2, marginBottom:16 }}>
              <p style={{ margin:"0 0 6px", fontSize:15, fontWeight:500, color:T.ink }}>רכיבים</p>
              {ings.map((ing,i)=>(
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0",
                  borderBottom: i<ings.length-1 ? `1px solid ${T.border}` : "none" }}>
                  <span style={{ fontSize:14, color:T.ink, flex:1, textAlign:"right" }}>{ing.name}</span>
                  <span style={{ fontSize:13, color:T.text3 }}>{[ing.qty, ing.unit].filter(Boolean).join(" ")}</span>
                </div>
              ))}
              {(meal.freeText||"").trim() && ings.length===0 && (
                <p style={{ margin:0, fontSize:14, color:T.ink, lineHeight:1.6 }}>{meal.freeText}</p>
              )}
            </div>
          )}

          <div style={{ display:"flex", gap:10 }}>
            <button onClick={onEdit} style={{ ...primaryBtn, flex:1 }}>
              <Pencil size={16}/> עריכת ארוחה
            </button>
            {onCopy && (
              <button onClick={onCopy} style={{ ...softBtn, flex:1 }}>
                <Copy size={16}/> העתקה
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  ADD-MEAL MODAL (3-step wizard)
// ============================================================
const emptyMeal = (type) => ({ id:uid(), name:"", type: type || mealTypeByTime(), emoji:"", ingredients:[{ name:"", qty:"", unit:"גרם" }], freeText:"", nutrition:null, tip:"", tipGood:false, source:null });

function buildPrompt(meal) {
  const list = (meal.freeText||"").trim()
    ? meal.freeText.trim()
    : meal.ingredients.filter(i=>i.name.trim())
        .map(i=>`${i.qty||""} ${i.unit} ${i.name}`.trim()).join(", ");
  const typeLabel = (MEAL_TYPES[meal.type] || MEAL_TYPES.snack).label;
  return `אתה מחשבון תזונה מדויק ומומחה לתזונה. עבור הארוחה הבאה החזר אך ורק אובייקט JSON תקין, ללא טקסט נוסף, במבנה:
{"name": "שם קצר ומושך לארוחה בעברית (2-4 מילים), לפי ההקשר של הרכיבים", "emoji": "אמוג׳י בודד (תו אחד) שמתאים לארוחה", "calories": מספר, "protein": מספר, "fat": מספר, "carbs": מספר, "health": מספר בין 1 ל-5, "tip": "הערה קצרה בעברית, שורה אחת בלבד", "tipGood": true/false}
כאשר name הוא שם הארוחה, ו-health הוא דירוג בריאותיות כללי (1=לא בריא, 5=בריא מאוד).
emoji: אמוג׳י בודד, צבעוני ומתאים לאוכל (למשל 🍳 🥗 🍽️ 🍪 🍝 🥛) — לפי סוג המאכל וההקשר.
tip: טיפ מעשי אחד ויחיד לשיפור הבריאותיות של הארוחה — התחשב בערכי התזונה שחישבת, ביחס בין השומן, הפחמימות והחלבון, ובסוג הארוחה שצוין. נסח בעברית, קצר במיוחד (עד כ-60 תווים, שורה אחת בלבד, בלי מעבר שורה).
אם הארוחה מאוזנת ובריאה ממילא — החזר tipGood=true ו-tip קצר של עידוד בלבד (למשל "יישר כוח! ארוחה מאוזנת"). אחרת tipGood=false.
סוג הארוחה: ${typeLabel}
רכיבים: ${list}`;
}

// העתקת טקסט ללוח — עם נפילה לאחור (execCommand) לדפדפנים/הקשרים ללא Clipboard API
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.top = "0"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch { return false; }
}

// פרומפט לשיתוף נתוני הימים האחרונים — הנחיה למודל חיצוני לנתח את היום המבוקש תוך התחשבות בשאר הימים.
// החלון: 7 הימים האחרונים עד היום המבוקש (כולל), ללא ימים עתידיים.
// הסינון של ימים חלקיים/נטושים נעשה על ידי המודל עצמו (לפי ההנחיה), לא באפליקציה.
function buildAnalysisPrompt(date, days, user, goals) {
  const n = (v)=> Math.round(v||0);
  const dayStr = (d)=> `${HE_DAYS[d.getDay()]}, ${d.getDate()} ב${HE_MONTHS[d.getMonth()]}`;
  const window7 = Array.from({ length:7 }, (_,i)=>addDays(date, i-6));   // date-6 … date
  const windowLabel = `${dayStr(window7[0])} – ${dayStr(date)}`;
  const isTarget = (d)=> isSameDay(d, date);

  const mealLine = (m, typeLabel)=>{
    const nn = m.nutrition || {};
    const ing = (m.freeText||"").trim()
      ? m.freeText.trim()
      : (m.ingredients||[]).filter(i=>(i.name||"").trim())
          .map(i=>`${i.qty||""} ${i.unit} ${i.name}`.trim()).join(", ");
    const meta = `${n(nn.calories)} קק״ל (חלבון ${n(nn.protein)} ג׳, פחמימות ${n(nn.carbs)} ג׳, שומן ${n(nn.fat)} ג׳)`;
    return `- ${m.name || typeLabel}${ing ? ` — ${ing}` : ""} — ${meta}`;
  };

  const dayLines = (d)=>{
    const day = days[key(d)] || null;
    const meals = day?.meals || [];
    const t = dayTotals(day);
    const out = [];
    const summary = meals.length
      ? `${n(t.calories)} קק״ל · חלבון ${n(t.protein)} ג׳ · פחמימות ${n(t.carbs)} ג׳ · שומן ${n(t.fat)} ג׳ · ${meals.length} ארוחות`
      : "לא הוזנו ארוחות (יום ריק)";
    out.push(`${dayStr(d)}${isTarget(d) ? "  ← היום המבוקש" : ""}: ${summary}`);
    if (!isTarget(d)) return out;
    TYPE_ORDER.forEach(type=>{
      const list = meals.filter(m=>m.type===type);
      if (!list.length) return;
      out.push(`${MEAL_TYPES[type].label}:`);
      list.forEach(m=> out.push(mealLine(m, MEAL_TYPES[type].label)));
    });
    return out;
  };

  const lines = [];
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
  const isToday = isSameDay(date, now);
  lines.push("אתה מומחה לתזונה. אני משתף אותך בנתוני יומן האכילה שלי כדי שתנתח את היום המסומן כ״היום המבוקש״.");
  lines.push(`היום המבוקש לניתוח: ${dayStr(date)}.`);
  lines.push(`היעדים היומיים שלי: ${n(goals.calories)} קק״ל, חלבון ${n(goals.protein)} ג׳, פחמימות ${n(goals.carbs)} ג׳, שומן ${n(goals.fat)} ג׳.`);
  lines.push(`זמן הייצוא (מתי שיתפתי אותך): ${dayStr(now)}, בשעה ${hhmm}.`);
  lines.push(`היום המבוקש ${isToday ? "הוא היום הנוכחי — ייתכן שטרם הסתיים" : "הוא יום שכבר עבר"}.`);
  lines.push("");
  lines.push("חשוב: לא כל הימים שצירפתי מלאים. חלק מהימים חלקיים, וייתכנו ימים שנזנחו או שהוזנו בהם מעט מאוד ארוחות (או כלום). השתמש בשיקול דעתך כדי להבחין בין ימים שמייצגים תזונה אמיתית לבין ימים חסרים/נטושים, ואל תסיק מסקנות מטעות מימים חלקיים. התמקד בניתוח של היום המבוקש, אך התחשב במגמות ובהקשר של שאר הימים.");
  if (isToday) {
    lines.push("");
    lines.push("חשוב גם להתחשב בשעה שבה שיתפתי אותך ובהשלכותיה: אם השעה היא אמצע היום (או מוקדם יותר), זה תקין וייתכנו ארוחות שטרם נאכלו — אל תסיק שהתזונה חסרה שהרי היום עוד לא נגמר. כמו כן, לעיתים אני מזין ארוחות מראש כחלק מתכנון היום (למשל ארוחת ערב או ארוחה עתידית), ולכן הן עשויות להופיע ביומן למרות שטרם נאכלו — אל תניח שכבר השלמתי לאכול את הכול. נשנושים אינם כרוכים במסגרת זמנים קבועה: ייתכן שתוכננו מראש וייתכן שנאכלו — התייחס אליהם בהתאם.");
  }
  lines.push("");
  lines.push(`--- נתוני ${window7.length} הימים האחרונים (${windowLabel}) ---`);
  window7.forEach(d=> dayLines(d).forEach(l=> lines.push(l)));
  lines.push("--- סוף הנתונים ---");
  lines.push("");
  lines.push("בבקשה נתח את התזונה שלי ליום המבוקש: מה טוב ומה היה יכול להיות טוב יותר. התייחס לסך הקלוריות מול היעד, לאיזון שבין החלבון, הפחמימות והשומן, למגוון ולאיכות הארוחות — ותן טיפים מעשיים וקצרים.");
  return lines.join("\n");
}

// ציור כרטיס תמונה מסודר של סיכום היום — לקראת שיתוף לחבר (PNG)
function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+rad, y);
  ctx.arcTo(x+w, y, x+w, y+h, rad);
  ctx.arcTo(x+w, y+h, x, y+h, rad);
  ctx.arcTo(x, y+h, x, y, rad);
  ctx.arcTo(x, y, x+w, y, rad);
  ctx.closePath();
}

function ellipsize(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
  return t + "…";
}

async function drawDayImage(day, date, user, goals) {
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch {}
  const n = (v)=> Math.round(v||0);
  const meals = day?.meals || [];
  const totals = dayTotals(day);

  const W = 1080, PAD = 60, INNER = W - PAD*2;
  const BANNER = 300;
  const CARD_TOP = BANNER - 56, CARD_H = 300;
  const GROUP_LABEL_H = 60, ROW_H = 96, GROUP_GAP = 26;
  let mealsH = 0;
  TYPE_ORDER.forEach(t=>{ const c = meals.filter(m=>m.type===t).length; if (c) mealsH += GROUP_LABEL_H + c*ROW_H + GROUP_GAP; });
  const FOOTER_H = 92;
  const H = Math.round(CARD_TOP + CARD_H + 44 + mealsH + FOOTER_H);

  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.direction = "rtl";
  ctx.textBaseline = "alphabetic";
  const font = (w,s)=> `${w} ${s}px Heebo, "Segoe UI", system-ui, sans-serif`;
  const emojiFont = (s)=> `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  const right = W - PAD, center = W/2;

  // רקע
  ctx.fillStyle = T.page; ctx.fillRect(0, 0, W, H);

  // באנר עליון עם מעבר צבע
  const g = ctx.createLinearGradient(0, 0, W, BANNER);
  g.addColorStop(0, T.coral); g.addColorStop(0.5, T.rose); g.addColorStop(1, T.violet);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, BANNER);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.font = font(500, 30);
  ctx.fillText("בְּתֵאָבוֹן", right, 64);
  ctx.fillStyle = "#fff"; ctx.font = font(700, 48);
  ctx.fillText(`${HE_DAYS[date.getDay()]}, ${date.getDate()} ב${HE_MONTHS[date.getMonth()]} ${date.getFullYear()}`, right, 152);
  ctx.font = font(400, 30); ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.fillText("סיכום תזונתי יומי", right, 206);

  // כרטיס סיכום
  roundRectPath(ctx, PAD, CARD_TOP, INNER, CARD_H, 36);
  ctx.fillStyle = T.surface; ctx.fill();
  ctx.strokeStyle = T.border; ctx.lineWidth = 2; ctx.stroke();

  ctx.textAlign = "right"; ctx.fillStyle = T.text3; ctx.font = font(500, 26);
  ctx.fillText("סה״כ נצרך היום", right - 36, CARD_TOP + 60);

  const calStr = n(totals.calories).toLocaleString("he-IL");
  ctx.fillStyle = T.ink; ctx.font = font(700, 78);
  ctx.fillText(calStr, right - 36, CARD_TOP + 142);
  const calW = ctx.measureText(calStr).width;
  ctx.fillStyle = T.text3; ctx.font = font(500, 30);
  ctx.fillText(`/ ${n(goals.calories)} קק״ל`, right - 36 - calW - 14, CARD_TOP + 142);

  const macros = [
    { label:"חלבון",   color:T.protein, val:totals.protein, goal:goals.protein },
    { label:"פחמימות", color:T.carbs,   val:totals.carbs,   goal:goals.carbs },
    { label:"שומן",    color:T.fat,     val:totals.fat,     goal:goals.fat },
  ];
  const colW = INNER/3, mY = CARD_TOP + 226;
  macros.forEach((m,i)=>{
    const cx = right - colW*(i + 0.5);
    ctx.textAlign = "center";
    ctx.fillStyle = m.color; ctx.font = font(700, 38);
    ctx.fillText(`${n(m.val)} ג׳`, cx, mY);
    ctx.fillStyle = T.text3; ctx.font = font(400, 22);
    ctx.fillText(`${m.label} · יעד ${n(m.goal)}`, cx, mY + 32);
  });
  if (day?.water) {
    ctx.textAlign = "center"; ctx.fillStyle = T.text2; ctx.font = font(500, 24);
    ctx.fillText(`💧 שתייה: ${n(day.water)} כוסות`, center, CARD_TOP + 286);
  }

  // ארוחות
  let y = CARD_TOP + CARD_H + 44;
  TYPE_ORDER.forEach(t=>{
    const list = meals.filter(m=>m.type===t);
    if (!list.length) return;
    ctx.textAlign = "right"; ctx.fillStyle = T.rose; ctx.font = font(700, 30);
    ctx.fillText(MEAL_TYPES[t].label, right, y + 36);
    y += GROUP_LABEL_H;
    list.forEach(m=>{
      const nn = m.nutrition || {};
      const box = 76, bx = right - box;
      roundRectPath(ctx, bx, y + 6, box, box, 22);
      ctx.fillStyle = T.proteinL; ctx.fill();
      ctx.textAlign = "center"; ctx.fillStyle = "#000"; ctx.font = emojiFont(40);
      ctx.fillText(m.emoji || MEAL_TYPES[t].emoji, bx + box/2, y + 6 + box/2 + 14);
      ctx.textAlign = "right";
      ctx.fillStyle = T.ink; ctx.font = font(600, 32);
      const nameX = bx - 18;
      const maxName = nameX - (PAD + 150);
      ctx.fillText(ellipsize(ctx, m.name || MEAL_TYPES[t].label, maxName), nameX, y + 42);
      ctx.fillStyle = T.text3; ctx.font = font(400, 24);
      ctx.fillText(`חלבון ${n(nn.protein)} · פחמ׳ ${n(nn.carbs)} · שומן ${n(nn.fat)}`, nameX, y + 76);
      ctx.textAlign = "left"; ctx.fillStyle = T.ink; ctx.font = font(700, 34);
      ctx.fillText(`${n(nn.calories)}`, PAD, y + 42);
      ctx.fillStyle = T.text3; ctx.font = font(400, 20);
      ctx.fillText("קק״ל", PAD, y + 72);
      y += ROW_H;
    });
    y += GROUP_GAP;
  });

  // כותרת תחתונה
  ctx.textAlign = "center"; ctx.fillStyle = T.text3; ctx.font = font(400, 22);
  ctx.fillText(`נוצר באפליקציית בְּתֵאָבוֹן · ${key(date)}`, center, H - 40);

  return await new Promise((res, rej)=>{
    try { canvas.toBlob((b)=> b ? res(b) : rej(new Error("no blob")), "image/png"); }
    catch (e) { rej(e); }
  });
}

async function drawWeekImage(days, anchor, user) {
  try { await document.fonts?.ready; } catch {}
  const start = startOfWeek(anchor);
  const week = Array.from({ length:7 }, (_,i)=>addDays(start,i));
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1540;
  const ctx = canvas.getContext("2d");
  ctx.direction = "rtl";
  const text = (value, x, y, size=28, color=T.ink, weight=400)=>{
    ctx.font = `${weight} ${size}px Heebo, system-ui, sans-serif`;
    ctx.fillStyle = color; ctx.textAlign = "right";
    ctx.fillText(value, x, y);
  };
  ctx.fillStyle = T.page; ctx.fillRect(0,0,1080,1540);
  const gradient = ctx.createLinearGradient(0,0,1080,260);
  gradient.addColorStop(0,T.coral); gradient.addColorStop(1,T.violet);
  ctx.fillStyle = gradient; ctx.fillRect(0,0,1080,260);
  text("בְּתֵאָבוֹן · סיכום שבועי",1020,78,46,"#fff",700);
  const formatDate = d=>`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`;
  text(`${formatDate(start)} – ${formatDate(week[6])}`,1020,145,34,"#fff");
  const count = week.filter(d=>days[key(d)]?.meals?.length).length;
  text(`${count} ימים עם ארוחות מתועדות`,1020,208,28,"#fff");
  week.forEach((date,i)=>{
    const day = days[key(date)];
    const totals = dayTotals(day);
    const goals = goalsForDate(user,key(date));
    const y = 290 + i*160;
    roundRectPath(ctx,60,y,960,140,24);
    ctx.fillStyle = T.surface; ctx.fill();
    ctx.strokeStyle = T.border; ctx.lineWidth = 2; ctx.stroke();
    text(`${HE_DAYS[date.getDay()]} · ${date.getDate()}.${date.getMonth()+1}`,990,y+43,30,T.ink,700);
    if (!day?.meals?.length) {
      text("לא תועדו ארוחות",990,y+96,27,T.text3);
      return;
    }
    text(`${Math.round(totals.calories)} / ${goals.calories} קק״ל`,590,y+43,30,T.rose,700);
    text(`חלבון ${Math.round(totals.protein)} ג׳ · פחמימות ${Math.round(totals.carbs)} ג׳ · שומן ${Math.round(totals.fat)} ג׳`,990,y+93,27,T.text2);
    ctx.fillStyle = T.border; ctx.fillRect(90,y+115,900,6);
    ctx.fillStyle = T.rose;
    const width = goals.calories ? Math.min(totals.calories/goals.calories,1)*900 : 0;
    ctx.fillRect(990-width,y+115,width,6);
  });
  text("הסיכום מבוסס על הארוחות שתועדו ביומן",1020,1478,25,T.text3);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob ? resolve(blob) : reject(new Error("image")),"image/png"));
}

function parseNutrition(text) {
  const clean = text.replace(/```json|```/g,"").trim();
  try {
    return normalize(JSON.parse(clean));
  } catch {
    const num = (re)=>{ const m=clean.match(re); return m?parseFloat(m[1]):0; };
    const str = (re)=>{ const m=clean.match(re); return m?m[1].trim():""; };
    return normalize({
      name: str(/name["']?\s*[:=]\s*"?([^",\n}]+)"?/i) || str(/שם[^:"}]*["']?\s*[:=]\s*"?([^",\n}]+)"?/i),
      emoji: str(/emoji["']?\s*[:=]\s*"([^"\n}]+)"/i) || str(/אמוג['׳]?י[^:"}]*["']?\s*[:=]\s*"([^"\n}]+)"/i),
      calories:num(/calories["':\s]+(\d+\.?\d*)/i) || num(/קלוריות[:\s]+(\d+)/),
      protein:num(/protein["':\s]+(\d+\.?\d*)/i) || num(/חלבון[:\s]+(\d+)/),
      fat:num(/fat["':\s]+(\d+\.?\d*)/i) || num(/שומן[:\s]+(\d+)/),
      carbs:num(/carbs["':\s]+(\d+\.?\d*)/i) || num(/פחמימ[^:]*[:\s]+(\d+)/),
      health:num(/health["':\s]+(\d+\.?\d*)/i) || 3,
      tip: str(/tip["']?\s*[:=]\s*"([^"\n}]+)"/i) || str(/הערה[^:"}]*["']?\s*[:=]\s*"([^"\n}]+)"/i),
      tipGood: /tipGood["']?\s*[:=]\s*true/i.test(clean),
    });
  }
}
const cleanEmoji = (e)=> typeof e === "string" ? Array.from(e.trim().replace(/\s+/g,"")).slice(0,2).join("") : "";
const normalize = (o)=>({
  name: typeof o.name === "string" ? o.name.trim().slice(0,60) : "",
  emoji: cleanEmoji(o.emoji),
  calories:Math.round(+o.calories||0), protein:Math.round(+o.protein||0),
  fat:Math.round(+o.fat||0), carbs:Math.round(+o.carbs||0),
  health:Math.min(5,Math.max(1,Math.round(+o.health||3))),
  tip: typeof o.tip === "string" ? o.tip.trim().replace(/\s+/g," ") : "",
  tipGood: o.tipGood === true || o.tipGood === "true",
});

// טיפ מקומי כשאין תשובת AI (למשל הזנה ידנית)
function localTip(n) {
  const p=(n.protein||0)*4, c=(n.carbs||0)*4, f=(n.fat||0)*9;
  const tot=p+c+f;
  if (!tot) return { tip:"", tipGood:false };
  const pR=p/tot, cR=c/tot, fR=f/tot;
  if (fR > 0.42) return { tip:"הארוחה עתירת שומן — אפשר לאזן עם ירקות וחלבון רזה.", tipGood:false };
  if (cR > 0.62) return { tip:"הרבה פחמימות — הוספת חלבון תאזן את רמת הסוכר בדם.", tipGood:false };
  if (pR < 0.18) return { tip:"חסר חלבון — הוסיפו ביצה, גבינה או קטניה.", tipGood:false };
  return { tip:"יישר כוח! ארוחה מאוזנת.", tipGood:true };
}

// האם הטיפ נבדק על ידי מודל (ארוחה שחושבה ב-AI, או טיפ שנבדק ידנית במודל)
const isTipChecked = (m)=> m?.source === "ai" || m?.tipChecked === true;

// פרומפט לבדיקת טיפ בלבד — אותם פרמטרים של הבדיקה הרגילה, בלי לחשב מחדש את הערכים
function buildTipPrompt(meal) {
  const list = (meal.freeText||"").trim()
    ? meal.freeText.trim()
    : (meal.ingredients||[]).filter(i=>(i.name||"").trim())
        .map(i=>`${i.qty||""} ${i.unit} ${i.name}`.trim()).join(", ");
  const typeLabel = (MEAL_TYPES[meal.type] || MEAL_TYPES.snack).label;
  const n = meal.nutrition || {};
  return `אתה מומחה תזונה. עבור הארוחה הבאה החזר אך ורק אובייקט JSON תקין, ללא טקסט נוסף, במבנה:
{"tip": "הערה קצרה בעברית, שורה אחת בלבד", "tipGood": true/false}
tip: טיפ מעשי אחד ויחיד לשיפור הבריאותיות של הארוחה — התחשב בערכי התזונה הנתונים, ביחס בין השומן, הפחמימות והחלבון, ובסוג הארוחה שצוין. נסח בעברית, קצר במיוחד (עד כ-60 תווים, שורה אחת בלבד, בלי מעבר שורה).
אם הארוחה מאוזנת ובריאה ממילא — החזר tipGood=true ו-tip קצר של עידוד בלבד (למשל "יישר כוח! ארוחה מאוזנת"). אחרת tipGood=false.
חשוב: החזר רק את הטיפ — אל תחזיר ואל תשנה את הערכים התזונתיים.
סוג הארוחה: ${typeLabel}
רכיבים: ${list}
ערכים ידועים: קלוריות ${Math.round(n.calories||0)}, חלבון ${Math.round(n.protein||0)} ג׳, פחמימות ${Math.round(n.carbs||0)} ג׳, שומן ${Math.round(n.fat||0)} ג׳`;
}

function parseTip(text) {
  const clean = (text||"").replace(/```json|```/g,"").trim();
  const cleanTip = (t)=> typeof t === "string" ? t.trim().replace(/\s+/g," ") : "";
  try {
    const o = JSON.parse(clean);
    return { tip: cleanTip(o.tip), tipGood: o.tipGood === true || o.tipGood === "true" };
  } catch {
    const m = clean.match(/tip["']?\s*[:=]\s*"([^"\n}]+)"/i) || clean.match(/הערה[^:"}]*["']?\s*[:=]\s*"([^"\n}]+)"/i);
    return { tip: m ? m[1].trim().replace(/\s+/g," ") : "", tipGood: /tipGood["']?\s*[:=]\s*true/i.test(clean) };
  }
}

// בדיקת טיפ במודל — מחזיר { tip, tipGood } בלבד
async function fetchTip(meal, aiConfig){
  const text = await sendToModel(buildTipPrompt(meal), aiConfig.apiKey, aiConfig.model, aiConfig.effort);
  return parseTip(text);
}

function QuantityInput({ value, onChange, style, name }) {
  const [picker, setPicker] = useState(null);
  const [editing, setEditing] = useState(false);
  const gesture = useRef(null);
  const timer = useRef(null);
  const suppressClick = useRef(false);
  const inputRef = useRef(null);
  const selectionLocked = useRef(false);

  const unlockSelection = () => {
    if (!selectionLocked.current) return;
    selectionLocked.current = false;
    document.documentElement.classList.remove("quantity-gesture");
  };

  const cancel = () => {
    unlockSelection();
    clearTimeout(timer.current);
    const g = gesture.current;
    if (g) {
      suppressClick.current = true;
      gesture.current = null;
      if (inputRef.current?.hasPointerCapture(g.id)) inputRef.current.releasePointerCapture(g.id);
    }
    setPicker(null);
  };

  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") cancel(); };
    const preventSelection = e => {
      if (selectionLocked.current) e.preventDefault();
    };
    const clearSelection = () => {
      if (selectionLocked.current && !window.getSelection()?.isCollapsed) window.getSelection()?.removeAllRanges();
    };
    document.addEventListener("selectstart", preventSelection);
    document.addEventListener("selectionchange", clearSelection);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    window.visualViewport?.addEventListener("resize", cancel);
    window.addEventListener("scroll", cancel, true);
    document.addEventListener("visibilitychange", cancel);
    document.addEventListener("keydown", onKey);
    return () => {
      unlockSelection();
      document.removeEventListener("selectstart", preventSelection);
      document.removeEventListener("selectionchange", clearSelection);
      clearTimeout(timer.current);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
      window.visualViewport?.removeEventListener("resize", cancel);
      window.removeEventListener("scroll", cancel, true);
      document.removeEventListener("visibilitychange", cancel);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const beginEditing = element => {
    suppressClick.current = false;
    element.readOnly = false;
    element.inputMode = "decimal";
    setEditing(true);
    element.focus({ preventScroll:true });
  };

  const start = e => {
    if (editing) return;
    if (!e.isPrimary) { cancel(); return; }
    if (e.button !== 0) return;
    e.preventDefault();
    selectionLocked.current = true;
    document.documentElement.classList.add("quantity-gesture");
    window.getSelection()?.removeAllRanges();
    suppressClick.current = false;
    const parsed = Number(String(value).trim().replace(",", "."));
    const base = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    const g = { id:e.pointerId, x:e.clientX, y:e.clientY, lastY:e.clientY, base, selected:0, active:false };
    gesture.current = g;
    e.currentTarget.setPointerCapture(e.pointerId);
    timer.current = setTimeout(() => {
      if (gesture.current !== g) return;
      g.active = true;
      g.y = g.lastY;
      g.above = Math.max(0, Math.min(3, Math.floor((g.y - 32) / 44)));
      g.below = Math.max(0, Math.min(3, Math.floor((window.innerHeight - g.y - 32) / 44), Math.ceil(base)));
      g.centerX = Math.max(44, Math.min(window.innerWidth - 44, g.x));
      g.curveDirection = g.centerX < window.innerWidth / 2 ? 1 : -1;
      suppressClick.current = true;
      setPicker({ ...g });
    }, 450);
  };

  const move = e => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    g.lastY = e.clientY;
    if (!g.active) {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) cancel();
      return;
    }
    if (Math.abs(e.clientX - g.x) > 80 || e.clientY < g.y - (g.above + 0.75) * 44 || e.clientY > g.y + (g.below + 0.75) * 44) {
      cancel();
      return;
    }
    const delta = (g.y - e.clientY) / 44;
    let selected = g.selected;
    if (delta > selected + 0.7) selected = Math.floor(delta + 0.3);
    if (delta < selected - 0.7) selected = Math.ceil(delta - 0.3);
    selected = Math.max(-g.below, Math.min(g.above, selected));
    if (selected !== g.selected) {
      g.selected = selected;
      setPicker({ ...g });
    }
  };

  const finish = e => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (Math.abs(e.clientX - g.x) > 80 || (g.active && (e.clientY < g.y - (g.above + 0.75) * 44 || e.clientY > g.y + (g.below + 0.75) * 44))) {
      cancel();
      return;
    }
    clearTimeout(timer.current);
    unlockSelection();
    gesture.current = null;
    setPicker(null);
    if (g.active) {
      suppressClick.current = true;
      if (g.selected !== 0) onChange(String(Math.max(0, Number((g.base + g.selected).toFixed(6)))));
    } else {
      beginEditing(e.currentTarget);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return <>
    <input ref={inputRef} style={{ ...style, touchAction:"none", WebkitTouchCallout:"none",
      userSelect:editing ? "text" : "none", WebkitUserSelect:editing ? "text" : "none" }}
      value={value} onChange={e=>onChange(e.target.value)} placeholder="כמות"
      readOnly={!editing} inputMode={editing ? "decimal" : "none"}
      onBlur={()=>setEditing(false)} onKeyDown={e=>{
        if (!editing && e.key === "Enter") { e.preventDefault(); beginEditing(e.currentTarget); }
        if (editing && e.key === "Escape") e.currentTarget.blur();
      }}
      aria-label={`כמות${name ? ` של ${name}` : ""}`} title="לחיצה ארוכה וגרירה לבחירת כמות"
      onPointerDown={start} onPointerMove={move} onPointerUp={finish}
      onPointerCancel={cancel} onLostPointerCapture={()=>{ if (gesture.current) cancel(); }}
      onContextMenu={e=>e.preventDefault()} onClick={e=>{
        if (suppressClick.current || !editing) { e.preventDefault(); e.currentTarget.blur(); }
      }}/>
    {picker && createPortal(<div style={{ position:"fixed", inset:0, zIndex:10000, pointerEvents:"none" }}>
      <div role="status" aria-live="polite" aria-label={`כמות ${Math.max(0, Number((picker.base + picker.selected).toFixed(6)))}`} dir="ltr">
        {Array.from({ length:picker.above + picker.below + 1 }, (_, index)=>picker.above - index).map(offset=>{
          const selected = offset === picker.selected;
          return <div key={offset} style={{ position:"absolute",
            left:picker.centerX - 32 + picker.curveDirection * offset * offset * 3,
            top:picker.y - offset * 44 - 21, width:64, height:42,
            display:"flex", alignItems:"center", justifyContent:"center", borderRadius:21,
            border:`1px solid ${selected ? T.coral : T.border}`,
            background:selected ? T.gradPrimary : T.surface, color:selected ? "#fff" : T.text2,
            boxShadow:T.shRaised, userSelect:"none",
            fontSize:selected ? 23 : 18, fontWeight:selected ? 800 : 500, fontVariantNumeric:"tabular-nums" }}>
            {Math.max(0, Number((picker.base + offset).toFixed(6)))}
          </div>;
        })}
      </div>
    </div>, document.body)}
  </>;
}

function AddMealModal({ onClose, onAddToDay, onSaveMeal, savedMeals, initialMeal, initialType, onUpdate, onUpdateSaved, aiConfig, defaultIngMode, clipboardMeal, clipboardExpiresAt, onPasteClipboard }) {
  const isEdit = !!initialMeal;
  const isSavedEdit = !!onUpdateSaved;
  const [step, setStep] = useState(1);
  const [meal, setMeal] = useState(
    initialMeal
      ? { ...initialMeal, ingredients: initialMeal.ingredients?.length ? initialMeal.ingredients : [{ name:"", qty:"", unit:"גרם" }] }
      : emptyMeal(initialType)
  );
  const [source, setSource] = useState(null);         // 'ai' | 'manual'
  const [ingredientsDirty, setDirty] = useState(false);
  const [pastedAnswer, setPasted] = useState("");
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState({ calories:"", protein:"", fat:"", carbs:"", health:3 });
  const [savedReminder, setSavedReminder] = useState(false);
  const [savedLib, setSavedLib] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [pickedId, setPickedId] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [ingMode, setIngMode] = useState(()=>{
    if (initialMeal) {
      return (initialMeal.freeText||"").trim() && !(initialMeal.ingredients||[]).some(i=>i.name.trim())
        ? "text" : "list";
    }
    return defaultIngMode === "text" ? "text" : "list";
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [tipLoading, setTipLoading] = useState(false);
  const [tipError, setTipError] = useState("");
  const [exitConfirm, setExitConfirm] = useState(false);
  // ספירת זמן לתוקף "לוח ההעתקה" (קטן את הכפתור לזמן שנותר)
  const [nowTick, setNowTick] = useState(()=> Date.now());
  useEffect(()=>{
    if(!clipboardMeal) return;
    const t = setInterval(()=>setNowTick(Date.now()), 1000);
    return ()=>clearInterval(t);
  },[clipboardMeal]);
  const clipSecs = clipboardExpiresAt ? Math.max(0, Math.ceil((clipboardExpiresAt - nowTick)/1000)) : 0;

  // שדה הטקסט החופשי — ~3 שורות כברירת מחדל, גדל עם התוכן עד כ-9 שורות ואז נגלל
  const freeRef = useRef(null);
  const FREE_MIN = 92, FREE_MAX = 293;
  useEffect(()=>{
    const el = freeRef.current;
    if (!el) return;
    el.style.height = "auto";
    const border = el.offsetHeight - el.clientHeight;   // כולל שוליים, בגלל box-sizing
    el.style.height = Math.min(Math.max(el.scrollHeight + border, FREE_MIN), FREE_MAX) + "px";
  },[meal.freeText, ingMode]);

  // האם המשתמשת שינתה משהו מאז פתיחת החלון (לצורך וידוא ביציאה)
  const initialSnapRef = useRef(null);
  if (initialSnapRef.current === null) initialSnapRef.current = JSON.stringify(meal);
  const isDirty = JSON.stringify(meal) !== initialSnapRef.current;

  const requestClose = ()=>{ if (isDirty) setExitConfirm(true); else onClose(); };

  // יציאה במקש Esc (נוחות בדסקטופ) + סגירת דיאלוג הווידוא
  const escHandlerRef = useRef();
  escHandlerRef.current = ()=>{ if (exitConfirm) setExitConfirm(false); else requestClose(); };
  useEffect(()=>{
    const onKey = (e)=>{ if(e.key==="Escape") escHandlerRef.current(); };
    window.addEventListener("keydown", onKey);
    return ()=>window.removeEventListener("keydown", onKey);
  },[]);

  const setField = (k,v)=> setMeal(m=>({ ...m, [k]:v }));
  const setIng = (i,k,v)=> setMeal(m=>{ const ing=[...m.ingredients]; ing[i]={...ing[i],[k]:v}; return {...m,ingredients:ing}; });
  const addIng = ()=> setMeal(m=>({ ...m, ingredients:[...m.ingredients,{name:"",qty:"",unit:"גרם"}] }));
  const rmIng = (i)=> setMeal(m=>({ ...m, ingredients:m.ingredients.filter((_,x)=>x!==i) }));

  const validStep1 = meal.type && (
    ingMode==="text" ? (meal.freeText||"").trim() : meal.ingredients.some(i=>i.name.trim())
  );

  // שם חלופי כשאין תשובת AI (למשל הזנה ידנית מהאריזה)
  const fallbackName = (m)=>{
    const first = (m.ingredients||[]).find(i=>(i.name||"").trim());
    if (first) return first.name.trim();
    const ft = (m.freeText||"").trim();
    if (ft) return ft.split(/[,\n]/)[0].trim().slice(0,40);
    return mealType(m.type).label;
  };
  // החלת הערכים שחושבו + שם הארוחה (לא דורסים שם קיים בעריכה)
  const applyNutrition = (m, n, source)=>{
    const aiTip = (n.tip || "").trim();
    const local = aiTip ? null : localTip(n);
    return {
      ...m,
      nutrition: { calories:n.calories, protein:n.protein, fat:n.fat, carbs:n.carbs, health:n.health },
      name: (m.name||"").trim() ? m.name : (n.name || fallbackName(m)),
      emoji: (m.emoji||"").trim() ? m.emoji : (n.emoji || ""),
      tip: aiTip || (local ? local.tip : ""),
      tipGood: aiTip ? !!n.tipGood : (local ? local.tipGood : false),
      tipChecked: source === "ai",
      source,
    };
  };

  // business rule: editing ingredients invalidates derived values
  const onIngredientChange = (i,k,v)=>{ setIng(i,k,v); if (meal.nutrition){ setDirty(true); } };
  const onFreeTextChange = (e)=>{ setField("freeText", e.target.value); if (meal.nutrition){ setDirty(true); } };

  // switching modes clears the other mode so the prompt never mixes the two
  const switchIngMode = (mode)=>{
    if (mode===ingMode) return;
    setIngMode(mode);
    if (mode==="text") setMeal(m=>({ ...m, ingredients:[{ name:"", qty:"", unit:"גרם" }] }));
    else setMeal(m=>({ ...m, freeText:"" }));
    if (meal.nutrition) setDirty(true);
  };

  const goCheckValues = ()=>{
    if (meal.source && ingredientsDirty) {
      if (meal.source === "manual") { setSavedReminder(true); setStep(3); return; }
      setMeal(m=>({ ...m, nutrition:null, source:null })); setDirty(false);
    }
    if (meal.nutrition && !ingredientsDirty) { setStep(3); return; }
    setStep(2);
  };

  const processPasted = ()=>{
    if (!pastedAnswer.trim()) return;
    const n = parseNutrition(pastedAnswer);
    setMeal(m=>applyNutrition(m, n, "ai")); setDirty(false); setStep(3);
  };

  const sendAI = async ()=>{
    if (!aiConfig?.apiKey) {
      setAiError("לא הוגדר מפתח API — הוסיפי אותו בעמוד הפרופיל.");
      return;
    }
    setAiLoading(true); setAiError("");
    try {
      const text = await sendToModel(buildPrompt(meal), aiConfig.apiKey, aiConfig.model, aiConfig.effort);
      const n = parseNutrition(text);
      setMeal(m=>applyNutrition(m, n, "ai")); setDirty(false); setStep(3);
    } catch (err) {
      setAiError(err?.message || "השליחה למודל נכשלה, נסי שוב.");
    } finally {
      setAiLoading(false);
    }
  };

  const submitManual = ()=>{
    const n = normalize(manual);
    setMeal(m=>applyNutrition(m, n, "manual")); setDirty(false); setStep(3);
  };

  // בדיקת טיפ בלבד במודל (למשל אחרי הזנה ידנית מהאריזה) — הערכים נשמרים כפי שהם
  const checkTip = async ()=>{
    if (!aiConfig?.apiKey) { setTipError("לא הוגדר מפתח API — הוסיפי אותו בעמוד הפרופיל."); return; }
    setTipLoading(true); setTipError("");
    try {
      const t = await fetchTip(meal, aiConfig);
      setMeal(m=>({ ...m, tip:t.tip, tipGood:t.tipGood, tipChecked:true }));
    } catch (err) {
      setTipError(err?.message || "השליחה למודל נכשלה, נסי שוב.");
    } finally {
      setTipLoading(false);
    }
  };

  const loadSaved = (sm)=>{
    // טעינת ארוחה שמורה אינה דורסת את סוג הארוחה שנבחר בחלון (ברירת מחדל לפי השעה)
    // אחרי בחירה מהבורר חוזרים לשלב 1 עם הרכיבים/הערכים שנטענו — כדי לאפשר עריכה לפני הבדיקה
    setMeal({ ...sm, id:uid(), type: meal.type || sm.type, ingredients: sm.ingredients?.length?sm.ingredients:[{name:"",qty:"",unit:"גרם"}] });
    setIngMode((sm.freeText||"").trim() ? "text" : "list");
    setSource(sm.source); setShowPicker(false); setPickedId(null); setDirty(false); setStep(1);
  };

  // שמירה לספריית הארוחות השמורות (זמין גם בעריכה)
  const addToLibrary = ()=>{
    if (!onSaveMeal) return;
    onSaveMeal(meal);
    setSavedLib(true); setTimeout(()=>setSavedLib(false),1800);
  };

  const copyPrompt = async ()=>{
    const text = buildPrompt(meal);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {}
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed"; ta.style.top = "0"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {}
    }
    setCopied(true); setTimeout(()=>setCopied(false),1600);
  };

  const exitDialog = exitConfirm && (
    <ConfirmDialog danger={false} title="לצאת בלי לשמור?"
      message="השינויים שלא נשמרו יאבדו."
      confirmLabel="יציאה" cancelLabel="המשך עריכה"
      onCancel={()=>setExitConfirm(false)}
      onConfirm={()=>{ setExitConfirm(false); onClose(); }}/>
  );

  // בורר ארוחות שמורות במסך מלא — בוחרים ארוחה ואז "המשך" כדי לטעון ולערוך
  if (showPicker) {
    const picked = savedMeals.find(s=>s.id===pickedId) || null;
    return (
      <div style={overlay} onTouchMove={blockBackdropScroll}>
        <div style={sheet}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <button onClick={()=>{ setShowPicker(false); setPickedId(null); }} aria-label="חזרה" style={iconBtn}>
                <ArrowRight size={20} color={T.text2}/>
              </button>
              <h3 style={{ margin:0, fontFamily:RF, fontSize:21, fontWeight:400, color:T.ink }}>טעינת ארוחה שמורה</h3>
            </div>
            <button onClick={requestClose} aria-label="סגירה" style={closeBtn}><X size={22} color={T.text2}/></button>
          </div>

          <div style={{ overflowY:"auto", flex:1, minHeight:0, overscrollBehavior:"contain",
            marginTop:14, display:"flex", flexDirection:"column", gap:10 }}>
            {savedMeals.length===0 && (
              <div style={{ ...emptyState, cursor:"default", flexDirection:"column", gap:6, padding:"28px 16px" }}>
                <BookOpen size={26}/><span>אין עדיין ארוחות שמורות. שמרי ארוחה מזרימת ההוספה.</span>
              </div>
            )}
            {savedMeals.map(sm=>{
              const active = sm.id===pickedId;
              return (
                <button key={sm.id} onClick={()=>setPickedId(sm.id)}
                  style={{ display:"flex", alignItems:"center", gap:10, width:"100%", textAlign:"right",
                    background:T.surface, borderRadius:16, padding:"12px 14px", cursor:"pointer",
                    flexShrink:0, border:`2px solid ${active ? T.rose : T.border}`,
                    boxShadow: active ? T.shGlow : T.shCard }}>
                  <div style={{ width:44, height:44, borderRadius:14, background:T.proteinL, display:"flex",
                    alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>{sm.emoji||"🍽️"}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ margin:0, fontSize:15, fontWeight:500, color:T.ink, overflowWrap:"anywhere" }}>{sm.name}</p>
                    <p style={{ margin:"3px 0 0", fontSize:12, color:T.text3 }}>
                      {Math.round(sm.nutrition?.calories||0)} קק״ל · {MEAL_TYPES[sm.type]?.label}
                    </p>
                  </div>
                  {active && <Check size={18} color={T.rose}/>}
                </button>
              );
            })}
          </div>

          <button disabled={!picked} onClick={()=>picked && loadSaved(picked)}
            style={{ ...primaryBtn, width:"100%", marginTop:14,
              opacity:picked?1:.45, cursor:picked?"pointer":"not-allowed" }}>
            המשך
          </button>
        </div>
        {exitDialog}
      </div>
    );
  }

  return (
    <div style={overlay} onTouchMove={blockBackdropScroll}>
      <div style={sheet}>
        {/* header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            {step>1 && (
              <button onClick={()=>setStep(step-1)} aria-label="חזרה" style={iconBtn}>
                <ArrowRight size={20} color={T.text2}/>
              </button>
            )}
            <h3 style={{ margin:0, fontFamily:RF, fontSize:21, fontWeight:400, color:T.ink }}>
              {step===1?(isEdit?(isSavedEdit?"עריכת ארוחה שמורה":"עריכת ארוחה"):"הוספת ארוחה"):step===2?"בחירת מקור הערכים":"אישור והוספה"}
            </h3>
          </div>
          <button onClick={requestClose} aria-label="סגירה" style={closeBtn}><X size={22} color={T.text2}/></button>
        </div>
        <StepDots step={step}/>

        <div style={{ overflowY:"auto", flex:1, minHeight:0, overscrollBehavior:"contain", paddingLeft:2, marginTop:14 }}>
        {/* ---------- STEP 1 ---------- */}
        {step===1 && (
          <div>
            {!isEdit && clipboardMeal && (
              <button onClick={onPasteClipboard} style={{ ...primaryBtn, width:"100%", marginBottom:10 }}>
                <Copy size={16}/> הדבקת ארוחה: {(clipboardMeal.name||"ללא שם").slice(0,24)}
                {clipSecs>0 ? ` · ${clipSecs}ש׳` : ""}
              </button>
            )}
            {!isSavedEdit && savedMeals.length>0 && (
              <button onClick={()=>{ setPickedId(null); setShowPicker(true); }} style={{ ...pill, width:"100%", justifyContent:"center", marginBottom:14 }}>
                <BookOpen size={16}/> טעינת ארוחה שמורה
              </button>
            )}

            <label style={lbl}>רכיבים</label>
            <div style={{ display:"flex", gap:8, marginBottom:12 }}>
              <button onClick={()=>switchIngMode("list")} style={{ ...segBtn, ...(ingMode==="list"?segActive:{}) }}>
                <ListChecks size={15}/> רשימת רכיבים
              </button>
              <button onClick={()=>switchIngMode("text")} style={{ ...segBtn, ...(ingMode==="text"?segActive:{}) }}>
                <Text size={15}/> טקסט חופשי
              </button>
            </div>
            {ingMode==="text" ? (
              <textarea ref={freeRef} value={meal.freeText||""} onChange={onFreeTextChange}
                placeholder="לדוגמה: 2 ביצים, 100 גרם שיבולת שועל, כוס חלב…"
                style={{ ...input, resize:"none", fontSize:14, lineHeight:1.6, overflowY:"auto",
                  minHeight:FREE_MIN, maxHeight:FREE_MAX }}/>
            ) : (
              <>
                {meal.ingredients.map((ing,i)=>(
                  <div key={i} style={{ display:"flex", gap:6, marginBottom:8 }}>
                    <input style={{ ...input, flex:2 }} value={ing.name} onChange={e=>onIngredientChange(i,"name",e.target.value)} placeholder="רכיב"/>
                    <QuantityInput style={{ ...input, width:60 }} value={ing.qty} name={ing.name} onChange={v=>onIngredientChange(i,"qty",v)}/>
                    <select style={{ ...input, width:78, padding:"10px 8px" }} value={ing.unit} onChange={e=>onIngredientChange(i,"unit",e.target.value)}>
                      {UNITS.map(u=><option key={u}>{u}</option>)}
                    </select>
                    {meal.ingredients.length>1 && (
                      <button onClick={()=>rmIng(i)} aria-label="הסרה" style={iconBtn}><X size={16} color={T.text3}/></button>
                    )}
                  </div>
                ))}
                <div style={{ fontSize:11, color:T.text3, margin:"2px 0 8px" }}>לחיצה ארוכה על הכמות וגרירה למעלה או למטה לבחירה</div>
                <button onClick={addIng} style={{ ...ghostBtn, width:"100%", marginTop:4 }}>
                  <Plus size={16}/> רכיב נוסף
                </button>
              </>
            )}

            <label style={{ ...lbl, marginTop:16 }}>סוג הארוחה</label>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
              {TYPE_ORDER.map(t=>{
                const Ic = MEAL_TYPES[t].icon, active = meal.type===t;
                return (
                  <button key={t} onClick={()=>setField("type",t)} style={{
                    ...typeBtn, ...(active?{ background:T.gradPrimary, color:"#fff", border:"1px solid transparent", fontWeight:600 }:{}) }}>
                    <Ic size={20}/><span style={{ fontSize:12.5 }}>{MEAL_TYPES[t].label.replace("ארוחת ","")}</span>
                  </button>
                );
              })}
            </div>
            {!isEdit && !initialType && meal.type===mealTypeByTime() && (
              <p style={{ margin:"8px 0 0", fontSize:11, color:T.text3, textAlign:"center" }}>
                סוג הארוחה נבחר אוטומטית לפי השעה — אפשר לשנות.
              </p>
            )}

            <button disabled={!validStep1} onClick={goCheckValues}
              style={{ ...primaryBtn, width:"100%", marginTop:20, opacity:validStep1?1:.45, cursor:validStep1?"pointer":"not-allowed" }}>
              <Sparkles size={18}/> בדיקת ערכים
            </button>
            {!validStep1 && (
              <p style={{ margin:"10px 0 0", fontSize:12, color:T.text3, textAlign:"center" }}>
                {!meal.type ? "כדי להמשיך צריך לבחור סוג ארוחה"
                  : "כדי להמשיך צריך למלא לפחות רכיב אחד"}
              </p>
            )}
          </div>
        )}

        {/* ---------- STEP 2 ---------- */}
        {step===2 && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {/* AI path — copy prompt → external engine → paste answer back */}
            <div style={card2}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <div style={miniBadge(T.gradPrimary)}><Sparkles size={16} color="#fff"/></div>
                <span style={{ fontSize:15, fontWeight:500, color:T.ink }}>חישוב לפי הרכיבים</span>
              </div>
              <p style={{ margin:"0 0 14px", fontSize:13, color:T.text2 }}>
                השליכי ישירות למודל, או העתיקי את הבקשה והדביקי כאן את התשובה.
              </p>

              <button onClick={sendAI} disabled={aiLoading || !aiConfig?.apiKey}
                style={{ ...primaryBtn, width:"100%", opacity:aiLoading||!aiConfig?.apiKey?.trim()?.length ? .5 : 1,
                  cursor:aiLoading ? "wait" : (aiConfig?.apiKey ? "pointer" : "not-allowed") }}>
                {aiLoading ? <Loader2 size={17} className="spin"/> : <Send size={17}/>}
                {aiLoading ? "שולחת למודל…" : "שליחה למודל"}
              </button>
              {!aiConfig?.apiKey && (
                <p style={{ margin:"6px 0 12px", fontSize:12, color:T.text3, textAlign:"center" }}>
                  הוסיפי מפתח API של Gemini או OpenRouter בעמוד הפרופיל כדי לשלוח ישירות.
                </p>
              )}
              {aiError && (
                <p style={{ margin:"0 0 12px", fontSize:12, color:T.fat, background:T.fatL,
                  borderRadius:10, padding:"8px 12px", textAlign:"center" }}>{aiError}</p>
              )}

              <div style={{ display:"flex", alignItems:"center", gap:10, margin:"10px 0 12px" }}>
                <div style={{ flex:1, height:1, background:T.border }}/>
                <span style={{ fontSize:12, color:T.text3 }}>או שיטה ידנית</span>
                <div style={{ flex:1, height:1, background:T.border }}/>
              </div>

              <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:8 }}>
                <span style={stepChip}>1</span>
                <span style={{ fontSize:13, fontWeight:500, color:T.ink }}>העתקת הבקשה</span>
              </div>

              {/* כפתור ההעתקה — במרכז העניין */}
              <button onClick={copyPrompt}
                style={{ ...primaryBtn, width:"100%", padding:"15px 20px", fontSize:16, background:T.limeSoft, color:T.ink, boxShadow:"none",
                  ...(copied ? { background:T.good, color:T.gradPrimary } : {}) }}>
                {copied ? <><Check size={19}/> הועתק ללוח</> : <><Copy size={19}/> העתקת הבקשה</>}
              </button>

              {/* הפרומפט עצמו מוסתר כברירת מחדל */}
              <button onClick={()=>setShowPrompt(v=>!v)}
                style={{ ...linkBtn, display:"block", margin:"10px auto 0", fontSize:12, color:T.text3 }}>
                {showPrompt ? "הסתרת נוסח הבקשה" : "הצגת נוסח הבקשה"}
              </button>
              {showPrompt && (
                <textarea readOnly value={buildPrompt(meal)}
                  style={{ ...input, height:96, resize:"none", fontSize:12, lineHeight:1.55, background:T.page, marginTop:8 }}/>
              )}

              <div style={{ display:"flex", alignItems:"center", gap:6, margin:"14px 0 6px" }}>
                <span style={stepChip}>2</span>
                <span style={{ fontSize:13, fontWeight:500, color:T.ink }}>הדבקת התשובה</span>
              </div>
              <textarea value={pastedAnswer} onChange={e=>setPasted(e.target.value)}
                placeholder="הדביקי כאן את תשובת המנוע…"
                style={{ ...input, height:80, resize:"none", fontSize:12 }}/>
              <button onClick={processPasted} disabled={!pastedAnswer.trim()}
                style={{ ...primaryBtn, width:"100%", marginTop:10, opacity:pastedAnswer.trim()?1:.45,
                  cursor:pastedAnswer.trim()?"pointer":"not-allowed" }}>
                <Sparkles size={16}/> חילוץ הערכים
              </button>
            </div>

            {/* Manual package path */}
            <div style={card2}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <div style={miniBadge(T.gradWarm)}><Pencil size={15} color="#fff"/></div>
                <span style={{ fontSize:15, fontWeight:500, color:T.ink }}>כתוב על האריזה</span>
              </div>
              <p style={{ margin:"0 0 12px", fontSize:13, color:T.text2 }}>הזנה ידנית של הערכים המודפסים על המוצר.</p>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {[["calories","קלוריות"],["protein","חלבון (ג׳)"],["carbs","פחמימות (ג׳)"],["fat","שומן (ג׳)"]].map(([k,l])=>(
                  <div key={k}>
                    <label style={{ ...lbl, fontSize:12 }}>{l}</label>
                    <input style={input} inputMode="numeric" value={manual[k]}
                      onChange={e=>setManual(s=>({ ...s, [k]:e.target.value }))}/>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:12 }}>
                <label style={{ ...lbl, fontSize:12 }}>דירוג בריאות</label>
                <Stars value={manual.health} onChange={v=>setManual(s=>({ ...s, health:v }))}/>
              </div>
              <button onClick={submitManual} style={{ ...softBtn, width:"100%", marginTop:14 }}>המשך</button>
            </div>
          </div>
        )}

        {/* ---------- STEP 3 ---------- */}
        {step===3 && meal.nutrition && (
          <div>
            {savedReminder && (
              <div style={{ background:T.carbsL, borderRight:`4px solid ${T.carbs}`, borderRadius:"0 12px 12px 0",
                padding:"10px 14px", fontSize:13, color:T.text2, marginBottom:14 }}>
                שינית רכיבים — כדאי לוודא שהערכים מהאריזה עדיין מתאימים.
              </div>
            )}
            <ResultCard meal={meal}/>

            {meal.source==="manual" && !isTipChecked(meal) && (
              <div style={{ ...card2, marginBottom:16, background:T.carbsL, border:`1px solid ${T.carbs}` }}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ fontSize:18, flexShrink:0 }}>🤖</span>
                  <span style={{ fontSize:13, color:T.text2, flex:1 }}>הערכים הוזנו ידנית מהאריזה — הטיפ טרם נבדק על ידי מודל.</span>
                </div>
                {tipError && (
                  <p style={{ margin:"8px 0 0", fontSize:12, color:T.fat, background:T.fatL,
                    borderRadius:10, padding:"8px 12px", textAlign:"center" }}>{tipError}</p>
                )}
                <button onClick={checkTip} disabled={tipLoading}
                  style={{ ...softBtn, width:"100%", marginTop:10, opacity:tipLoading?.6:1,
                    cursor:tipLoading?"wait":"pointer" }}>
                  {tipLoading ? <Loader2 size={16} className="spin"/> : <Sparkles size={16}/>}
                  {tipLoading ? "בודקת במודל…" : "בדיקת טיפ במודל"}
                </button>
              </div>
            )}
            {meal.source==="manual" && isTipChecked(meal) && (meal.tip||"").trim() && (
              <div style={{ ...card2, marginBottom:16, display:"flex", alignItems:"center", gap:10,
                background: meal.tipGood ? T.good : T.carbsL,
                border:`1px solid ${meal.tipGood ? T.gradPrimary : T.carbs}` }}>
                <span style={{ fontSize:20, flexShrink:0 }}>{meal.tipGood ? "🎉" : "💡"}</span>
                <span style={{ flex:1, minWidth:0, fontSize:13.5, fontWeight:500, color:T.ink }}>{meal.tip}</span>
              </div>
            )}

            <label style={lbl}>שם הארוחה</label>
            <input style={input} value={meal.name} onChange={e=>setField("name",e.target.value)}
              placeholder="לדוגמה: אומלט ירקות"/>

            {/* emoji for saving */}
            <div style={{ display:"flex", alignItems:"center", gap:10, margin:"14px 0" }}>
              <label style={{ ...lbl, margin:0 }}>אמוג׳י לספרייה</label>
              <input value={meal.emoji} onChange={e=>setField("emoji",e.target.value)}
                placeholder={mealType(meal.type).emoji} maxLength={2}
                style={{ ...input, width:58, textAlign:"center", fontSize:20 }}/>
            </div>

            {isEdit ? (
              isSavedEdit ? (
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  <button onClick={()=>onUpdateSaved(meal)} style={{ ...primaryBtn, width:"100%" }}>
                    <Save size={16}/> עדכון הארוחה השמורה
                  </button>
                  <p style={{ margin:0, fontSize:11, color:T.text3, textAlign:"center" }}>
                    העדכון יחול על הארוחה השמורה בלבד — רשומות שכבר נוספו ליומן לא ישתנו.
                  </p>
                </div>
              ) : (
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  <button onClick={()=>onUpdate(meal)} style={{ ...primaryBtn, width:"100%" }}>
                    <Save size={16}/> שמירת שינויים
                  </button>
                  <button onClick={addToLibrary} style={{ ...softBtn, width:"100%" }}>
                    {savedLib
                      ? <><Check size={16}/> נשמרה בארוחות השמורות</>
                      : <><BookOpen size={16}/> הוספה לארוחה שמורה</>}
                  </button>
                  <p style={{ margin:0, fontSize:11, color:T.text3, textAlign:"center" }}>
                    שמירה בספרייה מאפשרת להוסיף את הארוחה הזו שוב בעתיד בלחיצה אחת.
                  </p>
                </div>
              )
            ) : (
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={addToLibrary} style={{ ...softBtn, flex:1 }}>
                  {savedLib ? <><Check size={16}/> נשמרה</> : <><Save size={16}/> שמירת ארוחה</>}
                </button>
                <button onClick={()=>onAddToDay(meal)} style={{ ...primaryBtn, flex:1 }}>
                  <Plus size={16}/> הוספה ליומן
                </button>
              </div>
            )}
          </div>
        )}
        </div>
      </div>

      {exitDialog}
    </div>
  );
}

function StepDots({ step }) {
  const labels = ["רכיבים","ערכים","אישור"];
  return (
    <div style={{ display:"flex", background:T.soft, borderRadius:999, padding:4, gap:4, marginTop:4 }}>
      {labels.map((l,i)=>{
        const k=i+1, on=k===step, done=k<step;
        return (
          <span key={k} aria-current={on ? "step" : undefined}
            style={{ flex:1, textAlign:"center", borderRadius:999, padding:"7px 4px", fontSize:12.5,
              fontWeight: on||done ? 600 : 500,
              background: on ? T.gradPrimary : (done ? T.limeSoft : "transparent"),
              color: on ? "#fff" : (done ? T.limeText : T.text3) }}>{k} · {l}</span>
        );
      })}
    </div>
  );
}

function ResultCard({ meal, nameSlot }) {
  const n = meal.nutrition || {};
  const type = mealType(meal.type);
  return (
    <div style={{ background:T.limeSoft, borderRadius:30, padding:18, marginBottom:16, display:"flex", flexDirection:"column", gap:16 }}>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ width:60, height:60, borderRadius:"50%", background:T.surface, display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, flexShrink:0 }}>{meal.emoji || type.emoji}</span>
        <div style={{ flex:1, minWidth:0, color:T.ink }}>
          {nameSlot || <p style={{ margin:0, fontFamily:RF, fontSize:18, overflowWrap:"anywhere" }}>{meal.name}</p>}
          <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3, fontSize:13, color:T.limeText }}>
            {type.label}{n.health ? <> · <Stars value={n.health} size={13}/></> : null}
          </div>
        </div>
      </div>
      <div style={{ background:T.surface, borderRadius:22, padding:14, display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ textAlign:"center", paddingLeft:12, borderLeft:`1px solid ${T.border}`, flexShrink:0 }}>
          <div style={{ fontFamily:RF, fontSize:26, color:T.gradPrimary, lineHeight:1.1 }}>{Math.round(n.calories||0)}</div>
          <div style={{ fontSize:12, color:T.text3 }}>קק״ל</div>
        </div>
        <div style={{ flex:1, minWidth:0 }}><MacroCols n={n}/></div>
      </div>
    </div>
  );
}

// ============================================================
//  WEEK STRIP — רצועת שבוע (ראשון→שבת) בתוך מסך היומן
// ============================================================
function WeekStrip({ date, setDate }) {
  const start = startOfWeek(date);
  const days = Array.from({ length:7 }, (_,i)=>addDays(start,i));
  const todayK = key(new Date());
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(7, minmax(0, 1fr))", gap:6 }}>
      {days.map((d,i)=>{
        const sel = isSameDay(d, date);
        const isToday = key(d) === todayK;
        return (
          <button key={i} onClick={()=>setDate(d)} aria-pressed={sel}
            style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4,
              border:"none", padding:"10px 0", borderRadius:999, cursor:"pointer",
              background: sel ? T.gradPrimary : T.soft,
              boxShadow: !sel && isToday ? `inset 0 0 0 1.5px ${T.gradPrimary}` : "none",
              transition:"background .15s ease" }}>
            <span style={{ fontSize:11, color: sel ? "#fff" : T.text3 }}>{HE_DAYS_SHORT[i]}</span>
            <span style={{ fontFamily:RF, fontSize:17, lineHeight:1, color: sel ? "#fff" : T.text2 }}>{d.getDate()}</span>
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
//  DAILY VIEW
// ============================================================
function DailyView({ date, setDate, day, user, goals, onAdd, onDeleteMeal, onViewMeal, onEditMeal, onSetWater, onCopyDay, onShareImage }) {
  const totals = dayTotals(day);
  const meals = day?.meals || [];
  const hasMeals = meals.length > 0;
  const waterGoal = Math.min(MAX_WATER_CUPS, Math.max(1, user.waterCups || DEFAULT_WATER_CUPS));
  const waterCount = Math.min(Math.max(day?.water || 0, 0), waterGoal);
  const isToday = isSameDay(date, new Date());

  return (
    <div style={{ padding:"14px 18px 120px" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, marginBottom:12 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, background:T.soft, borderRadius:999, padding:"7px 16px 7px 8px", minWidth:0 }}>
          <span style={{ width:36, height:36, borderRadius:"50%", background:T.surface, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <CalendarDays size={18} color={T.gradPrimary}/>
          </span>
          <span style={{ minWidth:0 }}>
            <span style={{ display:"block", fontSize:12, color:T.text3 }}>{isToday ? "היום · " : ""}{HE_DAYS[date.getDay()]}, {date.getDate()}</span>
            <span style={{ display:"block", fontFamily:RF, fontSize:17, color:T.ink }}>{HE_MONTHS[date.getMonth()]} {date.getFullYear()}</span>
          </span>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={()=>setDate(addDays(date,-7))} aria-label="שבוע קודם" style={{ ...circleBtn(T.soft), width:44, height:44 }}><ChevronRight size={20} color={T.text2}/></button>
          <button onClick={()=>setDate(addDays(date,7))} aria-label="שבוע הבא" style={{ ...circleBtn(T.soft), width:44, height:44 }}><ChevronLeft size={20} color={T.text2}/></button>
        </div>
      </div>
      <WeekStrip date={date} setDate={setDate}/>

      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12, padding:"14px 0 18px" }}>
        {user.chartStyle==="bars" ? (
          <>
            <Bars totals={totals} goal={goals.calories} health={totals.health}/>
            <MacroLegend totals={totals} goals={goals}/>
          </>
        ) : (
          <Plate totals={totals} goal={goals.calories} health={totals.health} goals={goals}/>
        )}
        <WaterCups count={waterCount} goal={waterGoal} onSet={onSetWater}/>
      </div>

      {TYPE_ORDER.map(t=>{
        const list = meals.filter(m=>m.type===t);
        const Ic = MEAL_TYPES[t].icon;
        const sub = list.reduce((s,m)=>s+(m.nutrition?.calories||0),0);
        const has = list.length>0;
        return (
          <div key={t} style={{ marginBottom:16 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
              <span style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ display:"inline-flex", alignItems:"center", gap:7, borderRadius:999, padding:"8px 14px",
                  fontSize:14, fontWeight:600, background: has ? T.gradPrimary : T.soft, color: has ? "#fff" : T.ink }}>
                  <Ic size={16}/> {MEAL_TYPES[t].label}
                </span>
                {has && <span style={{ fontSize:13, color:T.text3 }}>{Math.round(sub)} קק״ל</span>}
              </span>
              <button onClick={()=>onAdd(t)} aria-label={`הוספת ${MEAL_TYPES[t].label}`} style={{ ...circleBtn(T.soft), width:40, height:40 }}>
                <Plus size={18} color={T.gradPrimary} strokeWidth={2.4}/>
              </button>
            </div>
            {list.map(m=><MealCard key={m.id} meal={m} onClick={()=>onViewMeal(m)}
              onEdit={()=>onEditMeal(m)} onDelete={()=>onDeleteMeal(m.id)}/>)}
            {!has && (
              <button onClick={()=>onAdd(t)} style={emptyState}>
                <Plus size={16}/> הוספת {MEAL_TYPES[t].label}
              </button>
            )}
          </div>
        );
      })}

      <div style={{ marginTop:6, display:"grid", gridTemplateColumns:"repeat(2, minmax(0, 1fr))", gap:10 }}>
        <button onClick={onShareImage} disabled={!hasMeals}
          style={{ ...softBtn, minWidth:0, padding:"13px 8px", opacity: hasMeals ? 1 : .5,
            cursor: hasMeals ? "pointer" : "default" }}>
          <ImageIcon size={16} style={{ flexShrink:0 }}/> שיתוף היום
        </button>
        <button onClick={onCopyDay} disabled={!hasMeals}
          style={{ ...softBtn, minWidth:0, padding:"13px 8px", opacity: hasMeals ? 1 : .5,
            cursor: hasMeals ? "pointer" : "default" }}>
          <Share2 size={16} style={{ flexShrink:0 }}/> ניתוח תזונתי
        </button>
      </div>
    </div>
  );
}


// ============================================================
//  INSIGHTS — סיכום שבועי (נתונים מקומיים + שני משפטים ממודל AI)
// ============================================================
function weekStats(start, days, user) {
  const list = Array.from({ length:7 }, (_,i)=>{
    const d = addDays(start, i), k = key(d), day = days[k];
    const t = dayTotals(day), g = goalsForDate(user, k);
    return { d, k, day, t, g, meals:(day?.meals||[]), water: day?.water || 0 };
  });
  const logged = list.filter(x=>x.meals.length>0);
  const n = logged.length || 1;
  const avg = (f)=> logged.reduce((s,x)=>s+f(x),0)/n;
  const inRange = logged.filter(x=> x.g.calories && Math.abs(x.t.calories - x.g.calories) <= x.g.calories*0.1).length;
  const healthDays = logged.filter(x=>x.t.healthN>0);
  const health = healthDays.length ? healthDays.reduce((s,x)=>s+x.t.health,0)/healthDays.length : 0;
  let best = null;
  logged.forEach(x=>x.meals.forEach(m=>{ const h = m.nutrition?.health||0; if (!best || h > (best.nutrition?.health||0)) best = m; }));
  const goal = goalsForDate(user, key(addDays(start,6)));
  const waterGoal = Math.min(MAX_WATER_CUPS, Math.max(1, user.waterCups || DEFAULT_WATER_CUPS));
  return {
    list, logged:logged.length, inRange, health, best, goal, waterGoal,
    cal: avg(x=>x.t.calories), protein: avg(x=>x.t.protein), carbs: avg(x=>x.t.carbs), fat: avg(x=>x.t.fat),
    water: list.reduce((s,x)=>s+x.water,0) / (list.filter(x=>x.water>0 || x.meals.length>0).length || 1),
  };
}

function buildWeekPrompt(start, st, user) {
  const r = (v)=> Math.round(v||0).toLocaleString("he-IL");
  const dayStr = (d)=> `${HE_DAYS[d.getDay()]} ${d.getDate()} ב${HE_MONTHS[d.getMonth()]}`;
  const lines = [];
  lines.push("אתה תזונאי אמפתי. לפניך יומן אכילה של שבוע אחד. החזר אך ורק אובייקט JSON תקין, ללא טקסט נוסף, במבנה:");
  lines.push('{"good": "משפט אחד על מה שעשיתי טוב השבוע", "improve": "משפט אחד על מה כדאי לשפר בשבוע הבא"}');
  lines.push("כללים: עברית, פנייה בלשון נקבה, עד 25 מילים לכל משפט, ספציפי ומבוסס על הנתונים, מעשי ובטון מעודד. ימים בלי תיעוד אינם בהכרח ימי צום — ייתכן שפשוט לא תועדו.");
  lines.push(`היעדים היומיים: ${r(st.goal.calories)} קק״ל, חלבון ${r(st.goal.protein)} ג׳, פחמימות ${r(st.goal.carbs)} ג׳, שומן ${r(st.goal.fat)} ג׳, שתייה ${st.waterGoal} כוסות.`);
  lines.push(`--- השבוע ${dayStr(start)} עד ${dayStr(addDays(start,6))} ---`);
  st.list.forEach(x=>{
    if (!x.meals.length) { lines.push(`${dayStr(x.d)}: לא תועד`); return; }
    const meals = x.meals.map(m=>`${m.name||"ארוחה"} (${mealType(m.type).label}, ${r(m.nutrition?.calories)} קק״ל)`).join("; ");
    lines.push(`${dayStr(x.d)}: ${r(x.t.calories)} קק״ל · חלבון ${r(x.t.protein)} · פחמימות ${r(x.t.carbs)} · שומן ${r(x.t.fat)} ג׳ · מים ${x.water} כוסות · ${meals}`);
  });
  lines.push("--- סוף הנתונים ---");
  return lines.join("\n");
}

function parseInsight(text) {
  const raw = (text||"").trim();
  try {
    const m = raw.match(/\{[\s\S]*\}/);
    const o = JSON.parse(m ? m[0] : raw);
    if (typeof o.good === "string" && typeof o.improve === "string" && o.good.trim() && o.improve.trim())
      return { good:o.good.trim(), improve:o.improve.trim() };
  } catch {}
  const g = raw.match(/["']?good["']?\s*[:=]\s*"([^"]+)"/i), im = raw.match(/["']?improve["']?\s*[:=]\s*"([^"]+)"/i);
  if (g && im) return { good:g[1].trim(), improve:im[1].trim() };
  return null;
}

function StatTile({ label, value, unit, sub }) {
  return (
    <div style={{ border:`1px solid ${T.border}`, borderRadius:24, padding:14, minWidth:0 }}>
      <div style={{ fontSize:12.5, color:T.text2 }}>{label}</div>
      <div style={{ marginTop:6 }}>
        <span style={{ fontFamily:RF, fontSize:26, color:T.ink }}>{value}</span>
        {unit && <span style={{ fontSize:13, color:T.text3, marginRight:4 }}>{unit}</span>}
      </div>
      {sub && <div style={{ fontSize:11.5, color:T.text3, marginTop:2 }}>{sub}</div>}
    </div>
  );
}

function InsightsView({ days, user, aiConfig }) {
  const [offset, setOffset] = useState(1);
  const start = addDays(startOfWeek(new Date()), -7*offset);
  const wk = key(start);
  const st = useMemo(()=> weekStats(start, days, user), [wk, days, user]);
  const [cache, setCache] = useState(()=> loadInsights());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pasted, setPasted] = useState("");
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const insight = cache[wk];
  const hasKey = !!aiConfig?.apiKey?.trim();
  const enough = st.logged >= 3;
  const prompt = buildWeekPrompt(start, st, user);
  const store = (v)=>{ const next = { ...loadInsights(), [wk]: v }; saveInsights(next); setCache(next); };
  const model = MODEL_OPTIONS.find(m=>m.id===aiConfig?.model);

  const run = async ()=>{
    if (!hasKey || loading) return;
    setLoading(true); setError("");
    try {
      const text = await sendToModel(prompt, aiConfig.apiKey, aiConfig.model || DEFAULT_MODEL, aiConfig.effort);
      const r = parseInsight(text);
      if (!r) throw new Error("לא הצלחתי לקרוא את תשובת המודל. נסי שוב או השתמשי בשיטה הידנית.");
      store({ ...r, at:Date.now(), model:model?.label || "" });
    } catch (err) {
      setError(err?.message || "השליחה למודל נכשלה, נסי שוב.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(()=>{ if (hasKey && enough && !cache[wk]) run(); }, [wk, hasKey, enough]);

  const copyPrompt = async ()=>{ const ok = await copyText(prompt); if (ok) { setCopied(true); setTimeout(()=>setCopied(false), 1800); } };
  const extract = ()=>{
    const r = parseInsight(pasted);
    if (!r) { setError("לא הצלחתי לחלץ את התובנות מהטקסט. ודאי שהדבקת את התשובה המלאה."); return; }
    setError(""); setPasted("");
    store({ ...r, at:Date.now(), model:"" });
  };
  const when = (t)=>{ const d = new Date(t); return `${isSameDay(d,new Date()) ? "היום" : `${d.getDate()}.${d.getMonth()+1}`}, ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
  const r0 = (v)=> Math.round(v||0).toLocaleString("he-IL");
  const maxCal = Math.max(st.goal.calories*1.15, ...st.list.map(x=>x.t.calories), 1);

  const showManual = enough && !insight && (!hasKey || !!error);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <NavRow onPrev={()=>setOffset(o=>o+1)} onNext={()=>setOffset(o=>Math.max(1,o-1))}
        sub={offset===1 ? "השבוע הקודם" : `לפני ${offset} שבועות`}
        label={`${start.getDate()}–${addDays(start,6).getDate()} ב${HE_MONTHS[addDays(start,6).getMonth()]}`}/>

      <section style={{ background:T.limeSoft, borderRadius:30, padding:18, display:"flex", flexDirection:"column", gap:12 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8 }}>
          <span style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ width:38, height:38, borderRadius:"50%", background:T.gradPrimary, color:T.lime, display:"flex", alignItems:"center", justifyContent:"center" }}><Sparkles size={18}/></span>
            <span style={{ fontFamily:RF, fontSize:18, color:T.ink }}>סיכום השבוע</span>
          </span>
          {insight?.model && <span style={{ fontSize:11, fontWeight:600, color:T.limeText, background:"rgba(255,255,255,.6)", borderRadius:999, padding:"4px 10px" }}>{insight.model}</span>}
        </div>

        {!enough && (
          <p style={{ margin:0, fontSize:14, lineHeight:1.55, color:T.limeText }}>
            תועדו {st.logged} מתוך 7 ימים בשבוע הזה. מ-3 ימים מתועדים ומעלה אפשר לקבל סיכום חכם — המשיכי לתעד!
          </p>
        )}

        {enough && loading && (
          <div style={{ display:"flex", alignItems:"center", gap:10, background:T.surface, borderRadius:22, padding:16, fontSize:14, color:T.text2 }}>
            <Loader2 size={18} className="spin" color={T.gradPrimary}/> מנתחת את השבוע…
          </div>
        )}

        {insight && !loading && (
          <>
            {[["good", "מה עשית טוב", Check, T.good, T.gradPrimary], ["improve", "מה אפשר לשפר השבוע", Target, T.carbsL, T.carbsT]].map(([k,l,Ic,bg,col])=>(
              <div key={k} style={{ background:T.surface, borderRadius:22, padding:14, display:"flex", gap:10 }}>
                <span style={{ width:30, height:30, borderRadius:"50%", background:bg, color:col, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><Ic size={16} strokeWidth={2.4}/></span>
                <span style={{ minWidth:0 }}>
                  <span style={{ display:"block", fontSize:13, fontWeight:700, color:col }}>{l}</span>
                  <span style={{ display:"block", fontSize:14, lineHeight:1.55, marginTop:3, color:T.ink }}>{insight[k]}</span>
                </span>
              </div>
            ))}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, fontSize:12, color:T.limeText }}>
              <span>עודכן {when(insight.at)}</span>
              {hasKey && <button onClick={run} style={{ ...pill, background:"rgba(255,255,255,.75)", color:T.gradPrimary }}><RefreshCw size={14}/> ניתוח מחדש</button>}
            </div>
          </>
        )}

        {error && <p style={{ margin:0, fontSize:12.5, color:T.fatT, background:T.fatL, borderRadius:14, padding:"9px 12px" }}>{error}</p>}

        {showManual && (
          <>
            {!hasKey && (
              <p style={{ margin:0, fontSize:13.5, lineHeight:1.55, color:T.limeText }}>
                אין מפתח API מחובר — העתיקי את הבקשה למנוע AI חיצוני והדביקי כאן את התשובה. אפשר להוסיף מפתח בעמוד הפרופיל.
              </p>
            )}
            <div style={{ background:T.surface, borderRadius:24, padding:14 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}><span style={stepChip}>1</span><span style={{ fontSize:14, fontWeight:600, color:T.ink }}>העתקת הבקשה</span></div>
              <button onClick={copyPrompt} style={{ ...primaryBtn, width:"100%", ...(copied ? { background:T.good, color:T.gradPrimary, boxShadow:"none" } : {}) }}>
                {copied ? <><Check size={18}/> הועתק ללוח</> : <><Copy size={18}/> העתקת הבקשה</>}
              </button>
              <button onClick={()=>setShowPrompt(v=>!v)} style={{ ...linkBtn, display:"block", margin:"10px auto 0", fontSize:12.5, color:T.text2, textDecoration:"underline" }}>
                {showPrompt ? "הסתרת נוסח הבקשה" : "הצגת נוסח הבקשה"}
              </button>
              {showPrompt && <textarea readOnly value={prompt} style={{ ...input, height:110, resize:"none", fontSize:12, lineHeight:1.55, marginTop:8 }}/>}
              <div style={{ display:"flex", alignItems:"center", gap:8, margin:"14px 0 8px" }}><span style={stepChip}>2</span><span style={{ fontSize:14, fontWeight:600, color:T.ink }}>הדבקת התשובה</span></div>
              <textarea value={pasted} onChange={e=>setPasted(e.target.value)} placeholder="הדביקי כאן את תשובת המנוע…"
                aria-label="תשובת המנוע" style={{ ...input, height:80, resize:"none", fontSize:13, borderRadius:20 }}/>
              <button onClick={extract} disabled={!pasted.trim()}
                style={{ ...primaryBtn, width:"100%", marginTop:10, opacity:pasted.trim()?1:.45, cursor:pasted.trim()?"pointer":"not-allowed" }}>
                <Sparkles size={16}/> הצגת התובנות
              </button>
            </div>
          </>
        )}
      </section>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(2, minmax(0, 1fr))", gap:10 }}>
        <StatTile label="ממוצע יומי" value={st.logged ? r0(st.cal) : "—"} unit="קק״ל" sub={`מתוך יעד ${r0(st.goal.calories)}`}/>
        <StatTile label="ימים מתועדים" value={`${st.logged}/7`} unit="ימים"/>
        <StatTile label="ימים ביעד" value={st.inRange} unit="ימים" sub="בטווח ±10% מהיעד"/>
        <StatTile label="דירוג בריאות ממוצע" value={st.health ? st.health.toFixed(1) : "—"} unit="★" sub="מתוך 5"/>
      </div>

      <section style={{ ...card2 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
          <span style={{ fontFamily:RF, fontSize:16, color:T.ink }}>קלוריות לפי יום</span>
          <span style={{ display:"flex", alignItems:"center", gap:6, fontSize:11.5, color:T.text3 }}><span style={{ width:16, borderTop:`2px dashed ${T.gradPrimary}` }}/>יעד {r0(st.goal.calories)}</span>
        </div>
        <div style={{ position:"relative", height:150, display:"flex", alignItems:"flex-end", gap:8, padding:"0 4px" }}>
          <div aria-hidden="true" style={{ position:"absolute", left:0, right:0, bottom:150*st.goal.calories/maxCal, borderTop:`2px dashed ${T.gradPrimary}`, opacity:.5 }}/>
          {st.list.map(x=>{
            const inR = x.g.calories && Math.abs(x.t.calories - x.g.calories) <= x.g.calories*0.1;
            const over = x.g.calories && x.t.calories > x.g.calories*1.1;
            const h = x.meals.length ? Math.max(150*x.t.calories/maxCal, 6) : 6;
            return (
              <div key={x.k} title={`${r0(x.t.calories)} קק״ל`} style={{ flex:1, display:"flex", justifyContent:"center" }}>
                <div style={{ width:"100%", maxWidth:30, height:h, borderRadius:"10px 10px 6px 6px",
                  background: !x.meals.length ? T.soft : inR ? T.gradPrimary : over ? T.over : T.lime }}/>
              </div>
            );
          })}
        </div>
        <div style={{ display:"flex", gap:8, padding:"6px 4px 0" }}>
          {st.list.map(x=><span key={x.k} style={{ flex:1, textAlign:"center", fontSize:12, color:T.text3 }}>{HE_DAYS_SHORT[x.d.getDay()]}</span>)}
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:14, marginTop:10, fontSize:11.5, color:T.text2 }}>
          {[[T.gradPrimary,"ביעד"],[T.lime,"מתחת ליעד"],[T.over,"מעל היעד"]].map(([c,l])=>(
            <span key={l} style={{ display:"flex", alignItems:"center", gap:5 }}><span style={{ width:10, height:10, borderRadius:3, background:c }}/>{l}</span>
          ))}
        </div>
      </section>

      <section style={{ ...card2, display:"flex", flexDirection:"column", gap:12 }}>
        <span style={{ fontFamily:RF, fontSize:16, color:T.ink }}>ממוצע מאקרו יומי</span>
        {[["חלבון", st.protein, st.goal.protein, T.protein, T.proteinL], ["פחמימות", st.carbs, st.goal.carbs, T.carbs, T.carbsL], ["שומן", st.fat, st.goal.fat, T.fat, T.fatL]].map(([l,v,g,c,tint])=>(
          <div key={l}>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:5, color:T.ink }}>
              <span style={{ fontWeight:600 }}>{l}</span>
              <span style={{ color:T.text2 }}><span style={{ fontFamily:RF, color:T.ink }}>{st.logged ? r0(v) : "—"}</span> / {r0(g)} ג׳</span>
            </div>
            <div style={{ height:8, borderRadius:9, background:tint, overflow:"hidden" }}>
              <div style={{ width:`${g ? Math.min(v/g,1)*100 : 0}%`, height:"100%", borderRadius:9, background:c }}/>
            </div>
          </div>
        ))}
      </section>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(2, minmax(0, 1fr))", gap:10 }}>
        <div style={{ background:T.waterCard, borderRadius:24, padding:14 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:12.5, fontWeight:600, color:T.waterText }}><Droplet size={15}/> שתייה ממוצעת</div>
          <div style={{ marginTop:6, color:T.waterText }}><span style={{ fontFamily:RF, fontSize:24 }}>{st.water.toFixed(1)}</span><span style={{ fontSize:12 }}> / {st.waterGoal} כוסות</span></div>
        </div>
        <div style={{ border:`1px solid ${T.border}`, borderRadius:24, padding:14, minWidth:0 }}>
          <div style={{ fontSize:12.5, color:T.text2 }}>הארוחה הבריאה ביותר</div>
          {st.best ? (
            <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:6 }}>
              <span style={{ fontSize:22 }}>{st.best.emoji || mealType(st.best.type).emoji}</span>
              <span style={{ fontSize:13.5, fontWeight:600, lineHeight:1.3, color:T.ink, overflowWrap:"anywhere" }}>{st.best.name}</span>
            </div>
          ) : <div style={{ marginTop:6, fontSize:13, color:T.text3 }}>—</div>}
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  CALENDAR VIEW (week / month)
// ============================================================
function CalendarView({ days, user, onPick, onShareWeek, aiConfig }) {
  const [mode, setMode] = useState(()=> readUI().calMode || "week");
  const [anchor, setAnchor] = useState(new Date());
  const [sharing, setSharing] = useState(false);
  const pick = (m)=>{ setMode(m); writeUI({ calMode:m }); };

  return (
    <div style={{ padding:"14px 18px 120px" }}>
      <h2 style={{ fontFamily:RF, fontSize:26, fontWeight:400, color:T.ink, margin:"6px 0 14px" }}>לוח שנה</h2>
      <div role="tablist" style={{ display:"grid", gridTemplateColumns:"repeat(3, minmax(0, 1fr))", gap:4,
        background:T.soft, borderRadius:999, padding:4, marginBottom:16 }}>
        {[["week","שבועי"],["month","חודשי"],["insights","תובנות"]].map(([m,l])=>(
          <button key={m} role="tab" aria-selected={mode===m} onClick={()=>pick(m)}
            style={{ border:"none", borderRadius:999, padding:"10px 4px", fontSize:14, cursor:"pointer",
              fontWeight: mode===m ? 600 : 500, background: mode===m ? T.gradPrimary : "transparent",
              color: mode===m ? "#fff" : T.text2 }}>{l}</button>
        ))}
      </div>
      {mode==="week" && <WeekGrid anchor={anchor} setAnchor={setAnchor} days={days} user={user} onPick={onPick}/>}
      {mode==="month" && <MonthGrid anchor={anchor} setAnchor={setAnchor} days={days} user={user} onPick={onPick}/>}
      {mode==="insights" && <InsightsView days={days} user={user} aiConfig={aiConfig}/>}
      {mode==="week" && <button disabled={sharing} onClick={async ()=>{
        setSharing(true);
        try { await onShareWeek(anchor); } finally { setSharing(false); }
      }} style={{ ...softBtn, width:"100%", marginTop:16, background:T.limeSoft, color:T.ink, opacity:sharing?.6:1 }}>
        {sharing ? <Loader2 size={16} className="spin"/> : <ImageIcon size={16}/>}
        {sharing ? "מכינה תמונה…" : "שיתוף השבוע"}
      </button>}
    </div>
  );
}

function WeekGrid({ anchor, setAnchor, days, user, onPick }) {
  const start = startOfWeek(anchor);
  const week = Array.from({length:7},(_,i)=>addDays(start,i));
  return (
    <div>
      <NavRow onPrev={()=>setAnchor(addDays(anchor,-7))} onNext={()=>setAnchor(addDays(anchor,7))}
        label={`${start.getDate()}–${addDays(start,6).getDate()} ב${HE_MONTHS[start.getMonth()]}`}/>
      <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:14 }}>
        {week.map(d=>{
          const day = days[key(d)]; const t = dayTotals(day);
          const g = goalsForDate(user, key(d));
          const pct = g.calories ? Math.min(t.calories/g.calories,1) : 0;
          const has = (day?.meals||[]).length>0;
          const emojis = (day?.meals||[]).slice(0,5).map(m=>m.emoji||mealType(m.type).emoji).join(" ");
          return (
            <button key={key(d)} onClick={()=>onPick(d)} style={weekRow}>
              <span style={{ width:46, height:46, borderRadius:"50%", flexShrink:0, background: has ? T.limeSoft : T.soft,
                display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
                <span style={{ fontSize:9.5, color:T.limeText, lineHeight:1.15 }}>{HE_DAYS[d.getDay()]}</span>
                <span style={{ fontFamily:RF, fontSize:16, color:T.ink, lineHeight:1.15 }}>{d.getDate()}</span>
              </span>
              <span style={{ flex:1, minWidth:0, display:"flex", flexDirection:"column", gap:7, textAlign:"right" }}>
                <span style={{ fontSize:16, lineHeight:1, minHeight:16 }}>{emojis || <span style={{ color:T.text3, fontSize:13 }}>אין ארוחות</span>}</span>
                <span style={{ height:6, background:T.soft, borderRadius:9, overflow:"hidden" }}>
                  <span style={{ display:"block", width:`${pct*100}%`, height:6, borderRadius:9, background:T.gradPrimary }}/>
                </span>
              </span>
              <span style={{ textAlign:"left", width:58, flexShrink:0 }}>
                <span style={{ display:"block", fontFamily:RF, fontSize:15, color:T.ink }}>{Math.round(t.calories).toLocaleString("he-IL")}</span>
                <span style={{ display:"block", fontSize:11, color:T.text3 }}>/ {g.calories.toLocaleString("he-IL")}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MonthGrid({ anchor, setAnchor, days, user, onPick }) {
  const y=anchor.getFullYear(), mo=anchor.getMonth();
  const first=new Date(y,mo,1), startPad=first.getDay();
  const total=new Date(y,mo+1,0).getDate();
  const cells=[...Array(startPad).fill(null), ...Array.from({length:total},(_,i)=>new Date(y,mo,i+1))];
  return (
    <div>
      <NavRow onPrev={()=>setAnchor(new Date(y,mo-1,1))} onNext={()=>setAnchor(new Date(y,mo+1,1))}
        label={`${HE_MONTHS[mo]} ${y}`}/>
      <div style={{ border:`1px solid ${T.border}`, borderRadius:28, padding:"14px 10px", marginTop:14 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7, minmax(0, 1fr))", gap:5 }}>
          {HE_DAYS_SHORT.map(d=><div key={d} style={{ textAlign:"center", fontSize:11, fontWeight:600, color:T.text3, paddingBottom:4 }}>{d.replace("׳","")}</div>)}
          {cells.map((d,i)=>{
            if(!d) return <div key={i}/>;
            const day=days[key(d)]; const t=dayTotals(day);
            const g=goalsForDate(user,key(d));
            const pct=g.calories?Math.min(t.calories/g.calories,1):0;
            const has=(day?.meals||[]).length>0;
            const isToday=isSameDay(d,new Date());
            const bg = isToday ? T.gradPrimary : (has ? T.limeTrack : T.surface);
            const col = isToday ? "#fff" : T.ink;
            return (
              <button key={key(d)} onClick={()=>onPick(d)} style={{ ...monthCell, background:bg }}>
                <span style={{ fontFamily:RF, fontSize:13, color:col }}>{d.getDate()}</span>
                {has ? (
                  <span style={{ width:24, height:24, borderRadius:"50%", marginTop:3,
                    background:`conic-gradient(${isToday ? "#fff" : T.gradPrimary} ${pct*360}deg, ${isToday ? "rgba(255,255,255,.25)" : T.limeSoft} 0deg)`,
                    display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <span style={{ width:16, height:16, borderRadius:"50%", background:bg,
                      fontSize:9, fontWeight:600, display:"flex", alignItems:"center", justifyContent:"center", color:col }}>
                      {(day.meals||[]).length}
                    </span>
                  </span>
                ) : <span style={{ height:24, marginTop:3 }}/>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function NavRow({ onPrev, onNext, label, sub }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
      <button onClick={onPrev} aria-label="הקודם" style={{ ...circleBtn(T.soft), width:44, height:44 }}><ChevronRight size={20} color={T.text2}/></button>
      <span style={{ textAlign:"center" }}>
        {sub && <span style={{ display:"block", fontSize:12, color:T.text3 }}>{sub}</span>}
        <span style={{ display:"block", fontFamily:RF, fontSize:18, color:T.ink }}>{label}</span>
      </span>
      <button onClick={onNext} aria-label="הבא" style={{ ...circleBtn(T.soft), width:44, height:44 }}><ChevronLeft size={20} color={T.text2}/></button>
    </div>
  );
}

// ============================================================
//  LIBRARY VIEW
// ============================================================
function LibraryView({ savedMeals, onQuickAdd, onEdit, onDelete, onView }) {
  return (
    <div style={{ padding:"14px 18px 120px" }}>
      <h2 style={{ fontFamily:RF, fontSize:26, fontWeight:400, color:T.ink, margin:"6px 0 6px" }}>ספריית ארוחות</h2>
      <p style={{ fontSize:14, lineHeight:1.55, color:T.text2, margin:"0 0 18px" }}>ארוחות חוזרות — הוספה ליום בלחיצה אחת, בלי חישוב מחדש. לחצו על ארוחה לפרטים וערכים מלאים.</p>
      {savedMeals.length===0 && (
        <div style={{ ...emptyState, cursor:"default", flexDirection:"column", gap:6, padding:"28px 16px" }}>
          <BookOpen size={26}/><span>אין עדיין ארוחות שמורות. שמרי ארוחה מזרימת ההוספה.</span>
        </div>
      )}
      {savedMeals.map(sm=>(
        <div key={sm.id} onClick={()=>onView(sm)} role="button" tabIndex={0}
          onKeyDown={(e)=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); onView(sm); } }}
          style={{ background:T.surface, borderRadius:24, padding:"10px 12px", border:`1px solid ${T.border}`, cursor:"pointer",
          display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <div style={{ fontSize:34, lineHeight:1, flexShrink:0 }}>{sm.emoji||"🍽️"}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <p title={sm.name} style={{ margin:0, fontFamily:RF, fontSize:15.5, color:T.ink,
              lineHeight:1.3, overflowWrap:"anywhere" }}>{sm.name}</p>
            <p style={{ margin:"3px 0 0", fontSize:12, color:T.text3,
              whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
              {Math.round(sm.nutrition?.calories||0)} קק״ל · {MEAL_TYPES[sm.type]?.label}
            </p>
            {sm.source==="manual" && !isTipChecked(sm) && (
              <span style={{ display:"inline-block", marginTop:4, fontSize:10.5, fontWeight:500,
                color:T.carbs, background:T.carbsL, borderRadius:999, padding:"2px 8px" }}>לא נבדק על ידי מודל</span>
            )}
          </div>
          <button onClick={(e)=>{ e.stopPropagation(); onQuickAdd(sm); }} style={{ ...pill, padding:"8px 12px", flexShrink:0, background:T.gradPrimary, color:"#fff" }}><Plus size={14} strokeWidth={2.4}/> הוספה</button>
          <div style={{ display:"flex", flexDirection:"column", gap:4, flexShrink:0 }}>
            <button onClick={(e)=>{ e.stopPropagation(); onEdit(sm); }} aria-label="עריכה" style={{ ...circleBtn(T.soft), width:32, height:32 }}><Pencil size={14} color={T.text2}/></button>
            <button onClick={(e)=>{ e.stopPropagation(); onDelete(sm.id); }} aria-label="מחיקה" style={{ ...circleBtn(T.soft), width:32, height:32 }}><Trash2 size={14} color={T.text2}/></button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
//  PROFILE VIEW
// ============================================================
// ============================================================
//  SEGMENTED — בורר קומפקטי בין שתי אפשרויות
// ============================================================
function Segmented({ options, value, onChange }) {
  return (
    <div style={{ display:"flex", background:T.pillBg, borderRadius:999, padding:4, gap:4 }}>
      {options.map(([v, lead, label])=>(
        <button key={v} onClick={()=>onChange(v)}
          style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:6,
            border:"none", borderRadius:999, padding:"9px 6px", fontSize:13, fontWeight: value===v ? 600 : 500, cursor:"pointer",
            background: value===v ? T.gradPrimary : "transparent",
            color: value===v ? "#fff" : T.text2 }}>
          {lead && <span style={{ fontSize:15, display:"inline-flex" }}>{lead}</span>}
          {label}
        </button>
      ))}
    </div>
  );
}

// כרטיס מתקפל — כותרת קומפקטית עם סיכום, ובלחיצה נפתח לעריכה (טוגל עצמאי לכל כרטיס)
function Section({ title, summary, summaryColor, badge, children, hero, lead }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: hero ? T.limeSoft : T.surface, borderRadius:26, padding:16, border: hero ? "none" : `1px solid ${T.border}`, marginBottom:12 }}>
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open}
        style={{ width:"100%", display:"flex", alignItems:"center", gap:10, background:"none",
          border:"none", padding:0, cursor:"pointer", textAlign:"right" }}>
        {lead}
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontFamily:RF, fontSize:16.5, color:T.ink }}>{title}</div>
          {summary && (
            <div style={{ fontSize:12.5, color:summaryColor||(hero ? T.limeText : T.text3), marginTop:2,
              whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{summary}</div>
          )}
        </div>
        {badge}
        <ChevronLeft size={18} color={T.text3}
          style={{ flexShrink:0, transform: open ? "rotate(-90deg)" : "none", transition:"transform .2s" }}/>
      </button>
      {open && <div style={{ marginTop:14 }}>{children}</div>}
    </div>
  );
}

function ProfileView({ user, setUser, onSetGoal, themeMode, onSetTheme, onExport, onExportWithKey, onImport, onReset, aiConfig, onSaveAIConfig }) {
  const fileRef = useRef();
  // היעד הנוכחי (של היום) — מהציר, עם נפילה לשדות הישנים
  const curGoals = goalsForDate(user, key(new Date()));
  const waterCups = Math.min(MAX_WATER_CUPS, Math.max(1, user.waterCups || DEFAULT_WATER_CUPS));
  // טיוטה מקומית ליעדים — נשמרת רק אחרי אישור
  const [draft, setDraft] = useState(curGoals);
  const [confirmGoals, setConfirmGoals] = useState(false);
  const goalChanged = draft.calories!==curGoals.calories || draft.protein!==curGoals.protein
    || draft.carbs!==curGoals.carbs || draft.fat!==curGoals.fat;
  useEffect(()=>{ setDraft(curGoals); },[curGoals.calories, curGoals.protein, curGoals.carbs, curGoals.fat]);
  // נעילת גלילת הרקע כשדיאלוג האישור פתוח
  useEffect(()=>{
    if (!confirmGoals) return;
    document.body.style.overflow = "hidden";
    return ()=>{ document.body.style.overflow = ""; };
  },[confirmGoals]);
  const [aiKey, setAiKey] = useState(aiConfig?.apiKey || "");
  const [aiModel, setAiModel] = useState(
    aiConfig?.model && MODEL_IDS.includes(aiConfig.model) ? aiConfig.model : DEFAULT_MODEL
  );
  const [aiEffort, setAiEffort] = useState(
    aiConfig?.effort && EFFORT_IDS.includes(aiConfig.effort) ? aiConfig.effort : DEFAULT_EFFORT
  );
  const [aiSaved, setAiSaved] = useState(false);

  // התאמת מודל אוטומטית כשסוג המפתח לא תואם לספק של המודל הנבחר
  useEffect(()=>{
    const k = aiKey.trim();
    const cur = MODEL_OPTIONS.find(m=>m.id===aiModel);
    if (!cur) return;
    if (/^sk-or-/i.test(k) && cur.provider !== "OpenRouter") {
      setAiModel(MODEL_OPTIONS.find(m=>m.provider==="OpenRouter").id);
    } else if (/^AIza/i.test(k) && cur.provider === "OpenRouter") {
      setAiModel(MODEL_OPTIONS.find(m=>m.provider==="Gemini").id);
    }
  },[aiKey]);

  const saveAI = ()=>{
    onSaveAIConfig({ apiKey: aiKey.trim(), model: aiModel, effort: aiEffort });
    setAiSaved(true); setTimeout(()=>setAiSaved(false), 1600);
  };

  const [updateBusy, setUpdateBusy] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const reloadLatest = async ()=>{
    if (updateBusy) return;
    setUpdateBusy(true);
    setUpdateMessage("בודקת אם יש גרסה חדשה…");
    const controller = new AbortController();
    const timeout = window.setTimeout(()=>controller.abort(), 8000);
    try {
      const checkURL = new URL("./version.json", window.location.href);
      checkURL.searchParams.set("t", Date.now());
      const response = await fetch(checkURL, { cache:"no-store", signal:controller.signal });
      if (!response.ok) throw new Error("version");
      const { version } = await response.json();
      if (typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error("version");
      if (version === `${APP_VERSION}.0`) {
        setUpdateMessage("האפליקציה כבר מעודכנת לגרסה האחרונה");
        return;
      }
      setUpdateMessage("נמצאה גרסה חדשה, טוענת…");
      const url = new URL(window.location.href);
      url.searchParams.set("v", version);
      window.location.replace(url.toString());
    } catch {
      setUpdateMessage("לא ניתן לבדוק עדכונים כרגע. בדקי את החיבור ונסי שוב.");
    } finally {
      window.clearTimeout(timeout);
      setUpdateBusy(false);
    }
  };

  const paletteLabel = (PALETTE_LABELS.find(([v])=>v===(user.palette||"green"))||[])[1] || "ירוק וכתום";
  const chartLabel = user.chartStyle==="bars" ? "פסים" : "גלגל";
  const ingredientLabel = user.ingredientMode==="text" ? "טקסט חופשי" : "רשימת רכיבים";
  const themeLabel = (THEME_OPTIONS.find(([v])=>v===themeMode)||[])[2] || "מערכת";
  const curModel = MODEL_OPTIONS.find(m=>m.id===aiModel) || {};
  const aiReady = !!aiKey.trim();

  return (
    <div style={{ padding:"14px 18px 120px" }}>
      <h2 style={{ fontFamily:RF, fontSize:26, fontWeight:400, color:T.ink, margin:"6px 0 14px" }}>הפרופיל שלי</h2>

      <Section hero
        lead={<span style={{ width:48, height:48, borderRadius:"50%", background:T.surface, fontSize:26, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{user.character==="chef_m" ? "👨‍🍳" : "👩‍🍳"}</span>}
        title="הפרטים והיעדים"
        summary={`${user.name||"ללא שם"} · ${draft.calories} קק״ל · ${draft.protein}/${draft.carbs}/${draft.fat} ג׳`}
        badge={goalChanged ? (
          <span style={{ fontSize:11, fontWeight:600, color:T.carbs, background:T.carbsL,
            borderRadius:999, padding:"3px 9px", flexShrink:0 }}>לא נשמר</span>
        ) : null}>
        <label style={lbl}>שם</label>
        <input style={input} value={user.name} onChange={e=>setUser({ ...user, name:e.target.value })}/>
        <label style={{ ...lbl, marginTop:14 }}>יעד קלורי יומי</label>
        <input style={input} inputMode="numeric" value={draft.calories}
          onChange={e=>setDraft(d=>({ ...d, calories:parseInt(e.target.value)||0 }))}/>
        <label style={{ ...lbl, marginTop:14 }}>יעדי מאקרו יומיים (גרם)</label>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
          <MacroGoalInput color={T.proteinT} label="חלבון" value={draft.protein} onChange={v=>setDraft(d=>({ ...d, protein:v }))}/>
          <MacroGoalInput color={T.carbsT} label="פחמימות" value={draft.carbs} onChange={v=>setDraft(d=>({ ...d, carbs:v }))}/>
          <MacroGoalInput color={T.fatT} label="שומן" value={draft.fat} onChange={v=>setDraft(d=>({ ...d, fat:v }))}/>
        </div>
        {goalChanged && (
          <button onClick={()=>setConfirmGoals(true)} style={{ ...primaryBtn, width:"100%", marginTop:12 }}>
            <Save size={16}/> שמירת היעדים
          </button>
        )}
        <p style={{ margin:"10px 0 0", fontSize:11, color:T.text3 }}>
          {goalChanged
            ? "יש שינויים שלא נשמרו — יידרש אישור."
            : "שינוי היעד יחול מהיום והלאה בלבד, לאחר אישור. ימים קודמים שומרים על היעד שהיה בתוקף אז."}
        </p>
      </Section>

      <Section
        title="העדפות"
        summary={`${paletteLabel} · ${chartLabel} · ${ingredientLabel} · ${themeLabel} · ${waterCups} כוסות`}>
        <label style={{ ...lbl, marginBottom:6 }}>תצוגת סיכום יומי</label>
        <Segmented options={[["ring","🍩","גלגל"],["bars","📊","פסים"]]}
          value={user.chartStyle||"ring"} onChange={v=>setUser({ ...user, chartStyle:v })}/>

        <label style={{ ...lbl, marginTop:14, marginBottom:6 }}>ברירת מחדל להזנת רכיבים</label>
        <Segmented options={[["list","📋","רשימת רכיבים"],["text","✍️","טקסט חופשי"]]}
          value={user.ingredientMode||"list"} onChange={v=>setUser({ ...user, ingredientMode:v })}/>

        <label style={{ ...lbl, marginTop:14, marginBottom:6 }}>ערכת צבעים</label>
        <Segmented
          options={PALETTE_LABELS.map(([v,l])=>[v,
            <span key={v} style={{ width:16, height:16, borderRadius:999, background:PALETTES[v].gradPrimary, display:"inline-block" }}/>, l])}
          value={user.palette||"green"} onChange={v=>setUser({ ...user, palette:v })}/>

        <label style={{ ...lbl, marginTop:14, marginBottom:6 }}>מצב תצוגה</label>
        <Segmented options={THEME_OPTIONS} value={themeMode} onChange={onSetTheme}/>

        <label style={{ ...lbl, marginTop:16, marginBottom:6 }}>כוסות מים ביום</label>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <button type="button" aria-label="הפחתת כוס מים"
            onClick={()=>setUser({ ...user, waterCups: Math.max(1, waterCups-1) })}
            style={{ width:44, height:44, borderRadius:"50%", border:"none", background:T.waterCard, color:T.waterText,
              fontSize:22, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>−</button>
          <div style={{ flex:1, textAlign:"center" }}>
            <span style={{ fontSize:20, fontWeight:700, color:T.ink }}>{waterCups}</span>
            <span style={{ fontSize:13, color:T.text2 }}> כוסות</span>
            <p style={{ margin:"2px 0 0", fontSize:11, color:T.text3 }}>
              כוס = 200 מ״ל · {(waterCups*CUP_ML).toLocaleString("he-IL")} מ״ל ביום
            </p>
          </div>
          <button type="button" aria-label="הוספת כוס מים"
            onClick={()=>setUser({ ...user, waterCups: Math.min(MAX_WATER_CUPS, waterCups+1) })}
            style={{ width:44, height:44, borderRadius:"50%", border:"none", background:T.waterCard, color:T.waterText,
              fontSize:22, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>+</button>
        </div>
      </Section>

      <Section
        title="חיבור למנוע AI"
        summary={aiReady ? `${curModel.label||aiModel} · ${curModel.provider||""}` : "לא מוגדר — הוסיפו מפתח API"}
        summaryColor={aiReady ? undefined : T.carbs}>
        <p style={{ margin:"0 0 12px", fontSize:12, color:T.text3 }}>
          כדי לשלוח את הפרומפט ישירות מהאפליקציה למנוע ה-AI.
        </p>
        <label style={lbl}>מפתח API</label>
        <input style={input} type="password" value={aiKey}
          onChange={e=>setAiKey(e.target.value)}
          placeholder="AIza… (Gemini) או sk-or-… (OpenRouter)" autoComplete="off"/>
        <p style={{ margin:"6px 0 0", fontSize:11, color:T.text3 }}>
          תומך במפתח של Google Gemini ובמפתח של OpenRouter.
        </p>

        <label style={{ ...lbl, marginTop:12 }}>מודל</label>
        <select style={input} value={aiModel} onChange={e=>setAiModel(e.target.value)}>
          {MODEL_OPTIONS.map(m=>(
            <option key={m.id} value={m.id}>{m.label} · {m.provider}</option>
          ))}
        </select>
        {modelHasEffort(aiModel) ? (
          <>
            <label style={{ ...lbl, marginTop:12, marginBottom:6 }}>מאמץ חשיבה</label>
            <Segmented options={EFFORT_OPTIONS} value={aiEffort} onChange={setAiEffort}/>
            <p style={{ margin:"6px 0 0", fontSize:11, color:T.text3 }}>
              כמה מאמץ ישקיע המודל בחשיבה לפני המענה — גבוה מדויק יותר, נמוך מהיר יותר.
            </p>
          </>
        ) : (
          <p style={{ margin:"6px 0 0", fontSize:11, color:T.text3 }}>
            רשימת המודלים קבועה מראש — לא צריך לטעון אותה.
          </p>
        )}
        <button onClick={saveAI} disabled={!aiKey.trim()}
          style={{ ...primaryBtn, width:"100%", marginTop:14, opacity:aiKey.trim()?1:.45,
            cursor:aiKey.trim()?"pointer":"not-allowed" }}>
          {aiSaved ? <><Check size={16}/> נשמר</> : <><Save size={16}/> שמירת הגדרות</>}
        </button>
        <p style={{ margin:"10px 0 0", fontSize:11, color:T.text3 }}>
          המפתח נשמר מקומית במכשיר בלבד, ואינו חלק מגיבוי הנתונים.
        </p>
      </Section>

      <Section title="גיבוי הנתונים" summary="ייצוא · ייבוא · ייצוא עם מפתח">
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={onExport} style={{ ...softBtn, flex:1 }}><Download size={16}/> ייצוא לקובץ</button>
          <button onClick={()=>fileRef.current?.click()} style={{ ...ghostBtn, flex:1 }}><Upload size={16}/> ייבוא</button>
          <input ref={fileRef} type="file" accept="application/json" style={{ display:"none" }}
            onChange={e=>{ const f=e.target.files?.[0]; if(f) onImport(f); e.target.value=""; }}/>
        </div>
        <p style={{ margin:"12px 0 0", fontSize:12, color:T.text3 }}>
          הנתונים נשמרים מקומית במכשיר. ייצוא מאפשר גיבוי והעברה בין מכשירים.
        </p>

        <button onClick={onExportWithKey} style={{ ...ghostBtn, width:"100%", marginTop:10 }}>
          <KeyRound size={16}/> ייצוא עם מפתח API
        </button>
        <p style={{ margin:"8px 0 0", fontSize:11, color:T.text3 }}>
          כולל את מפתח ה-API והגדרות המודל (כולל מאמץ החשיבה) — לשמירה או העברה למכשיר אחר. ייבוא של קובץ כזה יחזיר גם את ההגדרות. שימרו את הקובץ במקום מאובטח.
        </p>
      </Section>

      <button onClick={onReset} style={{ ...linkBtn, marginTop:20, color:T.fatT }}>איפוס כל הנתונים</button>

      <button onClick={reloadLatest} disabled={updateBusy}
        style={{ ...softBtn, width:"100%", marginTop:18, opacity:updateBusy?.65:1 }}>
        <RefreshCw size={16} className={updateBusy ? "spin" : undefined}/> {updateBusy ? "בודקת עדכונים…" : "עדכון גרסה"}
      </button>
      <p role="status" style={{ margin:"8px 0 0", fontSize:11, color:T.text3, textAlign:"center" }}>
        {updateMessage || "בודקת עדכונים וטוענת מחדש רק כשיש גרסה חדשה."}
      </p>

      <p style={{ margin:"24px 0 0", fontSize:12, color:T.text3, textAlign:"center" }}>
        בְּתֵאָבוֹן · גרסה {APP_VERSION}
      </p>

      {confirmGoals && (
        <ConfirmDialog
          title="לעדכן את היעדים?"
          message="היעד החדש יחול מהיום והלאה בלבד. בימים שכבר תועדו תישמר התצוגה לפי היעד שהיה בתוקף אז."
          confirmLabel="עדכון"
          cancelLabel="ביטול"
          danger={false}
          onConfirm={()=>{ onSetGoal(draft); setConfirmGoals(false); }}
          onCancel={()=>setConfirmGoals(false)}/>
      )}
    </div>
  );
}

// ============================================================
//  ONBOARDING
// ============================================================
function Onboarding({ onDone }) {
  const [name, setName] = useState("");
  const [character, setChar] = useState("chef_f");
  const [goal, setGoal] = useState(1800);
  const [gp, setGp] = useState(120);
  const [gc, setGc] = useState(200);
  const [gf, setGf] = useState(60);
  return (
    <div style={{ minHeight:"100dvh", background:T.page, display:"flex", flexDirection:"column", paddingBottom:28 }}>
      <div style={{ background:T.limeSoft, borderRadius:"0 0 40px 40px", padding:"56px 24px 30px", position:"relative", overflow:"hidden" }}>
        <div aria-hidden="true" style={{ position:"absolute", width:180, height:180, borderRadius:"50%", background:"#fff", opacity:.3, top:-60, left:-50 }}/>
        <p style={{ fontSize:15, color:T.limeText, margin:0, position:"relative" }}>ברוכים הבאים ל־</p>
        <h1 style={{ fontFamily:RF, fontSize:46, fontWeight:400, color:T.gradPrimary, margin:"4px 0 10px", position:"relative" }}>בְּתֵאָבוֹן</h1>
        <p style={{ fontSize:16, lineHeight:1.5, color:T.limeText, margin:0, maxWidth:320, position:"relative" }}>
          יומן הארוחות שמחשב עבורך — פשוט כותבים מה אכלתם.
        </p>
      </div>
      <div style={{ padding:"20px 20px 0", color:T.ink }}>
        <label style={lbl}>איך לקרוא לך?</label>
        <input style={input} value={name} onChange={e=>setName(e.target.value)} placeholder="השם שלך"/>
        <label style={{ ...lbl, marginTop:16 }}>בחרי דמות מלווה</label>
        <div style={{ display:"flex", gap:10 }}>
          {[["chef_m","👨‍🍳","שף"],["chef_f","👩‍🍳","שפית"]].map(([v,e,l])=>(
            <button key={v} onClick={()=>setChar(v)} aria-pressed={character===v}
              style={{ ...typeBtn, flex:1, padding:"14px 8px", borderRadius:24,
                ...(character===v?{ background:T.gradPrimary, color:"#fff", border:"1px solid transparent", fontWeight:600 }:{}) }}>
              <span style={{ fontSize:32, width:52, height:52, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
                background: character===v ? "#fff" : "transparent" }}>{e}</span><span style={{ fontSize:13 }}>{l}</span>
            </button>
          ))}
        </div>
        <label style={{ ...lbl, marginTop:16 }}>יעד קלורי יומי</label>
        <input style={input} inputMode="numeric" value={goal} onChange={e=>setGoal(parseInt(e.target.value)||0)}/>
        <label style={{ ...lbl, marginTop:16 }}>יעדי מאקרו יומיים (גרם)</label>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
          <MacroGoalInput color={T.proteinT} label="חלבון" value={gp} onChange={setGp}/>
          <MacroGoalInput color={T.carbsT} label="פחמימות" value={gc} onChange={setGc}/>
          <MacroGoalInput color={T.fatT} label="שומן" value={gf} onChange={setGf}/>
        </div>
        <button disabled={!name.trim()} onClick={()=>onDone({ name:name.trim(), character, goal, goalProtein:gp, goalCarbs:gc, goalFat:gf })}
          style={{ ...primaryBtn, width:"100%", marginTop:22, opacity:name.trim()?1:.45 }}>
          בואו נתחיל <ArrowLeft size={18}/>
        </button>
      </div>
    </div>
  );
}


// ============================================================
//  WHAT'S NEW — מוצג פעם אחת אחרי עדכון גרסה
// ============================================================
function WhatsNew({ onClose, onOpenInsights }) {
  const items = [
    [Sparkles, "עיצוב חדש לגמרי", "מראה נקי ורענן: כרטיסים עגולים, ליים וירוק, וצבעים חדשים לחלבון, לפחמימות ולשומן."],
    [Target, "דף תובנות שבועיות", "בלוח השנה › תובנות: נתוני השבוע הקודם וסיכום AI של מה עשית טוב ומה אפשר לשפר."],
    [BookOpen, "יומן מחודש", "כרטיס סיכום עם המאקרו, כרטיס שתייה וכרטיסי ארוחה עם פירוט חלבון, פחמימות ושומן."],
    [Check, "הנתונים שלך במקום", "כל הארוחות, היעדים והספרייה נשמרו בדיוק כמו שהיו."],
  ];
  return (
    <div style={{ ...overlay, zIndex:70, alignItems:"center", justifyContent:"center", padding:"0 18px" }} onTouchMove={blockBackdropScroll}>
      <div role="dialog" aria-modal="true" aria-labelledby="whatsnew-title"
        style={{ background:T.surface, borderRadius:32, width:"100%", maxWidth:400, maxHeight:"90dvh", overflowY:"auto",
          boxShadow:"0 30px 60px rgba(0,0,0,.25)", animation:"rise .25s ease" }}>
        <div style={{ background:T.limeSoft, borderRadius:"32px 32px 0 0", padding:"24px 22px 20px", position:"relative", overflow:"hidden" }}>
          <div aria-hidden="true" style={{ position:"absolute", width:150, height:150, borderRadius:"50%", background:"#fff", opacity:.3, top:-50, left:-40 }}/>
          <span style={{ position:"relative", display:"inline-flex", alignItems:"center", gap:6, background:T.gradPrimary, color:"#fff", borderRadius:999, padding:"5px 12px", fontSize:12.5, fontWeight:600 }}>
            <Gift size={14}/> גרסה {APP_VERSION}
          </span>
          <h2 id="whatsnew-title" style={{ position:"relative", fontFamily:RF, fontSize:26, fontWeight:400, color:T.ink, margin:"12px 0 4px" }}>מה חדש בבְּתֵאָבוֹן</h2>
          <p style={{ position:"relative", margin:0, fontSize:14, color:T.limeText }}>כמה דברים שהשתנו מאז הפעם הקודמת</p>
        </div>
        <div style={{ padding:"18px 20px 20px", display:"flex", flexDirection:"column", gap:14 }}>
          {items.map(([Ic,t,d])=>(
            <div key={t} style={{ display:"flex", gap:12 }}>
              <span style={{ width:38, height:38, borderRadius:"50%", background:T.soft, color:T.gradPrimary, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><Ic size={18}/></span>
              <span>
                <span style={{ display:"block", fontSize:15, fontWeight:600, color:T.ink }}>{t}</span>
                <span style={{ display:"block", fontSize:13.5, lineHeight:1.5, color:T.text2, marginTop:2 }}>{d}</span>
              </span>
            </div>
          ))}
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:6 }}>
            <button onClick={onOpenInsights} style={{ ...primaryBtn, width:"100%" }}><Target size={17}/> לדף התובנות</button>
            <button onClick={onClose} style={{ ...softBtn, width:"100%" }}>מעולה, הבנתי</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  ROOT
// ============================================================
export default function App() {
  const [data, setData] = useState(null);   // null = loading
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState(()=> readUI().tab || "daily");
  const [date, setDate] = useState(()=>{ const k = readUI().dateKey; return k ? parseKey(k) : new Date(); });
  const paneRef = useRef(null);
  const [swipe, setSwipe] = useState({ offset:0, animate:false });
  const swipeTimer = useRef(null);
  const dragRef = useRef({ active:false, locked:null, x:0, y:0, t:0, dx:0 });
  useEffect(()=>()=>window.clearTimeout(swipeTimer.current), []);
  const goToDate = (next)=>{
    window.clearTimeout(swipeTimer.current);
    swipeTimer.current = null;
    dragRef.current.active = false;
    setSwipe({ offset:0, animate:false });
    setDate(new Date(next));
  };
  const onSwipeStart = (e)=>{
    if (swipeTimer.current !== null || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (t.target?.closest?.("input, textarea, select, [data-no-swipe]")) return;
    dragRef.current = { active:true, locked:null, x:t.clientX, y:t.clientY, t:Date.now(), dx:0 };
  };
  const onSwipeMove = (e)=>{
    const s = dragRef.current;
    if (!s.active) return;
    if (e.touches.length !== 1) { onSwipeEnd(true); return; }
    const t = e.touches[0];
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (s.locked === null) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) s.locked = "h";
      else if (Math.abs(dy) > 10) { s.active = false; return; }
      else return;
    }
    if (s.locked !== "h") return;
    const width = paneRef.current?.getBoundingClientRect().width || 1;
    s.dx = Math.max(-width, Math.min(width, dx));
    setSwipe({ offset:s.dx, animate:false });
  };
  const onSwipeEnd = (cancelled=false)=>{
    const s = dragRef.current;
    if (!s.active) return;
    s.active = false;
    if (s.locked !== "h") return;
    const width = paneRef.current?.getBoundingClientRect().width || 1;
    const distance = Math.abs(s.dx);
    const fast = distance / Math.max(1, Date.now() - s.t) > 0.45;
    const advance = !cancelled && (distance > width * 0.2 || (distance > 24 && fast));
    const dir = s.dx > 0 ? 1 : -1;
    setSwipe({ offset:advance ? dir * width : 0, animate:true });
    swipeTimer.current = window.setTimeout(()=>{
      if (advance) setDate(d=>addDays(d, dir));
      setSwipe({ offset:0, animate:false });
      swipeTimer.current = null;
    }, 240);
  };
  const [modal, setModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [detailsMeal, setDetailsMeal] = useState(null);
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [clipboard, setClipboard] = useState(()=> loadClipboard());
  const [toast, setToast] = useState("");
  const [editMeal, setEditMeal] = useState(null);
  const [editSavedMeal, setEditSavedMeal] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [whatsNew, setWhatsNew] = useState(false);
  const [aiConfig, setAiConfig] = useState(null);
  // מצב תצוגה: מערכת / בהיר / כהה
  const [themeMode, setThemeMode] = useState(()=> loadTheme());
  const [systemDark, setSystemDark] = useState(()=> {
    try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch { return false; }
  });

  // מעקב אחרי העדפת המערכת כשהמצב הוא "מערכת"
  useEffect(()=>{
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = (e)=> setSystemDark(e.matches);
    setSystemDark(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", on); else mq.addListener(on);
    return ()=>{ if (mq.removeEventListener) mq.removeEventListener("change", on); else mq.removeListener(on); };
  },[]);

  // שינוי מצב התצוגה + שמירה
  const changeTheme = (m)=>{ setThemeMode(m); saveTheme(m); };

  // load once
  useEffect(()=>{
    const d = loadData() || { user:null, days:{}, savedMeals:[] };
    // הגירת יעדים: זריעת ציר זמן מהערכים הקיימים, מהתאריך המוקדם עם תיעוד (או מהיום)
    if (d.user && !(Array.isArray(d.user.goalHistory) && d.user.goalHistory.length)) {
      const dayKeys = Object.keys(d.days||{}).filter(k=>(d.days[k]?.meals||[]).length>0).sort();
      d.user = withGoalHistory(d.user, dayKeys[0]);
    }
    setData(d);
    if (d.user && loadSeenVersion() !== WHATS_NEW_ID) setWhatsNew(true);
    const ai = loadAIConfig();
    if (ai && (!ai.model || !MODEL_IDS.includes(ai.model))) {
      ai.model = DEFAULT_MODEL;
      saveAIConfig(ai);
    }
    if (ai && (!ai.effort || !EFFORT_IDS.includes(ai.effort))) {
      ai.effort = DEFAULT_EFFORT;
      saveAIConfig(ai);
    }
    setAiConfig(ai);
    setReady(true);
  },[]);

  // persist on change
  useEffect(()=>{ if(ready && data) saveData(data); },[data,ready]);

  // נעילת גלילת הרקע כשפופ-אפ פתוח — הגלילה מתאפשרת רק בתוך הפופ-אפ
  useEffect(()=>{
    const anyOpen = !!(modal || detailsMeal || editMeal || editSavedMeal || confirmState || whatsNew);
    document.body.style.overflow = anyOpen ? "hidden" : "";
    return ()=>{ document.body.style.overflow = ""; };
  },[modal, detailsMeal, editMeal, editSavedMeal, confirmState, whatsNew]);

  // הודעת אישור זמנית ("הועתק"/"הודבק")
  useEffect(()=>{ if(!toast) return; const t=setTimeout(()=>setToast(""),1900); return ()=>clearTimeout(t); },[toast]);

  // שמירת המסך הנוכחי (טאב + תאריך) כדי לחזור אליו אחרי רענון/עדכון גרסה
  useEffect(()=>{ writeUI({ tab, dateKey: key(date) }); },[tab, date]);

  // פקיעת "לוח ההעתקה" אחרי דקה — ניקוי מהזיכרון והאחסון
  useEffect(()=>{
    if(!clipboard?.expiresAt) return;
    const ms = clipboard.expiresAt - Date.now();
    if(ms <= 0){ saveClipboard(null); setClipboard(null); return; }
    const t = setTimeout(()=>{ saveClipboard(null); setClipboard(null); }, ms);
    return ()=>clearTimeout(t);
  },[clipboard]);

  // החלת ערכת הצבעים והמצב הנבחרים (ברירת מחדל: ירוק וכתום + לפי המערכת)
  const effectiveMode = themeMode === "system" ? (systemDark ? "dark" : "light") : themeMode;
  applyPalette((data && data.user && data.user.palette) || "green", effectiveMode);

  if(!ready) return <div style={{ ...frame, minHeight:"100dvh", display:"flex", alignItems:"center", justifyContent:"center", color:T.text3 }}>טוען…</div>;

  // onboarding
  if(!data.user) return (
    <div style={{ ...frame, "--palette-accent":T.accent, "--palette-ring":T.accentRing }}>
      <Onboarding onDone={(user)=>{ saveSeenVersion(WHATS_NEW_ID); setData(d=>({ ...d, user: withGoalHistory({ ...user }, key(new Date())) })); }}/>
    </div>
  );

  const dKey = key(date);
  const day = data.days[dKey];
  // היעד התקף לתאריך המוצג (לא בהכרח היום)
  const goals = goalsForDate(data.user, dKey);

  // שיתוף נתוני היום (עם הקשר של השבוע) כפרומפט מוכן לניתוח תזונתי במודל חיצוני
  const copyDayForAI = async ()=>{
    const dayObj = data.days[dKey];
    if (!(dayObj?.meals||[]).length) { setToast("אין ארוחות לשתף ביום זה"); return; }
    const ok = await copyText(buildAnalysisPrompt(date, data.days, data.user, goals));
    setToast(ok ? "הועתק — אפשר להדביק במודל לניתוח תזונתי" : "ההעתקה נכשלה, נסי שוב");
  };

  // שיתוף תמונת סיכום היום לחבר — פותח את גיליון השיתוף (iOS/אנדרואיד), עם נפילה להורדה
  const shareDayImage = async ()=>{
    const dayObj = data.days[dKey];
    if (!(dayObj?.meals||[]).length) { setToast("אין ארוחות לשיתוף ביום זה"); return; }
    try {
      const blob = await drawDayImage(dayObj, date, data.user, goals);
      const file = new File([blob], `beteavon-${dKey}.png`, { type:"image/png" });
      if (navigator.canShare && navigator.canShare({ files:[file] })) {
        await navigator.share({ files:[file], title:"סיכום היום · בְּתֵאָבוֹן" });
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `beteavon-${dKey}.png`; a.click();
      setTimeout(()=>URL.revokeObjectURL(url), 4000);
      setToast("התמונה הורדה — אפשר לשלוח אותה לחבר");
    } catch (err) {
      if (err && err.name === "AbortError") return;   // המשתמשת ביטלה את גיליון השיתוף
      setToast("יצירת התמונה נכשלה, נסי שוב");
    }
  };

  const shareWeekImage = async (anchor)=>{
    const start = startOfWeek(anchor);
    if (!Array.from({ length:7 },(_,i)=>data.days[key(addDays(start,i))]).some(d=>d?.meals?.length)) {
      setToast("אין ארוחות לשיתוף בשבוע זה"); return;
    }
    try {
      const blob = await drawWeekImage(data.days,anchor,data.user);
      const file = new File([blob],`beteavon-week-${key(start)}.png`,{ type:"image/png" });
      if (navigator.canShare?.({ files:[file] })) {
        await navigator.share({ files:[file], title:"סיכום השבוע · בְּתֵאָבוֹן" });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url; link.download = file.name; link.click();
        setTimeout(()=>URL.revokeObjectURL(url),4000);
        setToast("תמונת השבוע הורדה");
      }
    } catch (error) {
      if (error?.name !== "AbortError") setToast("יצירת התמונה נכשלה, נסי שוב");
    }
  };

  // שינוי יעד — יוצר/מעדכן את גרסת היום בציר, ומסנכרן את השדות הישנים
  const setGoal = (patch)=> setData(d=>{
    if(!d?.user) return d;
    const today = key(new Date());
    const next = normalizeGoals({ ...goalsForDate(d.user, today), ...patch });
    const hist = (Array.isArray(d.user.goalHistory) ? [...d.user.goalHistory] : [])
      .filter(v=> v && typeof v.from === "string" && v.from !== today);
    hist.push({ from: today, ...next });
    hist.sort((a,b)=> a.from < b.from ? -1 : a.from > b.from ? 1 : 0);
    return { ...d, user: { ...d.user, ...flatGoals(next), goalHistory: hist } };
  });

  const addMealToDay = (meal)=> setData(d=>{
    const days={ ...d.days };
    const cur=days[dKey]?{ ...days[dKey], meals:[...days[dKey].meals] }:{ meals:[] };
    cur.meals.push({ ...meal, id:uid() });
    days[dKey]=cur; return { ...d, days };
  });
  // עדכון מספר כוסות המים שתויה ביום המוצג
  const setWater = (count)=> setData(d=>{
    const days={ ...d.days };
    const cur=days[dKey]?{ ...days[dKey] }:{ meals:[] };
    cur.water = Math.min(MAX_WATER_CUPS, Math.max(0, Math.round(count)||0));
    days[dKey]=cur; return { ...d, days };
  });
  // העתקת ארוחה ל"לוח" הזמני — ניתן להדביק בכל יום, למשך דקה בלבד
  const copyMeal = (meal)=>{
    const clip = { meal: { name:meal.name, emoji:meal.emoji, type:meal.type, ingredients:meal.ingredients,
      freeText:meal.freeText, nutrition:meal.nutrition, tip:meal.tip, tipGood:meal.tipGood,
      tipChecked:meal.tipChecked, source:meal.source }, expiresAt: Date.now() + CLIP_TTL_MS };
    saveClipboard(clip); setClipboard(clip);
    setToast(`״${meal.name||"הארוחה"}״ הועתקה — אפשר להדביק בדקה הקרובה`);
  };
  // הדבקת הארוחה המועתקת ליום המוצג
  const pasteMeal = ()=>{
    if(!clipboard?.meal) return;
    addMealToDay(clipboard.meal);
    setToast(`״${clipboard.meal.name||"הארוחה"}״ הודבקה`);
  };
  const saveMeal = (meal)=> setData(d=>{
    const sm={ id:uid(), name:meal.name, emoji:meal.emoji||mealType(meal.type).emoji,
      type:meal.type, ingredients:meal.ingredients, freeText:meal.freeText,
      nutrition:meal.nutrition, tip:meal.tip, tipGood:meal.tipGood, tipChecked:meal.tipChecked, source:meal.source };
    const idx=d.savedMeals.findIndex(s=>s.name===meal.name);
    if (idx===-1) return { ...d, savedMeals:[sm,...d.savedMeals] };
    return { ...d, savedMeals:d.savedMeals.map((s,i)=> i===idx ? { ...sm, id:s.id } : s) };
  });
  const deleteMeal = (id)=> setData(d=>{
    const days={ ...d.days }; if(!days[dKey]) return d;
    days[dKey]={ ...days[dKey], meals:days[dKey].meals.filter(m=>m.id!==id) };
    return { ...d, days };
  });
  const updateMeal = (updated)=> setData(d=>{
    const days={ ...d.days }; if(!days[dKey]) return d;
    days[dKey]={ ...days[dKey], meals:days[dKey].meals.map(m=>m.id===updated.id?{ ...updated }:m) };
    return { ...d, days };
  });
  // עדכון ארוחה שמורה בלבד — לא נוגע ברשומות שכבר ביומן
  const updateSavedMeal = (updated)=> setData(d=>({
    ...d,
    savedMeals: d.savedMeals.map(s=> s.id===updated.id ? { ...updated, id:s.id } : s),
  }));
  const quickAddSaved = (sm)=>{ addMealToDay({ ...sm }); setTab("daily"); };

  const downloadJSON = (obj, name)=>{
    const blob=new Blob([JSON.stringify(obj,null,2)],{ type:"application/json" });
    const url=URL.createObjectURL(blob); const a=document.createElement("a");
    a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url);
  };
  const exportData = ()=> downloadJSON(data, `beteavon-${key(new Date())}.json`);
  // ייצוא הכולל גם את הגדרות ה-AI (כולל מפתח ה-API)
  const exportDataWithKey = ()=> downloadJSON({ ...data, ai: aiConfig || null }, `beteavon-with-key-${key(new Date())}.json`);
  const importData = (file)=>{ const r=new FileReader();
    r.onload=()=>{ try{
      const d=JSON.parse(r.result);
      if(d.user && d.days){
        const { ai, ...rest } = d;
        setData(rest);
        if(ai && typeof ai === "object"){ saveAIConfig(ai); setAiConfig(ai); }
      }
    }catch{} };
    r.readAsText(file);
  };
  const reset = ()=> setConfirmState({
    title:"לאפס את כל הנתונים?",
    message:"כל הארוחות, היומן והספרייה יימחקו מהמכשיר. הפעולה אינה ניתנת לשחזור.",
    confirmLabel:"איפוס",
    onConfirm:()=> setData({ user:null, days:{}, savedMeals:[] }),
  });

  // וידוא לפני מחיקת ארוחה מהיומן
  const requestDeleteMeal = (id)=> setConfirmState({
    title:"למחוק את הארוחה?",
    message:"הארוחה תוסר מהיומן. הפעולה אינה ניתנת לשחזור.",
    confirmLabel:"מחיקה",
    onConfirm:()=> deleteMeal(id),
  });
  // וידוא לפני מחיקת ארוחה שמורה
  const requestDeleteSaved = (id)=> setConfirmState({
    title:"למחוק את הארוחה השמורה?",
    message:"הארוחה תוסר מהספרייה. הפעולה אינה ניתנת לשחזור.",
    confirmLabel:"מחיקה",
    onConfirm:()=> setData(d=>({ ...d, savedMeals:d.savedMeals.filter(s=>s.id!==id) })),
  });

  const openAdd = (type)=>{ setModalType(type); setModal(true); };

  return (
    <div style={{ ...frame, "--palette-accent":T.accent, "--palette-ring":T.accentRing }}>
      <div style={{ background:T.page, animation:"rise .3s ease",
        touchAction: tab==="daily" ? "pan-y" : undefined }}
        onTouchStart={tab==="daily" ? onSwipeStart : undefined}
        onTouchMove={tab==="daily" ? onSwipeMove : undefined}
        onTouchEnd={tab==="daily" ? ()=>onSwipeEnd() : undefined}
        onTouchCancel={tab==="daily" ? ()=>onSwipeEnd(true) : undefined}>
        {tab==="daily" && (
          <div ref={paneRef} style={{ overflow:"hidden" }}>
            <div style={{ position:"relative", transform:`translateX(${swipe.offset}px)`,
              transition:swipe.animate ? "transform 240ms cubic-bezier(.2,.8,.2,1)" : "none",
              willChange:"transform" }}>
              {[-1,0,1].map(offset=>{
                const slideDate = addDays(date, offset);
                const slideKey = key(slideDate);
                return <div key={offset} aria-hidden={offset !== 0 ? true : undefined}
                  inert={offset !== 0 ? "" : undefined}
                  style={offset === 0 ? { background:T.page } : {
                    position:"absolute", top:0, left:`${-offset * 100}%`, width:"100%",
                    background:T.page, pointerEvents:"none" }}>
                  <DailyView date={slideDate} setDate={goToDate} day={data.days[slideKey]}
                    user={data.user} goals={goalsForDate(data.user, slideKey)}
                    onAdd={openAdd} onDeleteMeal={requestDeleteMeal}
                    onViewMeal={(m)=>{ setDetailsSaved(false); setDetailsMeal(m); }}
                    onEditMeal={setEditMeal} onSetWater={setWater}
                    onCopyDay={copyDayForAI} onShareImage={shareDayImage}/>
                </div>;
              })}
            </div>
          </div>
        )}
        {tab==="calendar" && <CalendarView days={data.days} user={data.user} aiConfig={aiConfig} onShareWeek={shareWeekImage}
          onPick={(d)=>{ goToDate(d); setTab("daily"); }}/>}
        {tab==="library" && <LibraryView savedMeals={data.savedMeals}
          onQuickAdd={quickAddSaved} onEdit={setEditSavedMeal}
          onView={(sm)=>{ setDetailsSaved(true); setDetailsMeal(sm); }}
          onDelete={requestDeleteSaved}/>}
        {tab==="profile" && <ProfileView user={data.user}
          setUser={(u)=>setData(d=>({ ...d, user:u }))} onSetGoal={setGoal} themeMode={themeMode} onSetTheme={changeTheme} onExport={exportData} onExportWithKey={exportDataWithKey} onImport={importData} onReset={reset}
          aiConfig={aiConfig} onSaveAIConfig={(cfg)=>{ saveAIConfig(cfg); setAiConfig(cfg); }}/>}
      </div>

      {/* bottom nav */}
      <div style={navBar}>
        <NavItem icon={BookOpen} label="יומן" active={tab==="daily"} onClick={()=>{ goToDate(new Date()); setTab("daily"); }}/>
        <NavItem icon={CalendarDays} label="לוח שנה" active={tab==="calendar"} onClick={()=>setTab("calendar")}/>
        <button onClick={()=>openAdd(null)} aria-label="הוספת ארוחה" style={fab}><Plus size={26} color="#1F3A2E" strokeWidth={2.4}/></button>
        <NavItem icon={LayoutGrid} label="ספרייה" active={tab==="library"} onClick={()=>setTab("library")}/>
        <NavItem icon={User} label="פרופיל" active={tab==="profile"} onClick={()=>setTab("profile")}/>
      </div>

      {modal && (
        <AddMealModal savedMeals={data.savedMeals} initialType={modalType} aiConfig={aiConfig}
          defaultIngMode={data.user.ingredientMode || "list"}
          clipboardMeal={clipboard?.meal} clipboardExpiresAt={clipboard?.expiresAt}
          onPasteClipboard={()=>{ setModal(false); pasteMeal(); }}
          onClose={()=>setModal(false)}
          onAddToDay={(m)=>{ addMealToDay(m); setModal(false); setTab("daily"); }}
          onSaveMeal={(m)=>{ saveMeal(m); }}/>
      )}

      {detailsMeal && (
        <MealDetailsModal meal={detailsMeal} aiConfig={aiConfig}
          onClose={()=>setDetailsMeal(null)}
          onRename={detailsSaved ? undefined : (name)=>{
            setData(d=>({ ...d, days:{ ...d.days, [dKey]:{ ...d.days[dKey],
              meals:d.days[dKey].meals.map(m=>m.id===detailsMeal.id ? { ...m, name } : m) } } }));
            setDetailsMeal(m=>({ ...m, name }));
            setToast("שם הארוחה עודכן");
          }}
          onTipUpdate={(t)=>{
            const updated = { ...detailsMeal, tip:t.tip, tipGood:t.tipGood, tipChecked:true };
            setDetailsMeal(updated);
            (detailsSaved ? updateSavedMeal : updateMeal)(updated);
          }}
          onEdit={()=>{ const m=detailsMeal; setDetailsMeal(null); (detailsSaved ? setEditSavedMeal : setEditMeal)(m); }}
          onCopy={()=>{ const m=detailsMeal; setDetailsMeal(null); copyMeal(m); }}/>
      )}

      {editMeal && (
        <AddMealModal savedMeals={data.savedMeals} initialMeal={editMeal} aiConfig={aiConfig}
          onClose={()=>setEditMeal(null)}
          onUpdate={(m)=>{ updateMeal(m); setEditMeal(null); }}
          onSaveMeal={(m)=>{ saveMeal(m); }}/>
      )}

      {editSavedMeal && (
        <AddMealModal savedMeals={data.savedMeals} initialMeal={editSavedMeal} aiConfig={aiConfig}
          onClose={()=>setEditSavedMeal(null)}
          onUpdateSaved={(m)=>{ updateSavedMeal(m); setEditSavedMeal(null); }}/>
      )}

      {confirmState && (
        <ConfirmDialog title={confirmState.title} message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          onCancel={()=>setConfirmState(null)}
          onConfirm={()=>{ const fn=confirmState.onConfirm; setConfirmState(null); if(fn) fn(); }}/>
      )}

      {whatsNew && (
        <WhatsNew
          onClose={()=>{ saveSeenVersion(WHATS_NEW_ID); setWhatsNew(false); }}
          onOpenInsights={()=>{ saveSeenVersion(WHATS_NEW_ID); setWhatsNew(false); writeUI({ calMode:"insights" }); setTab("calendar"); }}/>
      )}

      {toast && (
        <div style={{ position:"fixed", left:0, right:0, bottom:96, margin:"0 auto", width:"fit-content",
          maxWidth:"88%", background:T.ink, color:T.page, padding:"11px 18px", borderRadius:999,
          fontSize:13.5, fontWeight:500, boxShadow:T.shRaised, zIndex:60, animation:"rise .25s ease",
          pointerEvents:"none", textAlign:"center" }}>
          {toast}
        </div>
      )}
    </div>
  );
}

function NavItem({ icon:Icon, label, active, onClick }) {
  const col = active ? T.gradPrimary : T.navIdle;
  return (
    <button onClick={onClick} aria-current={active ? "page" : undefined} style={{ background:"none", border:"none", cursor:"pointer",
      display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"6px 8px", minWidth:44 }}>
      <Icon size={22} color={MODE_NAME==="dark" && active ? T.lime : col} strokeWidth={active?2.3:1.9}/>
      <span style={{ fontSize:11, fontWeight:active?600:400, color:MODE_NAME==="dark" && active ? T.lime : col }}>{label}</span>
      <span style={{ width:5, height:5, borderRadius:"50%", background: active ? (MODE_NAME==="dark" ? T.lime : T.gradPrimary) : "transparent" }}/>
    </button>
  );
}

// ============================================================
//  shared style objects — נבנים מחדש בכל החלפת פלטה
// ============================================================
let frame, navBar, fab, overlay, sheet, closeBtn, lbl, input,
    primaryBtn, softBtn, ghostBtn, pill, linkBtn, typeBtn, emptyState,
    card2, savedRow, stepChip, segBtn, segActive, weekRow, monthCell;

const miniBadge = (bg)=>({ width:38, height:38, borderRadius:"50%", background:bg, display:"flex", alignItems:"center", justifyContent:"center" });

function buildStyles(){
  frame = { direction:"rtl", fontFamily:"'Heebo',system-ui,sans-serif", width:"100%",
    maxWidth:480, minHeight:"100dvh", margin:"0 auto", background:T.page,
    position:"relative", overflowX:"hidden", boxShadow:T.shFrame };

  navBar = { position:"fixed", bottom:"calc(12px + env(safe-area-inset-bottom, 0px))", left:0, right:0, margin:"0 auto",
    width:"calc(100% - 28px)", maxWidth:452, height:68, boxSizing:"border-box",
    background:T.navBg, border:`1px solid ${T.border}`, borderRadius:34,
    boxShadow:"0 12px 30px rgba(31,58,46,.12)",
    display:"flex", alignItems:"center", justifyContent:"space-around", padding:"0 6px", zIndex:40 };

  fab = { width:54, height:54, borderRadius:"50%", background:T.lime, border:"none",
    display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer",
    boxShadow:T.shFab, flexShrink:0 };

  overlay = { position:"fixed", inset:0, background:T.overlayBg, backdropFilter:"blur(3px)",
    display:"flex", alignItems:"flex-end", justifyContent:"center", zIndex:50,
    paddingTop:"max(env(safe-area-inset-top, 0px), 12px)" };
  sheet = { background:T.surface, width:"100%", maxWidth:480, maxHeight:"100%", borderRadius:"32px 32px 0 0",
    padding:"20px 18px calc(22px + env(safe-area-inset-bottom, 0px))", display:"flex", flexDirection:"column",
    overflow:"hidden", overscrollBehavior:"contain", animation:"rise .28s ease" };

  closeBtn = { width:44, height:44, borderRadius:"50%", border:"none", background:T.pillBg,
    display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
    cursor:"pointer", touchAction:"manipulation" };

  lbl = { display:"block", fontSize:13, fontWeight:600, color:T.text2, marginBottom:7 };
  input = { width:"100%", fontSize:15, padding:"11px 14px", border:`1.5px solid ${T.border}`,
    borderRadius:16, background:T.surface, outline:"none", textAlign:"right", color:T.ink, boxSizing:"border-box" };

  primaryBtn = { display:"inline-flex", alignItems:"center", justifyContent:"center", gap:8,
    border:"none", fontSize:15, fontWeight:600, padding:"14px 20px", borderRadius:999,
    background:T.gradPrimary, color:"#fff", cursor:"pointer", boxShadow:T.shGlow };
  softBtn = { display:"inline-flex", alignItems:"center", justifyContent:"center", gap:7,
    border:"none", fontSize:15, fontWeight:600, padding:"14px 20px", borderRadius:999,
    background:T.soft, color:T.ink, cursor:"pointer" };
  ghostBtn = { display:"inline-flex", alignItems:"center", justifyContent:"center", gap:7,
    fontSize:14, fontWeight:600, padding:"12px 18px", borderRadius:999,
    background:"transparent", color:T.violet, border:`1.5px solid ${T.violet}`, cursor:"pointer" };
  pill = { display:"inline-flex", alignItems:"center", gap:6, border:"none", fontSize:13,
    fontWeight:600, padding:"9px 14px", borderRadius:999, background:T.pillBg, color:T.pillText, cursor:"pointer" };
  linkBtn = { background:"none", border:"none", color:T.violet, fontSize:13, fontWeight:600,
    cursor:"pointer", padding:0 };

  typeBtn = { display:"flex", flexDirection:"column", alignItems:"center", gap:6, padding:"12px 6px",
    border:`1px solid ${T.border}`, borderRadius:22, background:T.surface, color:T.text2, cursor:"pointer" };

  emptyState = { width:"100%", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
    background:"transparent", border:`1.5px dashed ${T.emptyBorder}`,
    borderRadius:24, padding:15, color:T.text2, fontSize:14, fontWeight:500, cursor:"pointer" };

  card2 = { background:T.surface, borderRadius:26, padding:16, border:`1px solid ${T.border}` };
  savedRow = { width:"100%", display:"flex", alignItems:"center", gap:10, padding:"9px 8px",
    background:"none", border:"none", cursor:"pointer", borderRadius:10 };
  stepChip = { width:24, height:24, borderRadius:"50%", background:T.gradPrimary, color:"#fff",
    fontSize:12, fontWeight:600, display:"inline-flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  segBtn = { flex:1, display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6,
    padding:"10px", borderRadius:999, border:"none",
    background:T.soft, color:T.text2, fontSize:14, fontWeight:500, cursor:"pointer" };
  segActive = { background:T.gradPrimary, color:"#fff", fontWeight:600 };

  weekRow = { display:"flex", alignItems:"center", gap:12, width:"100%", background:T.surface,
    border:`1px solid ${T.border}`, borderRadius:22, padding:"8px 14px 8px 12px", cursor:"pointer" };
  monthCell = { display:"flex", flexDirection:"column", alignItems:"center", background:T.surface,
    border:"none", borderRadius:16, padding:"6px 2px", cursor:"pointer", minHeight:56 };
}
buildStyles();

// החלפת פלטה/מצב בזמן ריצה — מעדכן את T ובונה מחדש את הסגנונות
function applyPalette(name, mode){
  const key = PALETTES[name] ? name : "green";
  const m = mode === "dark" ? "dark" : "light";
  if (key === PALETTE_NAME && m === MODE_NAME) return;
  PALETTE_NAME = key;
  MODE_NAME = m;
  const base = PALETTES[key];
  T = m === "dark" ? { ...base, ...base.dark } : base;
  try {
    document.documentElement.style.colorScheme = m;
    document.documentElement.style.setProperty("--app-scheme", m);
    document.documentElement.style.setProperty("--app-bg", T.page);
    document.documentElement.style.background = T.page;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", T.page);
  } catch {}
  buildStyles();
}
