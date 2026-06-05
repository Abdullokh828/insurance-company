const api = window.insuranceApi;

const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector(".main-nav");

if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll("[data-auth-link]").forEach((link) => {
  const user = api?.getCurrentUser();

  if (user) {
    link.textContent = user.role === "admin" ? "Админ" : "Кабинет";
    link.href = user.role === "admin" ? "admin.html" : "dashboard.html";
  }
});

document.querySelectorAll("[data-logout]").forEach((button) => {
  button.addEventListener("click", () => {
    api.clearSession();
    window.location.href = "login.html";
  });
});

function setMessage(target, type, text) {
  if (!target) return;

  target.className = `${
    target.classList.contains("table-state") ? "table-state" : "form-status"
  } show state-${type}`;

  target.textContent = text;
}

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString("ru-RU")} сом`;
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("ru-RU");
}

function statusText(status) {
  return {
    pending: "Новая",
    approved: "Одобрена",
    rejected: "Отклонена",
    issued: "Выдан полис",
    active: "Активен",
    expired: "Истек",
    cancelled: "Отменен"
  }[status] || status;
}

function statusClass(status) {
  if (["approved", "issued", "active"].includes(status)) return "status-done";
  if (["rejected", "cancelled"].includes(status)) return "status-error";
  return status === "pending" ? "status-new" : "status-progress";
}

function serviceCard(service) {
  const icon = service.category?.charAt(0)?.toUpperCase() || "S";

  return `
    <article class="service-card" data-category="${service.category || ""}">
      <div class="service-card-top">
        <span class="service-icon">${icon}</span>
        <span class="pill">${service.category || "Без категории"}</span>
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

function normalizeListResponse(response, key) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response[key])) return response[key];
  return [];
}

function normalizeItemResponse(response, key) {
  if (!response) return null;
  if (response.data) return response.data;
  if (response[key]) return response[key];
  return null;
}

async function loadServices() {
  const grid = document.querySelector("#servicesGrid");
  const select = document.querySelector('[name="serviceId"]');

  if (!grid && !select) return;

  try {
    const response = await api.services();
    const services = normalizeListResponse(response, "services");

    if (grid) {
      grid.innerHTML = services.length
        ? services.map(serviceCard).join("")
        : `
          <div class="form-status show state-error">
            Услуги пока не добавлены.
          </div>
        `;
    }

    if (select) {
      select.innerHTML =
        `<option value="">Выберите услугу</option>` +
        services
          .map((service) => `<option value="${service.id}">${service.title}</option>`)
          .join("");

      const selected = new URLSearchParams(window.location.search).get("serviceId");

      if (selected) {
        select.value = selected;
      }
    }

    setupServiceFilter();
  } catch (error) {
    console.error("Ошибка загрузки услуг:", error);

    if (grid) {
      grid.innerHTML = `
        <div class="form-status show state-error">
          Не удалось загрузить услуги. ${error.message || "Проверьте backend."}
        </div>
      `;
    }
  }
}

async function loadServiceDetails() {
  const details = document.querySelector("[data-service-details]");

  if (!details) return;

  const id = new URLSearchParams(window.location.search).get("id") || "1";

  try {
    const response = await api.service(id);
    const service = normalizeItemResponse(response, "service");

    if (!service) {
      throw new Error("Услуга не найдена.");
    }

    details.innerHTML = `
      <article class="details-main">
        <span class="eyebrow">${service.category || "Страховая услуга"}</span>

        <h1>${service.title || "Без названия"}</h1>

        <p class="lead">${service.description || "Описание отсутствует."}</p>

        <h2>Условия страхования</h2>
        <p>${service.conditions || "Условия уточняются при оформлении."}</p>

        <h2>Необходимые документы</h2>
        <ul class="check-list">
          <li>${service.required_documents || "Документы уточняются при оформлении."}</li>
        </ul>
      </article>

      <aside class="summary-panel">
        <span class="pill">${service.duration_months || 0} месяцев</span>

        <strong>${formatMoney(service.price)}</strong>

        <p>
          Предварительная стоимость зависит от условий договора и данных клиента.
        </p>

        <a class="btn btn-primary" href="apply.html?serviceId=${service.id}">
          Оформить заявку
        </a>
      </aside>
    `;
  } catch (error) {
    console.error("Ошибка загрузки деталей услуги:", error);

    details.innerHTML = `
      <div class="form-status show state-error">
        ${error.message || "Услуга не найдена."}
      </div>
    `;
  }
}

function setupServiceFilter() {
  const serviceSearch = document.querySelector("#serviceSearch");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const serviceCards = document.querySelectorAll("#servicesGrid .service-card");

  function applyServiceFilter() {
    const query = (serviceSearch?.value || "").trim().toLowerCase();
    const activeFilter =
      document.querySelector("[data-filter].active")?.dataset.filter || "all";

    serviceCards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const category = card.dataset.category;
      const matchesQuery = !query || text.includes(query);
      const matchesFilter = activeFilter === "all" || category === activeFilter;

      card.hidden = !(matchesQuery && matchesFilter);
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      applyServiceFilter();
    });
  });

  serviceSearch?.addEventListener("input", applyServiceFilter);
}

function formPayload(form) {
  return Object.fromEntries(new FormData(form).entries());
}

document.querySelectorAll(".js-api-form").forEach((form) => {
  const status = form.querySelector(".form-status");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    form
      .querySelectorAll("input, select, textarea")
      .forEach((field) => field.classList.remove("error"));

    const password = form.querySelector('[name="password"]');
    const confirmPassword = form.querySelector('[name="confirmPassword"]');

    if (password && confirmPassword) {
      confirmPassword.setCustomValidity(
        password.value !== confirmPassword.value ? "Пароли не совпадают" : ""
      );
    }

    if (!form.checkValidity()) {
      [...form.elements]
        .filter((field) => field.checkValidity && !field.checkValidity())
        .forEach((field) => field.classList.add("error"));

      setMessage(status, "error", "Проверьте обязательные поля и формат данных.");
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');

    submitButton.disabled = true;
    setMessage(status, "loading", "Отправляем данные...");

    try {
      const action = form.dataset.action;
      const payload = formPayload(form);

      if (action === "login") {
        const session = await api.login(payload);

        api.setSession(session);

        window.location.href =
          session.user.role === "admin" ? "admin.html" : "dashboard.html";

        return;
      }

      if (action === "register") {
        const session = await api.register(payload);

        api.setSession(session);

        window.location.href = "dashboard.html";
        return;
      }

      if (action === "application") {
        if (!api.getToken()) {
          window.location.href = "login.html";
          return;
        }

        await api.createApplication(payload);
      }

      if (action === "contact") {
        await api.contact(payload);
      }

      setMessage(status, "success", "Готово. Данные успешно отправлены.");
      form.reset();
    } catch (error) {
      console.error("Ошибка отправки формы:", error);
      setMessage(status, "error", error.message || "Не удалось выполнить запрос.");
    } finally {
      submitButton.disabled = false;
    }
  });
});

async function loadDashboard() {
  const profileNode = document.querySelector("[data-dashboard-profile]");

  if (!profileNode) return;

  if (!api.getToken()) {
    window.location.href = "login.html";
    return;
  }

  try {
    const [profileResponse, applicationsResponse, policiesResponse] =
      await Promise.all([
        api.profile(),
        api.myApplications(),
        api.myPolicies()
      ]);

    const user = profileResponse.user || profileResponse.data?.user || profileResponse.data;
    const stats = profileResponse.stats || profileResponse.data?.stats || {};

    const applications = normalizeListResponse(applicationsResponse, "applications");
    const policies = normalizeListResponse(policiesResponse, "policies");

    profileNode.innerHTML = `
      <article>
        <span>Клиент</span>
        <strong>${user?.first_name || ""} ${user?.last_name || ""}</strong>
        <small>${user?.email || ""}</small>
      </article>

      <article>
        <span>Заявки</span>
        <strong>${stats.applicationsCount || applications.length || 0}</strong>
        <small class="trend">в системе</small>
      </article>

      <article>
        <span>Активные полисы</span>
        <strong>${stats.activePoliciesCount || policies.filter((p) => p.status === "active").length || 0}</strong>
        <small class="trend">под защитой</small>
      </article>
    `;

    renderApplications(applications);
    renderPolicies(policies);
  } catch (error) {
    console.error("Ошибка загрузки кабинета:", error);

    profileNode.innerHTML = `
      <div class="form-status show state-error">
        ${error.message || "Не удалось загрузить личный кабинет."}
      </div>
    `;
  }
}

function renderApplications(applications) {
  const body = document.querySelector("[data-applications-body]");

  if (!body) return;

  body.innerHTML =
    applications
      .map(
        (item) => `
          <tr>
            <td>#${item.id}</td>
            <td>${item.service_title || item.title || "-"}</td>
            <td>${formatDate(item.created_at)}</td>
            <td>
              <span class="status ${statusClass(item.status)}">
                ${statusText(item.status)}
              </span>
            </td>
            <td>${item.rejection_reason || "-"}</td>
          </tr>
        `
      )
      .join("") || `<tr><td colspan="5">Заявок пока нет</td></tr>`;
}

function renderPolicies(policies) {
  const body = document.querySelector("[data-policies-body]");

  if (!body) return;

  body.innerHTML =
    policies
      .map(
        (item) => `
          <tr>
            <td>${item.policy_number || "-"}</td>
            <td>${item.service_title || item.title || "-"}</td>
            <td>${formatDate(item.start_date)}</td>
            <td>${formatDate(item.end_date)}</td>
            <td>
              <span class="status ${statusClass(item.status)}">
                ${statusText(item.status)}
              </span>
            </td>
          </tr>
        `
      )
      .join("") || `<tr><td colspan="5">Полисов пока нет</td></tr>`;
}

async function loadAdmin() {
  const adminStats = document.querySelector("[data-admin-stats]");
  const adminBody = document.querySelector("[data-admin-applications]");

  if (!adminStats || !adminBody) return;

  const user = api.getCurrentUser();

  if (!api.getToken() || user?.role !== "admin") {
    window.location.href = "login.html";
    return;
  }

  try {
    const [statsResponse, applicationsResponse] = await Promise.all([
      api.adminDashboard(),
      api.adminApplications()
    ]);

    const stats = statsResponse.stats || statsResponse.data || {};
    const applications = normalizeListResponse(applicationsResponse, "applications");

    adminStats.innerHTML = `
      <article>
        <span>Новые заявки</span>
        <strong>${stats.pendingApplications || 0}</strong>
        <small class="warning">требуют проверки</small>
      </article>

      <article>
        <span>Активные услуги</span>
        <strong>${stats.services || stats.activeServices || 0}</strong>
        <small class="trend">в каталоге</small>
      </article>

      <article>
        <span>Полисы</span>
        <strong>${stats.policies || stats.activePolicies || 0}</strong>
        <small class="trend">выдано</small>
      </article>
    `;

    adminBody.innerHTML =
      applications
        .map(
          (item) => `
            <tr>
              <td>#${item.id}</td>
              <td>${item.full_name || "-"}</td>
              <td>${item.service_title || item.title || "-"}</td>
              <td>${formatDate(item.created_at)}</td>
              <td>
                <span class="status ${statusClass(item.status)}">
                  ${statusText(item.status)}
                </span>
              </td>
              <td>
                <select class="table-select" data-status-id="${item.id}">
                  ${["pending", "approved", "rejected", "issued"]
                    .map(
                      (status) =>
                        `<option value="${status}" ${
                          item.status === status ? "selected" : ""
                        }>${statusText(status)}</option>`
                    )
                    .join("")}
                </select>
              </td>
            </tr>
          `
        )
        .join("") || `<tr><td colspan="6">Заявок пока нет</td></tr>`;
  } catch (error) {
    console.error("Ошибка загрузки админ-панели:", error);

    adminBody.innerHTML = `
      <tr>
        <td colspan="6">
          ${error.message || "Не удалось загрузить админ-панель."}
        </td>
      </tr>
    `;
  }
}

document.addEventListener("change", async (event) => {
  const select = event.target.closest("[data-status-id]");

  if (!select) return;

  select.disabled = true;

  try {
    await api.updateApplicationStatus(select.dataset.statusId, select.value);
    await loadAdmin();
  } catch (error) {
    console.error("Ошибка изменения статуса заявки:", error);
    alert(error.message || "Не удалось изменить статус заявки.");
  } finally {
    select.disabled = false;
  }
});

loadServices();
loadServiceDetails();
loadDashboard();
loadAdmin();