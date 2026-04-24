/* =========================================================
   NeuroPulse — Demo App (frontend only, hardcoded data)
   ========================================================= */

const DEMO = {
  patient: { name: "Meera Sharma", age: 24, role: "Architecture Student", city: "Delhi" },
  caregiver: { name: "Sushila Sharma", age: 52, relation: "Mother", city: "Dehradun" },
  doctor: { name: "Dr. Anand Verma", facility: "AIIMS Delhi" },
  device: "NP-2026-0042",
  hrSeries: [72, 75, 78, 80, 76, 78, 77, 79, 78],
  events: [
    { date: "Apr 18, 2026", time: "02:17 AM", type: "Generalized tonic-clonic", duration: "1m 43s", status: "Resolved" },
    { date: "Mar 22, 2026", time: "11:08 PM", type: "Generalized tonic-clonic", duration: "2m 10s", status: "Resolved" },
    { date: "Mar 5, 2026",  time: "04:30 AM", type: "Focal",                    duration: "45s",    status: "Resolved" },
  ],
};

/* ---------- Tab Navigation ---------- */
const tabs = document.querySelectorAll('.tab');
const views = document.querySelectorAll('.view');

tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabs.forEach(t => {
      const active = t === btn;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    views.forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${target}`).classList.add('active');

    // Lazy-render NGO chart on first visit
    if (target === 'ngo' && !ngoChartRendered) renderNgoChart();
  });
});

/* ---------- Timeline ---------- */
function renderTimeline() {
  const list = document.getElementById('timeline');
  list.innerHTML = DEMO.events.map((e, idx) => `
    <li>
      <div class="tl-dot ${idx === 0 && e.isNew ? 'new' : ''}"></div>
      <div class="tl-body">
        <div class="tl-title">${e.date} · ${e.time} · ${e.type}</div>
        <div class="tl-sub">Duration ${e.duration} · Status ${e.status}</div>
      </div>
      <span class="chip chip-sage small">${e.status}</span>
    </li>
  `).join('');
}
renderTimeline();

/* ---------- HR Chart ---------- */
const hrCtx = document.getElementById('hrChart');
if (hrCtx) {
  new Chart(hrCtx, {
    type: 'line',
    data: {
      labels: DEMO.hrSeries.map((_, i) => i),
      datasets: [{
        data: DEMO.hrSeries,
        borderColor: '#3E2A5E',
        backgroundColor: (ctx) => {
          const { ctx: c, chartArea } = ctx.chart;
          if (!chartArea) return 'rgba(62, 42, 94, 0.12)';
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, 'rgba(62, 42, 94, 0.25)');
          g.addColorStop(1, 'rgba(62, 42, 94, 0.00)');
          return g;
        },
        borderWidth: 2.5,
        tension: 0.45,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: '#3E2A5E',
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#3E2A5E',
          titleColor: '#FAF6EE',
          bodyColor: '#FAF6EE',
          displayColors: false,
          callbacks: { title: () => '', label: (ctx) => `${ctx.parsed.y} bpm` },
        },
      },
      scales: {
        x: { display: false },
        y: { display: false, beginAtZero: false, min: 60, max: 90 },
      },
      interaction: { intersect: false, mode: 'index' },
    }
  });
}

/* ---------- NGO Chart (lazy) ---------- */
let ngoChartRendered = false;
function renderNgoChart() {
  const el = document.getElementById('ngoChart');
  if (!el) return;
  ngoChartRendered = true;
  new Chart(el, {
    type: 'bar',
    data: {
      labels: ['Delhi', 'Uttar Pradesh', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Other'],
      datasets: [{
        data: [45, 38, 52, 31, 28, 53],
        backgroundColor: ['#3E2A5E', '#5A4480', '#7C619F', '#9B83BE', '#B8A4D4', '#D6C9E5'],
        borderRadius: 10,
        maxBarThickness: 48,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#3E2A5E',
          titleColor: '#FAF6EE',
          bodyColor: '#FAF6EE',
          displayColors: false,
          callbacks: { label: (ctx) => `${ctx.parsed.y} devices` },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#544E66', font: { family: 'Inter', size: 12, weight: '500' } },
          border: { color: '#EDE6D7' },
        },
        y: {
          beginAtZero: true,
          grid: { color: '#EDE6D7' },
          ticks: { color: '#8B8597', font: { family: 'Inter', size: 11 } },
          border: { display: false },
        },
      },
    }
  });
}

/* ---------- Toast ---------- */
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ---------- Export PDF (fake) ---------- */
document.getElementById('exportBtn').addEventListener('click', () => {
  const btn = document.getElementById('exportBtn');
  const original = btn.innerHTML;
  btn.innerHTML = '<span class="btn-icon">⏳</span> Generating…';
  btn.style.opacity = '0.7';
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = original;
    btn.style.opacity = '1';
    btn.disabled = false;
    showToast('Medical report downloaded ✓');
  }, 1400);
});

/* ---------- Seizure Simulation ---------- */
const overlay = document.getElementById('overlay');
const alertSteps = document.getElementById('alertSteps');
const alertResolution = document.getElementById('alertResolution');
const alertTimer = document.getElementById('alertTimer');
const returnBtn = document.getElementById('returnBtn');
const simulateBtn = document.getElementById('simulateBtn');

const STEPS = [
  { delay: 600,  text: "GPS coordinates locked: 28.5494° N, 77.2001° E" },
  { delay: 1600, text: "SMS sent to Caregiver 1: Sushila Sharma (Mother)" },
  { delay: 2600, text: "SMS sent to Caregiver 2: Aarav Sharma (Brother)" },
  { delay: 3600, text: "Voice call initiated to Sushila Sharma" },
  { delay: 4600, text: "Pendant alert delivered · Room monitor activated" },
];

let simTimers = [];

function clearSimTimers() {
  simTimers.forEach(t => clearTimeout(t));
  simTimers = [];
}

function appendStep(text, classes = '') {
  const li = document.createElement('li');
  li.className = classes;
  li.innerHTML = `<span>✓</span><span>${text}</span>`;
  alertSteps.appendChild(li);
}

simulateBtn.addEventListener('click', () => {
  // Reset state
  alertSteps.innerHTML = '';
  alertResolution.innerHTML = '';
  returnBtn.classList.add('hidden');
  alertTimer.textContent = "Activating emergency protocol…";

  overlay.classList.add('show');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Fire each step
  STEPS.forEach(step => {
    simTimers.push(setTimeout(() => appendStep(step.text), step.delay));
  });

  // After ~6s: caregiver responded
  simTimers.push(setTimeout(() => {
    alertTimer.textContent = "Caregiver responded · help on the way";
    appendStep("Caregiver responded — Sushila acknowledged alert", "resolved");
  }, 6000));

  // After ~8s: patient stable
  simTimers.push(setTimeout(() => {
    alertTimer.textContent = "Vitals normalizing · event resolved";
    appendStep("Patient stable — vitals normalizing (HR 92 bpm, falling)", "stable");
    returnBtn.classList.remove('hidden');
  }, 8000));
});

returnBtn.addEventListener('click', () => {
  overlay.classList.remove('show');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  clearSimTimers();

  // Add new event to timeline + doctor table
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const newEvent = {
    date: dateStr,
    time: timeStr,
    type: "Generalized tonic-clonic",
    duration: "1m 12s",
    status: "Resolved",
    isNew: true,
  };

  DEMO.events.unshift(newEvent);
  renderTimeline();
  addDoctorRow(newEvent);
  addCaregiverAlert(newEvent);

  showToast("Event logged · caregivers notified ✓");
});

/* Allow Esc to close overlay */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && overlay.classList.contains('show') && !returnBtn.classList.contains('hidden')) {
    returnBtn.click();
  }
});

function addDoctorRow(evt) {
  const tbody = document.getElementById('seizureTable');
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${evt.date}</td>
    <td>${evt.time}</td>
    <td>${evt.type}</td>
    <td>${evt.duration}</td>
    <td>151 bpm</td>
    <td>Hauz Khas, Delhi</td>
  `;
  tbody.prepend(tr);
}

function addCaregiverAlert(evt) {
  const list = document.getElementById('alertsList');
  const li = document.createElement('li');
  li.innerHTML = `
    <div class="alert-dot" style="background: var(--coral);"></div>
    <div class="alert-body">
      <div class="alert-title">Seizure alert · Resolved</div>
      <div class="alert-sub">${evt.date} · ${evt.time} · ${evt.duration}</div>
    </div>
    <span class="chip chip-sage small">Resolved</span>
  `;
  list.prepend(li);
  // keep to 5
  while (list.children.length > 5) list.removeChild(list.lastElementChild);
}
