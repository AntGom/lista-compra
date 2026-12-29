import { guessCategory, CATEGORY_IDS, UNITS } from "./categories.js";

const STORAGE_KEY = "shopping-list-v1";
const FAVORITES_STORAGE_KEY = "shopping-favorites-v1";
const HISTORY_STORAGE_KEY = "shopping-history-v1";
const LEGACY_STORAGE_KEY = "todos";
const MAX_FAVORITES = 30;
const MAX_HISTORY_ENTRIES = 30;

const VALID_UNITS = new Set(UNITS.map((unit) => unit.value));

const UNIT_ALIASES = {
  ud: "ud",
  uds: "ud",
  u: "ud",
  unid: "ud",
  unidad: "ud",
  unidades: "ud",
  kg: "kg",
  kilo: "kg",
  kilos: "kg",
  kilogramo: "kg",
  kilogramos: "kg",
  g: "g",
  gr: "g",
  gramo: "g",
  gramos: "g",
  l: "l",
  litro: "l",
  litros: "l",
  ml: "ml",
  mililitro: "ml",
  mililitros: "ml",
  paq: "paquete",
  paquete: "paquete",
  paquetes: "paquete",
  pack: "paquete",
  packs: "paquete",
};

const UNIT_PATTERN =
  "kilogramos?|kilos?|gramos?|mililitros?|litros?|unidades?|paquetes?|packs?|paq|kg|gr|ml|uds?|ud|l|g";

const themeManager = {
  getCurrentTheme: () => localStorage.getItem("theme") || "dark",
  setTheme: (theme) => localStorage.setItem("theme", theme),
  toggleTheme: () => {
    const currentTheme = themeManager.getCurrentTheme();
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    themeManager.setTheme(newTheme);
    return newTheme;
  },
};

function generateId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function parseNumber(value) {
  return Number(String(value).replace(",", "."));
}

function normalizeKey(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeUnit(value) {
  if (!value) return "ud";
  const normalized = String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  const mapped = UNIT_ALIASES[normalized];
  return mapped && VALID_UNITS.has(mapped) ? mapped : "ud";
}

function capitalize(text) {
  if (!text) return "";
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}

/**
 * Convierte texto libre en un artículo:
 *   "2 kg tomates"      -> { name: "Tomates", qty: 2, unit: "kg" }
 *   "1,5 l leche"       -> { name: "Leche", qty: 1.5, unit: "l" }
 *   "leche x2"          -> { name: "Leche", qty: 2, unit: "ud" }
 *   "tomates 2 kg"      -> { name: "Tomates", qty: 2, unit: "kg" }
 *   "huevos"            -> { name: "Huevos", qty: 1, unit: "ud" }
 */
export function parseItemInput(raw) {
  let text = String(raw ?? "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return null;

  let qty = 1;
  let unit = "ud";
  let name = text;
  let match;

  // "2 x leche" / "2x leche"
  match = text.match(/^(\d+(?:[.,]\d+)?)\s*[x×]\s*(.+)$/i);
  if (match) {
    qty = parseNumber(match[1]);
    name = match[2].trim();
  }
  // "leche x2" / "leche x 2"
  else if ((match = text.match(/^(.+?)\s+[x×]\s*(\d+(?:[.,]\d+)?)$/i))) {
    name = match[1].trim();
    qty = parseNumber(match[2]);
  }
  // "2 kg tomates", "2 tomates", "500g harina"
  else if (
    (match = text.match(
      new RegExp(
        `^(\\d+(?:[.,]\\d+)?)\\s*(${UNIT_PATTERN})?\\s+(.+)$`,
        "i"
      )
    ))
  ) {
    qty = parseNumber(match[1]);
    unit = match[2] ? normalizeUnit(match[2]) : "ud";
    name = match[3].trim();
  }
  // "tomates 2 kg" / "tomates 2"
  else if (
    (match = text.match(
      new RegExp(
        `^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*(${UNIT_PATTERN})?$`,
        "i"
      )
    ))
  ) {
    name = match[1].trim();
    qty = parseNumber(match[2]);
    unit = match[3] ? normalizeUnit(match[3]) : "ud";
  }

  // "2 kg de tomates" -> "tomates"
  name = name.replace(/^de\s+/i, "").trim();
  if (!name) return null;

  if (!Number.isFinite(qty) || qty <= 0) qty = 1;
  qty = Math.round(qty * 1000) / 1000;

  const cleanName = capitalize(name);
  return {
    name: cleanName,
    qty,
    unit: VALID_UNITS.has(unit) ? unit : "ud",
    category: guessCategory(cleanName),
  };
}

function normalizeItem(raw) {
  if (!raw || typeof raw !== "object") return null;

  const name = String(raw.name ?? raw.text ?? "").trim();
  if (!name) return null;

  const qtyNumber = Number(raw.qty);
  const qty =
    Number.isFinite(qtyNumber) && qtyNumber > 0
      ? Math.round(qtyNumber * 1000) / 1000
      : 1;

  const unit = VALID_UNITS.has(raw.unit) ? raw.unit : "ud";
  const category = CATEGORY_IDS.has(raw.category)
    ? raw.category
    : guessCategory(name);
  const done = Boolean(raw.done ?? raw.completed ?? false);
  const createdAtNumber = Number(raw.createdAt);
  const createdAt = Number.isFinite(createdAtNumber)
    ? createdAtNumber
    : Date.now();
  const doneAtNumber = Number(raw.doneAt);
  const doneAt = done
    ? Number.isFinite(doneAtNumber) && doneAtNumber > 0
      ? doneAtNumber
      : createdAt
    : null;

  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : generateId(),
    name,
    qty,
    unit,
    category,
    done,
    doneAt,
    createdAt,
  };
}

function migrateLegacyTodos() {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];

    const legacy = JSON.parse(raw);
    if (!Array.isArray(legacy)) return [];

    return legacy
      .map((todo) => {
        if (!todo || typeof todo !== "object") return null;
        const text = typeof todo.text === "string" ? todo.text : "";
        const parsed = parseItemInput(text);
        if (!parsed) return null;
        return normalizeItem({
          ...parsed,
          done: Boolean(todo.completed),
          createdAt: Date.now(),
        });
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function saveItems(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Si el almacenamiento no está disponible (modo privado, cuota...),
    // la app sigue funcionando en memoria.
  }
}

function loadItems() {
  let rawNew = null;
  try {
    rawNew = localStorage.getItem(STORAGE_KEY);
  } catch {
    return [];
  }

  if (rawNew !== null) {
    try {
      const parsed = JSON.parse(rawNew);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeItem).filter(Boolean);
      }
    } catch {
      // Dato corrupto: empezamos con una lista vacía.
    }
    return [];
  }

  const migrated = migrateLegacyTodos();
  if (migrated.length > 0) {
    saveItems(migrated);
  }
  return migrated;
}

let items = loadItems();

const itemManager = {
  getItems: () => items,

  getItem: (id) => items.find((item) => item.id === id) ?? null,

  getPendingMatch: (name, unit) =>
    items.find(
      (item) =>
        !item.done &&
        item.unit === unit &&
        normalizeKey(item.name) === normalizeKey(name)
    ) ?? null,

  addItem: (rawInput) => {
    const parsed =
      typeof rawInput === "string"
        ? parseItemInput(rawInput)
        : rawInput
          ? normalizeItem(rawInput)
          : null;

    if (!parsed) return null;

    // Si ya existe un artículo pendiente con el mismo nombre y unidad,
    // fusionamos cantidades en lugar de duplicarlo.
    const key = normalizeKey(parsed.name);
    const existing = items.find(
      (item) =>
        !item.done &&
        item.unit === parsed.unit &&
        normalizeKey(item.name) === key
    );

    if (existing) {
      existing.qty =
        Math.round((existing.qty + parsed.qty) * 1000) / 1000;
      saveItems(items);
      return { item: existing, merged: true };
    }

    const item = {
      name: parsed.name,
      qty: parsed.qty,
      unit: parsed.unit,
      category: parsed.category,
      id: generateId(),
      done: false,
      doneAt: null,
      createdAt: Date.now(),
    };

    items.push(item);
    saveItems(items);
    return { item, merged: false };
  },

  toggleItem: (id) => {
    const item = items.find((candidate) => candidate.id === id);
    if (!item) return null;
    item.done = !item.done;
    item.doneAt = item.done ? Date.now() : null;
    saveItems(items);
    return item;
  },

  updateItem: (id, changes) => {
    const item = items.find((candidate) => candidate.id === id);
    if (!item || !changes) return null;

    const name = String(changes.name ?? item.name).trim();
    if (!name) return null;

    const qtyNumber = Number(changes.qty);
    const qty =
      Number.isFinite(qtyNumber) && qtyNumber > 0
        ? Math.round(qtyNumber * 1000) / 1000
        : item.qty;

    item.name = name;
    item.qty = qty;
    item.unit = VALID_UNITS.has(changes.unit)
      ? changes.unit
      : item.unit;
    item.category = CATEGORY_IDS.has(changes.category)
      ? changes.category
      : item.category;

    saveItems(items);
    return item;
  },

  deleteItem: (id) => {
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;
    const [item] = items.splice(index, 1);
    saveItems(items);
    return { item, index };
  },

  restoreItem: (item, index = items.length) => {
    const normalized = normalizeItem(item);
    if (!normalized) return null;
    const position = Number.isInteger(index)
      ? Math.max(0, Math.min(index, items.length))
      : items.length;
    items.splice(position, 0, normalized);
    saveItems(items);
    return normalized;
  },

  clearDone: () => {
    items = items.filter((item) => !item.done);
    saveItems(items);
    return items;
  },

  clearAll: () => {
    items = [];
    saveItems(items);
    return items;
  },

  getSnapshot: () => items.map((item) => ({ ...item })),

  restoreSnapshot: (snapshot) => {
    items = Array.isArray(snapshot)
      ? snapshot.map(normalizeItem).filter(Boolean)
      : [];
    saveItems(items);
    return items;
  },
};

function normalizeFavorite(raw) {
  if (!raw || typeof raw !== "object") return null;

  const name = String(raw.name ?? "").trim();
  if (!name) return null;

  const qtyNumber = Number(raw.qty);
  const qty =
    Number.isFinite(qtyNumber) && qtyNumber > 0
      ? Math.round(qtyNumber * 1000) / 1000
      : 1;

  const unit = VALID_UNITS.has(raw.unit) ? raw.unit : "ud";
  const category = CATEGORY_IDS.has(raw.category)
    ? raw.category
    : guessCategory(name);

  return { name, qty, unit, category };
}

function normalizeHistoryItem(raw) {
  return normalizeFavorite(raw);
}

function normalizeHistoryEntry(raw) {
  if (!raw || typeof raw !== "object") return null;

  const entryItems = Array.isArray(raw.items)
    ? raw.items.map(normalizeHistoryItem).filter(Boolean)
    : [];

  if (entryItems.length === 0) return null;

  const rawDate = raw.date ? new Date(raw.date) : new Date();
  const date = Number.isNaN(rawDate.getTime())
    ? new Date().toISOString()
    : rawDate.toISOString();

  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : generateId(),
    date,
    items: entryItems,
  };
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeFavorite).filter(Boolean).slice(0, MAX_FAVORITES);
  } catch {
    return [];
  }
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeHistoryEntry)
      .filter(Boolean)
      .slice(0, MAX_HISTORY_ENTRIES);
  } catch {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // Sin almacenamiento disponible: seguimos en memoria.
  }
}

function saveHistory() {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Sin almacenamiento disponible: seguimos en memoria.
  }
}

let favorites = loadFavorites();
let history = loadHistory();

const favoriteManager = {
  getFavorites: () => favorites,

  isFavorite: (name) => {
    const key = normalizeKey(name);
    return favorites.some((fav) => normalizeKey(fav.name) === key);
  },

  addFavorite: (item) => {
    const normalized = normalizeFavorite(item);
    if (!normalized) return null;

    const key = normalizeKey(normalized.name);
    const existingIndex = favorites.findIndex(
      (fav) => normalizeKey(fav.name) === key
    );

    if (existingIndex !== -1) {
      favorites[existingIndex] = normalized;
      saveFavorites();
      return favorites[existingIndex];
    }

    favorites.push(normalized);
    if (favorites.length > MAX_FAVORITES) {
      favorites = favorites.slice(-MAX_FAVORITES);
    }
    saveFavorites();
    return normalized;
  },

  removeFavorite: (name) => {
    const key = normalizeKey(name);
    const before = favorites.length;
    favorites = favorites.filter((fav) => normalizeKey(fav.name) !== key);
    if (favorites.length !== before) saveFavorites();
    return favorites.length !== before;
  },

  toggleFavorite: (item) => {
    if (!item) return false;
    if (favoriteManager.isFavorite(item.name)) {
      favoriteManager.removeFavorite(item.name);
      return false;
    }
    favoriteManager.addFavorite(item);
    return true;
  },

  getSnapshot: () => favorites.map((fav) => ({ ...fav })),

  restoreSnapshot: (snapshot) => {
    favorites = Array.isArray(snapshot)
      ? snapshot.map(normalizeFavorite).filter(Boolean).slice(0, MAX_FAVORITES)
      : [];
    saveFavorites();
    return favorites;
  },
};

const historyManager = {
  getHistory: () => history,

  addEntry: (entryItems) => {
    const normalizedItems = Array.isArray(entryItems)
      ? entryItems.map(normalizeHistoryItem).filter(Boolean)
      : [];

    if (normalizedItems.length === 0) return null;

    const entry = {
      id: generateId(),
      date: new Date().toISOString(),
      items: normalizedItems,
    };

    history.unshift(entry);
    if (history.length > MAX_HISTORY_ENTRIES) {
      history = history.slice(0, MAX_HISTORY_ENTRIES);
    }
    saveHistory();
    return entry;
  },

  deleteEntry: (id) => {
    const before = history.length;
    history = history.filter((entry) => entry.id !== id);
    if (history.length !== before) saveHistory();
    return history.length !== before;
  },

  clearAll: () => {
    history = [];
    saveHistory();
    return history;
  },

  getSnapshot: () =>
    history.map((entry) => ({
      ...entry,
      items: entry.items.map((item) => ({ ...item })),
    })),

  restoreSnapshot: (snapshot) => {
    history = Array.isArray(snapshot)
      ? snapshot
          .map(normalizeHistoryEntry)
          .filter(Boolean)
          .slice(0, MAX_HISTORY_ENTRIES)
      : [];
    saveHistory();
    return history;
  },
};

export {
  itemManager,
  favoriteManager,
  historyManager,
  themeManager,
};
