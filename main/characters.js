document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".character-form");
  const formContainer = document.getElementById("form-container");
  const charactersList = document.getElementById("characters-list");
  const emptyMsg = document.getElementById("empty-msg");
  const modalOverlay = document.getElementById("char-modal-overlay");
  const modalBody = document.getElementById("char-modal-body");
  const modalCloseBtn = document.getElementById("char-modal-close");

  /* УТИЛИТЫ */

  function esc(str) {
    const el = document.createElement("span");
    el.textContent = str;
    return el.innerHTML;
  }

  function genderText(select) {
    if (!select.value) return "Не указан";
    return select.options[select.selectedIndex].textContent;
  }

  function readFile(file) {
    return new Promise((resolve) => {
      if (!file) return resolve("");
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  function generateId() {
    return "char_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
  }

  /* LOCALSTORAGE */

  function getAll() {
    return JSON.parse(localStorage.getItem("characters") || "[]");
  }

  function saveAll(list) {
    try {
      localStorage.setItem("characters", JSON.stringify(list));
    } catch (err) {
      console.warn("localStorage переполнен:", err);
    }
  }

  function addToStorage(character) {
    const list = getAll();
    list.unshift(character);
    saveAll(list);
  }

  function removeFromStorage(id) {
    const list = getAll().filter((c) => c.id !== id);
    saveAll(list);
  }

  /* ПРОВЕРКА ПУСТОТЫ */

  function updateEmptyMsg() {
    emptyMsg.style.display = charactersList.children.length === 0 ? "block" : "none";
  }

  /* УДАЛЕНИЕ */

  function deleteCharacter(id) {
    if (!confirm("Удалить этого персонажа? Это действие нельзя отменить.")) return;

    const card = charactersList.querySelector(`[data-id="${id}"]`);
    if (card) card.remove();

    removeFromStorage(id);
    hideModal();
    updateEmptyMsg();
  }

  /* МОДАЛКА */

  function showModal(c) {
    modalBody.innerHTML = `
      ${c.art ? `<img class="char-modal-image" src="${c.art}" alt="${esc(c.name)}">` : ""}
      <h2>${esc(c.name)}</h2>
      <p class="char-modal-meta"><strong>Возраст:</strong> ${esc(c.age)}</p>
      <p class="char-modal-meta"><strong>Пол:</strong> ${esc(c.gender)}</p>

      <div class="char-modal-block">
        <h3>Описание внешности</h3>
        <div class="text">${esc(c.appearance)}</div>
      </div>

      <div class="char-modal-block">
        <h3>Характер</h3>
        <div class="text">${esc(c.personality)}</div>
      </div>

      <div class="char-modal-block">
        <h3>Биография</h3>
        <div class="text">${esc(c.bio)}</div>
      </div>

      <div class="char-modal-block">
        <h3>Умения и способности</h3>
        <div class="text">${esc(c.skills)}</div>
      </div>

      <div class="char-modal-block">
        <h3>Снаряжение</h3>
        <div class="text">${esc(c.equipment)}</div>
      </div>

      <button type="button" class="delete-btn" id="modal-delete-btn">🗑 Удалить персонажа</button>
    `;

    document.getElementById("modal-delete-btn").addEventListener("click", () => deleteCharacter(c.id));
    modalOverlay.classList.add("visible");
  }

  function hideModal() {
    modalOverlay.classList.remove("visible");
  }

  /* КАРТОЧКА */

  function createCard(c) {
    const card = document.createElement("div");
    card.className = "character-card";
    card.dataset.id = c.id;

    card.innerHTML = `
      <button type="button" class="card-delete-btn" title="Удалить">×</button>
      ${c.art ? `<img class="character-card-image" src="${c.art}" alt="${esc(c.name)}">` : `<div class="character-card-image-placeholder">Нет изображения</div>`}
      <div class="character-card-body">
        <h3 class="character-card-title">${esc(c.name)}</h3>
        <p class="character-card-sub">Возраст: ${esc(c.age)}</p>
        <p class="character-card-sub">Пол: ${esc(c.gender)}</p>
        <button type="button" class="open-btn">Открыть анкету</button>
      </div>
    `;

    card.querySelector(".open-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      showModal(c);
    });

    card.addEventListener("click", () => showModal(c));

    card.querySelector(".card-delete-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      deleteCharacter(c.id);
    });

    charactersList.prepend(card);
    updateEmptyMsg();
  }

  /* ФОРМА */

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const character = {
      id: generateId(),
      name: document.getElementById("char-name").value.trim(),
      age: document.getElementById("char-age").value.trim() || "Не указан",
      gender: genderText(document.getElementById("char-gender")),
      appearance: document.getElementById("char-appearance").value.trim() || "Не указано",
      personality: document.getElementById("char-personality").value.trim() || "Не указано",
      bio: document.getElementById("char-bio").value.trim() || "Не указано",
      skills: document.getElementById("char-skills").value.trim() || "Не указано",
      equipment: document.getElementById("char-equipment").value.trim() || "Не указано",
      art: await readFile(document.getElementById("char-art").files[0]),
    };

    createCard(character);
    addToStorage(character);
    form.reset();

    if (formContainer) formContainer.classList.add("hidden");
  });

  /* ЗАКРЫТИЕ МОДАЛКИ */

  modalCloseBtn.addEventListener("click", hideModal);
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) hideModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideModal();
  });

  /* ЗАГРУЗКА */

  function loadFromStorage() {
    const saved = getAll();
    if (saved.length) {
      saved.reverse().forEach((c) => {
        if (!c.id) c.id = generateId();
        createCard(c);
      });
      saveAll(getAll());
    }
    updateEmptyMsg();
  }

  loadFromStorage();
});