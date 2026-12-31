const themeButton = document.querySelector("#theme");
function refreshTheme() {
  applyTheme();
  themeButton.setAttribute(
    "aria-pressed",
    document.documentElement.dataset.theme === "dark",
  );
}
themeButton.onclick = () => {
  preference =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", preference);
  } catch {}
  refreshTheme();
};
systemTheme.addEventListener("change", refreshTheme);
refreshTheme();

const dialog = document.querySelector("dialog"),
  frame = dialog.querySelector("iframe");
document.querySelectorAll(".chat").forEach(
  (b) =>
    (b.onclick = () => {
      dialog.showModal();
      if (frame.src === "about:blank")
        frame.src = "https://daima0-grison-chat.static.hf.space/";
    }),
);
document.querySelector("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};

const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d"),
  toggle = document.querySelector("#motion");
const { sin, cos, PI, hypot } = Math;
// Sample rings normal to the tangent of a trefoil curve.
const points = [];
for (let j = 0; j < 320; j++) {
  const t = (2 * PI * j) / 320,
    x = sin(t) + 2 * sin(2 * t),
    y = cos(t) - 2 * cos(2 * t),
    z = -sin(3 * t);
  const a = cos(t) + 4 * cos(2 * t),
    b = -sin(t) + 4 * sin(2 * t),
    c = -3 * cos(3 * t),
    d = hypot(a, b),
    l = hypot(a, b, c);
  for (let i = 0; i < 44; i++) {
    const u = (i * PI) / 22,
      p = 0.61 * cos(u),
      q = 0.61 * sin(u);
    points.push([
      x - (b * p) / d - (a * c * q) / (d * l),
      y + (a * p) / d - (b * c * q) / (d * l),
      z + (d * q) / l,
    ]);
  }
}
let angle = 0.22,
  spin = 0.28,
  active = !matchMedia("(prefers-reduced-motion: reduce)").matches,
  visible = false,
  last = 0,
  drag = null;
const palette = Array.from(
  { length: 100 },
  (_, i) =>
    "rgb(" +
    Math.round(135 - i * 1.35) +
    "," +
    Math.round(171 - i * 1.28) +
    ",255)",
);
function draw() {
  const w = canvas.width,
    h = canvas.height,
    s = h / 7.8;
  ctx.clearRect(0, 0, w, h);
  const a = cos(angle),
    b = sin(angle),
    c = cos(spin),
    d = sin(spin);
  for (const [x, y, z] of points) {
    const u = x * a + z * b,
      v = y + 0.32,
      f = Math.min(0.999, Math.max(0, (z * a - x * b + 2.6) / 5.2));
    ctx.fillStyle = palette[Math.floor(f * 100)];
    ctx.beginPath();
    ctx.arc(
      w / 2 + s * (u * c - v * d),
      h * 0.51 + s * (v * c + u * d),
      s * (0.012 + 0.017 * f),
      0,
      2 * PI,
    );
    ctx.fill();
  }
}
new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  draw();
}).observe(canvas);
let raf;
function tick(now) {
  if (now - last >= 40) {
    spin += Math.min(now - last, 60) * 0.00014;
    last = now;
    draw();
  }
  raf = requestAnimationFrame(tick);
}
function update() {
  cancelAnimationFrame(raf);
  if (active && visible && !drag && !dialog.open)
    raf = requestAnimationFrame(tick);
  toggle.textContent = active ? "Ⅱ" : "▶";
  toggle.setAttribute(
    "aria-label",
    active ? "Pause animation" : "Play animation",
  );
}
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  update();
}).observe(canvas);
new MutationObserver(update).observe(dialog, {
  attributes: true,
  attributeFilter: ["open"],
});
toggle.onclick = () => {
  active = !active;
  update();
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = e;
  update();
};
canvas.onpointermove = (e) => {
  if (drag) {
    angle += (e.clientX - drag.clientX) * 0.01;
    spin += (e.clientY - drag.clientY) * 0.01;
    drag = e;
    draw();
  }
};
canvas.onlostpointercapture = () => {
  drag = null;
  update();
};
update();
