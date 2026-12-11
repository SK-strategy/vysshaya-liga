'use strict';

const API_BASE = /^(www\.)?personalcoach\.pro$/.test(location.hostname)
  ? 'https://esender-bot-staries.waw0.amvera.tech/webhooks/leads'
  : 'http://127.0.0.1:8081/webhooks/leads';
const loginView = document.getElementById('login-view');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const statusLine = document.getElementById('admin-status');
const tableBody = document.getElementById('leads-body');
const emptyState = document.getElementById('empty-state');
const leadCount = document.getElementById('lead-count');
let authorization = '';

try {
  authorization = sessionStorage.getItem('vl_admin_authorization') || '';
} catch (_) {}

function basicAuthorization(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `Basic ${btoa(binary)}`;
}

function request(path = '') {
  return fetch(`${API_BASE}${path}`, {
    headers: { Authorization: authorization },
    cache: 'no-store',
  });
}

function formatDate(value) {
  const date = new Date(`${String(value).replace(' ', 'T')}Z`);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('ru-RU');
}

const FORM_NAMES = { free: 'Бесплатно', paid: 'Платно', strat: 'Стратсессия' };
const PLATFORM_NAMES = { tg: 'Telegram', max: 'MAX', '': '—' };

function addCell(row, value) {
  const cell = document.createElement('td');
  cell.textContent = String(value ?? '');
  row.appendChild(cell);
}

function renderLeads(leads) {
  const rows = leads.map((lead) => {
    const row = document.createElement('tr');
    addCell(row, formatDate(lead.created_at));
    addCell(row, FORM_NAMES[lead.form] || lead.form);
    addCell(row, lead.name);
    addCell(row, lead.contact);
    addCell(row, PLATFORM_NAMES[lead.platform] || lead.platform);
    addCell(row, lead.marketing_consent ? 'Да' : 'Нет');
    addCell(row, lead.service);
    addCell(row, lead.sales);
    addCell(row, lead.source);
    addCell(row, lead.hold);
    addCell(row, lead.ai);
    addCell(row, lead.id);
    return row;
  });
  tableBody.replaceChildren(...rows);
  leadCount.textContent = `Заявок: ${leads.length}`;
  emptyState.hidden = leads.length !== 0;
}

async function loadLeads() {
  statusLine.textContent = 'Загружаем заявки…';
  try {
    const response = await request();
    if (response.status === 401) {
      authorization = '';
      try { sessionStorage.removeItem('vl_admin_authorization'); } catch (_) {}
      dashboard.hidden = true;
      loginView.hidden = false;
      loginError.textContent = 'Неверный логин или пароль.';
      statusLine.textContent = '';
      return false;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    renderLeads(Array.isArray(data.leads) ? data.leads : []);
    loginError.textContent = '';
    loginView.hidden = true;
    dashboard.hidden = false;
    statusLine.textContent = '';
    return true;
  } catch (_) {
    if (!authorization) {
      loginError.textContent = 'Не удалось подключиться к серверу.';
    } else {
      statusLine.textContent = 'Не удалось загрузить заявки. Проверьте подключение.';
    }
    return false;
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = loginForm.querySelector('[type="submit"]');
  authorization = basicAuthorization(loginForm.elements.username.value.trim(), loginForm.elements.password.value);
  loginError.textContent = '';
  button.disabled = true;
  const loaded = await loadLeads();
  button.disabled = false;
  if (loaded) {
    try { sessionStorage.setItem('vl_admin_authorization', authorization); } catch (_) {}
    loginForm.elements.password.value = '';
  }
});

document.getElementById('refresh').addEventListener('click', loadLeads);
document.getElementById('logout').addEventListener('click', () => {
  authorization = '';
  try { sessionStorage.removeItem('vl_admin_authorization'); } catch (_) {}
  dashboard.hidden = true;
  loginView.hidden = false;
  tableBody.replaceChildren();
  loginForm.elements.password.value = '';
});

document.getElementById('export').addEventListener('click', async () => {
  const button = document.getElementById('export');
  button.disabled = true;
  statusLine.textContent = 'Готовим CSV…';
  try {
    const response = await request('/export');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vysshaya-liga-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    statusLine.textContent = 'CSV-файл скачан.';
  } catch (_) {
    statusLine.textContent = 'Не удалось скачать CSV. Обновите страницу и попробуйте снова.';
  } finally {
    button.disabled = false;
  }
});

if (authorization) loadLeads();
