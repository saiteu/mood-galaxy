const canvas = document.getElementById("galaxy");
const ctx = canvas.getContext("2d");
const modeButtons = document.querySelectorAll(".mode-button");
const zoomControl = document.getElementById("zoomControl");
const rotationControl = document.getElementById("rotationControl");
const glowControl = document.getElementById("glowControl");

const inspector = {
  cover: document.getElementById("coverArt"),
  type: document.getElementById("trackType"),
  title: document.getElementById("trackTitle"),
  artist: document.getElementById("trackArtist"),
  energy: document.getElementById("trackEnergy"),
  mood: document.getElementById("trackMood"),
  cluster: document.getElementById("trackCluster"),
  link: document.getElementById("spotifyLink"),
  count: document.getElementById("trackCount")
};

const state = {
  mode: "recent",
  width: 0,
  height: 0,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  stars: [],
  dust: [],
  selected: null,
  hover: null,
  pointer: { x: -9999, y: -9999 },
  zoom: 1,
  rotation: 12,
  glow: 0.86,
  time: 0
};

function resize() {
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = Math.floor(state.width * state.dpr);
  canvas.height = Math.floor(state.height * state.dpr);
  canvas.style.width = `${state.width}px`;
  canvas.style.height = `${state.height}px`;
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  buildScene();
}

function hashText(text) {
  return text.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function buildScene() {
  const data = window.MOOD_GALAXY_DATA[state.mode];
  const cx = state.width * 0.5;
  const cy = state.height * 0.52;
  const baseRadius = Math.min(state.width, state.height) * 0.43;
  const spread = Math.max(220, baseRadius);

  state.stars = data.tracks.map((track, index) => {
    const [title, artist, energy, mood, cluster, color, orbit, lift] = track;
    const seed = hashText(title + artist);
    const angle = orbit * Math.PI * 2 + index * 0.27;
    const radius = (0.18 + orbit * 0.74) * spread;
    const ellipse = 0.42 + lift * 0.36;
    const size = 5 + energy / 13 + (state.mode === "playlists" ? 5 : 0);
    return {
      id: `${state.mode}-${index}`,
      title,
      artist,
      energy,
      mood,
      cluster,
      color,
      angle,
      radius,
      ellipse,
      size,
      phase: seed % 360,
      x: cx,
      y: cy
    };
  });

  state.dust = Array.from({ length: 460 }, (_, index) => {
    const seed = index * 97 + state.mode.length * 131;
    const angle = (seed % 628) / 100;
    const radius = ((seed % 1000) / 1000) ** 0.72 * spread * 1.15;
    return {
      angle,
      radius,
      alpha: 0.06 + ((seed % 80) / 1000),
      size: 0.8 + ((seed % 30) / 22),
      color: index % 4 === 0 ? "#ffcf88" : index % 3 === 0 ? "#8fffe4" : "#d6d8ff"
    };
  });

  state.selected = state.stars[0];
  updateInspector(state.selected);
  inspector.count.textContent = data.countLabel;
}

function project(angle, radius, ellipse, spin = 0) {
  const cx = state.width * 0.5;
  const cy = state.height * 0.52;
  const rotate = (state.rotation * Math.PI) / 180;
  const zoom = state.zoom;
  const x = Math.cos(angle + spin) * radius * zoom;
  const y = Math.sin(angle + spin) * radius * ellipse * zoom;
  return {
    x: cx + x * Math.cos(rotate) - y * Math.sin(rotate),
    y: cy + x * Math.sin(rotate) + y * Math.cos(rotate)
  };
}

function drawBackground() {
  const gradient = ctx.createRadialGradient(
    state.width * 0.5,
    state.height * 0.45,
    20,
    state.width * 0.5,
    state.height * 0.5,
    Math.max(state.width, state.height) * 0.72
  );
  gradient.addColorStop(0, "#27315f");
  gradient.addColorStop(0.28, "#101735");
  gradient.addColorStop(0.64, "#070916");
  gradient.addColorStop(1, "#02030a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, state.width, state.height);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const cloud = ctx.createRadialGradient(state.width * 0.48, state.height * 0.54, 10, state.width * 0.5, state.height * 0.52, Math.min(state.width, state.height) * 0.55);
  cloud.addColorStop(0, "rgba(124, 255, 224, 0.24)");
  cloud.addColorStop(0.34, "rgba(255, 127, 181, 0.13)");
  cloud.addColorStop(0.72, "rgba(102, 132, 255, 0.08)");
  cloud.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = cloud;
  ctx.beginPath();
  ctx.ellipse(state.width * 0.5, state.height * 0.52, Math.min(state.width, state.height) * 0.58 * state.zoom, Math.min(state.width, state.height) * 0.25 * state.zoom, (state.rotation * Math.PI) / 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDust() {
  const spin = state.time * 0.000035;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const dust of state.dust) {
    const p = project(dust.angle, dust.radius, 0.46, spin);
    ctx.globalAlpha = dust.alpha * state.glow;
    ctx.fillStyle = dust.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, dust.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOrbitRings() {
  const cx = state.width * 0.5;
  const cy = state.height * 0.52;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((state.rotation * Math.PI) / 180);
  ctx.strokeStyle = "rgba(202, 216, 255, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.min(state.width, state.height) * (0.12 + i * 0.1) * state.zoom, Math.min(state.width, state.height) * (0.06 + i * 0.05) * state.zoom, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStars() {
  const spin = state.time * 0.00008;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const star of state.stars) {
    const p = project(star.angle, star.radius, star.ellipse, spin + star.phase * 0.0002);
    star.x = p.x;
    star.y = p.y;
    const isActive = state.selected && state.selected.id === star.id;
    const isHover = state.hover && state.hover.id === star.id;
    const pulse = 1 + Math.sin(state.time * 0.004 + star.phase) * 0.09;
    const size = star.size * pulse * (isActive ? 1.35 : isHover ? 1.2 : 1);
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 6);
    glow.addColorStop(0, star.color);
    glow.addColorStop(0.26, `${star.color}99`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalAlpha = 0.42 * state.glow;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size * 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.92;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(2.2, size * 0.32), 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.96;
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
    ctx.fill();

    if (isActive || isHover) {
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = isActive ? "#ffffff" : star.color;
      ctx.lineWidth = isActive ? 2 : 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 1.85, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function updateInspector(star) {
  if (!star) return;
  inspector.type.textContent = window.MOOD_GALAXY_DATA[state.mode].label;
  inspector.title.textContent = star.title;
  inspector.artist.textContent = star.artist;
  inspector.energy.textContent = star.energy;
  inspector.mood.textContent = star.mood;
  inspector.cluster.textContent = star.cluster;
  inspector.link.href = `https://open.spotify.com/search/${encodeURIComponent(`${star.title} ${star.artist}`)}`;
  inspector.cover.style.setProperty("--cover-a", star.color);
  inspector.cover.style.setProperty("--cover-b", star.energy > 80 ? "#fff06a" : "#8eeaff");
}

function nearestStar(x, y) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const star of state.stars) {
    const distance = Math.hypot(star.x - x, star.y - y);
    if (distance < nearestDistance && distance < star.size * 3.6) {
      nearest = star;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function tick(time) {
  state.time = time;
  drawBackground();
  drawDust();
  drawOrbitRings();
  drawStars();
  requestAnimationFrame(tick);
}

function setMode(mode) {
  state.mode = mode;
  for (const button of modeButtons) {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
  buildScene();
}

canvas.addEventListener("pointermove", (event) => {
  state.pointer.x = event.clientX;
  state.pointer.y = event.clientY;
  state.hover = nearestStar(event.clientX, event.clientY);
  canvas.style.cursor = state.hover ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const star = nearestStar(event.clientX, event.clientY);
  if (star) {
    state.selected = star;
    updateInspector(star);
  }
});

for (const button of modeButtons) {
  button.addEventListener("click", () => setMode(button.dataset.mode));
}

zoomControl.addEventListener("input", () => {
  state.zoom = Number(zoomControl.value) / 100;
});

rotationControl.addEventListener("input", () => {
  state.rotation = Number(rotationControl.value);
});

glowControl.addEventListener("input", () => {
  state.glow = Number(glowControl.value) / 100;
});

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(tick);
