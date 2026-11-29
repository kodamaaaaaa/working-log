(() => {
  const STORAGE_KEY = "working_log_entries_v2";
  const IMPORT_FLAG_KEY = "working_log_excel_imported_v1";
  const BASE_OVERTIME_MINUTES = 0; // 2026年8月〜11月の初期データ合計が32時間15分
  const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

  const INITIAL_ENTRIES = {
    "2026-08-17": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-18": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 90, usedOvertimeMin: 0 },
    "2026-08-19": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-20": { slots: [{"startMin": 615, "endMin": 1155}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-21": { slots: [{"startMin": 615, "endMin": 1155}], breakMin: 60, overtimeMin: 25, usedOvertimeMin: 0 },
    "2026-08-23": { slots: [], breakMin: 0, overtimeMin: 200, usedOvertimeMin: 0 },
    "2026-08-24": { slots: [{"startMin": 615, "endMin": 1155}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-25": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-26": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-27": { slots: [{"startMin": 620, "endMin": 1160}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-28": { slots: [{"startMin": 610, "endMin": 1150}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-08-31": { slots: [{"startMin": 610, "endMin": 1150}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-01": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-02": { slots: [{"startMin": 480, "endMin": 1020}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-03": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-04": { slots: [{"startMin": 615, "endMin": 1155}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-07": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-08": { slots: [{"startMin": 610, "endMin": 1150}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-09": { slots: [{"startMin": 610, "endMin": 1150}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-10": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-11": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-14": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-15": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-16": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-17": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-18": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-24": { slots: [{"startMin": 570, "endMin": 1110}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-25": { slots: [{"startMin": 600, "endMin": 1140}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-28": { slots: [{"startMin": 510, "endMin": 1050}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-29": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-09-30": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-01": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-02": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-05": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-06": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-07": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-08": { slots: [{"startMin": 540, "endMin": 1020}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-09": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-14": { slots: [{"startMin": 840, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-15": { slots: [{"startMin": 600, "endMin": 1140}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-16": { slots: [{"startMin": 600, "endMin": 1140}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-19": { slots: [{"startMin": 360, "endMin": 900}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-20": { slots: [{"startMin": 630, "endMin": 1170}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-21": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-22": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-23": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-26": { slots: [{"startMin": 750, "endMin": 1290}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-27": { slots: [{"startMin": 480, "endMin": 1020}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-28": { slots: [{"startMin": 510, "endMin": 1050}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-29": { slots: [{"startMin": 480, "endMin": 1020}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-30": { slots: [{"startMin": 480, "endMin": 1020}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-10-31": { slots: [], breakMin: 0, overtimeMin: 540, usedOvertimeMin: 0 },
    "2026-11-01": { slots: [], breakMin: 0, overtimeMin: 540, usedOvertimeMin: 0 },
    "2026-11-02": { slots: [{"startMin": 480, "endMin": 1020}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-04": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 0, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-05": { slots: [{"startMin": 510, "endMin": 1050}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-06": { slots: [{"startMin": 480, "endMin": 1020}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-09": { slots: [{"startMin": 660, "endMin": 1200}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-10": { slots: [{"startMin": 660, "endMin": 1200}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-11": { slots: [{"startMin": 660, "endMin": 1200}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-12": { slots: [{"startMin": 720, "endMin": 1260}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-13": { slots: [{"startMin": 360, "endMin": 900}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-15": { slots: [], breakMin: 0, overtimeMin: 180, usedOvertimeMin: 0 },
    "2026-11-16": { slots: [{"startMin": 690, "endMin": 1230}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-17": { slots: [{"startMin": 240, "endMin": 780}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-18": { slots: [{"startMin": 360, "endMin": 900}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-19": { slots: [{"startMin": 360, "endMin": 900}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-20": { slots: [{"startMin": 360, "endMin": 900}], breakMin: 60, overtimeMin: 360, usedOvertimeMin: 0 },
    "2026-11-21": { slots: [{"startMin": 480, "endMin": 720}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-24": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-25": { slots: [{"startMin": 540, "endMin": 1080}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-26": { slots: [{"startMin": 540, "endMin": 900}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
    "2026-11-27": { slots: [{"startMin": 540, "endMin": 780}], breakMin: 60, overtimeMin: 0, usedOvertimeMin: 0 },
  };

  const now = new Date();
  let currentYear = now.getFullYear();
  let currentMonth = now.getMonth() + 1;
  let selectedDateKey = null;

  const yearSelect = document.getElementById("year-select");
  const monthSelect = document.getElementById("month-select");
  const prevMonthBtn = document.getElementById("prev-month-btn");
  const nextMonthBtn = document.getElementById("next-month-btn");
  const todayBtn = document.getElementById("today-btn");
  const calendarBody = document.getElementById("calendar-body");
  const monthlyDaysEl = document.getElementById("monthly-days");
  const monthlyTotalEl = document.getElementById("monthly-total");
  const monthlyOvertimeEl = document.getElementById("monthly-overtime");
  const monthlyUsedEl = document.getElementById("monthly-used");
  const overtimeBalanceEl = document.getElementById("overtime-balance");
  const exportBtn = document.getElementById("export-btn");
  const importBtn = document.getElementById("import-btn");
  const importFileInput = document.getElementById("import-file-input");

  const entryModal = document.getElementById("entry-modal");
  const modalDateTitle = document.getElementById("modal-date-title");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const cancelBtn = document.getElementById("cancel-btn");
  const deleteEntryBtn = document.getElementById("delete-entry-btn");
  const entryForm = document.getElementById("entry-form");
  const slotsContainer = document.getElementById("slots-container");
  const addSlotBtn = document.getElementById("add-slot-btn");
  const breakInput = document.getElementById("break-input");
  const overtimeHoursInput = document.getElementById("overtime-hours-input");
  const overtimeMinsInput = document.getElementById("overtime-mins-input");
  const usedOvertimeHoursInput = document.getElementById("used-overtime-hours-input");
  const usedOvertimeMinsInput = document.getElementById("used-overtime-mins-input");
  const previewValueEl = document.getElementById("preview-value");

  function pad2(num) {
    return String(num).padStart(2, "0");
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
    return h * 60 + m;
  }

  function setHourMinInputs(hoursInput, minsInput, totalMinutes) {
    const safe = Math.max(0, totalMinutes || 0);
    hoursInput.value = String(Math.floor(safe / 60));
    minsInput.value = String(safe % 60);
  }

  function calcOvertimeBalance(entries) {
    return Object.values(entries).reduce((acc, entry) => {
      if (!entry) return acc;
      const ot = entry.overtimeMin || 0;
      const used = entry.usedOvertimeMin || 0;
      return acc + ot - used;
    }, BASE_OVERTIME_MINUTES);
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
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
    const entries = loadEntries();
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

    monthlyDaysEl.textContent = `${monthlyWorkDays}日`;
    monthlyTotalEl.textContent = formatDuration(monthlyWorkMinutes);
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
      return { startMin: sMin, endMin: eMin };
    };

    slotsContainer.appendChild(row);
    updateRemoveButtons();
  }

  function updateRemoveButtons() {
    const rows = slotsContainer.querySelectorAll(".slot-row");
    rows.forEach((row) => {
      const btn = row.querySelector(".slot-remove-btn");
      btn.style.visibility = rows.length > 1 ? "visible" : "hidden";
    });
  }

  function getModalData() {
    const rows = [...slotsContainer.querySelectorAll(".slot-row")];
    const slots = rows.map((r) => r._getMinutes());
    const parsedBreak = parseInt(breakInput.value, 10);
    const breakMin = Number.isNaN(parsedBreak) || parsedBreak < 0 ? 0 : parsedBreak;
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

    slotsContainer.innerHTML = "";
    const entries = loadEntries();
    const existing = entries[selectedDateKey];

    if (existing) {
      if (Array.isArray(existing.slots) && existing.slots.length > 0) {
        existing.slots.forEach((s) => addSlotRow(s.startMin, s.endMin));
      } else {
        addSlotRow(0, 0);
      }
      breakInput.value = String(existing.breakMin || 0);
      setHourMinInputs(overtimeHoursInput, overtimeMinsInput, existing.overtimeMin || 0);
      setHourMinInputs(usedOvertimeHoursInput, usedOvertimeMinsInput, existing.usedOvertimeMin || 0);
      deleteEntryBtn.classList.remove("hidden");
    } else {
      addSlotRow(540, 1080);
      breakInput.value = "0";
      setHourMinInputs(overtimeHoursInput, overtimeMinsInput, 0);
      setHourMinInputs(usedOvertimeHoursInput, usedOvertimeMinsInput, 0);
      deleteEntryBtn.classList.add("hidden");
    }

    updatePreview();
    entryModal.classList.remove("hidden");
  }

  function closeModal() {
    entryModal.classList.add("hidden");
    selectedDateKey = null;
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

  addSlotBtn.addEventListener("click", () => {
    addSlotRow(0, 0);
    updatePreview();
  });

  breakInput.addEventListener("input", updatePreview);

  entryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedDateKey) return;

    const { slots, breakMin, overtimeMin, usedOvertimeMin } = getModalData();
    const entries = loadEntries();
    entries[selectedDateKey] = { slots, breakMin, overtimeMin, usedOvertimeMin };
    saveEntries(entries);

    closeModal();
    renderCalendar();
  });

  deleteEntryBtn.addEventListener("click", () => {
    if (!selectedDateKey) return;
    const entries = loadEntries();
    delete entries[selectedDateKey];
    saveEntries(entries);

    closeModal();
    renderCalendar();
  });

  modalCloseBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);
  entryModal.addEventListener("click", (e) => {
    if (e.target === entryModal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !entryModal.classList.contains("hidden")) {
      closeModal();
    }
  });

  exportBtn.addEventListener("click", () => {
    const entries = loadEntries();
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `working-log-${formatDateKey(now.getFullYear(), now.getMonth() + 1, now.getDate())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  importBtn.addEventListener("click", () => {
    importFileInput.value = "";
    importFileInput.click();
  });

  importFileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          alert("JSONの形式が正しくありません。");
          return;
        }
        const entries = loadEntries();
        let count = 0;
        Object.entries(parsed).forEach(([dateKey, data]) => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !data || typeof data !== "object") return;
          entries[dateKey] = {
            slots: Array.isArray(data.slots) ? data.slots : [],
            breakMin: Math.max(0, Number(data.breakMin) || 0),
            overtimeMin: Math.max(0, Number(data.overtimeMin) || 0),
            usedOvertimeMin: Math.max(0, Number(data.usedOvertimeMin) || 0),
          };
          count += 1;
        });
        saveEntries(entries);
        localStorage.setItem(IMPORT_FLAG_KEY, "1");
        renderCalendar();
        alert(`${count}件のデータを読み込みました。`);
      } catch {
        alert("JSONファイルの読み込みに失敗しました。");
      }
    };
    reader.readAsText(file);
  });

  function seedInitialEntries() {
    if (localStorage.getItem(IMPORT_FLAG_KEY)) return;
    const entries = loadEntries();
    Object.entries(INITIAL_ENTRIES).forEach(([dateKey, data]) => {
      if (!entries[dateKey]) {
        entries[dateKey] = data;
      }
    });
    saveEntries(entries);
    localStorage.setItem(IMPORT_FLAG_KEY, "1");
  }

  seedInitialEntries();
  initSelectors();
  renderCalendar();
})();
