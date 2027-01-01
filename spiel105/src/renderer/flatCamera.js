const map = document.querySelector(".map");
let view = [0, 0, 1536, 1024],
  busy = false,
  lastCamera = "";
function setView(v) {
  view = v;
  $("board").setAttribute("viewBox", v.join(" "));
}
function zoom(f) {
  $("follow").checked = false;
  let [x, y, w, h] = view,
    nw = Math.max(100, Math.min(3600, w / f)),
    nh = (h * nw) / w;
  setView([x + (w - nw) / 2, y + (h - nh) / 2, nw, nh]);
}
function overview() {
  $("follow").checked = false;
  setView([-200, -460, 2000, 2120]);
}
function autoCamera(force = false) {
  if (force) $("follow").checked = true;
  if (!$("follow").checked || !players.length || !map.clientWidth || !map.clientHeight) return;
  let p = players[current],
    key = current + ":" + p.pos;
  if (!force && key === lastCamera) return;
  lastCamera = key;
  let n = nodeById[p.pos],
    ds = distances(p.pos),
    near = nodes.filter((q) => ds[q.id] <= 5),
    rx = Math.max(100, ...near.map((q) => Math.abs(q.x - n.x) + 24)),
    ry = Math.max(100, ...near.map((q) => Math.abs(q.y - n.y) + 24)),
    ratio = map.clientWidth / Math.max(1, map.clientHeight),
    w = Math.max(rx * 2, ry * 2 * ratio),
    h = w / ratio;
  setView([n.x - w / 2, n.y - h / 2, w, h]);
}
$("follow").onchange = () => {
  if ($("follow").checked) autoCamera(true);
};
window.addEventListener("resize", () => {
  lastCamera = "";
  autoCamera();
});
