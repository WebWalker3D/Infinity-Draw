import { origin, offset, invert, basis } from "./space.js";
import { render } from "./render.js";
import { alpine } from "./art.js";
import { icon } from "./icons.js";
const $ = (id) => document.getElementById(id),
  paper = $("paper"),
  ctx = paper.getContext("2d");
const demo = alpine(),
  key = "infinity-draw-v1";
let W,
  H,
  dpr,
  frame,
  tool = "pen",
  color = "#20222a",
  space = false,
  drag,
  preview,
  redo = [],
  saveTimer;
const start = () =>
  Math.log2(
    Math.min(
      1.13,
      (innerWidth - (innerWidth <= 900 ? 66 : 170)) / 800,
      (innerHeight - 180) / 460,
    ),
  );
function fresh(sample) {
  return {
    sample,
    name: sample ? "Alpine Echo" : "Untitled",
    grid: true,
    strokes: [],
    view: { center: origin, zoom: sample ? start() : 0, yaw: 0, pitch: 0 },
  };
}
let doc = fresh(true);
try {
  doc =
    JSON.parse(localStorage.getItem(key), (_, v) =>
      ["x", "y"].includes(_) && typeof v === "string" && /^b:-?\d+$/.test(v)
        ? BigInt(v.slice(2))
        : v,
    ) || doc;
} catch {}
// Reopen the full landscape after exploring it, but preserve edited views.
if (doc.sample && !doc.strokes.length) doc.view = fresh(true).view;
let view = doc.view;
function save() {
  clearTimeout(saveTimer);
  try {
    localStorage.setItem(
      key,
      JSON.stringify(doc, (_, v) => (typeof v === "bigint" ? "b:" + v : v)),
    );
    $("notice").hidden = true;
  } catch {
    $("notice").hidden = false;
    $("notice").textContent =
      "Storage unavailable. Export your view before leaving.";
  }
}
addEventListener("pagehide", save);
function update() {
  if (!frame) frame = requestAnimationFrame(paint);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 450);
}
function paint() {
  frame = null;
  const items = doc.sample
    ? [...demo.shapes, ...doc.strokes]
    : [...doc.strokes];
  if (preview) items.push({ ...preview });
  render(ctx, view, items, W, H, dpr, doc.grid);
  const z = view.zoom - (doc.sample ? start() : 0);
  $("percent").textContent =
    z > 13 || z < -6
      ? "2^" + z.toFixed(1) + "×"
      : Math.round(100 * 2 ** z) + "%";
  $("last").disabled = $("undo").disabled = !doc.strokes.length;
  $("redo").disabled = !redo.length;
  $("dive").hidden = !doc.sample;
  $("dive").innerHTML =
    icon("dive") + (z >= 17.99 ? "Back to start" : "Dive deeper");
  $("grid").textContent = doc.grid ? "Hide dot grid" : "Show dot grid";
  $("file").textContent = doc.name;
  $("file").insertAdjacentHTML("beforeend", icon("down"));
}
function resize() {
  W = innerWidth;
  H = innerHeight;
  dpr = devicePixelRatio;
  paper.width = Math.round(W * dpr);
  paper.height = Math.round(H * dpr);
  paper.style.width = W + "px";
  paper.style.height = H + "px";
  update();
}
window.onresize = resize;
resize();
function reset(level = 0) {
  Object.assign(view, {
    center: demo.stops[level],
    zoom: doc.sample ? start() + level * 6 : 0,
    pitch: 0,
    yaw: 0,
  });
  update();
}
$("home").onclick = $("percent").onclick = () => reset();
$("dive").onclick = () =>
  reset(Math.max(0, Math.floor((view.zoom - start() + 0.01) / 6) + 1) % 4);
function plane(x, y) {
  return invert(basis(view.yaw, view.pitch), x - W / 2, y - H / 2);
}
function move(x, y, zoom, tx = x, ty = y) {
  const [a, b] = plane(x, y),
    [c, d] = plane(tx, ty),
    z = Math.floor(view.zoom),
    n = Math.floor(zoom);
  const k = 2 ** (z - view.zoom),
    f = 2 ** (n - zoom);
  view.center = offset(offset(view.center, a * k, b * k, z), -c * f, -d * f, n);
  view.zoom = zoom;
  update();
}
$("plus").onclick = () => move(W / 2, H / 2, view.zoom + 1);
$("minus").onclick = () => move(W / 2, H / 2, view.zoom - 1);
paper.onwheel = (e) => {
  e.preventDefault();
  if (!pointers.size)
    move(
      e.clientX,
      e.clientY,
      view.zoom -
        Math.min(
          1,
          Math.max(
            -1,
            e.deltaY * (e.deltaMode ? 0.08 : e.ctrlKey ? 0.012 : 0.003),
          ),
        ),
    );
};
function cursor() {
  paper.style.cursor =
    space || tool === "hand" ? "grab" : tool === "orbit" ? "move" : "crosshair";
}
function select(name) {
  tool = name;
  document
    .querySelectorAll("[data-tool]")
    .forEach((b) => b.classList.toggle("active", b.dataset.tool === tool));
  cursor();
}
document
  .querySelectorAll("[data-tool]")
  .forEach((b) => (b.onclick = () => select(b.dataset.tool)));
function pick(el, c) {
  document.querySelector(".selected")?.classList.remove("selected");
  el.classList.add("selected");
  el.style.setProperty("--color", c);
  color = c;
  select("pen");
}
for (const [name, c] of Object.entries({
  Ink: color,
  Coral: "#fa6048",
  Gold: "#ffb52e",
  Green: "#37b77c",
  Blue: "#3985f6",
  Violet: "#8756ed",
  Pink: "#f167aa",
})) {
  const b = document.createElement("button");
  b.title = name;
  b.ariaLabel = name;
  b.style.background = c;
  b.onclick = () => pick(b, c);
  $("colors").append(b);
}
$("colors").firstChild.click();
$("custom").oninput = (e) => pick(e.target.parentNode, e.target.value);
$("size").oninput = (e) =>
  (document.querySelector("output").textContent = e.target.value + " px");
const pointers = new Map();
paper.oncontextmenu = (e) => e.preventDefault();
paper.onpointerdown = (e) => {
  paper.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size > 1) {
    preview = drag = null;
    update();
    return;
  }
  drag = space || e.button ? "hand" : tool;
  if (drag === "hand") paper.style.cursor = "grabbing";
  if (drag === "pen" || drag === "erase") {
    const z = Math.floor(view.zoom),
      k = 2 ** (z - view.zoom);
    preview = {
      center: view.center,
      zoom: view.zoom,
      z,
      w: $("size").value * k * (drag === "erase" ? 4 : 1),
      color: drag === "pen" ? color : null,
      p: [],
    };
    mark(e);
  }
};
function mark(e) {
  const p = plane(e.clientX, e.clientY).map(
      (n) => n * 2 ** (preview.z - view.zoom),
    ),
    last = preview.p.at(-1);
  if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.25)
    preview.p.push(p);
  update();
}
paper.onpointermove = (e) => {
  const old = pointers.get(e.pointerId);
  if (!old) return;
  const x = e.clientX,
    y = e.clientY;
  pointers.set(e.pointerId, [x, y]);
  if (pointers.size === 2) {
    const [a, b] = [...pointers].find(([id]) => id !== e.pointerId)[1];
    const ratio =
      Math.max(1, Math.hypot(x - a, y - b)) /
      Math.max(1, Math.hypot(old[0] - a, old[1] - b));
    move(
      (old[0] + a) / 2,
      (old[1] + b) / 2,
      view.zoom + Math.log2(ratio),
      (x + a) / 2,
      (y + b) / 2,
    );
  } else if (drag === "hand") move(...old, view.zoom, x, y);
  else if (drag === "orbit") {
    view.yaw += (x - old[0]) * 0.006;
    view.pitch = Math.max(
      -1.18,
      Math.min(1.18, view.pitch + (y - old[1]) * 0.007),
    );
    update();
  } else if (preview) {
    const events = e.getCoalescedEvents?.();
    for (const p of events?.length ? events : [e]) mark(p);
  }
};
paper.onpointerup = paper.onpointercancel = (e) => {
  if (!pointers.delete(e.pointerId)) return;
  if (preview && e.type === "pointerup") {
    mark(e);
    doc.strokes.push(preview);
    redo = [];
  }
  preview = drag = null;
  cursor();
  update();
};
$("undo").onclick = () => {
  if (doc.strokes.length) redo.push(doc.strokes.pop());
  update();
};
$("redo").onclick = () => {
  if (redo.length) doc.strokes.push(redo.pop());
  update();
};
window.onkeydown = (e) => {
  if (document.querySelector("dialog").open) return;
  const k = e.key.toLowerCase();
  if (k === "escape") $("menu").hidden = true;
  if (e.ctrlKey || e.metaKey) {
    if (k === "z" || k === "y") {
      e.preventDefault();
      $(k === "y" || e.shiftKey ? "redo" : "undo").click();
    }
    return;
  }
  if (k === " ") {
    e.preventDefault();
    space = true;
    cursor();
  }
  const name = { h: "hand", p: "pen", r: "orbit", e: "erase" }[k];
  if (name) select(name);
  if (k === "0") reset();
};
window.onkeyup = (e) => {
  if (e.key === " ") {
    space = false;
    cursor();
  }
};
window.onblur = () => {
  space = false;
  cursor();
};
$("file").onclick = () => ($("menu").hidden = !$("menu").hidden);
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".file")) $("menu").hidden = true;
});
$("menu").onclick = () => ($("menu").hidden = true);
for (const id of ["blank", "sample"])
  $(id).onclick = () => {
    if (
      doc.strokes.length &&
      !confirm("Replace this canvas? Your current strokes will be lost.")
    )
      return;
    doc = fresh(id === "sample");
    view = doc.view;
    redo = [];
    select("pen");
    update();
  };
$("new").onclick = () => $("blank").click();
$("last").onclick = () => {
  const s = doc.strokes.at(-1);
  if (!s) return;
  const [x, y] = s.p.at(-1);
  Object.assign(view, {
    center: offset(s.center, x, y, s.z),
    zoom: s.zoom,
    yaw: 0,
    pitch: 0,
  });
  update();
};
$("rename").onclick = () => {
  doc.name = prompt("Canvas name", doc.name)?.trim().slice(0, 45) || doc.name;
  update();
};
$("help").onclick = () => document.querySelector("dialog").showModal();
$("close").onclick = () => document.querySelector("dialog").close();
$("grid").onclick = () => {
  doc.grid = !doc.grid;
  update();
};
$("export").onclick = () => {
  const a = document.createElement("a");
  render(
    ctx,
    view,
    doc.sample ? [...demo.shapes, ...doc.strokes] : doc.strokes,
    W,
    H,
    dpr,
    false,
  );
  a.href = paper.toDataURL();
  a.download = doc.name + ".png";
  a.click();
  update();
};
