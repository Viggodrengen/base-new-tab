const STORAGE_KEY = "baseStartStateV1";
const LEGACY_STORAGE_KEYS = ["victorNewTabStateV2", "victorNewTabStateV1"];
const MODES = ["Personal", "Work", "Study", "Random"];
const BOOKMARK_PRESET_VERSION = 3;

const BOOKMARK_PRESET_APPS = [
  { name: "YouTube", url: "https://youtube.com", icon: "🤩", mode: "Personal" },
  { name: "Spotify", url: "https://open.spotify.com", icon: "🎵", mode: "Personal" },
  { name: "Pinterest", url: "https://www.pinterest.com", icon: "💅", mode: "Personal" },
  { name: "Maps", url: "https://www.google.com/maps", icon: "🧭", mode: "Personal" },
  { name: "Gmail", url: "https://mail.google.com", icon: "📨", mode: "Work" },
  { name: "Calendar", url: "https://calendar.google.com", icon: "📆", mode: "Work" },
  { name: "Notion", url: "https://www.notion.so", icon: "🧠", mode: "Work" },
  { name: "Slack", url: "https://slack.com/signin", icon: "⚡", mode: "Work" },
  { name: "GitHub", url: "https://github.com", icon: "👾", mode: "Work" },
  { name: "ChatGPT", url: "https://chatgpt.com", icon: "🤖", mode: "Work" },
  { name: "Google Drive", url: "https://drive.google.com", icon: "☁", mode: "Study" },
  { name: "Google Docs", url: "https://docs.google.com", icon: "📄", mode: "Study" },
  { name: "Moodle", url: "https://moodle.org", icon: "🎓", mode: "Study" },
  { name: "Translate", url: "https://translate.google.com", icon: "🗣", mode: "Study" },
  { name: "Wikipedia", url: "https://www.wikipedia.org", icon: "📚", mode: "Random" }
];

const MODERN_ICON_BY_HOST = {
  "youtube.com": "🤩",
  "open.spotify.com": "🎵",
  "calendar.google.com": "📆",
  "mail.google.com": "📨",
  "slack.com": "⚡",
  "notion.so": "🧠",
  "chatgpt.com": "🤖",
  "moodle.org": "🎓",
  "drive.google.com": "☁",
  "docs.google.com": "📄",
  "pinterest.com": "💅",
  "github.com": "👾",
  "translate.google.com": "🗣",
  "google.com": "🧭",
  "wikipedia.org": "📚"
};

const THEMES = [
  { id: "light", label: "Paper Cream", swatch: "#efeccd" },
  { id: "dark", label: "Poster Orange", swatch: "#ff6a1c" },
  { id: "warm-beige", label: "Aqua Mint", swatch: "#9fe8d9" },
  { id: "deep-black", label: "Acid Lime", swatch: "#9dbf33" },
  { id: "soft-blue", label: "Bubblegum Pink", swatch: "#f7b1dc" },
  { id: "forest-green", label: "Underberg Yellow", swatch: "#f4df2a" }
];

const FALLBACK_LOCATION = {
  latitude: 55.6761,
  longitude: 12.5683,
  city: "Your location"
};

const DEFAULT_STATE = {
  userName: "Your name",
  theme: "light",
  focus: "",
  bookmarksPresetVersion: 0,
  modeOrder: createDefaultModeOrder(),
  collapsedModes: createDefaultCollapsedModes(),
  apps: [
    { id: makeId(), name: "YouTube", url: "https://youtube.com", icon: "🤩", mode: "Personal" },
    { id: makeId(), name: "Spotify", url: "https://open.spotify.com", icon: "🎵", mode: "Personal" },
    { id: makeId(), name: "Pinterest", url: "https://www.pinterest.com", icon: "💅", mode: "Personal" },
    { id: makeId(), name: "Maps", url: "https://www.google.com/maps", icon: "🧭", mode: "Personal" },
    { id: makeId(), name: "Gmail", url: "https://mail.google.com", icon: "📨", mode: "Work" },
    { id: makeId(), name: "Slack", url: "https://slack.com/signin", icon: "⚡", mode: "Work" },
    { id: makeId(), name: "Notion", url: "https://www.notion.so", icon: "🧠", mode: "Work" },
    { id: makeId(), name: "GitHub", url: "https://github.com", icon: "👾", mode: "Work" },
    { id: makeId(), name: "ChatGPT", url: "https://chatgpt.com", icon: "🤖", mode: "Work" },
    { id: makeId(), name: "Moodle", url: "https://moodle.org", icon: "🎓", mode: "Study" },
    { id: makeId(), name: "Google Drive", url: "https://drive.google.com", icon: "☁", mode: "Study" },
    { id: makeId(), name: "Google Docs", url: "https://docs.google.com", icon: "📄", mode: "Study" },
    { id: makeId(), name: "Translate", url: "https://translate.google.com", icon: "🗣", mode: "Study" },
    { id: makeId(), name: "Wikipedia", url: "https://www.wikipedia.org", icon: "📚", mode: "Random" }
  ]
};

const state = structuredClone(DEFAULT_STATE);
const ui = {};
const appDragState = {
  appId: null,
  mode: null,
  overId: null,
  place: null
};
const modeDragState = {
  mode: null,
  overMode: null,
  place: null
};

init();

async function init() {
  bindUi();
  hydrateState(await readState());
  if (applyBookmarkPresetIfNeeded()) {
    saveState();
  }
  renderModeOptions();
  applyTheme();
  renderThemeButtons();
  renderClock();
  renderGreeting();
  renderFocus();
  renderSections();
  setWeatherLoading();
  loadWeather();

  setInterval(renderClock, 1000);
  setInterval(renderGreeting, 60000);
  setInterval(loadWeather, 20 * 60 * 1000);
}

function bindUi() {
  ui.clock = document.getElementById("clock");
  ui.greeting = document.getElementById("greeting");
  ui.weatherTemp = document.getElementById("weatherTemp");
  ui.weatherText = document.getElementById("weatherText");
  ui.themeToggleButton = document.getElementById("themeToggleButton");
  ui.themeMenu = document.getElementById("themeMenu");
  ui.themePicker = document.getElementById("themePicker");
  ui.searchInput = document.getElementById("searchInput");
  ui.focusInput = document.getElementById("focusInput");
  ui.appsSections = document.getElementById("appsSections");
  ui.addAppButton = document.getElementById("addAppButton");
  ui.appDialog = document.getElementById("appDialog");
  ui.appForm = document.getElementById("appForm");
  ui.dialogTitle = document.getElementById("dialogTitle");
  ui.appIdInput = document.getElementById("appIdInput");
  ui.appNameInput = document.getElementById("appNameInput");
  ui.appUrlInput = document.getElementById("appUrlInput");
  ui.appIconInput = document.getElementById("appIconInput");
  ui.appModeInput = document.getElementById("appModeInput");
  ui.cancelDialogButton = document.getElementById("cancelDialogButton");
  ui.appCardTemplate = document.getElementById("appCardTemplate");
  ui.modeSectionTemplate = document.getElementById("modeSectionTemplate");

  ui.searchInput.addEventListener("input", renderSections);
  ui.focusInput.addEventListener("input", onFocusInput);
  ui.addAppButton.addEventListener("click", () => openAppDialog(null, state.modeOrder[0] || MODES[0]));
  ui.cancelDialogButton.addEventListener("click", closeDialog);
  ui.appForm.addEventListener("submit", onSubmitAppForm);
  ui.appsSections.addEventListener("click", onSectionsClick);
  ui.appsSections.addEventListener("dragstart", onSectionsDragStart);
  ui.appsSections.addEventListener("dragover", onSectionsDragOver);
  ui.appsSections.addEventListener("drop", onSectionsDrop);
  ui.appsSections.addEventListener("dragend", onSectionsDragEnd);

  ui.themeToggleButton.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleThemeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!ui.themeMenu.hidden && !event.target.closest(".theme-area")) {
      closeThemeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeThemeMenu();
    }
  });
}

function hydrateState(savedState) {
  const merged = { ...DEFAULT_STATE, ...savedState };
  state.userName = String(merged.userName || DEFAULT_STATE.userName).trim() || DEFAULT_STATE.userName;
  state.theme = THEMES.some((theme) => theme.id === merged.theme) ? merged.theme : DEFAULT_STATE.theme;
  state.focus = String(merged.focus || "");
  state.bookmarksPresetVersion = Number(merged.bookmarksPresetVersion || 0);
  state.modeOrder = normalizeModeOrder(merged.modeOrder);
  state.collapsedModes = normalizeCollapsedModes(merged.collapsedModes);
  state.apps = Array.isArray(merged.apps) ? merged.apps.map(normalizeApp).filter(Boolean) : [];

  if (state.apps.length === 0) {
    state.apps = structuredClone(DEFAULT_STATE.apps);
  }
}

function createDefaultModeOrder() {
  return [...MODES];
}

function normalizeModeName(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const legacyMap = {
    Privat: "Personal",
    Arbejde: "Work",
    Studie: "Study"
  };
  const mapped = legacyMap[trimmed] || trimmed;
  return MODES.includes(mapped) ? mapped : null;
}

function normalizeModeOrder(value) {
  if (!Array.isArray(value)) {
    return createDefaultModeOrder();
  }

  const seen = new Set();
  const cleaned = [];
  for (const mode of value) {
    const normalizedMode = normalizeModeName(mode);
    if (!normalizedMode || seen.has(normalizedMode)) continue;
    seen.add(normalizedMode);
    cleaned.push(normalizedMode);
  }

  for (const mode of MODES) {
    if (!seen.has(mode)) {
      cleaned.push(mode);
    }
  }

  return cleaned;
}

function createDefaultCollapsedModes() {
  const defaults = {};
  for (const mode of MODES) {
    defaults[mode] = false;
  }
  return defaults;
}

function normalizeCollapsedModes(value) {
  const defaults = createDefaultCollapsedModes();
  if (!value || typeof value !== "object") {
    return defaults;
  }
  const normalized = { ...defaults };
  for (const [rawMode, rawValue] of Object.entries(value)) {
    const normalizedMode = normalizeModeName(rawMode);
    if (!normalizedMode) continue;
    normalized[normalizedMode] = Boolean(rawValue);
  }
  return normalized;
}

function applyBookmarkPresetIfNeeded() {
  if (state.bookmarksPresetVersion >= BOOKMARK_PRESET_VERSION) {
    return false;
  }

  for (const presetApp of BOOKMARK_PRESET_APPS) {
    const normalizedPresetApp = normalizeApp(presetApp);
    if (!normalizedPresetApp) continue;

    const existingIndex = state.apps.findIndex((app) => isSameApp(app, normalizedPresetApp));
    if (existingIndex === -1) {
      state.apps.unshift({ ...normalizedPresetApp, id: makeId() });
      continue;
    }

    const existingApp = state.apps[existingIndex];
    const hasDiff =
      existingApp.name !== normalizedPresetApp.name ||
      existingApp.url !== normalizedPresetApp.url ||
      existingApp.icon !== normalizedPresetApp.icon ||
      existingApp.mode !== normalizedPresetApp.mode;

    if (hasDiff) {
      state.apps[existingIndex] = {
        ...existingApp,
        ...normalizedPresetApp,
        id: existingApp.id
      };
    }
  }

  // Refresh icon style for existing apps to keep visual tone consistent.
  state.apps = state.apps.map((app) => {
    const icon = getModernIconForApp(app);
    return icon && icon !== app.icon ? { ...app, icon } : app;
  });

  state.bookmarksPresetVersion = BOOKMARK_PRESET_VERSION;
  return true;
}

function getModernIconForApp(app) {
  try {
    const parsed = new URL(app.url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "google.com" && parsed.pathname.startsWith("/maps")) {
      return "🧭";
    }
    return MODERN_ICON_BY_HOST[host] || null;
  } catch {
    return null;
  }
}

function isSameApp(left, right) {
  const leftName = left.name.toLowerCase();
  const rightName = right.name.toLowerCase();
  if (leftName === rightName) return true;

  const leftHost = getComparableHost(left.url);
  const rightHost = getComparableHost(right.url);
  return Boolean(leftHost && leftHost === rightHost);
}

function getComparableHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function normalizeApp(app) {
  if (!app || typeof app !== "object") return null;
  const name = String(app.name || "").trim();
  const url = normalizeUrl(String(app.url || "").trim());
  const icon = String(app.icon || "").trim().slice(0, 3);
  const mode = normalizeModeName(app.mode) || MODES[0];
  if (!name || !url) return null;
  return {
    id: app.id || makeId(),
    name,
    url,
    icon,
    mode
  };
}

function renderClock() {
  const now = new Date();
  ui.clock.textContent = now.toLocaleTimeString("da-DK", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function renderGreeting() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good day" : "Good evening";
  ui.greeting.textContent = `${greeting}, ${state.userName}`;
}

function renderFocus() {
  ui.focusInput.value = state.focus;
}

function onFocusInput() {
  state.focus = ui.focusInput.value;
  saveState();
}

function renderThemeButtons() {
  ui.themePicker.innerHTML = "";
  for (const theme of THEMES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `theme-btn${state.theme === theme.id ? " active" : ""}`;
    btn.dataset.theme = theme.id;

    const left = document.createElement("span");
    left.className = "theme-btn-left";
    left.innerHTML = `<span class="swatch" style="background:${theme.swatch}"></span><span>${theme.label}</span>`;

    const check = document.createElement("span");
    check.className = "theme-check";
    check.textContent = state.theme === theme.id ? "Selected" : "";

    btn.appendChild(left);
    btn.appendChild(check);
    btn.addEventListener("click", () => {
      state.theme = theme.id;
      saveState();
      applyTheme();
      renderThemeButtons();
    });
    ui.themePicker.appendChild(btn);
  }
}

function toggleThemeMenu() {
  const isOpen = !ui.themeMenu.hidden;
  if (isOpen) {
    closeThemeMenu();
    return;
  }
  ui.themeMenu.hidden = false;
  ui.themeToggleButton.setAttribute("aria-expanded", "true");
}

function closeThemeMenu() {
  ui.themeMenu.hidden = true;
  ui.themeToggleButton.setAttribute("aria-expanded", "false");
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
}

function renderModeOptions() {
  ui.appModeInput.innerHTML = "";
  for (const mode of state.modeOrder) {
    const option = document.createElement("option");
    option.value = mode;
    option.textContent = mode;
    ui.appModeInput.appendChild(option);
  }
}

function renderSections() {
  const query = ui.searchInput.value.trim().toLowerCase();
  const isSearching = query.length > 0;
  ui.appsSections.innerHTML = "";

  const fragment = document.createDocumentFragment();
  let visibleCount = 0;

  for (const mode of state.modeOrder) {
    const modeApps = state.apps.filter((app) => app.mode === mode);
    const filteredApps = isSearching ? modeApps.filter((app) => appMatchesSearch(app, query)) : modeApps;

    if (isSearching && filteredApps.length === 0) {
      continue;
    }

    const section = ui.modeSectionTemplate.content.firstElementChild.cloneNode(true);
    const modeToggle = section.querySelector(".mode-toggle");
    const title = section.querySelector(".mode-title");
    const chevron = section.querySelector(".mode-chevron");
    const modeDragHandle = section.querySelector(".mode-drag-handle");
    const grid = section.querySelector(".mode-grid");
    const addBtn = section.querySelector(".add-mode-btn");
    const collapsed = Boolean(state.collapsedModes[mode]);

    section.dataset.mode = mode;
    title.textContent = mode;
    modeToggle.dataset.toggleMode = mode;
    modeToggle.setAttribute("aria-expanded", String(!collapsed));
    chevron.textContent = collapsed ? "▸" : "▾";
    modeDragHandle.dataset.modeDragHandle = mode;
    modeDragHandle.draggable = !isSearching;
    modeDragHandle.title = isSearching
      ? "Clear search to reorder sections"
      : "Drag section";
    modeDragHandle.setAttribute(
      "aria-label",
      isSearching ? "Clear search to reorder sections" : "Drag section"
    );
    addBtn.dataset.addMode = mode;
    section.classList.toggle("collapsed", collapsed);
    visibleCount += filteredApps.length;

    if (filteredApps.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-row";
      empty.textContent = "No apps yet.";
      grid.appendChild(empty);
    } else {
      for (const app of filteredApps) {
        const row = ui.appCardTemplate.content.firstElementChild.cloneNode(true);
        const iconEl = row.querySelector(".app-icon");
        const nameEl = row.querySelector(".app-name");
        const urlEl = row.querySelector(".app-url");
        const openBtn = row.querySelector(".app-open");
        const dragHandle = row.querySelector(".drag-handle");
        const editBtn = row.querySelector(".edit-btn");
        const deleteBtn = row.querySelector(".delete-btn");

        iconEl.textContent = app.icon || "🔗";
        nameEl.textContent = app.name;
        urlEl.textContent = getHostName(app.url);
        row.dataset.appId = app.id;
        row.dataset.mode = mode;
        openBtn.dataset.openId = app.id;
        dragHandle.dataset.dragHandleId = app.id;
        dragHandle.draggable = !isSearching;
        dragHandle.setAttribute(
          "aria-label",
          isSearching ? "Clear search to reorder apps" : "Drag to reorder app"
        );
        dragHandle.title = isSearching ? "Clear search to reorder apps" : "Drag to reorder app";
        editBtn.dataset.editId = app.id;
        deleteBtn.dataset.deleteId = app.id;

        grid.appendChild(row);
      }
    }

    fragment.appendChild(section);
  }

  if (isSearching && visibleCount === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-row";
    empty.textContent = "No apps match your search.";
    ui.appsSections.appendChild(empty);
    return;
  }

  ui.appsSections.appendChild(fragment);
}

function onSectionsClick(event) {
  const openId = event.target.closest("[data-open-id]")?.dataset.openId;
  const editId = event.target.closest("[data-edit-id]")?.dataset.editId;
  const deleteId = event.target.closest("[data-delete-id]")?.dataset.deleteId;
  const addMode = event.target.closest("[data-add-mode]")?.dataset.addMode;
  const toggleMode = event.target.closest("[data-toggle-mode]")?.dataset.toggleMode;

  if (openId) {
    const app = state.apps.find((item) => item.id === openId);
    if (app) {
      window.location.href = app.url;
    }
    return;
  }

  if (editId) {
    const app = state.apps.find((item) => item.id === editId);
    if (app) {
      openAppDialog(app);
    }
    return;
  }

  if (deleteId) {
    const app = state.apps.find((item) => item.id === deleteId);
    if (!app) return;
    if (!window.confirm(`Delete "${app.name}"?`)) return;
    state.apps = state.apps.filter((item) => item.id !== app.id);
    saveState();
    renderSections();
    return;
  }

  if (addMode) {
    openAppDialog(null, addMode);
    return;
  }

  if (toggleMode) {
    state.collapsedModes[toggleMode] = !state.collapsedModes[toggleMode];
    saveState();
    renderSections();
  }
}

function onSectionsDragStart(event) {
  const isSearching = ui.searchInput.value.trim().length > 0;
  const modeHandle = event.target.closest("[data-mode-drag-handle]");
  if (modeHandle) {
    if (isSearching) {
      event.preventDefault();
      return;
    }

    const section = modeHandle.closest(".mode-section");
    if (!section) {
      event.preventDefault();
      return;
    }

    modeDragState.mode = section.dataset.mode;
    section.classList.add("mode-dragging");

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", modeDragState.mode || "");
    }
    return;
  }

  const appHandle = event.target.closest("[data-drag-handle-id]");
  if (!appHandle || isSearching) {
    event.preventDefault();
    return;
  }

  const row = appHandle.closest(".app-row");
  if (!row) {
    event.preventDefault();
    return;
  }

  appDragState.appId = row.dataset.appId;
  appDragState.mode = row.dataset.mode;
  row.classList.add("dragging");

  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", appDragState.appId || "");
  }
}

function onSectionsDragOver(event) {
  if (modeDragState.mode) {
    const section = event.target.closest(".mode-section");
    if (!section) return;
    if (section.dataset.mode === modeDragState.mode) return;

    event.preventDefault();
    const sectionRect = section.getBoundingClientRect();
    const placeBefore = event.clientY < sectionRect.top + sectionRect.height / 2;

    clearModeDropIndicators();
    section.classList.add(placeBefore ? "mode-drop-before" : "mode-drop-after");
    modeDragState.overMode = section.dataset.mode;
    modeDragState.place = placeBefore ? "before" : "after";
    return;
  }

  if (!appDragState.appId || !appDragState.mode) return;

  const row = event.target.closest(".app-row");
  const grid = event.target.closest(".mode-grid");
  if (!grid || !row) return;
  if (row.dataset.mode !== appDragState.mode) return;
  if (row.dataset.appId === appDragState.appId) return;

  event.preventDefault();

  const rowRect = row.getBoundingClientRect();
  const placeBefore = event.clientY < rowRect.top + rowRect.height / 2;

  clearAppDropIndicators();
  row.classList.add(placeBefore ? "drop-before" : "drop-after");
  appDragState.overId = row.dataset.appId;
  appDragState.place = placeBefore ? "before" : "after";
}

function onSectionsDrop(event) {
  if (modeDragState.mode) {
    event.preventDefault();

    if (!modeDragState.overMode || !modeDragState.place) {
      resetModeDragState();
      return;
    }

    const moved = reorderModes(modeDragState.mode, modeDragState.overMode, modeDragState.place);
    resetModeDragState();
    if (!moved) return;
    renderModeOptions();
    saveState();
    renderSections();
    return;
  }

  if (!appDragState.appId || !appDragState.mode) return;
  event.preventDefault();

  if (!appDragState.overId || !appDragState.place) {
    resetAppDragState();
    return;
  }

  const moved = reorderAppsInMode(
    appDragState.mode,
    appDragState.appId,
    appDragState.overId,
    appDragState.place
  );
  resetAppDragState();

  if (!moved) return;
  saveState();
  renderSections();
}

function onSectionsDragEnd() {
  resetAppDragState();
  resetModeDragState();
}

function resetAppDragState() {
  clearAppDropIndicators();
  ui.appsSections.querySelectorAll(".app-row.dragging").forEach((row) => row.classList.remove("dragging"));
  appDragState.appId = null;
  appDragState.mode = null;
  appDragState.overId = null;
  appDragState.place = null;
}

function clearAppDropIndicators() {
  ui.appsSections.querySelectorAll(".app-row.drop-before, .app-row.drop-after").forEach((row) => {
    row.classList.remove("drop-before", "drop-after");
  });
}

function resetModeDragState() {
  clearModeDropIndicators();
  ui.appsSections
    .querySelectorAll(".mode-section.mode-dragging")
    .forEach((section) => section.classList.remove("mode-dragging"));
  modeDragState.mode = null;
  modeDragState.overMode = null;
  modeDragState.place = null;
}

function clearModeDropIndicators() {
  ui.appsSections
    .querySelectorAll(".mode-section.mode-drop-before, .mode-section.mode-drop-after")
    .forEach((section) => {
      section.classList.remove("mode-drop-before", "mode-drop-after");
    });
}

function reorderModes(movingMode, anchorMode, place) {
  const order = [...state.modeOrder];
  const movingIndex = order.indexOf(movingMode);
  const anchorIndex = order.indexOf(anchorMode);
  if (movingIndex === -1 || anchorIndex === -1) return false;

  order.splice(movingIndex, 1);
  const anchorIndexAfterRemoval = order.indexOf(anchorMode);
  if (anchorIndexAfterRemoval === -1) return false;

  const insertIndex = place === "before" ? anchorIndexAfterRemoval : anchorIndexAfterRemoval + 1;
  order.splice(insertIndex, 0, movingMode);
  state.modeOrder = order;
  return true;
}

function reorderAppsInMode(mode, movingId, anchorId, place) {
  const modeApps = state.apps.filter((app) => app.mode === mode);
  const movingIndex = modeApps.findIndex((app) => app.id === movingId);
  const anchorIndex = modeApps.findIndex((app) => app.id === anchorId);
  if (movingIndex === -1 || anchorIndex === -1) return false;

  const [movingApp] = modeApps.splice(movingIndex, 1);
  const anchorIndexAfterRemoval = modeApps.findIndex((app) => app.id === anchorId);
  if (anchorIndexAfterRemoval === -1) return false;
  const insertIndex = place === "before" ? anchorIndexAfterRemoval : anchorIndexAfterRemoval + 1;
  modeApps.splice(insertIndex, 0, movingApp);

  let cursor = 0;
  state.apps = state.apps.map((app) => {
    if (app.mode !== mode) return app;
    const next = modeApps[cursor];
    cursor += 1;
    return next;
  });
  return true;
}

function openAppDialog(app = null, preferredMode = state.modeOrder[0] || MODES[0]) {
  const isEditing = Boolean(app);
  ui.dialogTitle.textContent = isEditing ? "Edit app" : "Add app";
  ui.appIdInput.value = isEditing ? app.id : "";
  ui.appNameInput.value = isEditing ? app.name : "";
  ui.appUrlInput.value = isEditing ? app.url : "";
  ui.appIconInput.value = isEditing ? app.icon : "";
  ui.appModeInput.value = isEditing ? app.mode : preferredMode;

  if (typeof ui.appDialog.showModal === "function") {
    ui.appDialog.showModal();
  } else {
    ui.appDialog.setAttribute("open", "open");
  }
}

function closeDialog() {
  if (typeof ui.appDialog.close === "function") {
    ui.appDialog.close();
  } else {
    ui.appDialog.removeAttribute("open");
  }
}

function onSubmitAppForm(event) {
  event.preventDefault();

  const editingId = ui.appIdInput.value.trim();
  const name = ui.appNameInput.value.trim();
  const url = normalizeUrl(ui.appUrlInput.value.trim());
  const icon = ui.appIconInput.value.trim().slice(0, 3);
  const mode = MODES.includes(ui.appModeInput.value)
    ? ui.appModeInput.value
    : state.modeOrder[0] || MODES[0];

  if (!name || !url) return;

  if (editingId) {
    state.apps = state.apps.map((app) =>
      app.id === editingId ? { ...app, name, url, icon, mode } : app
    );
  } else {
    state.apps.unshift({ id: makeId(), name, url, icon, mode });
  }

  saveState();
  closeDialog();
  renderSections();
}

function appMatchesSearch(app, query) {
  return (
    app.name.toLowerCase().includes(query) ||
    app.url.toLowerCase().includes(query) ||
    app.mode.toLowerCase().includes(query) ||
    app.icon.includes(query)
  );
}

function getHostName(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function normalizeUrl(url) {
  if (!url) return "";
  const withProtocol = /^[a-z]+:\/\//i.test(url) ? url : `https://${url}`;
  try {
    return new URL(withProtocol).toString();
  } catch {
    return "";
  }
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function loadWeather() {
  const location = await resolveLocation();
  try {
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}` +
      `&longitude=${location.longitude}&current=temperature_2m,weather_code&timezone=auto`;
    const response = await fetch(weatherUrl);
    if (!response.ok) throw new Error("Weather request failed");
    const payload = await response.json();
    const temperature = payload?.current?.temperature_2m;
    const weatherCode = payload?.current?.weather_code;

    if (typeof temperature !== "number") throw new Error("Missing temperature");
    ui.weatherTemp.textContent = `${Math.round(temperature)}°`;
    ui.weatherText.textContent = `${weatherCodeToText(weatherCode)} · ${location.city}`;
  } catch {
    ui.weatherTemp.textContent = "--°";
    ui.weatherText.textContent = `Could not load weather · ${location.city}`;
  }
}

function setWeatherLoading() {
  ui.weatherTemp.textContent = "--°";
  ui.weatherText.textContent = "Loading weather...";
}

async function resolveLocation() {
  const browserLocation = await resolveBrowserLocation();
  if (browserLocation) {
    return browserLocation;
  }

  try {
    const response = await fetch("https://geolocation-db.com/json/");
    if (!response.ok) throw new Error("Location request failed");
    const payload = await response.json();

    if (typeof payload.latitude !== "number" || typeof payload.longitude !== "number") {
      throw new Error("Invalid coordinates");
    }

    return {
      latitude: payload.latitude,
      longitude: payload.longitude,
      city: String(payload.city || "Approximate location")
    };
  } catch {
    return FALLBACK_LOCATION;
  }
}

function resolveBrowserLocation() {
  if (!globalThis.navigator?.geolocation) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          city: "Your location"
        });
      },
      () => resolve(null),
      {
        enableHighAccuracy: true,
        timeout: 6000,
        maximumAge: 5 * 60 * 1000
      }
    );
  });
}

function weatherCodeToText(code) {
  const map = {
    0: "Clear",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Drizzle",
    53: "Drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle",
    57: "Freezing drizzle",
    61: "Rain",
    63: "Rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Freezing rain",
    71: "Snow",
    73: "Snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Rain showers",
    81: "Rain showers",
    82: "Violent showers",
    85: "Snow showers",
    86: "Snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm/hail",
    99: "Thunderstorm/hail"
  };
  return map[code] || "Weather";
}

function readState() {
  return new Promise((resolve) => {
    const readFromStorage = (data = {}) => {
      if (data[STORAGE_KEY]) {
        resolve(data[STORAGE_KEY]);
        return;
      }

      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        if (data[legacyKey]) {
          resolve(data[legacyKey]);
          return;
        }
      }

      resolve({});
    };

    if (globalThis.chrome?.storage?.local) {
      chrome.storage.local.get([STORAGE_KEY, ...LEGACY_STORAGE_KEYS], readFromStorage);
      return;
    }

    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          raw = localStorage.getItem(legacyKey);
          if (raw) break;
        }
      }
      resolve(raw ? JSON.parse(raw) : {});
    } catch {
      resolve({});
    }
  });
}

function saveState() {
  const snapshot = {
    userName: state.userName,
    theme: state.theme,
    focus: state.focus,
    bookmarksPresetVersion: state.bookmarksPresetVersion,
    modeOrder: state.modeOrder,
    collapsedModes: state.collapsedModes,
    apps: state.apps
  };

  if (globalThis.chrome?.storage?.local) {
    chrome.storage.local.set({ [STORAGE_KEY]: snapshot });
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}
