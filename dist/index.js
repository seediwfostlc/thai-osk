// Thai Keyboard (Kedmanee) for the Steam on-screen keyboard — Decky Loader plugin.
// Hand-written ES module (no build step). Adds a "thai" layout (EKeyboardLayout 21, the
// value Steam reserves for Thai) to the on-screen keyboard's layout list at runtime.

const manifest = { name: "Thai Keyboard" };
const internalAPIConnection = window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
let api = null;
try { api = internalAPIConnection.connect(2, manifest.name); }
catch { try { api = internalAPIConnection.connect(1, manifest.name); } catch { api = null; } }

const React = window.SP_REACT;
const DFL = window.DFL;
const h = React.createElement;
const LOG = (...a) => console.log("[thai-osk]", ...a);

const THAI_LAYOUT = 21; // k_EKeyboardLayout_Thai (gap between Swedish=20 and Turkish_F=22)
const THAI_NAME = "thai";
const THAI_LOC = "#KeyboardLayout_Thai";

// Kedmanee (TIS 820-2538): [normal, shift] in US-QWERTY positions
const ROWS = [
  [["_", "%"], ["ๅ", "+"], ["/", "๑"], ["-", "๒"], ["ภ", "๓"], ["ถ", "๔"], ["ุ", "ู"], ["ึ", "฿"],
   ["ค", "๕"], ["ต", "๖"], ["จ", "๗"], ["ข", "๘"], ["ช", "๙"]],
  [["ๆ", "๐"], ["ไ", '"'], ["ำ", "ฎ"], ["พ", "ฑ"], ["ะ", "ธ"], ["ั", "ํ"], ["ี", "๊"], ["ร", "ณ"],
   ["น", "ฯ"], ["ย", "ญ"], ["บ", "ฐ"], ["ล", ","], ["ฃ", "ฅ"]],
  [["ฟ", "ฤ"], ["ห", "ฆ"], ["ก", "ฏ"], ["ด", "โ"], ["เ", "ฌ"], ["้", "็"], ["่", "๋"], ["า", "ษ"],
   ["ส", "ศ"], ["ว", "ซ"], ["ง", "."]],
  [["ผ", "("], ["ป", ")"], ["แ", "ฉ"], ["อ", "ฮ"], ["ิ", "ฺ"], ["ื", "์"], ["ท", "?"], ["ม", "ฒ"],
   ["ใ", "ฬ"], ["ฝ", "ฦ"]],
];

// Combining marks are displayed on a dotted circle so they are readable on the keycap
const isCombining = (ch) => {
  const c = ch.codePointAt(0);
  return c === 0x0e31 || (c >= 0x0e34 && c <= 0x0e3a) || (c >= 0x0e47 && c <= 0x0e4e);
};
const keyOf = (ch) => (isCombining(ch) ? { key: ch, label: "◌" + ch } : ch);
const thaiRow = (i) => ROWS[i].map(([a, b]) => [keyOf(a), keyOf(b)]);

let state = { list: null, entry: null, store: null, error: null };

function findLayoutList() {
  // The layout module exports a 0-arg function that returns the selected layouts by calling
  // .filter() on the full (private) layout array. Capture that array while calling it.
  for (const [, mod] of DFL.modules) {
    if (!mod || typeof mod !== "object") continue;
    for (const k of Object.keys(mod)) {
      let fn;
      try { fn = mod[k]; } catch { continue; }
      if (typeof fn !== "function" || fn.length !== 0) continue;
      const src = Function.prototype.toString.call(fn);
      if (!src.includes("GetKeyboardLayoutSettings") || !src.includes("selectedLayouts.includes")) continue;
      const origFilter = Array.prototype.filter;
      let captured = null;
      Array.prototype.filter = function (...args) {
        if (!captured && this.length > 10 && this[0] && this[0].name === "qwerty" && "rgLayout" in this[0]) captured = this;
        return origFilter.apply(this, args);
      };
      try { fn(); } catch (e) { LOG("probe failed", e); } finally { Array.prototype.filter = origFilter; }
      if (captured) return captured;
    }
  }
  return null;
}

function findSettingsStore() {
  for (const [, mod] of DFL.modules) {
    if (!mod || typeof mod !== "object") continue;
    for (const k of Object.keys(mod)) {
      let v;
      try { v = mod[k]; } catch { continue; }
      if (v && typeof v === "object" && typeof v.GetKeyboardLayoutSettings === "function"
          && typeof v.SetValidKeyboardLayouts === "function") return v;
    }
  }
  return null;
}

function makeThaiEntry(list) {
  const base = list.find((l) => l.name === "qwerty");
  return {
    name: THAI_NAME,
    layout: THAI_LAYOUT,
    locToken: THAI_LOC,
    // Reuse QWERTY's special keys (Backspace/Tab/Caps/Enter/Shift) and bottom row, so their
    // controller bindings stay identical to Steam's own layouts.
    rgLayout: (opts) => {
      const q = base.rgLayout(opts);
      return [
        [...thaiRow(0), q[0][q[0].length - 1]],
        [q[1][0], ...thaiRow(1)],
        [q[2][0], ...thaiRow(2), q[2][q[2].length - 1]],
        [q[3][0], ...thaiRow(3), q[3][q[3].length - 1]],
        ...q.slice(4),
      ];
    },
  };
}

function install() {
  const list = findLayoutList();
  if (!list) throw new Error("ไม่พบรายการแป้นของ Steam (Steam อาจเปลี่ยนโค้ด)");
  const existing = list.find((l) => l.name === THAI_NAME || l.layout === THAI_LAYOUT);
  if (existing) {
    state = { ...state, list, entry: existing.__thaiOsk ? existing : null };
    if (!existing.__thaiOsk) LOG("Steam already has a layout", existing.name, "for", THAI_LAYOUT, "- not adding");
    return;
  }
  const entry = makeThaiEntry(list);
  Object.defineProperty(entry, "__thaiOsk", { value: true });
  const at = list.findIndex((l) => l.name === "swedish");
  list.splice(at >= 0 ? at + 1 : list.length, 0, entry);
  state = { ...state, list, entry };
  LOG("Thai layout added at index", list.indexOf(entry));
}

function uninstall() {
  if (state.list && state.entry) {
    const i = state.list.indexOf(state.entry);
    if (i >= 0) state.list.splice(i, 1);
  }
  state = { ...state, list: null, entry: null };
}

function isThaiSelected() {
  const s = state.store && state.store.GetKeyboardLayoutSettings();
  return !!(s && s.selectedLayouts && s.selectedLayouts.includes(THAI_LAYOUT));
}

function enableThai() {
  const s = state.store.GetKeyboardLayoutSettings();
  const sel = Array.from(new Set([...(s.selectedLayouts || []), THAI_LAYOUT]));
  state.store.SetValidKeyboardLayouts(sel);
}

function Panel() {
  const [, force] = React.useState(0);
  const refresh = () => force((n) => n + 1);
  const ok = !!state.entry && !state.error;
  const selected = ok && state.store && isThaiSelected();
  return h(DFL.PanelSection, { title: "แป้นพิมพ์ไทย" },
    h(DFL.PanelSectionRow, null,
      h(DFL.Field, { label: "สถานะ", focusable: true },
        state.error ? "ผิดพลาด: " + state.error : ok ? "พร้อมใช้งาน (เกษมณี)" : "ไม่ได้ติดตั้ง")),
    ok && state.store && h(DFL.PanelSectionRow, null,
      h(DFL.ButtonItem, {
        layout: "below",
        disabled: selected,
        onClick: () => { enableThai(); refresh(); },
      }, selected ? "เปิดใช้แป้นไทยแล้ว" : "เพิ่มแป้นไทยในคีย์บอร์ดที่ใช้งาน")),
    h(DFL.PanelSectionRow, null,
      h("div", { style: { fontSize: "12px", opacity: 0.8, lineHeight: 1.4 } },
        "สลับภาษาด้วยปุ่มลูกโลกบนคีย์บอร์ด หรือจัดการได้ที่ Settings → Keyboard → Active Keyboards")));
}

export default function () {
  try {
    state.store = findSettingsStore();
    install();
  } catch (e) {
    state.error = String(e && e.message || e);
    LOG("install failed", e);
  }
  return {
    name: "Thai Keyboard",
    titleView: h("div", { className: DFL.staticClasses && DFL.staticClasses.Title }, "แป้นพิมพ์ไทย"),
    content: h(Panel, null),
    icon: h("span", { style: { fontWeight: "bold", fontSize: "1.1em" } }, "ก"),
    onDismount() { uninstall(); },
  };
}
