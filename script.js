import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { FIREBASE_CONFIG, OWNER_EMAIL } from "./firebase-config.js";

const LEGACY_STORAGE_KEY = "working_log_entries_v2";
const CLOUD_CACHE_KEY = "working_log_cloud_cache_v1";
const LEGACY_MIGRATED_KEY = "working_log_legacy_migrated_v1";
const WORK_LOGS_COLLECTION = "workLogs";
const SETTINGS_COLLECTION = "settings";
const OVERTIME_SETTINGS_DOC = "overtime";
const OVERTIME_OFFSET_CACHE_KEY = "working_log_overtime_offset_v1";
const DATE_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const BASE_OVERTIME_MINUTES = 0; // 2026年8月〜11月の初期データ合計が32時間15分（充当7時間で残高25時間15分）
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

const INITIAL_ENTRIES = {
  "2026-08-17": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-18": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 90, usedOvertimeMin: 0 },
  "2026-08-19": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-20": { slots: [{ startMin: 615, endMin: 1155 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-21": { slots: [{ startMin: 615, endMin: 1155 }], breakMin: 60, overtimeMin: 25, usedOvertimeMin: 0 },
  "2026-08-23": { slots: [], breakMin: 0, overtimeMin: 200, usedOvertimeMin: 0 },
  "2026-08-24": { slots: [{ startMin: 615, endMin: 1155 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-25": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-26": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-27": { slots: [{ startMin: 620, endMin: 1160 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-28": { slots: [{ startMin: 610, endMin: 1150 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-08-31": { slots: [{ startMin: 610, endMin: 1150 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-01": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-02": { slots: [{ startMin: 480, endMin: 1020 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-03": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-04": { slots: [{ startMin: 615, endMin: 1155 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-07": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-08": { slots: [{ startMin: 610, endMin: 1150 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-09": { slots: [{ startMin: 610, endMin: 1150 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-10": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-11": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-14": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-15": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-16": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-17": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-18": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-24": { slots: [{ startMin: 570, endMin: 1110 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-25": { slots: [{ startMin: 600, endMin: 1140 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-28": { slots: [{ startMin: 510, endMin: 1050 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-29": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-09-30": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-01": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-02": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-05": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-06": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-07": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-08": { slots: [{ startMin: 540, endMin: 1020 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-09": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-14": { slots: [{ startMin: 840, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-15": { slots: [{ startMin: 600, endMin: 1140 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-16": { slots: [{ startMin: 600, endMin: 1140 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-19": { slots: [{ startMin: 360, endMin: 900 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-20": { slots: [{ startMin: 630, endMin: 1170 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-21": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-22": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-23": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-26": { slots: [{ startMin: 750, endMin: 1290 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-27": { slots: [{ startMin: 480, endMin: 1020 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-28": { slots: [{ startMin: 510, endMin: 1050 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-29": { slots: [{ startMin: 480, endMin: 1020 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-30": { slots: [{ startMin: 480, endMin: 1020 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-10-31": { slots: [], breakMin: 0, overtimeMin: 540, usedOvertimeMin: 0 },
  "2026-11-01": { slots: [], breakMin: 0, overtimeMin: 540, usedOvertimeMin: 0 },
  "2026-11-02": { slots: [{ startMin: 480, endMin: 1020 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-04": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-05": { slots: [{ startMin: 510, endMin: 1050 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-06": { slots: [{ startMin: 480, endMin: 1020 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-09": { slots: [{ startMin: 660, endMin: 1200 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-10": { slots: [{ startMin: 660, endMin: 1200 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-11": { slots: [{ startMin: 660, endMin: 1200 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-12": { slots: [{ startMin: 720, endMin: 1260 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-13": { slots: [{ startMin: 360, endMin: 900 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-15": { slots: [], breakMin: 0, overtimeMin: 180, usedOvertimeMin: 0 },
  "2026-11-16": { slots: [{ startMin: 690, endMin: 1230 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-17": { slots: [{ startMin: 240, endMin: 780 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-18": { slots: [{ startMin: 360, endMin: 900 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-19": { slots: [{ startMin: 360, endMin: 900 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-20": { slots: [{ startMin: 360, endMin: 900 }], breakMin: 60, overtimeMin: 360, usedOvertimeMin: 0 },
  "2026-11-21": { slots: [{ startMin: 480, endMin: 720 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-24": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-25": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-26": { slots: [{ startMin: 600, endMin: 720 }, { startMin: 960, endMin: 990 }, { startMin: 1020, endMin: 1140 }, { startMin: 1350, endMin: 1440 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 120 },
  "2026-11-27": { slots: [{ startMin: 480, endMin: 540 }, { startMin: 840, endMin: 900 }, { startMin: 1320, endMin: 1380 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 300 },
  "2026-11-28": { slots: [{ startMin: 540, endMin: 1080 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-29": { slots: [{ startMin: 600, endMin: 1140 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-11-30": { slots: [{ startMin: 0, endMin: 0 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 480 },
  "2026-12-01": { slots: [{ startMin: 460, endMin: 520 }, { startMin: 540, endMin: 570 }, { startMin: 740, endMin: 820 }, { startMin: 960, endMin: 1020 }, { startMin: 1200, endMin: 1260 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-12-02": { slots: [{ startMin: 420, endMin: 450 }, { startMin: 490, endMin: 550 }, { startMin: 540, endMin: 660 }, { startMin: 680, endMin: 750 }, { startMin: 780, endMin: 800 }, { startMin: 1020, endMin: 1080 }, { startMin: 1140, endMin: 1170 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-12-03": { slots: [{ startMin: 690, endMin: 760 }, { startMin: 810, endMin: 860 }, { startMin: 900, endMin: 930 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-12-04": { slots: [{ startMin: 480, endMin: 540 }, { startMin: 900, endMin: 960 }, { startMin: 1020, endMin: 1080 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-12-05": { slots: [{ startMin: 600, endMin: 1140 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  "2026-12-06": { slots: [{ startMin: 540, endMin: 540 }], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 480 },
  "2026-12-07": { slots: [{ startMin: 660, endMin: 1200 }], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
};

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const now = new Date();
let currentYear = now.getFullYear();
let currentMonth = now.getMonth() + 1;
let selectedDateKey = null;

let currentUser = null;
let cloudLoaded = false;
let cloudHasDocs = false;
let cloudEntries = {};
let isAutoSeeding = false;
let isAutoMigrating = false;
let entriesCache = loadInitialFallbackEntries();
let overtimeOffsetMin = loadCachedOvertimeOffset().offsetMin;
let overtimeOffsetNote = loadCachedOvertimeOffset().note;

const authErrorEl = document.getElementById("auth-error");
const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");

const yearSelect = document.getElementById("year-select");
const monthSelect = document.getElementById("month-select");
const prevMonthBtn = document.getElementById("prev-month-btn");
const nextMonthBtn = document.getElementById("next-month-btn");
const todayBtn = document.getElementById("today-btn");
const calendarBody = document.getElementById("calendar-body");
const monthlyDaysEl = document.getElementById("monthly-days");
const monthlyTotalEl = document.getElementById("monthly-total");
const monthlyWorkEl = document.getElementById("monthly-work");
const monthlyOvertimeEl = document.getElementById("monthly-overtime");
const monthlyUsedEl = document.getElementById("monthly-used");
const overtimeBalanceEl = document.getElementById("overtime-balance");
const adjustOvertimeBtn = document.getElementById("adjust-overtime-btn");

const entryModal = document.getElementById("entry-modal");
const modalDateTitle = document.getElementById("modal-date-title");
const modalCloseBtn = document.getElementById("modal-close-btn");
const cancelBtn = document.getElementById("cancel-btn");
const deleteEntryBtn = document.getElementById("delete-entry-btn");
const saveBtn = document.getElementById("save-btn");
const modalLoginBtn = document.getElementById("modal-login-btn");
const modalErrorEl = document.getElementById("modal-error");
const entryForm = document.getElementById("entry-form");
const slotsContainer = document.getElementById("slots-container");
const setZeroHoursBtn = document.getElementById("set-zero-hours-btn");
const addSlotBtn = document.getElementById("add-slot-btn");
const breakInput = document.getElementById("break-input");
const overtimeHoursInput = document.getElementById("overtime-hours-input");
const overtimeMinsInput = document.getElementById("overtime-mins-input");
const usedOvertimeHoursInput = document.getElementById("used-overtime-hours-input");
const usedOvertimeMinsInput = document.getElementById("used-overtime-mins-input");
const previewValueEl = document.getElementById("preview-value");

const overtimeModal = document.getElementById("overtime-modal");
const overtimeModalCloseBtn = document.getElementById("overtime-modal-close-btn");
const overtimeForm = document.getElementById("overtime-form");
const otCurrentBalanceEl = document.getElementById("ot-current-balance");
const otAdjustSignEl = document.getElementById("ot-adjust-sign");
const otAdjustHoursEl = document.getElementById("ot-adjust-hours");
const otAdjustMinsEl = document.getElementById("ot-adjust-mins");
const otAdjustNoteEl = document.getElementById("ot-adjust-note");
const otNextBalanceEl = document.getElementById("ot-next-balance");
const otOffsetMetaEl = document.getElementById("ot-offset-meta");
const otCancelBtn = document.getElementById("ot-cancel-btn");
const otSaveBtn = document.getElementById("ot-save-btn");
const otModalErrorEl = document.getElementById("ot-modal-error");

function pad2(num) {
  return String(num).padStart(2, "0");
}

function clampInt(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

function normalizeEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  const rawSlots = Array.isArray(raw.slots) ? raw.slots : [];
  const slots = rawSlots.slice(0, 24).map((s) => ({
    startMin: clampInt(s?.startMin, 0, 1440),
    endMin: clampInt(s?.endMin, 0, 1440),
  }));
  return {
    slots,
    breakMin: clampInt(raw.breakMin, 0, 1440),
    overtimeMin: clampInt(raw.overtimeMin, 0, 1440),
    usedOvertimeMin: clampInt(raw.usedOvertimeMin, 0, 1440),
  };
}

function readJsonStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const result = {};
    Object.entries(parsed).forEach(([dateKey, value]) => {
      if (!DATE_KEY_PATTERN.test(dateKey)) return;
      const normalized = normalizeEntry(value);
      if (normalized) result[dateKey] = normalized;
    });
    return result;
  } catch {
    return {};
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function loadLegacyEntries() {
  return readJsonStorage(LEGACY_STORAGE_KEY);
}

function loadMergedSeedEntries() {
  return { ...INITIAL_ENTRIES, ...loadLegacyEntries() };
}

function loadInitialFallbackEntries() {
  const cached = readJsonStorage(CLOUD_CACHE_KEY);
  if (Object.keys(cached).length > 0) return cached;
  return loadMergedSeedEntries();
}

function loadCachedOvertimeOffset() {
  try {
    const raw = localStorage.getItem(OVERTIME_OFFSET_CACHE_KEY);
    if (!raw) return { offsetMin: 0, note: "" };
    const parsed = JSON.parse(raw);
    return {
      offsetMin: clampInt(parsed?.offsetMin, -60000, 60000),
      note: typeof parsed?.note === "string" ? parsed.note.slice(0, 200) : "",
    };
  } catch {
    return { offsetMin: 0, note: "" };
  }
}

function saveCachedOvertimeOffset(offsetMin, note) {
  writeJsonStorage(OVERTIME_OFFSET_CACHE_KEY, {
    offsetMin: clampInt(offsetMin, -60000, 60000),
    note: typeof note === "string" ? note.slice(0, 200) : "",
  });
}

function isOwnerUser(user) {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );
}

function canEdit() {
  return isOwnerUser(currentUser);
}

function setAuthError(message) {
  if (!message) {
    authErrorEl.textContent = "";
    authErrorEl.classList.add("hidden");
  } else {
    authErrorEl.textContent = message;
    authErrorEl.classList.remove("hidden");
  }
}

function showModalError(message) {
  if (!message) {
    modalErrorEl.textContent = "";
    modalErrorEl.classList.add("hidden");
  } else {
    modalErrorEl.textContent = message;
    modalErrorEl.classList.remove("hidden");
  }
}

function updateAuthUI() {
  if (currentUser) {
    loginBtn.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
  } else {
    loginBtn.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
  }
  adjustOvertimeBtn.classList.toggle("hidden", !canEdit());
}

function formatDateKey(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function formatTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

function formatDuration(totalMinutes) {
  const safe = Math.max(0, totalMinutes);
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}時間${pad2(m)}分`;
}

function formatSignedDuration(totalMinutes) {
  const sign = totalMinutes < 0 ? "-" : "";
  return `${sign}${formatDuration(Math.abs(totalMinutes))}`;
}

function readHourMinInputs(hoursInput, minsInput) {
  const rawH = parseInt(hoursInput.value, 10);
  const rawM = parseInt(minsInput.value, 10);
  const h = Number.isNaN(rawH) || rawH < 0 ? 0 : rawH;
  const m = Number.isNaN(rawM) || rawM < 0 ? 0 : rawM;
  return clampInt(h * 60 + m, 0, 1440);
}

function setHourMinInputs(hoursInput, minsInput, totalMinutes) {
  const safe = clampInt(totalMinutes || 0, 0, 1440);
  hoursInput.value = String(Math.floor(safe / 60));
  minsInput.value = String(safe % 60);
}

function calcOvertimeBalance(entries) {
  const fromEntries = Object.values(entries).reduce((acc, entry) => {
    if (!entry) return acc;
    const ot = entry.overtimeMin || 0;
    const used = entry.usedOvertimeMin || 0;
    return acc + ot - used;
  }, BASE_OVERTIME_MINUTES);
  return fromEntries + (overtimeOffsetMin || 0);
}

function calcTotalMinutes(slots, breakMin) {
  const sum = slots.reduce((acc, s) => acc + Math.max(0, s.endMin - s.startMin), 0);
  return Math.max(0, sum - breakMin);
}

function initSelectors() {
  for (let y = 2020; y <= 2035; y++) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = `${y}年`;
    yearSelect.appendChild(opt);
  }

  for (let m = 1; m <= 12; m++) {
    const opt = document.createElement("option");
    opt.value = String(m);
    opt.textContent = `${m}月`;
    monthSelect.appendChild(opt);
  }
}

function ensureYearOption(year) {
  if (![...yearSelect.options].some((o) => Number(o.value) === year)) {
    const opt = document.createElement("option");
    opt.value = String(year);
    opt.textContent = `${year}年`;
    yearSelect.appendChild(opt);
  }
}

function renderCalendar() {
  ensureYearOption(currentYear);
  yearSelect.value = String(currentYear);
  monthSelect.value = String(currentMonth);

  calendarBody.innerHTML = "";
  const entries = entriesCache;
  const firstDayOfWeek = new Date(currentYear, currentMonth - 1, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const todayKey = formatDateKey(now.getFullYear(), now.getMonth() + 1, now.getDate());

  let monthlyWorkMinutes = 0;
  let monthlyWorkDays = 0;
  let monthlyOvertimeMinutes = 0;
  let monthlyUsedMinutes = 0;

  let tr = document.createElement("tr");

  for (let i = 0; i < firstDayOfWeek; i++) {
    const td = document.createElement("td");
    td.className = "empty";
    tr.appendChild(td);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    if ((firstDayOfWeek + day - 1) % 7 === 0 && day !== 1) {
      calendarBody.appendChild(tr);
      tr = document.createElement("tr");
    }

    const dateKey = formatDateKey(currentYear, currentMonth, day);
    const entry = entries[dateKey];

    const td = document.createElement("td");
    if (dateKey === todayKey) {
      td.classList.add("is-today");
    }

    const dayNum = document.createElement("div");
    dayNum.className = "day-num";
    dayNum.textContent = String(day);
    td.appendChild(dayNum);

    if (entry) {
      const slots = Array.isArray(entry.slots) ? entry.slots : [];
      const hasWorkSlots = slots.some((s) => s.endMin > s.startMin);
      const workMin = calcTotalMinutes(slots, entry.breakMin || 0);
      const overtimeMin = entry.overtimeMin || 0;
      const usedOvertimeMin = entry.usedOvertimeMin || 0;

      if (hasWorkSlots) {
        monthlyWorkMinutes += workMin;
        if (workMin > 0) {
          monthlyWorkDays += 1;
        }

        slots.forEach((slot) => {
          if (slot.endMin <= slot.startMin && slot.startMin === 0 && slot.endMin === 0) return;
          const line = document.createElement("div");
          line.className = "slot-line";
          line.textContent = `${formatTime(slot.startMin)}-${formatTime(slot.endMin)}`;
          td.appendChild(line);
        });

        if (entry.breakMin > 0) {
          const bLine = document.createElement("div");
          bLine.className = "break-line";
          bLine.textContent = `休憩 ${entry.breakMin}分`;
          td.appendChild(bLine);
        }

        const tLine = document.createElement("div");
        tLine.className = "total-line";
        tLine.textContent = `計 ${formatDuration(workMin)}`;
        td.appendChild(tLine);
      }

      if (overtimeMin > 0) {
        monthlyOvertimeMinutes += overtimeMin;
        const otLine = document.createElement("div");
        otLine.className = "overtime-line";
        otLine.textContent = `残業 +${formatDuration(overtimeMin)}`;
        td.appendChild(otLine);
      }

      if (usedOvertimeMin > 0) {
        monthlyUsedMinutes += usedOvertimeMin;
        const usedLine = document.createElement("div");
        usedLine.className = "used-overtime-line";
        usedLine.textContent = `充当 -${formatDuration(usedOvertimeMin)}`;
        td.appendChild(usedLine);
      }
    }

    td.addEventListener("click", () => openModal(currentYear, currentMonth, day));
    tr.appendChild(td);
  }

  const lastRowCells = (firstDayOfWeek + daysInMonth) % 7;
  if (lastRowCells !== 0) {
    for (let i = lastRowCells; i < 7; i++) {
      const td = document.createElement("td");
      td.className = "empty";
      tr.appendChild(td);
    }
  }
  calendarBody.appendChild(tr);

  const monthlyGrandTotal = monthlyWorkMinutes + monthlyOvertimeMinutes + monthlyUsedMinutes;
  monthlyDaysEl.textContent = `${monthlyWorkDays}日`;
  monthlyTotalEl.textContent = formatDuration(monthlyGrandTotal);
  monthlyWorkEl.textContent = formatDuration(monthlyWorkMinutes);
  monthlyOvertimeEl.textContent = formatDuration(monthlyOvertimeMinutes);
  monthlyUsedEl.textContent = formatDuration(monthlyUsedMinutes);
  overtimeBalanceEl.textContent = formatSignedDuration(calcOvertimeBalance(entries));
}

function createHourSelect(maxHour, selectedHour) {
  const sel = document.createElement("select");
  for (let h = 0; h <= maxHour; h++) {
    const opt = document.createElement("option");
    opt.value = String(h);
    opt.textContent = pad2(h);
    sel.appendChild(opt);
  }
  sel.value = String(selectedHour);
  return sel;
}

function createMinuteSelect(selectedMin) {
  const sel = document.createElement("select");
  for (let m = 0; m <= 59; m++) {
    const opt = document.createElement("option");
    opt.value = String(m);
    opt.textContent = pad2(m);
    sel.appendChild(opt);
  }
  sel.value = String(selectedMin);
  return sel;
}

function addSlotRow(startMin = 540, endMin = 1080) {
  const row = document.createElement("div");
  row.className = "slot-row";

  const sh = createHourSelect(24, Math.floor(startMin / 60));
  const sm = createMinuteSelect(startMin % 60);
  const sep1 = document.createElement("span");
  sep1.textContent = ":";
  const tilde = document.createElement("span");
  tilde.textContent = "〜";
  const eh = createHourSelect(24, Math.floor(endMin / 60));
  const em = createMinuteSelect(endMin % 60);
  const sep2 = document.createElement("span");
  sep2.textContent = ":";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "slot-remove-btn";
  removeBtn.textContent = "削除";

  function sync24HourLock(hourSel, minSel) {
    if (!canEdit()) {
      minSel.disabled = true;
      return;
    }
    if (Number(hourSel.value) === 24) {
      minSel.value = "0";
      minSel.disabled = true;
    } else {
      minSel.disabled = false;
    }
  }

  sync24HourLock(sh, sm);
  sync24HourLock(eh, em);

  [sh, sm, eh, em].forEach((sel) => {
    sel.addEventListener("change", () => {
      sync24HourLock(sh, sm);
      sync24HourLock(eh, em);
      updatePreview();
    });
  });

  removeBtn.addEventListener("click", () => {
    if (slotsContainer.children.length > 1) {
      row.remove();
      updatePreview();
    }
  });

  row.appendChild(sh);
  row.appendChild(sep1);
  row.appendChild(sm);
  row.appendChild(tilde);
  row.appendChild(eh);
  row.appendChild(sep2);
  row.appendChild(em);
  row.appendChild(removeBtn);

  row._getMinutes = () => {
    const sMin = Number(sh.value) * 60 + (Number(sh.value) === 24 ? 0 : Number(sm.value));
    const eMin = Number(eh.value) * 60 + (Number(eh.value) === 24 ? 0 : Number(em.value));
    return { startMin: clampInt(sMin, 0, 1440), endMin: clampInt(eMin, 0, 1440) };
  };
  row._syncLock = () => {
    sync24HourLock(sh, sm);
    sync24HourLock(eh, em);
  };

  slotsContainer.appendChild(row);
  updateRemoveButtons();
}

function updateRemoveButtons() {
  const rows = slotsContainer.querySelectorAll(".slot-row");
  const editable = canEdit();
  rows.forEach((row) => {
    const btn = row.querySelector(".slot-remove-btn");
    btn.style.visibility = editable && rows.length > 1 ? "visible" : "hidden";
    btn.disabled = !editable;
  });
}

function applyModalEditability() {
  const editable = canEdit();
  const hasExisting = Boolean(selectedDateKey && entriesCache[selectedDateKey]);

  slotsContainer.querySelectorAll("select").forEach((sel) => {
    sel.disabled = !editable;
  });
  slotsContainer.querySelectorAll(".slot-row").forEach((row) => {
    if (typeof row._syncLock === "function") row._syncLock();
  });

  [
    breakInput,
    overtimeHoursInput,
    overtimeMinsInput,
    usedOvertimeHoursInput,
    usedOvertimeMinsInput,
  ].forEach((input) => {
    input.disabled = !editable;
  });

  setZeroHoursBtn.classList.toggle("hidden", !editable);
  addSlotBtn.classList.toggle("hidden", !editable);
  saveBtn.classList.toggle("hidden", !editable);
  deleteEntryBtn.classList.toggle("hidden", !editable || !hasExisting);
  modalLoginBtn.classList.toggle("hidden", editable);
  updateRemoveButtons();
}

function getModalData() {
  const rows = [...slotsContainer.querySelectorAll(".slot-row")];
  const slots = rows.slice(0, 24).map((r) => r._getMinutes());
  const parsedBreak = parseInt(breakInput.value, 10);
  const breakMin = clampInt(Number.isNaN(parsedBreak) ? 0 : parsedBreak, 0, 1440);
  const overtimeMin = readHourMinInputs(overtimeHoursInput, overtimeMinsInput);
  const usedOvertimeMin = readHourMinInputs(usedOvertimeHoursInput, usedOvertimeMinsInput);
  return { slots, breakMin, overtimeMin, usedOvertimeMin };
}

function updatePreview() {
  updateRemoveButtons();
  const { slots, breakMin } = getModalData();
  const total = calcTotalMinutes(slots, breakMin);
  previewValueEl.textContent = formatDuration(total);
}

function openModal(year, month, day) {
  selectedDateKey = formatDateKey(year, month, day);
  const dayOfWeek = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  modalDateTitle.textContent = `${year}年${month}月${day}日（${dayOfWeek}）`;
  showModalError("");

  slotsContainer.innerHTML = "";
  const existing = entriesCache[selectedDateKey];

  if (existing) {
    if (Array.isArray(existing.slots) && existing.slots.length > 0) {
      existing.slots.forEach((s) => addSlotRow(s.startMin, s.endMin));
    } else {
      addSlotRow(0, 0);
    }
    breakInput.value = String(existing.breakMin || 0);
    setHourMinInputs(overtimeHoursInput, overtimeMinsInput, existing.overtimeMin || 0);
    setHourMinInputs(usedOvertimeHoursInput, usedOvertimeMinsInput, existing.usedOvertimeMin || 0);
  } else {
    addSlotRow(540, 1080);
    breakInput.value = "0";
    setHourMinInputs(overtimeHoursInput, overtimeMinsInput, 0);
    setHourMinInputs(usedOvertimeHoursInput, usedOvertimeMinsInput, 0);
  }

  applyModalEditability();
  updatePreview();
  entryModal.classList.remove("hidden");
}

function closeModal() {
  entryModal.classList.add("hidden");
  selectedDateKey = null;
  showModalError("");
}

async function uploadEntriesBatch(entriesMap) {
  const items = Object.entries(entriesMap).filter(([dateKey]) => DATE_KEY_PATTERN.test(dateKey));
  const CHUNK_SIZE = 400;
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    items.slice(i, i + CHUNK_SIZE).forEach(([dateKey, raw]) => {
      const normalized = normalizeEntry(raw);
      if (!normalized) return;
      batch.set(doc(db, WORK_LOGS_COLLECTION, dateKey), {
        ...normalized,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }
}

async function maybeSeedEmptyCloud() {
  if (isAutoSeeding || !canEdit() || !cloudLoaded || cloudHasDocs) return;
  isAutoSeeding = true;
  try {
    await uploadEntriesBatch(loadMergedSeedEntries());
    localStorage.setItem(LEGACY_MIGRATED_KEY, "1");
    setAuthError("");
  } catch (err) {
    console.error("Failed to seed initial entries to Firestore:", err);
    setAuthError("初期データの同期に失敗しました");
  } finally {
    isAutoSeeding = false;
  }
}

async function maybeMigrateNewLegacyEntries() {
  if (isAutoMigrating || !canEdit() || !cloudLoaded || !cloudHasDocs) return;
  if (localStorage.getItem(LEGACY_MIGRATED_KEY)) return;
  const legacy = loadLegacyEntries();
  const toUpload = {};
  Object.entries(legacy).forEach(([dateKey, entry]) => {
    if (!(dateKey in cloudEntries) && !(dateKey in INITIAL_ENTRIES)) {
      toUpload[dateKey] = entry;
    }
  });
  if (Object.keys(toUpload).length === 0) {
    localStorage.setItem(LEGACY_MIGRATED_KEY, "1");
    return;
  }
  isAutoMigrating = true;
  try {
    await uploadEntriesBatch(toUpload);
    localStorage.setItem(LEGACY_MIGRATED_KEY, "1");
  } catch (err) {
    console.error("Legacy local migration failed:", err);
  } finally {
    isAutoMigrating = false;
  }
}

async function handleGoogleLogin() {
  setAuthError("");
  showModalError("");
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    console.error("Google sign-in failed:", err);
    if (err?.code === "auth/popup-blocked") {
      try {
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirectErr) {
        console.error("Google redirect sign-in failed:", redirectErr);
      }
    }
    if (err?.code === "auth/unauthorized-domain") {
      const msg = `このドメイン（${window.location.hostname}）が Firebase の承認済みドメインに未登録です`;
      setAuthError(msg);
      if (!entryModal.classList.contains("hidden")) showModalError(msg);
      return;
    }
    if (err?.code === "auth/popup-closed-by-user" || err?.code === "auth/cancelled-popup-request") {
      return;
    }
    const msg = `ログインに失敗しました（${err?.code || "unknown"}）`;
    setAuthError(msg);
    if (!entryModal.classList.contains("hidden")) showModalError(msg);
  }
}

async function handleLogout() {
  setAuthError("");
  try {
    await signOut(auth);
  } catch (err) {
    console.error("Sign-out failed:", err);
    setAuthError("ログアウトに失敗しました");
  }
}

yearSelect.addEventListener("change", () => {
  currentYear = Number(yearSelect.value);
  renderCalendar();
});

monthSelect.addEventListener("change", () => {
  currentMonth = Number(monthSelect.value);
  renderCalendar();
});

prevMonthBtn.addEventListener("click", () => {
  currentMonth -= 1;
  if (currentMonth < 1) {
    currentMonth = 12;
    currentYear -= 1;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  currentMonth += 1;
  if (currentMonth > 12) {
    currentMonth = 1;
    currentYear += 1;
  }
  renderCalendar();
});

todayBtn.addEventListener("click", () => {
  currentYear = now.getFullYear();
  currentMonth = now.getMonth() + 1;
  renderCalendar();
});

function showOtModalError(message) {
  if (!message) {
    otModalErrorEl.textContent = "";
    otModalErrorEl.classList.add("hidden");
  } else {
    otModalErrorEl.textContent = message;
    otModalErrorEl.classList.remove("hidden");
  }
}

function getOtDeltaMinutes() {
  const sign = Number(otAdjustSignEl.value) < 0 ? -1 : 1;
  const rawH = parseInt(otAdjustHoursEl.value, 10);
  const rawM = parseInt(otAdjustMinsEl.value, 10);
  const h = Number.isNaN(rawH) || rawH < 0 ? 0 : rawH;
  const m = Number.isNaN(rawM) || rawM < 0 ? 0 : rawM;
  return sign * (h * 60 + m);
}

function updateOtPreview() {
  const current = calcOvertimeBalance(entriesCache);
  const delta = getOtDeltaMinutes();
  otCurrentBalanceEl.textContent = formatSignedDuration(current);
  otNextBalanceEl.textContent = formatSignedDuration(current + delta);
  const noteSuffix = overtimeOffsetNote ? `（${overtimeOffsetNote}）` : "";
  otOffsetMetaEl.textContent = `現在の調整累計: ${formatSignedDuration(overtimeOffsetMin)}${noteSuffix}`;
}

function openOvertimeModal() {
  if (!canEdit()) return;
  showOtModalError("");
  otAdjustSignEl.value = "1";
  otAdjustHoursEl.value = "0";
  otAdjustMinsEl.value = "0";
  otAdjustNoteEl.value = overtimeOffsetNote || "";
  updateOtPreview();
  overtimeModal.classList.remove("hidden");
}

function closeOvertimeModal() {
  overtimeModal.classList.add("hidden");
  showOtModalError("");
}

setZeroHoursBtn.addEventListener("click", () => {
  if (!canEdit()) return;
  slotsContainer.innerHTML = "";
  addSlotRow(0, 0);
  breakInput.value = "0";
  applyModalEditability();
  updatePreview();
});

addSlotBtn.addEventListener("click", () => {
  if (!canEdit()) return;
  addSlotRow(0, 0);
  updatePreview();
});

adjustOvertimeBtn.addEventListener("click", openOvertimeModal);
overtimeModalCloseBtn.addEventListener("click", closeOvertimeModal);
otCancelBtn.addEventListener("click", closeOvertimeModal);
overtimeModal.addEventListener("click", (e) => {
  if (e.target === overtimeModal) closeOvertimeModal();
});
[otAdjustSignEl, otAdjustHoursEl, otAdjustMinsEl].forEach((el) => {
  el.addEventListener("input", updateOtPreview);
  el.addEventListener("change", updateOtPreview);
});

overtimeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!canEdit()) return;
  const delta = getOtDeltaMinutes();
  const nextOffset = clampInt(overtimeOffsetMin + delta, -60000, 60000);
  const note = otAdjustNoteEl.value.trim().slice(0, 200);

  otSaveBtn.disabled = true;
  otSaveBtn.textContent = "保存中...";
  showOtModalError("");

  try {
    await setDoc(doc(db, SETTINGS_COLLECTION, OVERTIME_SETTINGS_DOC), {
      offsetMin: nextOffset,
      note,
      updatedAt: serverTimestamp(),
    });
    overtimeOffsetMin = nextOffset;
    overtimeOffsetNote = note;
    saveCachedOvertimeOffset(nextOffset, note);
    renderCalendar();
    closeOvertimeModal();
  } catch (err) {
    console.error("Failed to save overtime adjustment:", err);
    showOtModalError(`クラウド保存に失敗しました（${err?.code || "unknown"}）`);
  } finally {
    otSaveBtn.disabled = false;
    otSaveBtn.textContent = "保存";
  }
});

breakInput.addEventListener("input", updatePreview);

loginBtn.addEventListener("click", handleGoogleLogin);
modalLoginBtn.addEventListener("click", handleGoogleLogin);
logoutBtn.addEventListener("click", handleLogout);

entryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!selectedDateKey || !canEdit()) return;

  const data = getModalData();
  saveBtn.disabled = true;
  deleteEntryBtn.disabled = true;
  saveBtn.textContent = "保存中...";
  showModalError("");

  try {
    await setDoc(doc(db, WORK_LOGS_COLLECTION, selectedDateKey), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    const legacy = loadLegacyEntries();
    if (selectedDateKey in legacy) {
      delete legacy[selectedDateKey];
      writeJsonStorage(LEGACY_STORAGE_KEY, legacy);
    }
    closeModal();
  } catch (err) {
    console.error("Failed to save entry:", err);
    showModalError(`クラウド保存に失敗しました（${err?.code || "unknown"}）`);
  } finally {
    saveBtn.disabled = false;
    deleteEntryBtn.disabled = false;
    saveBtn.textContent = "保存";
  }
});

deleteEntryBtn.addEventListener("click", async () => {
  if (!selectedDateKey || !canEdit()) return;

  saveBtn.disabled = true;
  deleteEntryBtn.disabled = true;
  deleteEntryBtn.textContent = "削除中...";
  showModalError("");

  try {
    await deleteDoc(doc(db, WORK_LOGS_COLLECTION, selectedDateKey));
    const legacy = loadLegacyEntries();
    if (selectedDateKey in legacy) {
      delete legacy[selectedDateKey];
      writeJsonStorage(LEGACY_STORAGE_KEY, legacy);
    }
    closeModal();
  } catch (err) {
    console.error("Failed to delete entry:", err);
    showModalError(`クラウド削除に失敗しました（${err?.code || "unknown"}）`);
  } finally {
    saveBtn.disabled = false;
    deleteEntryBtn.disabled = false;
    deleteEntryBtn.textContent = "削除";
  }
});

modalCloseBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
entryModal.addEventListener("click", (e) => {
  if (e.target === entryModal) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!entryModal.classList.contains("hidden")) closeModal();
    if (!overtimeModal.classList.contains("hidden")) closeOvertimeModal();
  }
});

getRedirectResult(auth).catch((err) => {
  console.error("Redirect sign-in error:", err);
});

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  updateAuthUI();
  if (!entryModal.classList.contains("hidden")) {
    applyModalEditability();
  }
  maybeSeedEmptyCloud();
  maybeMigrateNewLegacyEntries();
});

onSnapshot(
  collection(db, WORK_LOGS_COLLECTION),
  (snapshot) => {
    cloudLoaded = true;
    const nextCloud = {};
    snapshot.forEach((docSnap) => {
      if (!DATE_KEY_PATTERN.test(docSnap.id)) return;
      const normalized = normalizeEntry(docSnap.data());
      if (normalized) {
        nextCloud[docSnap.id] = normalized;
      }
    });

    cloudEntries = nextCloud;
    cloudHasDocs = Object.keys(nextCloud).length > 0;

    if (cloudHasDocs) {
      entriesCache = nextCloud;
      writeJsonStorage(CLOUD_CACHE_KEY, nextCloud);
      maybeMigrateNewLegacyEntries();
    } else {
      entriesCache = loadMergedSeedEntries();
      maybeSeedEmptyCloud();
    }

    setAuthError("");
    renderCalendar();
  },
  (err) => {
    console.error("Firestore onSnapshot error:", err);
    setAuthError(`同期エラー（${err?.code || "unknown"}）`);
  }
);

onSnapshot(
  doc(db, SETTINGS_COLLECTION, OVERTIME_SETTINGS_DOC),
  (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data() || {};
      overtimeOffsetMin = clampInt(data.offsetMin, -60000, 60000);
      overtimeOffsetNote = typeof data.note === "string" ? data.note.slice(0, 200) : "";
      saveCachedOvertimeOffset(overtimeOffsetMin, overtimeOffsetNote);
      renderCalendar();
    }
  },
  (err) => {
    console.warn("Overtime settings listener error:", err);
  }
);

initSelectors();
updateAuthUI();
renderCalendar();
