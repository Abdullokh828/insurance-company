const servicesGrid = document.querySelector("#servicesGrid");
const serviceSearch = document.querySelector("#serviceSearch");
const filterButtons = document.querySelectorAll("[data-filter]");

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString("ru-RU")} сом`;
}

function getServicesFromResponse(response) {
  if (!response) return [];

  if (Array.isArray(response)) return response;

  if (Array.isArray(response.data)) return response.data;

  if (Array.isArray(response.services)) return response.services;

  return [];
}

function serviceCard(service) {
  const category = service.category || "Без категории";
  const icon = category.charAt(0).toUpperCase();

  return `
    <article class="service-card" data-category="${category}">
      <div class="service-card-top">
        <span class="service-icon">${icon}</span>
        <span class="pill">${category}</span>
      </div>

      <h2>${service.title || "Без названия"}</h2>

      <p>${service.description || "Описание отсутствует."}</p>

      <ul class="check-list">
        <li>${service.conditions || "Условия уточняются при оформлении."}</li>
        <li>${service.required_documents || "Документы уточняются при оформлении."}</li>
      </ul>

      <div class="service-meta">
        <span>${formatMoney(service.price)}</span>
        <span>${service.duration_months || 0} месяцев</span>
      </div>

      <div class="card-actions">
        <a class="btn btn-secondary" href="service-details.html?id=${service.id}">
          Подробнее
        </a>
        <a class="btn btn-primary" href="apply.html?serviceId=${service.id}">
          Оформить
        </a>
      </div>
    </article>
  `;
}

function applyFilters() {
  const cards = document.querySelectorAll("#servicesGrid .service-card");
  const query = (serviceSearch?.value || "").trim().toLowerCase();
  const activeFilter =
    document.querySelector("[data-filter].active")?.dataset.filter || "all";

  cards.forEach((card) => {
    const text = card.textContent.toLowerCase();
    const category = card.dataset.category;

    const matchesSearch = !query || text.includes(query);
    const matchesCategory = activeFilter === "all" || category === activeFilter;

    card.hidden = !(matchesSearch && matchesCategory);
  });
}

async function loadServices() {
  if (!servicesGrid) return;

  servicesGrid.innerHTML = `
    <div class="form-status show state-loading">
      Загрузка страховых услуг...
    </div>
  `;

  try {
    const response = await window.insuranceApi.services();
    const services = getServicesFromResponse(response);

    if (!services.length) {
      servicesGrid.innerHTML = `
        <div class="form-status show state-error">
          Услуги пока не добавлены.
        </div>
      `;
      return;
    }

    servicesGrid.innerHTML = services.map(serviceCard).join("");

    applyFilters();
  } catch (error) {
    console.error("Ошибка загрузки услуг:", error);

    servicesGrid.innerHTML = `
      <div class="form-status show state-error">
        Не удалось загрузить услуги. ${error.message || "Проверьте backend."}
      </div>
    `;
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    applyFilters();
  });
});

serviceSearch?.addEventListener("input", applyFilters);

document.addEventListener("DOMContentLoaded", loadServices);