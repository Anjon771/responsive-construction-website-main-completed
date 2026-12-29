// The tower on the left follows the scroll. Section 1 is an empty lot, the last one is the finished building.
const $ = (id) => document.getElementById(id);
const FLOORS = 8, tower = $("tower"), scene = $("scene"), lot = $("lot");
tower.innerHTML = Array.from({ length: FLOORS }, (_, i) => `<div class="fl" style="--i:${i}">${"<i></i>".repeat(5)}</div>`).join("");
const floors = [...tower.children];
let built = -1, forced = null, max = 1;

const size = () => {
  const h = Math.max(46, Math.min(96, scene.clientHeight * (innerWidth < 800 ? 0.17 : 0.13)));
  scene.style.setProperty("--h", h + "px"); max = document.documentElement.scrollHeight - innerHeight; draw();
};
const draw = () => {
  const t = Math.min(1, Math.max(0, scrollY / max));
  const want = forced ?? Math.min(FLOORS, Math.round(t * 1.12 * FLOORS));
  scene.style.setProperty("--t", t.toFixed(3)); scene.style.setProperty("--late", Math.max(0, (t - 0.55) * 1.7).toFixed(3)); scene.classList.toggle("late", t > 0.7);
  if (want === built) return;
  built = want;
  floors.forEach((f, i) => f.classList.toggle("on", i < built));
  const h = parseFloat(scene.style.getPropertyValue("--h"));
  lot.style.setProperty("--cam", Math.max(0, (built + 1.6) * h - scene.clientHeight * 0.62));
  $("hook").style.setProperty("--hx", (built % 2 ? -tower.clientWidth * 0.75 : -tower.clientWidth * 0.35) + "px");
  $("hook").style.setProperty("--rope", Math.max(40, (8.6 - built) * h - 30) + "px");
  $("level").textContent = built ? (built === FLOORS ? "Topped out" : `Floor ${built} of ${FLOORS}`) : "Ground level";
};
addEventListener("scroll", () => { if (forced && document.activeElement !== $("fl")) forced = null; draw(); }, { passive: true });
addEventListener("resize", size); addEventListener("load", size); size();

$("skins").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  tower.dataset.k = b.dataset.k;
  for (const x of $("skins").children) x.setAttribute("aria-pressed", x === b);
};

// Rough price. Change the rates here.
const RATE = 1400, EXTRA = 0.04;
const quote = () => {
  const n = +$("fl").value, m = +$("sz").value;
  const cost = n * m * RATE * (1 + Math.max(0, n - 2) * EXTRA), months = Math.round(4 + n * 1.5 + (n * m) / 400);
  $("fo").value = n; $("so").value = m + " m²";
  $("cost").textContent = "$" + (Math.round(cost / 1000) * 1000).toLocaleString("en-US");
  $("time").textContent = `about ${months} months, ${(n * m).toLocaleString("en-US")} m² in total`;
};
$("qf").oninput = (e) => { quote(); if (e.target.id === "fl") { forced = +e.target.value; draw(); } };
$("qf").onsubmit = (e) => e.preventDefault();
quote();
