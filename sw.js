const STORAGE_KEY = "espresso_50_day_habit_tracker_v1";
const TOTAL_DAYS = 50;

const ROUTINE_BLOCKS = [
  {
    id: "morning_prep",
    time: "7:15–7:25 AM",
    title: "Hydration, Soaked Dry Fruits & Seeds",
    items: [
      { id: "lemon_water", label: "1–2 glasses lukewarm lemon water" },
      { id: "dry_fruits", label: "Soaked dry fruits (6–8 peeled almonds, 2–3 walnuts, 5–6 raisins, 1–2 figs)" },
      { id: "soaked_seeds", label: "Soaked seeds (1 tbsp each chia, pumpkin, sunflower)" }
    ]
  },
  {
    id: "morning_workout_skin",
    time: "7:30–8:55 AM",
    title: "Morning Workout & AM Skincare",
    items: [
      { id: "am_workout", label: "Workout (Run: Sat/Sun/Mon; Upper Body: Tue/Wed/Thu; Rest: Fri)" },
      { id: "am_face_wash", label: "Bombay Shaving Co Daily Detan Face Wash" },
      { id: "am_vit_c_moist", label: "Minimalist 10% Vitamin C Serum + moisturizer" },
      { id: "am_sunscreen", label: "Deconstruct Gel Sunscreen SPF 50" }
    ]
  },
  {
    id: "mid_morning_block",
    time: "9:00 AM – 12:45 PM",
    title: "Protein & Shake, Full Stack Block, Fruit & Sunscreen",
    items: [
      { id: "eggs_shake", label: "3 boiled whole eggs + 2–3 egg whites + low-calorie skin/hair shake (200 ml milk, 1/2 papaya/apple, 1 tsp flaxseed, cinnamon/turmeric)" },
      { id: "fullstack_am", label: "10:00 AM — 1 hr of full stack" },
      { id: "fruit_bowl", label: "11:00 AM — Vitamin C fruit bowl" },
      { id: "sunscreen_reapply", label: "12:45 PM — Sunscreen reapplication" }
    ]
  },
  {
    id: "afternoon_block",
    time: "1:30–5:30 PM",
    title: "Lunch, Trading, Walk & Evening Snack",
    items: [
      { id: "lunch_meal", label: "Lunch (150–200 g lean protein, 1 cup dal/rajma/chana, leafy greens, curd/buttermilk, controlled rice/2 chapati)" },
      { id: "trading_session", label: "3:15–4:45 PM — Stock Market Playlist (marketfeed telugu) + TradingView charts" },
      { id: "antioxidant_drink", label: "4:30 PM — Antioxidant drink" },
      { id: "brisk_walk", label: "4:45–5:15 PM — 25–30 min brisk walk" },
      { id: "sprouts_salad", label: "5:30 PM — Sprouts + carrot, beetroot, tomato/lemon (+ optional sweet corn)" }
    ]
  },
  {
    id: "evening_night_block",
    time: "7:00–10:30 PM",
    title: "Python, Dinner, Tamil, Full Stack & Night Routine",
    items: [
      { id: "python_course", label: "6:00–8:00 PM — Python Developer Course (freeCodeCamp)" },
      { id: "dinner_meal", label: "9:00 PM — Light protein dinner + sautéed veggies + 1–2 chapati" },
      { id: "tamil_practice", label: "9:00–10:00 PM — Airlearn Tamil (30 mins)" },
      { id: "fullstack_pm", label: "9:30 PM — Next one hour of full stack course" },
      { id: "pm_skincare", label: "10:00 PM — Night face cleanse + repair serum + moisturizer" },
      { id: "hair_serum", label: "10:05 PM — Bare Anatomy Hair Growth Serum on temples" },
      { id: "lights_out", label: "Lights out by 10:30 PM" }
    ]
  },
  {
    id: "weekly_cycle",
    time: "Weekly Cycle (Sun/Wed/Fri)",
    title: "Hair Wash, Exfoliation & Linen Hygiene",
    items: [
      { id: "hair_wash_cond", label: "Weekly Cycle (Sun/Wed/Fri): Love Beauty & Planet Argan Oil & Lavender Shampoo + Silicone-Free Conditioner (1-hr pre-wash oil massage on Friday)" },
      { id: "sunday_exfoliate", label: "Sunday exfoliation" },
      { id: "fresh_linens", label: "Fresh pillowcase (Sun/Fri) & towel (Sun/Wed/Fri)" }
    ]
  }
];

function getAllHabitIds() {
  return ROUTINE_BLOCKS.flatMap((block) => block.items.map((item) => item.id));
}

function createEmptyDay(dayNum, prevWeight = 75.0) {
  const checked = {};
  getAllHabitIds().forEach((id) => {
    checked[id] = false;
  });

  const mod = dayNum % 7;
  let defaultMode = "Upper Body";
  if (mod === 6 || mod === 0 || mod === 1) defaultMode = "Run";
  if (mod === 5) defaultMode = "Rest";

  return {
    day: dayNum,
    waterLiters: 0,
    workoutMode: defaultMode,
    weightKg: prevWeight,
    checked
  };
}

function createInitialState() {
  const days = {};
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    days[d] = createEmptyDay(d, 75.0);
  }
  return {
    currentDay: 1,
    activeChartView: "daily",
    goal: {
      startWeightKg: 75.0,
      targetWeightKg: 65.0,
      caloriesRange: "1,900–2,100 kcal",
      proteinRange: "110–130 g",
      waterRangeLiters: "3.0–3.5 L"
    },
    days
  };
}

function normalizeState(parsed) {
  const base = createInitialState();
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    if (parsed && parsed.days && parsed.days[d]) {
      base.days[d] = {
        ...base.days[d],
        ...parsed.days[d],
        checked: {
          ...base.days[d].checked,
          ...(parsed.days[d].checked || {})
        }
      };
    }
  }
  base.currentDay = Math.min(TOTAL_DAYS, Math.max(1, Number(parsed && parsed.currentDay) || 1));
  base.activeChartView = ["daily", "weekly", "monthly"].includes(parsed && parsed.activeChartView)
    ? parsed.activeChartView
    : "daily";
  return base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const preview = document.getElementById("jsonPreview");
  if (preview && preview.classList.contains("visible")) {
    preview.value = JSON.stringify(state, null, 2);
  }
}

function getDayCompletion(dayObj) {
  const ids = getAllHabitIds();
  const doneCount = ids.filter((id) => Boolean(dayObj.checked[id])).length;
  const pct = ids.length ? Math.round((doneCount / ids.length) * 100) : 0;
  return { doneCount, totalCount: ids.length, pct };
}

function computeStreak() {
  let streak = 0;
  for (let d = state.currentDay; d >= 1; d -= 1) {
    const { pct } = getDayCompletion(state.days[d]);
    if (pct >= 75) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

function renderDaySelector() {
  const select = document.getElementById("daySelect");
  select.innerHTML = "";
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    const opt = document.createElement("option");
    opt.value = String(d);
    opt.textContent = `Day ${d} of ${TOTAL_DAYS}`;
    if (d === state.currentDay) opt.selected = true;
    select.appendChild(opt);
  }
}

function renderStatsAndControls() {
  const dayObj = state.days[state.currentDay];
  const { doneCount, totalCount, pct } = getDayCompletion(dayObj);
  const streak = computeStreak();

  document.getElementById("dayCompletionVal").textContent = `${pct}%`;
  document.getElementById("dayCompletionSub").textContent = `${doneCount} / ${totalCount} habits done`;
  document.getElementById("streakVal").textContent = `${streak} ${streak === 1 ? "day" : "days"}`;

  const waterText = `${Number(dayObj.waterLiters || 0).toFixed(1)} L`;
  document.getElementById("waterStatVal").textContent = waterText;
  document.getElementById("waterDisplay").textContent = waterText;

  const weightVal = Number(dayObj.weightKg || 75.0).toFixed(1);
  const diffFromTarget = (Number(weightVal) - 65.0).toFixed(1);
  document.getElementById("weightStatVal").textContent = `${weightVal} kg`;
  document.getElementById("weightDeltaVal").textContent = `${diffFromTarget} kg above 65.0 kg target`;
  document.getElementById("weightInput").value = weightVal;

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.classList.toggle("primary", btn.dataset.mode === dayObj.workoutMode);
  });

  document.querySelectorAll(".view-tab").forEach((tab) => {
    tab.classList.toggle("active-tab", tab.dataset.view === state.activeChartView);
  });
}

function renderRoutineBlocks() {
  const container = document.getElementById("routineSections");
  const dayObj = state.days[state.currentDay];
  container.innerHTML = "";

  ROUTINE_BLOCKS.forEach((block) => {
    const card = document.createElement("article");
    card.className = "block-card";

    const head = document.createElement("div");
    head.className = "block-head";
    head.innerHTML = `<strong>${block.title}</strong><span class="block-time">${block.time}</span>`;
    card.appendChild(head);

    block.items.forEach((item) => {
      const isChecked = Boolean(dayObj.checked[item.id]);
      const row = document.createElement("label");
      row.className = `habit-item${isChecked ? " done" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = isChecked;
      checkbox.addEventListener("change", () => {
        state.days[state.currentDay].checked[item.id] = checkbox.checked;
        saveState();
        renderAll();
      });

      const span = document.createElement("span");
      span.className = "habit-text";
      span.textContent = item.label;

      row.appendChild(checkbox);
      row.appendChild(span);
      card.appendChild(row);
    });

    container.appendChild(card);
  });
}

function buildBarSvg(labels, values, maxVal = 100) {
  const width = Math.max(620, labels.length * 26);
  const height = 210;
  const padLeft = 36;
  const padBottom = 34;
  const padTop = 18;
  const plotH = height - padTop - padBottom;
  const barSlot = (width - padLeft - 12) / labels.length;
  const barW = Math.max(8, Math.min(28, barSlot * 0.62));

  let bars = "";
  labels.forEach((lbl, idx) => {
    const val = Math.max(0, Math.min(maxVal, values[idx]));
    const barH = (val / maxVal) * plotH;
    const x = padLeft + idx * barSlot + (barSlot - barW) / 2;
    const y = padTop + (plotH - barH);
    const fill = idx + 1 === state.currentDay && state.activeChartView === "daily" ? "#2A1E17" : "#8A6552";

    bars += `
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${fill}" />
      <text x="${(x + barW / 2).toFixed(1)}" y="${height - 12}" text-anchor="middle" font-size="10" fill="#5A463A">${lbl}</text>
    `;
  });

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Progress Bar Chart">
      <line x1="${padLeft}" y1="${padTop}" x2="${padLeft}" y2="${padTop + plotH}" stroke="#C8BEB2" stroke-width="1" />
      <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - 8}" y2="${padTop + plotH}" stroke="#C8BEB2" stroke-width="1" />
      <text x="6" y="${padTop + 6}" font-size="10" fill="#5A463A">${maxVal}%</text>
      <text x="10" y="${padTop + plotH / 2}" font-size="10" fill="#5A463A">${Math.round(maxVal / 2)}%</text>
      <text x="14" y="${padTop + plotH}" font-size="10" fill="#5A463A">0%</text>
      ${bars}
    </svg>
  `;
}

function renderChartAndGrid() {
  const titleEl = document.getElementById("chartTitle");
  const box = document.getElementById("chartContainer");
  const grid = document.getElementById("consistencyGrid");

  if (state.activeChartView === "daily") {
    titleEl.textContent = "Daily Completion Graph (Days 1–50)";
    const labels = Array.from({ length: TOTAL_DAYS }, (_, i) => `D${i + 1}`);
    const values = Array.from({ length: TOTAL_DAYS }, (_, i) => getDayCompletion(state.days[i + 1]).pct);
    box.innerHTML = buildBarSvg(labels, values, 100);
  } else if (state.activeChartView === "weekly") {
    titleEl.textContent = "Weekly Average Completion Graph";
    const labels = [];
    const values = [];
    for (let start = 1; start <= TOTAL_DAYS; start += 7) {
      const end = Math.min(TOTAL_DAYS, start + 6);
      const weekNum = Math.ceil(start / 7);
      let sum = 0;
      let count = 0;
      for (let d = start; d <= end; d += 1) {
        sum += getDayCompletion(state.days[d]).pct;
        count += 1;
      }
      labels.push(`W${weekNum}`);
      values.push(Math.round(sum / count));
    }
    box.innerHTML = buildBarSvg(labels, values, 100);
  } else {
    titleEl.textContent = "Monthly Average Completion (Cycle 1: Days 1–25 vs Cycle 2: Days 26–50)";
    const c1 = [];
    const c2 = [];
    for (let d = 1; d <= 25; d += 1) c1.push(getDayCompletion(state.days[d]).pct);
    for (let d = 26; d <= 50; d += 1) c2.push(getDayCompletion(state.days[d]).pct);
    const avg1 = Math.round(c1.reduce((a, b) => a + b, 0) / c1.length);
    const avg2 = Math.round(c2.reduce((a, b) => a + b, 0) / c2.length);
    box.innerHTML = buildBarSvg(["Days 1–25", "Days 26–50"], [avg1, avg2], 100);
  }

  grid.innerHTML = "";
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    const { pct } = getDayCompletion(state.days[d]);
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `day-tile${d === state.currentDay ? " selected" : ""}`;
    tile.textContent = `D${d} · ${pct}%`;
    tile.style.backgroundColor = pct === 0 ? "#FFFFFF" : pct < 50 ? "#F4EAE3" : pct < 80 ? "#E2CFC2" : "#2A1E17";
    tile.style.color = pct >= 80 ? "#FFFFFF" : "#2A1E17";
    tile.addEventListener("click", () => {
      state.currentDay = d;
      saveState();
      renderAll();
    });
    grid.appendChild(tile);
  }
}

function renderAll() {
  renderDaySelector();
  renderStatsAndControls();
  renderChartAndGrid();
  renderRoutineBlocks();
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

function bindEvents() {
  document.getElementById("prevDayBtn").addEventListener("click", () => {
    state.currentDay = Math.max(1, state.currentDay - 1);
    saveState();
    renderAll();
  });

  document.getElementById("nextDayBtn").addEventListener("click", () => {
    state.currentDay = Math.min(TOTAL_DAYS, state.currentDay + 1);
    saveState();
    renderAll();
  });

  document.getElementById("daySelect").addEventListener("change", (e) => {
    state.currentDay = Number(e.target.value) || 1;
    saveState();
    renderAll();
  });

  document.getElementById("waterMinusBtn").addEventListener("click", () => {
    const cur = Number(state.days[state.currentDay].waterLiters || 0);
    state.days[state.currentDay].waterLiters = Math.max(0, Number((cur - 0.5).toFixed(1)));
    saveState();
    renderStatsAndControls();
  });

  document.getElementById("waterPlusBtn").addEventListener("click", () => {
    const cur = Number(state.days[state.currentDay].waterLiters || 0);
    state.days[state.currentDay].waterLiters = Math.min(6.0, Number((cur + 0.5).toFixed(1)));
    saveState();
    renderStatsAndControls();
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.days[state.currentDay].workoutMode = btn.dataset.mode;
      saveState();
      renderStatsAndControls();
    });
  });

  document.getElementById("saveWeightBtn").addEventListener("click", () => {
    const val = parseFloat(document.getElementById("weightInput").value);
    if (!Number.isNaN(val) && val >= 40 && val <= 150) {
      state.days[state.currentDay].weightKg = Number(val.toFixed(1));
      saveState();
      renderStatsAndControls();
    }
  });

  document.querySelectorAll(".view-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeChartView = tab.dataset.view;
      saveState();
      renderStatsAndControls();
      renderChartAndGrid();
    });
  });

  document.getElementById("resetDayBtn").addEventListener("click", () => {
    const prevWeight = state.days[state.currentDay].weightKg || 75.0;
    state.days[state.currentDay] = createEmptyDay(state.currentDay, prevWeight);
    saveState();
    renderAll();
  });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tracker-data.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("importJsonBtn").addEventListener("click", () => {
    document.getElementById("jsonFileInput").click();
  });

  document.getElementById("jsonFileInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result || "{}"));
        state = normalizeState(imported);
        saveState();
        renderAll();
      } catch {
        alert("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("toggleJsonBtn").addEventListener("click", () => {
    const preview = document.getElementById("jsonPreview");
    preview.classList.toggle("visible");
    if (preview.classList.contains("visible")) {
      preview.value = JSON.stringify(state, null, 2);
      preview.select();
    }
  });

  document.getElementById("clearAllBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = createInitialState();
    renderAll();
  });
}

bindEvents();
registerServiceWorker();
renderAll();
