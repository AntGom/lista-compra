import {
  itemManager,
  favoriteManager,
  historyManager,
  themeManager,
} from "./state.js";
import { CATEGORIES, UNITS } from "./categories.js";
import { CATALOG } from "./catalog.js";

document.addEventListener("DOMContentLoaded", () => {
  const itemForm = document.getElementById("item-form");
  const itemInput = document.getElementById("item-input");
  const listContainer = document.getElementById("shopping-list");
  const itemsCount = document.getElementById("items-count");
  const progressBar = document.getElementById("progress-bar");
  const progressFill = document.getElementById("progress-fill");
  const emptyState = document.getElementById("empty-state");
  const finalizeBtn = document.getElementById("finalize-purchase");
  const finalizeLabel = document.getElementById("finalize-label");
  const clearDoneBtn = document.getElementById("clear-done");
  const clearDoneLabel = document.getElementById("clear-done-label");
  const clearAllBtn = document.getElementById("clear-all");
  const openCatalogBtn = document.getElementById("open-catalog");
  const themeToggle = document.getElementById("theme-toggle");
  const sunIcon = themeToggle.querySelector(".icon-sun");
  const moonIcon = themeToggle.querySelector(".icon-moon");

  const favoritesList = document.getElementById("favorites-list");
  const favoritesEmpty = document.getElementById("favorites-empty");

  const historyList = document.getElementById("history-list");
  const historyEmpty = document.getElementById("history-empty");

  const confirmModal = document.getElementById("confirm-modal");
  const confirmDeleteBtn = document.getElementById("confirm-delete");
  const cancelDeleteBtn = document.getElementById("cancel-delete");

  const editModal = document.getElementById("edit-modal");
  const editForm = document.getElementById("edit-form");
  const editNameInput = document.getElementById("edit-name");
  const editQtyInput = document.getElementById("edit-qty");
  const editUnitSelect = document.getElementById("edit-unit");
  const editCategorySelect = document.getElementById("edit-category");
  const cancelEditBtn = document.getElementById("cancel-edit");

  const catalogModal = document.getElementById("catalog-modal");
  const catalogSearchInput = document.getElementById("catalog-search");
  const catalogTabs = document.getElementById("catalog-tabs");
  const catalogProducts = document.getElementById("catalog-products");
  const catalogAddBtn = document.getElementById("catalog-add");
  const catalogAddLabel = document.getElementById("catalog-add-label");
  const catalogCancelBtn = document.getElementById("catalog-cancel");

  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toast-message");
  const toastUndoBtn = document.getElementById("toast-undo");

  let editId = null;
  let toastTimer = null;
  let toastUndoAction = null;

  const CATALOG_CATEGORIES = CATEGORIES.filter(
    (category) =>
      Array.isArray(CATALOG[category.id]) &&
      CATALOG[category.id].length > 0
  );

  const CATALOG_INDEX = new Map();
  for (const category of CATALOG_CATEGORIES) {
    for (const product of CATALOG[category.id]) {
      CATALOG_INDEX.set(`${category.id}:${product.name}`, {
        category,
        product,
      });
    }
  }

  let currentCatalogCategory = CATALOG_CATEGORIES[0]?.id ?? null;
  const catalogSelected = new Set();

  // Rellenar los selectores del modal de edición
  for (const unit of UNITS) {
    const option = document.createElement("option");
    option.value = unit.value;
    option.textContent = unit.label;
    editUnitSelect.appendChild(option);
  }
  for (const category of CATEGORIES) {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.label;
    editCategorySelect.appendChild(option);
  }

  const SVG_NS = "http://www.w3.org/2000/svg";

  function createIcon(name, extraClass = "") {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", `icon${extraClass ? ` ${extraClass}` : ""}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", `#icon-${name}`);
    svg.appendChild(use);
    return svg;
  }

  function applyTheme() {
    const isDark = themeManager.getCurrentTheme() === "dark";
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (isDark) {
      document.body.setAttribute("data-theme", "dark");
      sunIcon.hidden = false;
      moonIcon.hidden = true;
      themeToggle.setAttribute("aria-label", "Cambiar a tema claro");
      if (themeColorMeta) themeColorMeta.setAttribute("content", "#24282b");
    } else {
      document.body.removeAttribute("data-theme");
      sunIcon.hidden = true;
      moonIcon.hidden = false;
      themeToggle.setAttribute("aria-label", "Cambiar a tema oscuro");
      if (themeColorMeta) themeColorMeta.setAttribute("content", "#e8e3d9");
    }
  }

  function formatQuantity(item) {
    const rounded = Math.round(Number(item.qty) * 1000) / 1000;
    const text = Number.isInteger(rounded)
      ? String(rounded)
      : String(rounded).replace(".", ",");
    return `${text} ${item.unit}`;
  }

  function describeAddResult(added, merged) {
    const parts = [];
    if (added > 0) {
      parts.push(`${added} añadido${added === 1 ? "" : "s"}`);
    }
    if (merged > 0) {
      parts.push(`${merged} fusionado${merged === 1 ? "" : "s"}`);
    }
    return parts.join(" y ");
  }

  function addMany(rawInputs) {
    let added = 0;
    let merged = 0;
    for (const raw of rawInputs) {
      const result = itemManager.addItem(raw);
      if (!result) continue;
      if (result.merged) merged += 1;
      else added += 1;
    }
    return { added, merged };
  }

  // Separa por comas sin romper decimales como "1,5 l leche".
  function splitItemsByCommas(text) {
    const parts = [];
    let current = "";

    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (char === ",") {
        const previous = text[i - 1] ?? "";
        const next = text[i + 1] ?? "";
        const isDecimalComma = /\d/.test(previous) && /\d/.test(next);
        if (!isDecimalComma) {
          parts.push(current);
          current = "";
          continue;
        }
      }
      current += char;
    }

    parts.push(current);
    return parts.map((part) => part.trim()).filter(Boolean);
  }

  function formatHistoryDate(isoDate) {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function createItemElement(item) {
    const li = document.createElement("li");
    li.className = `shopping-item${item.done ? " done" : ""}`;
    li.dataset.id = item.id;

    const checkLabel = document.createElement("label");
    checkLabel.className = "item-check";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute(
      "aria-label",
      item.done
        ? `Desmarcar ${item.name}`
        : `Marcar ${item.name} como comprado`
    );

    const checkmark = document.createElement("span");
    checkmark.className = "checkmark";
    checkmark.setAttribute("aria-hidden", "true");
    checkmark.appendChild(createIcon("check", "check-icon"));

    checkLabel.append(checkbox, checkmark);

    // Tocar el nombre (o la cantidad) abre el modal de edición
    const info = document.createElement("button");
    info.type = "button";
    info.className = "item-info";
    info.dataset.action = "edit";
    info.setAttribute("aria-label", `Editar ${item.name}`);
    info.title = "Tocar para editar";

    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = item.name;

    const qty = document.createElement("span");
    qty.className = "item-qty";
    qty.textContent = formatQuantity(item);

    info.append(name, qty);

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const isFavorite = favoriteManager.isFavorite(item.name);
    const favoriteBtn = document.createElement("button");
    favoriteBtn.type = "button";
    favoriteBtn.className = `icon-btn favorite-btn${isFavorite ? " active" : ""}`;
    favoriteBtn.dataset.action = "favorite";
    favoriteBtn.appendChild(createIcon("star"));
    favoriteBtn.setAttribute(
      "aria-label",
      isFavorite
        ? `Quitar ${item.name} de favoritos`
        : `Añadir ${item.name} a favoritos`
    );
    favoriteBtn.title = isFavorite
      ? "Quitar de favoritos"
      : "Añadir a favoritos";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-btn delete-btn";
    deleteBtn.dataset.action = "delete";
    deleteBtn.appendChild(createIcon("trash-2"));
    deleteBtn.setAttribute("aria-label", `Eliminar ${item.name}`);
    deleteBtn.title = "Eliminar";

    actions.append(favoriteBtn, deleteBtn);
    li.append(checkLabel, info, actions);
    return li;
  }

  function renderFavorites() {
    const favorites = favoriteManager.getFavorites();
    favoritesEmpty.hidden = favorites.length !== 0;
    favoritesList.innerHTML = "";

    favorites.forEach((favorite, index) => {
      const chip = document.createElement("div");
      chip.className = "favorite-chip";

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "favorite-add";
      addBtn.dataset.favoriteIndex = String(index);
      addBtn.setAttribute(
        "aria-label",
        `Añadir ${favorite.name} a la lista`
      );

      const nameSpan = document.createElement("span");
      nameSpan.className = "favorite-name";
      nameSpan.textContent = favorite.name;

      const qtySpan = document.createElement("span");
      qtySpan.className = "favorite-qty";
      qtySpan.textContent = formatQuantity(favorite);

      addBtn.append(nameSpan, qtySpan);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "favorite-remove";
      removeBtn.dataset.favoriteIndex = String(index);
      removeBtn.appendChild(createIcon("x"));
      removeBtn.setAttribute(
        "aria-label",
        `Quitar ${favorite.name} de favoritos`
      );
      removeBtn.title = "Quitar de favoritos";

      chip.append(addBtn, removeBtn);
      favoritesList.appendChild(chip);
    });
  }

  function renderHistory() {
    const entries = historyManager.getHistory();
    historyEmpty.hidden = entries.length !== 0;
    historyList.innerHTML = "";

    for (const entry of entries) {
      const article = document.createElement("article");
      article.className = "history-entry";

      const info = document.createElement("div");
      info.className = "history-info";

      const meta = document.createElement("div");
      meta.className = "history-meta";

      const dateSpan = document.createElement("span");
      dateSpan.className = "history-date";
      dateSpan.textContent = formatHistoryDate(entry.date);

      const countSpan = document.createElement("span");
      countSpan.className = "history-count";
      countSpan.textContent = `${entry.items.length} ${
        entry.items.length === 1 ? "artículo" : "artículos"
      }`;

      meta.append(dateSpan, countSpan);

      const itemsText = document.createElement("p");
      itemsText.className = "history-items";
      itemsText.textContent = entry.items
        .map((item) => `${item.name} (${formatQuantity(item)})`)
        .join(", ");

      info.append(meta, itemsText);

      const actions = document.createElement("div");
      actions.className = "history-actions";

      const repeatBtn = document.createElement("button");
      repeatBtn.type = "button";
      repeatBtn.className = "secondary-btn small-btn btn-with-icon";
      repeatBtn.dataset.action = "repeat";
      repeatBtn.dataset.historyId = entry.id;
      repeatBtn.appendChild(createIcon("rotate-ccw"));
      const repeatLabel = document.createElement("span");
      repeatLabel.textContent = "Repetir";
      repeatBtn.appendChild(repeatLabel);
      repeatBtn.title = "Añadir estos artículos a la lista actual";

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "icon-btn delete-btn";
      deleteBtn.dataset.action = "delete-history";
      deleteBtn.dataset.historyId = entry.id;
      deleteBtn.appendChild(createIcon("trash-2"));
      deleteBtn.setAttribute(
        "aria-label",
        `Eliminar compra del ${formatHistoryDate(entry.date)} del historial`
      );
      deleteBtn.title = "Eliminar del historial";

      actions.append(repeatBtn, deleteBtn);
      article.append(info, actions);
      historyList.appendChild(article);
    }
  }

  function render() {
    const items = itemManager.getItems();
    const total = items.length;
    const doneCount = items.filter((item) => item.done).length;

    itemsCount.textContent =
      total === 0 ? "Lista vacía" : `${doneCount} de ${total} comprados`;

    const percentage = total === 0 ? 0 : Math.round((doneCount / total) * 100);
    progressFill.style.width = `${percentage}%`;
    progressBar.setAttribute("aria-valuenow", String(percentage));

    finalizeBtn.disabled = doneCount === 0;
    finalizeLabel.textContent =
      doneCount > 0 ? `Finalizar compra (${doneCount})` : "Finalizar compra";
    clearDoneBtn.disabled = doneCount === 0;
    clearDoneLabel.textContent =
      doneCount > 0
        ? `Vaciar comprados (${doneCount})`
        : "Vaciar comprados";
    clearAllBtn.disabled = total === 0;

    emptyState.hidden = total !== 0;

    listContainer.innerHTML = "";
    if (total > 0) {
      const pendingItems = items.filter((item) => !item.done);
      const doneItems = items.filter((item) => item.done);

      const groups = new Map();
      for (const item of pendingItems) {
        if (!groups.has(item.category)) {
          groups.set(item.category, []);
        }
        groups.get(item.category).push(item);
      }

      // Pendientes agrupados por categoría
      for (const category of CATEGORIES) {
        const categoryItems = groups.get(category.id);
        if (!categoryItems || categoryItems.length === 0) continue;

        const sorted = [...categoryItems].sort(
          (a, b) => a.createdAt - b.createdAt
        );

        const section = document.createElement("section");
        section.className = "category-group";

        const heading = document.createElement("h2");
        heading.className = "category-title";

        const headingText = document.createElement("span");
        headingText.className = "category-name";
        headingText.appendChild(createIcon(category.icon));
        headingText.append(category.label);

        const pendingCount = categoryItems.length;
        const count = document.createElement("span");
        count.className = "category-count";
        count.textContent = `${pendingCount} ${
          pendingCount === 1 ? "pendiente" : "pendientes"
        }`;

        heading.append(headingText, count);

        const ul = document.createElement("ul");
        ul.className = "shopping-list";
        for (const item of sorted) {
          ul.appendChild(createItemElement(item));
        }

        section.append(heading, ul);
        listContainer.appendChild(section);
      }

      // Comprados al final de la lista, en orden de marcado
      if (doneItems.length > 0) {
        const sortedDone = [...doneItems].sort(
          (a, b) =>
            (a.doneAt ?? a.createdAt) - (b.doneAt ?? b.createdAt)
        );

        const section = document.createElement("section");
        section.className = "category-group done-group";

        const heading = document.createElement("h2");
        heading.className = "category-title";

        const headingText = document.createElement("span");
        headingText.className = "category-name";
        headingText.appendChild(createIcon("check-check"));
        headingText.append("Comprados");

        const count = document.createElement("span");
        count.className = "category-count";
        count.textContent = `${doneItems.length} ${
          doneItems.length === 1 ? "comprado" : "comprados"
        }`;

        heading.append(headingText, count);

        const ul = document.createElement("ul");
        ul.className = "shopping-list";
        for (const item of sortedDone) {
          ul.appendChild(createItemElement(item));
        }

        section.append(heading, ul);
        listContainer.appendChild(section);
      }
    }

    renderFavorites();
    renderHistory();
  }

  function normalizeForSearch(value) {
    return String(value)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function updateCatalogFooter() {
    const count = catalogSelected.size;
    catalogAddBtn.disabled = count === 0;
    catalogAddLabel.textContent =
      count > 0
        ? `Añadir seleccionados (${count})`
        : "Añadir seleccionados";
  }

  function createCatalogProductButton(category, product) {
    const key = `${category.id}:${product.name}`;
    const selected = catalogSelected.has(key);

    const button = document.createElement("button");
    button.type = "button";
    button.className = `catalog-product${selected ? " selected" : ""}`;
    button.dataset.productKey = key;
    button.setAttribute("aria-pressed", String(selected));

    const info = document.createElement("span");
    info.className = "catalog-product-info";

    const name = document.createElement("span");
    name.className = "catalog-product-name";
    name.textContent = product.name;

    const meta = document.createElement("span");
    meta.className = "catalog-product-meta";
    meta.textContent = formatQuantity(product);

    const pending = itemManager.getPendingMatch(product.name, product.unit);
    if (pending) {
      meta.textContent += ` · Ya en la lista (${formatQuantity(pending)})`;
    }

    info.append(name, meta);

    const state = document.createElement("span");
    state.className = "catalog-product-state";
    state.appendChild(createIcon(selected ? "check" : "plus"));

    button.append(info, state);
    return button;
  }

  function renderCatalogTabs() {
    catalogTabs.innerHTML = "";

    for (const category of CATALOG_CATEGORIES) {
      const active = category.id === currentCatalogCategory;
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = `catalog-tab${active ? " active" : ""}`;
      tab.dataset.categoryId = category.id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(active));
      tab.appendChild(createIcon(category.icon));

      const label = document.createElement("span");
      label.textContent = category.label;
      tab.appendChild(label);

      catalogTabs.appendChild(tab);
    }
  }

  function renderCatalogProducts() {
    catalogProducts.innerHTML = "";
    const query = normalizeForSearch(catalogSearchInput.value);

    const blocks = [];
    for (const category of CATALOG_CATEGORIES) {
      if (!query && category.id !== currentCatalogCategory) continue;

      const products = CATALOG[category.id].filter(
        (product) =>
          !query || normalizeForSearch(product.name).includes(query)
      );

      if (products.length > 0) {
        blocks.push({ category, products });
      }
    }

    if (blocks.length === 0) {
      const empty = document.createElement("p");
      empty.className = "catalog-empty";
      empty.textContent = query
        ? "No se encontraron productos."
        : "No hay productos en esta categoría.";
      catalogProducts.appendChild(empty);
      updateCatalogFooter();
      return;
    }

    for (const { category, products } of blocks) {
      if (query) {
        const title = document.createElement("h3");
        title.className = "catalog-group-title";
        title.appendChild(createIcon(category.icon));
        const label = document.createElement("span");
        label.textContent = category.label;
        title.appendChild(label);
        catalogProducts.appendChild(title);
      }

      const grid = document.createElement("div");
      grid.className = "catalog-grid";
      for (const product of products) {
        grid.appendChild(createCatalogProductButton(category, product));
      }
      catalogProducts.appendChild(grid);
    }

    updateCatalogFooter();
  }

  function renderCatalog() {
    renderCatalogTabs();
    renderCatalogProducts();
    updateCatalogFooter();
  }

  function closeAllModals() {
    document
      .querySelectorAll(".modal.show")
      .forEach((modal) => modal.classList.remove("show"));
    editId = null;
    catalogSelected.clear();
  }

  function hideToast() {
    clearTimeout(toastTimer);
    toast.classList.remove("show");
    toastUndoAction = null;
  }

  function showUndo(message, undoAction) {
    toastMessage.textContent = message;
    toastUndoAction = undoAction;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  }

  function openEditModal(item) {
    editId = item.id;
    editNameInput.value = item.name;
    editQtyInput.value = String(item.qty);
    editUnitSelect.value = item.unit;
    editCategorySelect.value = item.category;
    editModal.classList.add("show");
    editNameInput.focus();
    editNameInput.select();
  }

  function handleDelete(id) {
    const item = itemManager.getItem(id);
    if (!item) return;

    const snapshot = itemManager.getSnapshot();
    itemManager.deleteItem(id);
    render();
    showUndo(`Has quitado "${item.name}"`, () => {
      itemManager.restoreSnapshot(snapshot);
      render();
    });
  }

  function handleToggleFavorite(id) {
    const item = itemManager.getItem(id);
    if (!item) return;
    favoriteManager.toggleFavorite(item);
    render();
  }

  function handleDeleteHistory(id) {
    const snapshot = historyManager.getSnapshot();
    if (!historyManager.deleteEntry(id)) return;
    renderHistory();
    showUndo("Compra eliminada del historial", () => {
      historyManager.restoreSnapshot(snapshot);
      renderHistory();
    });
  }

  function handleRepeatHistory(id) {
    const entry = historyManager
      .getHistory()
      .find((candidate) => candidate.id === id);
    if (!entry) return;

    const snapshot = itemManager.getSnapshot();
    const result = addMany(
      entry.items.map((item) => ({ ...item, done: false }))
    );

    if (result.added + result.merged === 0) return;

    render();
    showUndo(
      `Compra repetida: ${describeAddResult(result.added, result.merged)}`,
      () => {
        itemManager.restoreSnapshot(snapshot);
        render();
      }
    );
  }

  // Añadir artículo(s): separados por comas o uno solo
  itemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const raw = itemInput.value.trim();
    if (!raw) return;

    const parts = splitItemsByCommas(raw);
    if (parts.length === 0) return;

    const snapshot = itemManager.getSnapshot();
    let message = null;

    if (parts.length === 1) {
      const result = itemManager.addItem(parts[0]);
      if (!result) return;
      if (result.merged) {
        message = `"${result.item.name}" ya estaba: ahora ${formatQuantity(
          result.item
        )}`;
      }
    } else {
      const result = addMany(parts);
      if (result.added + result.merged === 0) return;
      message = `Lista añadida: ${describeAddResult(
        result.added,
        result.merged
      )}`;
    }

    itemInput.value = "";
    render();

    if (message) {
      showUndo(message, () => {
        itemManager.restoreSnapshot(snapshot);
        render();
      });
    }

    itemInput.focus();
  });

  // Marcar / desmarcar comprado
  listContainer.addEventListener("change", (event) => {
    const checkbox = event.target.closest('input[data-action="toggle"]');
    if (!checkbox) return;
    const row = checkbox.closest(".shopping-item");
    if (!row) return;

    itemManager.toggleItem(row.dataset.id);
    render();
  });

  // Editar / favorito / eliminar
  listContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const row = button.closest(".shopping-item");
    if (!row) return;

    const id = row.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
      const item = itemManager.getItem(id);
      if (item) openEditModal(item);
    } else if (action === "favorite") {
      handleToggleFavorite(id);
    } else if (action === "delete") {
      handleDelete(id);
    }
  });

  // Favoritos: añadir con un clic o quitar
  favoritesList.addEventListener("click", (event) => {
    const removeBtn = event.target.closest(".favorite-remove");
    if (removeBtn) {
      const favorite =
        favoriteManager.getFavorites()[Number(removeBtn.dataset.favoriteIndex)];
      if (favorite) {
        favoriteManager.removeFavorite(favorite.name);
        render();
      }
      return;
    }

    const addBtn = event.target.closest(".favorite-add");
    if (!addBtn) return;

    const favorite =
      favoriteManager.getFavorites()[Number(addBtn.dataset.favoriteIndex)];
    if (!favorite) return;

    const snapshot = itemManager.getSnapshot();
    const result = itemManager.addItem({ ...favorite, done: false });
    if (!result) return;

    render();

    const message = result.merged
      ? `"${result.item.name}" ya estaba: ahora ${formatQuantity(result.item)}`
      : `Añadido: ${result.item.name}`;

    showUndo(message, () => {
      itemManager.restoreSnapshot(snapshot);
      render();
    });
  });

  // Historial: repetir o eliminar compra
  historyList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.historyId;
    if (!id) return;

    if (button.dataset.action === "repeat") {
      handleRepeatHistory(id);
    } else if (button.dataset.action === "delete-history") {
      handleDeleteHistory(id);
    }
  });

  // Guardar cambios del modal de edición
  editForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!editId) return;

    const name = editNameInput.value.trim();
    if (!name) {
      editNameInput.focus();
      return;
    }

    const qty = Number(String(editQtyInput.value).replace(",", "."));
    if (!Number.isFinite(qty) || qty <= 0) {
      editQtyInput.focus();
      return;
    }

    itemManager.updateItem(editId, {
      name,
      qty,
      unit: editUnitSelect.value,
      category: editCategorySelect.value,
    });

    closeAllModals();
    render();
  });

  cancelEditBtn.addEventListener("click", closeAllModals);

  // Finalizar compra: guarda los comprados en el historial y los quita de la lista
  finalizeBtn.addEventListener("click", () => {
    const doneItems = itemManager
      .getItems()
      .filter((item) => item.done)
      .map((item) => ({ ...item, done: false }));

    if (doneItems.length === 0) return;

    const itemsSnapshot = itemManager.getSnapshot();
    const historySnapshot = historyManager.getSnapshot();

    historyManager.addEntry(doneItems);
    itemManager.clearDone();
    render();

    const count = doneItems.length;
    showUndo(
      `Compra guardada en el historial (${count} ${
        count === 1 ? "artículo" : "artículos"
      })`,
      () => {
        itemManager.restoreSnapshot(itemsSnapshot);
        historyManager.restoreSnapshot(historySnapshot);
        render();
      }
    );
  });

  // Vaciar comprados
  clearDoneBtn.addEventListener("click", () => {
    const doneCount = itemManager
      .getItems()
      .filter((item) => item.done).length;
    if (doneCount === 0) return;

    const snapshot = itemManager.getSnapshot();
    itemManager.clearDone();
    render();

    const message =
      doneCount === 1
        ? "Se quitó 1 artículo comprado"
        : `Se quitaron ${doneCount} artículos comprados`;

    showUndo(message, () => {
      itemManager.restoreSnapshot(snapshot);
      render();
    });
  });

  // Borrar toda la lista (con confirmación)
  clearAllBtn.addEventListener("click", () => {
    if (itemManager.getItems().length === 0) return;
    confirmModal.classList.add("show");
  });

  confirmDeleteBtn.addEventListener("click", () => {
    const snapshot = itemManager.getSnapshot();
    itemManager.clearAll();
    render();
    closeAllModals();
    showUndo("Lista vaciada", () => {
      itemManager.restoreSnapshot(snapshot);
      render();
    });
  });

  cancelDeleteBtn.addEventListener("click", closeAllModals);

  // Catálogo de productos por categorías
  openCatalogBtn.addEventListener("click", () => {
    catalogSelected.clear();
    catalogSearchInput.value = "";
    if (!currentCatalogCategory) {
      currentCatalogCategory = CATALOG_CATEGORIES[0]?.id ?? null;
    }
    renderCatalog();
    catalogModal.classList.add("show");
  });

  catalogTabs.addEventListener("click", (event) => {
    const tab = event.target.closest("button[data-category-id]");
    if (!tab) return;
    currentCatalogCategory = tab.dataset.categoryId;
    catalogSearchInput.value = "";
    renderCatalog();
  });

  catalogSearchInput.addEventListener("input", () => {
    renderCatalogProducts();
  });

  catalogProducts.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-product-key]");
    if (!button) return;

    const key = button.dataset.productKey;
    const selected = !catalogSelected.has(key);

    if (selected) {
      catalogSelected.add(key);
    } else {
      catalogSelected.delete(key);
    }

    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));

    const state = button.querySelector(".catalog-product-state");
    if (state) {
      state.replaceChildren(createIcon(selected ? "check" : "plus"));
    }

    updateCatalogFooter();
  });

  catalogAddBtn.addEventListener("click", () => {
    if (catalogSelected.size === 0) return;

    const selectedProducts = [...catalogSelected]
      .map((key) => CATALOG_INDEX.get(key))
      .filter(Boolean)
      .map(({ category, product }) => ({
        name: product.name,
        qty: product.qty,
        unit: product.unit,
        category: category.id,
      }));

    const snapshot = itemManager.getSnapshot();
    const result = addMany(selectedProducts);
    if (result.added + result.merged === 0) return;

    closeAllModals();
    render();
    showUndo(
      `Lista añadida: ${describeAddResult(result.added, result.merged)}`,
      () => {
        itemManager.restoreSnapshot(snapshot);
        render();
      }
    );
  });

  catalogCancelBtn.addEventListener("click", closeAllModals);

  // Cerrar modales haciendo clic fuera o con Escape
  for (const modal of [confirmModal, editModal, catalogModal]) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeAllModals();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllModals();
    }
  });

  // Deshacer del toast
  toastUndoBtn.addEventListener("click", () => {
    const action = toastUndoAction;
    hideToast();
    if (action) action();
  });

  // Tema claro/oscuro
  themeToggle.addEventListener("click", () => {
    themeManager.toggleTheme();
    applyTheme();
  });

  applyTheme();
  render();

  // PWA: registro del service worker para funcionar offline e instalable
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("No se pudo registrar el service worker:", error);
    });
  }
});
