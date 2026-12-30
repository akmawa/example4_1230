// 모든 좌표는 방 이미지(931x720)의 픽셀 기준이다.
const ROOM_W = 931;
const ROOM_H = 720;
const CELL = 10;
const SPEED = 230;
const REACH = 75;

// 로보의 발이 디딜 수 있는 바닥
const FLOOR = [
  [425, 456], [528, 456], [534, 372], [690, 376], [716, 402], [905, 402],
  [908, 500], [775, 506], [625, 516], [576, 540], [578, 672], [300, 645],
  [30, 606], [80, 562], [322, 566], [322, 456],
];

// box: 사물 위치 [x, y, 너비, 높이], stand: 살펴볼 때 서는 곳
const SPOTS = [
  {
    name: "좋아하는 음식", box: [462, 135, 130, 215], stand: [640, 405],
    photo: "images/photo-food.jpg",
    html: "<p>냉장고를 열 때마다 생각나는군.<br><em>돼지국밥, 치킨, 족발</em>. 내가 좋아하는 음식이다.</p>",
  },
  {
    name: "관심분야", box: [318, 262, 72, 85], stand: [455, 490],
    photo: "images/photo-interest.jpg",
    html: "<p>주전자가 끓고 있군.<br>요즘 관심 있는 건 <em>게임, 스포츠, 요리</em>다.</p>",
  },
  {
    name: "장래희망", box: [832, 185, 96, 92], stand: [790, 475],
    photo: "images/photo-dream.jpg",
    html: "<p>이 턴테이블 소리, 좋지 않나?<br>내 꿈은 작은 와인 스토어를 운영하는 <em>재즈바 사장</em>이다.</p>",
  },
  {
    name: "취미", box: [710, 298, 140, 92], stand: [690, 440],
    photo: "images/photo-hobby.jpg",
    html: "<p>공이 보이면 몸이 근질거린다.<br>취미는 <em>게임, 축구, 농구</em>!</p>",
  },
  {
    name: "능력치", box: [85, 395, 105, 85], stand: [265, 590],
    html: `<ul class="stats">
      <li><span>실행력</span><div class="bar"><div style="width: 80%"></div></div><span>8/10</span></li>
      <li><span>가위바위보</span><div class="bar"><div style="width: 70%"></div></div><span>7/10</span></li>
      <li><span>친화력</span><div class="bar"><div style="width: 90%"></div></div><span>9/10</span></li>
    </ul>`,
  },
];

const $ = (id) => document.getElementById(id);
const stage = $("stage");
const player = $("player");
const dialog = $("dialog");
const balls = document.querySelector(".balls");

const pos = { x: 470, y: 560 };
const keys = new Set();
const found = new Set();
let path = [];
let target = null; // 도착하면 살펴볼 사물
let ending = false;

function onFloor(x, y) {
  let inside = false;
  for (let i = 0, j = FLOOR.length - 1; i < FLOOR.length; j = i++) {
    const [xi, yi] = FLOOR[i];
    const [xj, yj] = FLOOR[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// 바닥을 격자로 나눠 가구를 피해 가는 가장 짧은 길을 찾는다.
function findPath(gx, gy) {
  const cols = Math.ceil(ROOM_W / CELL);
  const rows = Math.ceil(ROOM_H / CELL);
  const center = (c) => [(c % cols) * CELL + CELL / 2, Math.floor(c / cols) * CELL + CELL / 2];
  const nearest = (x, y) => {
    let best = -1;
    let min = Infinity;
    for (let c = 0; c < cols * rows; c++) {
      const [cx, cy] = center(c);
      const d = Math.hypot(cx - x, cy - y);
      if (d < min && onFloor(cx, cy)) [best, min] = [c, d];
    }
    return best;
  };
  const start = nearest(pos.x, pos.y);
  const goal = nearest(gx, gy);
  const from = new Map([[start, null]]);
  const queue = [start];
  for (let i = 0; i < queue.length && !from.has(goal); i++) {
    const c = queue[i];
    const col = c % cols;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = c + dy * cols + dx;
      if (col + dx < 0 || col + dx >= cols || n < 0 || n >= cols * rows || from.has(n)) continue;
      if (onFloor(...center(n))) {
        from.set(n, c);
        queue.push(n);
      }
    }
  }
  if (!from.has(goal)) return [];
  const result = [];
  for (let c = goal; c !== null; c = from.get(c)) result.unshift(center(c));
  return result.slice(1);
}

function nearSpot() {
  let best = null;
  let min = REACH;
  for (const spot of SPOTS) {
    const d = Math.hypot(spot.stand[0] - pos.x, spot.stand[1] - pos.y);
    if (d < min) [best, min] = [spot, d];
  }
  return best;
}

function showDialog(title, html, photo) {
  keys.clear();
  path = [];
  target = null;
  $("dialog-title").textContent = title;
  $("dialog-body").innerHTML = html;
  $("dialog-photo").hidden = !photo;
  if (photo) $("dialog-photo").src = photo;
  dialog.hidden = false;
  dialog.focus();
}

function closeDialog() {
  dialog.hidden = true;
  if (found.size === SPOTS.length && !ending) {
    ending = true;
    showDialog("로보", "<p>전부 둘러봤군. 딱딱해 보여도 <em>따뜻한 녀석</em>이란 걸 알았겠지?<br>또 놀러 와라!</p>");
  }
}

function openSpot(spot) {
  found.add(spot);
  spot.button.classList.add("found");
  $("progress").textContent = `발견 ${found.size}/${SPOTS.length}`;
  if (spot.name === "취미") {
    balls.classList.remove("bounce");
    void balls.offsetWidth; // 애니메이션을 처음부터 다시 재생
    balls.classList.add("bounce");
  }
  player.classList.toggle("right", spot.box[0] + spot.box[2] / 2 > pos.x);
  showDialog(spot.name, spot.html, spot.photo);
}

function walkTo(x, y, spot = null) {
  target = spot;
  path = findPath(x, y);
  if (spot && !path.length) openSpot(spot);
}

function draw(walking) {
  player.style.left = `${(pos.x / ROOM_W) * 100}%`;
  player.style.top = `${(pos.y / ROOM_H) * 100}%`;
  player.classList.toggle("walking", walking);
  const near = nearSpot();
  for (const spot of SPOTS) spot.button.classList.toggle("near", spot === near);
}

function update(dt) {
  let walking = false;
  if (dialog.hidden) {
    const dx = keys.has("right") - keys.has("left");
    const dy = keys.has("down") - keys.has("up");
    let step = SPEED * dt;
    if (dx || dy) {
      path = [];
      target = null;
      walking = true;
      const len = Math.hypot(dx, dy);
      const nx = pos.x + (dx / len) * step;
      const ny = pos.y + (dy / len) * step;
      // 축을 따로 검사해 벽에 닿아도 미끄러지듯 움직인다
      if (onFloor(nx, pos.y)) pos.x = nx;
      if (onFloor(pos.x, ny)) pos.y = ny;
      if (dx) player.classList.toggle("right", dx > 0);
    } else if (path.length) {
      walking = true;
      while (step > 0 && path.length) {
        const [tx, ty] = path[0];
        const d = Math.hypot(tx - pos.x, ty - pos.y);
        if (Math.abs(tx - pos.x) > 1) player.classList.toggle("right", tx > pos.x);
        if (d <= step) {
          [pos.x, pos.y] = path.shift();
        } else {
          pos.x += ((tx - pos.x) / d) * step;
          pos.y += ((ty - pos.y) / d) * step;
        }
        step -= d;
      }
      if (!path.length && target) openSpot(target);
    }
  }
  draw(walking);
}

const KEY_MAP = {
  ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
};

addEventListener("keydown", (e) => {
  if (!dialog.hidden) {
    if (["Space", "Enter", "Escape"].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) closeDialog();
    }
    return;
  }
  if (KEY_MAP[e.code]) {
    e.preventDefault();
    keys.add(KEY_MAP[e.code]);
  } else if (["Space", "Enter"].includes(e.code) && !e.repeat) {
    // Tab으로 고른 버튼이나 링크는 원래 동작을 따른다
    if (document.activeElement.matches("a, button")) return;
    const spot = nearSpot();
    if (spot) {
      e.preventDefault();
      openSpot(spot);
    }
  }
});
addEventListener("keyup", (e) => keys.delete(KEY_MAP[e.code]));
addEventListener("blur", () => keys.clear());

stage.addEventListener("click", (e) => {
  if (!dialog.hidden) return;
  const r = stage.getBoundingClientRect();
  walkTo(((e.clientX - r.left) / r.width) * ROOM_W, ((e.clientY - r.top) / r.height) * ROOM_H);
});
$("dialog-close").addEventListener("click", closeDialog);

for (const spot of SPOTS) {
  const [x, y, w, h] = spot.box;
  const button = document.createElement("button");
  button.type = "button";
  button.className = x + w > ROOM_W - 40 ? "spot edge" : "spot";
  button.style.cssText = `left:${(x / ROOM_W) * 100}%;top:${(y / ROOM_H) * 100}%;width:${(w / ROOM_W) * 100}%;height:${(h / ROOM_H) * 100}%`;
  button.innerHTML = `<span>${spot.name}</span>`;
  button.addEventListener("click", (e) => {
    e.stopPropagation();
    button.blur();
    if (dialog.hidden) walkTo(...spot.stand, spot);
  });
  spot.button = button;
  stage.insertBefore(button, player);
}

let last = performance.now();
function loop(now) {
  update(Math.min((now - last) / 1000, 0.05));
  last = now;
  requestAnimationFrame(loop);
}
draw(false);
showDialog("로보", "<p>여어, 왔군! 지금부터 네가 <em>로보</em>다.<br>집 안의 물건 5개를 살펴보면 정성진에 대해 알 수 있을 거다.</p>");
requestAnimationFrame(loop);
