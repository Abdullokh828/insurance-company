const api = window.insuranceApi;

const state = {
  activeTab: "applications"
};

function getList(response, key) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response[key])) return response[key];
  return [];
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("ru-RU");
}

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString("ru-RU")} сом`;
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
  }[status] || status || "-";
}

function statusClass(status) {
  if (["approved", "issued", "active"].includes(status)) return "status-done";
  if (["rejected", "cancelled"].includes(status)) return "status-error";
  if (["expired"].includes(status)) return "status-progress";
  return "status-new";
}

function renderStatus(status) {
  return `<span class="status ${statusClass(status)}">${statusText(status)}</span>`;
}

function setLoading(selector, colspan, text) {
  const body = document.querySelector(selector);
  if (body) body.innerHTML = `<tr><td colspan="${colspan}">${text}</td></tr>`;
}

function setError(selector, colspan, error) {
  const body = document.querySelector(selector);
  if (body) body.innerHTML = `<tr><td colspan="${colspan}">${error.message || "Не удалось загрузить данные"}</td></tr>`;
}

function switchTab(target) {
  state.activeTab = target;

  document.querySelectorAll("[data-admin-tab]").forEach((item) => {
    item.classList.toggle("active", item.dataset.adminTab === target);
  });

  document.querySelectorAll("[data-admin-panel]").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.adminPanel === target);
  });
}

function setupTabs() {
  document.querySelectorAll("[data-admin-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      switchTab(button.dataset.adminTab);
    });
  });
}

function setupLogout() {
  const logoutButton = document.querySelector("[data-logout]");

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      api.clearSession();
      window.location.href = "login.html";
    });
  }
}

function ensureAdmin() {
  const user = api.getCurrentUser();

  if (!api.getToken() || user?.role !== "admin") {
    window.location.href = "login.html";
    return false;
  }

  return true;
}

async function loadStats() {
  const root = document.querySelector("[data-admin-stats]");
  if (!root) return;

  try {
    const response = await api.adminStats();
    const stats = response?.data || response?.stats || {};
    root.innerHTML = `
      <article><span>Новые заявки</span><strong>${stats.pendingApplications || 0}</strong><small class="warning">требуют проверки</small></article>
      <article><span>Клиенты</span><strong>${stats.users || 0}</strong><small class="trend">в системе</small></article>
      <article><span>Полисы</span><strong>${stats.policies || 0}</strong><small class="trend">оформлено</small></article>
    `;
  } catch (error) {
    root.innerHTML = `<div class="form-status show state-error">${error.message}</div>`;
  }
}

async function loadApplications() {
  setLoading("[data-admin-applications]", 6, "Загрузка заявок...");

  try {
    const response = await api.adminApplications();
    const applications = getList(response, "applications");
    const body = document.querySelector("[data-admin-applications]");
    body.innerHTML = applications.map((item) => `
      <tr>
        <td>#${item.id}</td>
        <td>${item.full_name || `${item.first_name || ""} ${item.last_name || ""}`.trim() || "-"}</td>
        <td>${item.service_title || item.title || "-"}</td>
        <td>${formatDate(item.created_at)}</td>
        <td>${renderStatus(item.status)}</td>
        <td class="action-cell">
          <button class="table-action" type="button" data-approve-application="${item.id}">Одобрить</button>
          <button class="table-action danger-action" type="button" data-reject-application="${item.id}">Отклонить</button>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="6">Заявок пока нет</td></tr>`;
  } catch (error) {
    setError("[data-admin-applications]", 6, error);
  }
}

async function loadClients() {
  setLoading("[data-admin-clients]", 6, "Загрузка клиентов...");

  try {
    const response = await api.adminUsers();
    const users = getList(response, "users").filter((user) => user.role === "client");
    const body = document.querySelector("[data-admin-clients]");
    body.innerHTML = users.map((user) => `
      <tr>
        <td>#${user.id}</td>
        <td>${user.first_name} ${user.last_name}</td>
        <td>${user.email}</td>
        <td>${user.phone || "-"}</td>
        <td>${user.is_blocked ? renderStatus("cancelled") : renderStatus("active")}</td>
        <td>
          <button class="table-action" type="button" data-${user.is_blocked ? "unblock" : "block"}-user="${user.id}">
            ${user.is_blocked ? "Разблокировать" : "Блокировать"}
          </button>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="6">Клиентов пока нет</td></tr>`;
  } catch (error) {
    setError("[data-admin-clients]", 6, error);
  }
}

async function loadPolicies() {
  setLoading("[data-admin-policies]", 6, "Загрузка полисов...");

  try {
    const response = await api.adminPolicies();
    const policies = getList(response, "policies");
    const body = document.querySelector("[data-admin-policies]");
    body.innerHTML = policies.map((policy) => `
      <tr>
        <td>${policy.policy_number}</td>
        <td>${policy.client_name || policy.full_name || "-"}</td>
        <td>${policy.service_title || "-"}</td>
        <td>${formatDate(policy.start_date)}</td>
        <td>${formatDate(policy.end_date)}</td>
        <td>
          <select class="table-select" data-policy-status="${policy.id}">
            ${["active", "expired", "cancelled"].map((status) => `<option value="${status}" ${policy.status === status ? "selected" : ""}>${statusText(status)}</option>`).join("")}
          </select>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="6">Полисов пока нет</td></tr>`;
  } catch (error) {
    setError("[data-admin-policies]", 6, error);
  }
}

async function loadServices() {
  setLoading("[data-admin-services]", 6, "Загрузка услуг...");

  try {
    const response = await api.adminServices();
    const services = getList(response, "services");
    const body = document.querySelector("[data-admin-services]");
    body.innerHTML = services.map((service) => `
      <tr>
        <td>#${service.id}</td>
        <td>${service.title}</td>
        <td>${service.category}</td>
        <td>${formatMoney(service.price)}</td>
        <td>${service.duration_months} мес.</td>
        <td>${service.is_active ? renderStatus("active") : renderStatus("cancelled")}</td>
      </tr>
    `).join("") || `<tr><td colspan="6">Услуг пока нет</td></tr>`;
  } catch (error) {
    setError("[data-admin-services]", 6, error);
  }
}

async function refreshAdmin() {
  await Promise.all([loadStats(), loadApplications(), loadClients(), loadPolicies(), loadServices()]);
}

document.addEventListener("click", async (event) => {
  const approve = event.target.closest("[data-approve-application]");
  const reject = event.target.closest("[data-reject-application]");
  const block = event.target.closest("[data-block-user]");
  const unblock = event.target.closest("[data-unblock-user]");

  try {
    if (approve) {
      await api.approveApplication(approve.dataset.approveApplication);
      await Promise.all([loadStats(), loadApplications()]);
    }

    if (reject) {
      const reason = window.prompt("Причина отклонения", "Отклонено администратором");
      if (reason === null) return;
      await api.rejectApplication(reject.dataset.rejectApplication, reason);
      await Promise.all([loadStats(), loadApplications()]);
    }

    if (block) {
      await api.blockUser(block.dataset.blockUser);
      await loadClients();
    }

    if (unblock) {
      await api.unblockUser(unblock.dataset.unblockUser);
      await loadClients();
    }
  } catch (error) {
    window.alert(error.message);
  }
});

document.addEventListener("change", async (event) => {
  const statusSelect = event.target.closest("[data-policy-status]");
  if (!statusSelect) return;

  statusSelect.disabled = true;
  try {
    await api.updatePolicyStatus(statusSelect.dataset.policyStatus, statusSelect.value);
    await loadPolicies();
  } catch (error) {
    window.alert(error.message);
  } finally {
    statusSelect.disabled = false;
  }
});

if (ensureAdmin()) {
  setupTabs();
  setupLogout();
  switchTab("applications");
  refreshAdmin();
}
