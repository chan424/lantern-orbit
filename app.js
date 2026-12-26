const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const sunMassInput = document.getElementById('sunMass');
const sunMassVal = document.getElementById('sunMassVal');
const distInput = document.getElementById('dist');
const massInput = document.getElementById('mass');
const speedInput = document.getElementById('speed');
const timeScaleInput = document.getElementById('timeScale');
const timeScaleVal = document.getElementById('timeScaleVal');
const pauseBtn = document.getElementById('pauseBtn');
const info = document.getElementById('info');

let sunMass = 1;
let bodies = [];
let paused = false;
let timeScale = 1;
let trails = [];
const G = 39.5; // approx AU^3 / (solarMass * year^2)
const scale = 40; // pixels per AU
let cx, cy;

function resize() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * devicePixelRatio;
  canvas.height = rect.height * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);
  cx = rect.width / 2;
  cy = rect.height / 2;
}
window.addEventListener('resize', resize);
resize();

function addBody() {
  const d = parseFloat(distInput.value) || 1;
  const m = parseFloat(massInput.value) || 1;
  const v = parseFloat(speedInput.value) || 0;
  bodies.push({
    x: d,
    y: 0,
    vx: 0,
    vy: v,
    mass: m,
    color: `hsl(${(bodies.length * 50) % 360}, 70%, 55%)`,
    trail: []
  });
  updateInfo();
}

function setCircular() {
  const d = parseFloat(distInput.value) || 1;
  const v = 2 * Math.PI * Math.sqrt(sunMass / d);
  speedInput.value = v.toFixed(2);
}

function step(dt) {
  if (paused) return;
  dt *= timeScale * 0.01;
  bodies.forEach(b => {
    const r2 = b.x * b.x + b.y * b.y;
    const r = Math.sqrt(r2);
    if (r < 0.05) return;
    const a = -G * sunMass / r2;
    const ax = a * b.x / r;
    const ay = a * b.y / r;
    b.vx += ax * dt;
    b.vy += ay * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 200) b.trail.shift();
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width / devicePixelRatio, canvas.height / devicePixelRatio);
  // sun
  ctx.fillStyle = '#f0c040';
  ctx.beginPath();
  ctx.arc(cx, cy, 8 + sunMass * 2, 0, Math.PI * 2);
  ctx.fill();
  // bodies
  bodies.forEach(b => {
    // trail
    ctx.strokeStyle = b.color + '60';
    ctx.lineWidth = 1;
    ctx.beginPath();
    b.trail.forEach((p, i) => {
      const px = cx + p.x * scale;
      const py = cy + p.y * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    // body
    const px = cx + b.x * scale;
    const py = cy + b.y * scale;
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(px, py, 4 + Math.log(b.mass + 1), 0, Math.PI * 2);
    ctx.fill();
  });
}

function loop() {
  step(1);
  draw();
  requestAnimationFrame(loop);
}
loop();

function updateInfo() {
  if (bodies.length === 0) {
    info.innerHTML = '<p>Add bodies and watch orbits. Circular velocity for distance a and solar mass M is about 2π √(M/a) AU/year.</p><p>Kepler: period² proportional to distance³ for the same central mass.</p>';
    return;
  }
  let text = '<p>Bodies:</p><ul>';
  bodies.forEach((b, i) => {
    const r = Math.hypot(b.x, b.y).toFixed(2);
    const v = Math.hypot(b.vx, b.vy).toFixed(2);
    const T = (2 * Math.PI * Math.sqrt(r ** 3 / sunMass)).toFixed(2);
    text += `<li>${i + 1}: r=${r} AU, v=${v}, predicted T≈${T} y</li>`;
  });
  text += '</ul>';
  info.innerHTML = text;
}

sunMassInput.addEventListener('input', () => {
  sunMass = parseFloat(sunMassInput.value);
  sunMassVal.textContent = sunMass.toFixed(1);
  updateInfo();
});
timeScaleInput.addEventListener('input', () => {
  timeScale = parseFloat(timeScaleInput.value);
  timeScaleVal.textContent = timeScale.toFixed(1) + '×';
});
document.getElementById('addBtn').onclick = addBody;
document.getElementById('circularBtn').onclick = setCircular;
pauseBtn.onclick = () => {
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
};
document.getElementById('resetBtn').onclick = () => {
  bodies.forEach(b => {
    const d = Math.hypot(b.x, b.y);
    const angle = Math.atan2(b.y, b.x);
    b.x = d * Math.cos(angle);
    b.y = d * Math.sin(angle);
    // reset velocity to initial approximate
  });
  // simple: clear and re-add not perfect; just pause and note
  paused = true;
  pauseBtn.textContent = 'Resume';
};
document.getElementById('clearBtn').onclick = () => {
  bodies = [];
  updateInfo();
};

// localStorage
const STORAGE = 'lantern-orbit-setups';
function loadList() {
  const sel = document.getElementById('loadSelect');
  sel.innerHTML = '';
  const data = JSON.parse(localStorage.getItem(STORAGE) || '{}');
  Object.keys(data).forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    sel.appendChild(opt);
  });
}
document.getElementById('saveBtn').onclick = () => {
  const name = prompt('Name for this setup:') || 'setup-' + Date.now();
  const data = JSON.parse(localStorage.getItem(STORAGE) || '{}');
  data[name] = { sunMass, bodies: bodies.map(b => ({ ...b, trail: [] })) };
  localStorage.setItem(STORAGE, JSON.stringify(data));
  loadList();
};
document.getElementById('loadBtn').onclick = () => {
  const name = document.getElementById('loadSelect').value;
  if (!name) return;
  const data = JSON.parse(localStorage.getItem(STORAGE) || '{}');
  const s = data[name];
  if (s) {
    sunMass = s.sunMass;
    sunMassInput.value = sunMass;
    sunMassVal.textContent = sunMass.toFixed(1);
    bodies = s.bodies.map(b => ({ ...b, trail: [] }));
    updateInfo();
  }
};
document.getElementById('deleteBtn').onclick = () => {
  const name = document.getElementById('loadSelect').value;
  if (!name) return;
  const data = JSON.parse(localStorage.getItem(STORAGE) || '{}');
  delete data[name];
  localStorage.setItem(STORAGE, JSON.stringify(data));
  loadList();
};
loadList();
setInterval(updateInfo, 500);