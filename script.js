const TESTS = [
  { id: 1, title: "Общий анализ крови (ОАК)", category: "Общеклинические", prep: "Сдавать натощак", duration: "12 часов", code: "A01" },
  { id: 2, title: "Общий анализ мочи (ОАМ)", category: "Общеклинические", prep: "Утренняя моча", duration: "8 часов", code: "A02" },
  { id: 3, title: "Глюкоза крови", category: "Биохимия", prep: "Натощак 8–12 часов", duration: "8 часов", code: "B10" },
  { id: 4, title: "АЛТ (аланинаминотрансфераза)", category: "Биохимия", prep: "Натощак", duration: "24 часа", code: "B11" },
  { id: 5, title: "ТТГ (тиреотропный гормон)", category: "Гормоны", prep: "С 8:00 до 10:00", duration: "24 часа", code: "H01" },
  { id: 6, title: "Свободный Т4", category: "Гормоны", prep: "По назначению врача", duration: "24 часа", code: "H02" },
  { id: 7, title: "IgE общий", category: "Иммунология", prep: "Без особой подготовки", duration: "24 часа", code: "I01" },
  { id: 8, title: "CRP (C-реактивный белок)", category: "Иммунология", prep: "Натощак", duration: "12 часов", code: "I02" },
];

const WORKING_SLOTS = [
  "07:30", "07:45", "08:00", "08:15", "08:30",
  "09:00", "09:20", "09:40", "10:00",
  "10:30", "10:50", "11:10", "11:30",
  "12:00", "12:20", "12:40",
  "13:30", "13:50", "14:10", "14:30",
];

let selectedTest = null;
let selectedDate = null;
let selectedTime = null;

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function formatDateISO(d) {
  const pad = n => String(n).padStart(2,'0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function formatDateHuman(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { day:'2-digit', month:'long', year:'numeric' });
}

const listEl = $("#testsList");
const emptyEl = $("#testsEmpty");
const searchInput = $("#searchInput");

function renderTests() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = ($('input[name="cat"]:checked')||{}).value || 'all';

  const filtered = TESTS.filter(t => {
    const byCat = (cat === 'all') ? true : t.category === cat;
    const byQuery = !q ? true : (t.title.toLowerCase().includes(q) || t.code.toLowerCase().includes(q));
    return byCat && byQuery;
  });

  listEl.innerHTML = '';
  if (filtered.length === 0) {
    emptyEl.classList.remove('d-none');
    return;
  } else {
    emptyEl.classList.add('d-none');
  }

  for (const t of filtered) {
    const col = document.createElement('div');
    col.className = "col-12";

    const card = document.createElement('div');
    card.className = "border rounded-3 p-3 bg-white d-flex align-items-center justify-content-between";
    card.setAttribute('role','button');
    card.addEventListener('click', () => selectTest(t));

    const left = document.createElement('div');
    left.innerHTML = `
      <div class="d-flex align-items-center gap-2">
        <span class="badge text-bg-light">${t.category}</span>
        <span class="text-secondary small">Код: ${t.code}</span>
      </div>
      <div class="fw-semibold mt-1">${t.title}</div>
      <div class="text-muted small">Подготовка: ${t.prep} • Срок готовности: ${t.duration}</div>
    `;

    const right = document.createElement('div');
    right.innerHTML = `<button class="btn btn-outline-primary btn-sm">Выбрать</button>`;

    card.append(left, right);
    col.append(card);
    listEl.append(col);
  }
}

const dateInput = $("#dateInput");
const slotsEl = $("#slots");
const noSlotsEl = $("#noSlots");

function initDateBounds(){
  const today = new Date();
  const min = new Date(today);
  const max = new Date(today);
  max.setDate(max.getDate() + 14);
  dateInput.min = formatDateISO(min);
  dateInput.max = formatDateISO(max);
}

function selectTest(t){
  selectedTest = t;
  $("#summaryTest").textContent = t.title;
  $("#summaryCategory").textContent = t.category;
  dateInput.focus();
  renderSlots();
  updateSummary();
}

function renderSlots(){
  slotsEl.innerHTML = '';
  noSlotsEl.classList.add('d-none');

  if (!selectedTest || !dateInput.value) {
    noSlotsEl.classList.remove('d-none');
    return;
  }

  for (const time of WORKING_SLOTS) {
    const b = document.createElement('button');
    b.type = "button";
    b.className = "btn btn-outline-secondary btn-sm slot";
    b.setAttribute('aria-pressed', 'false');
    b.textContent = time;
    b.addEventListener('click', () => {
      $$('.slot[aria-pressed="true"]', slotsEl).forEach(x => x.setAttribute('aria-pressed','false'));
      b.setAttribute('aria-pressed','true');
      selectedTime = time;
      $("#summaryTime").textContent = time;
      updateSubmitState();
    });
    slotsEl.append(b);
  }
}

function updateSummary() {
  $("#summaryDate").textContent = selectedDate ? formatDateHuman(selectedDate) : "—";
  $("#summaryTime").textContent = selectedTime || "—";
  updateSubmitState();
}

function updateSubmitState() {
  const ready = !!(selectedTest && selectedDate && selectedTime);
  $("#submitBtn").disabled = !ready;
  $("#printBtn").disabled = !ready;
}

function showToast(message, type="success"){
  let container = document.querySelector(".toast-container");
  if(!container){
    container = document.createElement("div");
    container.className = "toast-container position-fixed top-0 end-0 p-3";
    document.body.appendChild(container);
  }
  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center text-bg-${type} border-0`;
  toastEl.setAttribute("role","status");
  toastEl.innerHTML = `<div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>`;
  container.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl,{delay:4000});
  toast.show();
  toastEl.addEventListener("hidden.bs.toast",()=>toastEl.remove());
}

$("#dateInput").addEventListener('change', (e) => {
  selectedDate = e.target.value || null;
  renderSlots();
  updateSummary();
});
searchInput.addEventListener('input', renderTests);
$$('input[name="cat"]').forEach(r => r.addEventListener('change', renderTests));

let confirmModal;
document.addEventListener("DOMContentLoaded", () => {
  const modalEl = document.getElementById("confirmModal");
  if (modalEl) {
      confirmModal = new bootstrap.Modal(modalEl);
  }
});

$("#submitBtn").addEventListener('click', () => {
  if (!(selectedTest && selectedDate && selectedTime)) {
      return;
  }
  $("#mTest").textContent = selectedTest.title;
  $("#mDate").textContent = formatDateHuman(selectedDate);
  $("#mTime").textContent = selectedTime;
  if (confirmModal) {
      confirmModal.show();
  }
});

$("#confirmBtn").addEventListener('click', () => {
  if (confirmModal) {
      confirmModal.hide();
  }
  showToast(`Заявка подтверждена: ${selectedTest.title}, ${formatDateHuman(selectedDate)} в ${selectedTime}`, "success");
});


$("#printBtn").addEventListener('click', () => {
  window.print();
});

initDateBounds();
renderTests();
noSlotsEl.classList.remove('d-none');
