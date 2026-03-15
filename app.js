const PASSWORD = "neuralink@2026";
const STORAGE_KEY = "neuralink_access";

const loginBtn = document.getElementById("login-btn");
const modal = document.getElementById("login-modal");
const closeModal = document.getElementById("close-modal");
const openDashboard = document.getElementById("open-dashboard");
const submitPassword = document.getElementById("submit-password");
const passwordInput = document.getElementById("password-input");
const passwordHint = document.getElementById("password-hint");

const bacEl = document.getElementById("bac");
const coherenceEl = document.getElementById("coherence");
const stressEl = document.getElementById("stress");
const sleepEl = document.getElementById("sleep");
const riskEl = document.getElementById("risk");
const focusEl = document.getElementById("focus");

const chart = document.getElementById("trend");
const ctx = chart.getContext("2d");

const state = {
  unlocked: localStorage.getItem(STORAGE_KEY) === "true",
  values: {
    bac: 0.0,
    coherence: 92,
    stress: 0.25,
    sleep: 1.2,
    risk: 0.4,
    focus: 0.8,
  },
  trend: Array.from({ length: 30 }, (_, i) => 40 + Math.sin(i / 3) * 10 + Math.random() * 6),
};

function setModal(open) {
  modal.classList.toggle("active", open);
  modal.setAttribute("aria-hidden", String(!open));
  if (open) {
    passwordInput.focus();
  }
}

function unlock() {
  state.unlocked = true;
  localStorage.setItem(STORAGE_KEY, "true");
  passwordHint.textContent = "Access granted. Dashboard is live.";
  passwordHint.style.color = "var(--accent)";
  setTimeout(() => setModal(false), 500);
}

function handleLogin() {
  const value = passwordInput.value.trim();
  if (value === PASSWORD) {
    unlock();
  } else {
    passwordHint.textContent = "Incorrect password. Try again.";
    passwordHint.style.color = "#b6452c";
  }
}

function updateTileValues() {
  const { bac, coherence, stress, sleep, risk, focus } = state.values;
  bacEl.textContent = `${bac.toFixed(2)}%`;
  coherenceEl.textContent = `${Math.round(coherence)}%`;
  stressEl.textContent = stress < 0.35 ? "Low" : stress < 0.6 ? "Moderate" : "High";
  sleepEl.textContent = `${sleep.toFixed(1)}h`;
  riskEl.textContent = `${risk.toFixed(1)}%`;
  focusEl.textContent = focus > 0.7 ? "High" : focus > 0.45 ? "Moderate" : "Low";
}

function drawChart() {
  ctx.clearRect(0, 0, chart.width, chart.height);
  ctx.fillStyle = "#fefbf6";
  ctx.fillRect(0, 0, chart.width, chart.height);

  ctx.strokeStyle = "#0b6b5c";
  ctx.lineWidth = 2;
  ctx.beginPath();

  const padding = 20;
  const stepX = (chart.width - padding * 2) / (state.trend.length - 1);
  state.trend.forEach((value, index) => {
    const x = padding + index * stepX;
    const y = chart.height - padding - (value / 100) * (chart.height - padding * 2);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });

  ctx.stroke();

  ctx.fillStyle = "rgba(224, 168, 67, 0.18)";
  ctx.lineTo(chart.width - padding, chart.height - padding);
  ctx.lineTo(padding, chart.height - padding);
  ctx.closePath();
  ctx.fill();
}

function randomWalk(value, min, max, step) {
  const delta = (Math.random() - 0.5) * step * 2;
  return Math.min(max, Math.max(min, value + delta));
}

function tick() {
  if (!state.unlocked) return;
  state.values.bac = randomWalk(state.values.bac, 0.0, 0.04, 0.003);
  state.values.coherence = randomWalk(state.values.coherence, 85, 98, 1.5);
  state.values.stress = randomWalk(state.values.stress, 0.2, 0.8, 0.05);
  state.values.sleep = randomWalk(state.values.sleep, 0.6, 2.8, 0.2);
  state.values.risk = randomWalk(state.values.risk, 0.2, 1.6, 0.1);
  state.values.focus = randomWalk(state.values.focus, 0.4, 0.9, 0.06);

  state.trend.push(randomWalk(state.trend[state.trend.length - 1], 25, 80, 6));
  state.trend.shift();

  updateTileValues();
  drawChart();
}

loginBtn.addEventListener("click", () => setModal(true));
closeModal.addEventListener("click", () => setModal(false));
openDashboard.addEventListener("click", () => setModal(true));
submitPassword.addEventListener("click", handleLogin);
passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") handleLogin();
});

if (state.unlocked) {
  passwordHint.textContent = "Access already granted.";
  passwordHint.style.color = "var(--accent)";
}

updateTileValues();
drawChart();
setInterval(tick, 2000);
