/* 지도 담당: 유민. 집을 누르면 얼굴이 튀어나오고 카드가 바뀌어요 */
const $ = (id) => document.getElementById(id);

// 집 그림 (지붕 색만 바꿔 가며 써요)
const 집그림 = (color) => `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M18 92V48h64v44z" fill="#fff3d6"/><path d="M18 92V80h64v12z" fill="#d9a05b"/>
  <path d="M66 24V10h11v24z" fill="#9a5a34"/>
  <path d="M50 8L6 50q-3 6 4 7h80q7-1 4-7z" fill="${color}"/><path d="M50 8L6 50q-3 6 4 7h9L50 22l31 35h9q7-1 4-7z" fill="#000" opacity=".14"/>
  <path d="M41 92V71q9-10 18 0v21z" fill="#8d5229"/><circle cx="55" cy="82" r="1.8" fill="#ffd23c"/>
  <rect x="24" y="64" width="12" height="12" rx="3" fill="#7fd4ee"/><rect x="64" y="64" width="12" height="12" rx="3" fill="#7fd4ee"/></svg>`;

// 받침이 있으면 "유민이네 집", 없으면 "하나네 집"
const 집이름 = (name) => name + ((name.charCodeAt(name.length - 1) - 0xac00) % 28 ? "이네 집" : "네 집");

// 주민을 고르면: 집에서 얼굴이 튀어나오고, 카드가 바뀌어요
function pick(n) {
  const who = 주민들[n];
  document.querySelectorAll("[data-n]").forEach((b) => {
    const on = Number(b.dataset.n) === n;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  });
  $("card").classList.remove("empty");
  $("cardFace").src = "main/그림/" + who.얼굴;
  $("cardName").textContent = who.이름;
  $("cardText").textContent = who.한마디;
  $("cardLink").href = who.링크;
}

주민들.forEach((who, n) => {
  // 지도 위의 집
  const home = document.createElement("button");
  home.type = "button"; home.className = "home"; home.dataset.n = n;
  home.style.left = who.x + "%"; home.style.top = who.y + "%";
  home.innerHTML = 집그림(who.지붕) + '<img class="face" alt=""><span class="name"></span>';
  home.querySelector("img").src = "main/그림/" + who.얼굴;
  home.querySelector(".name").textContent = 집이름(who.이름);
  home.setAttribute("aria-label", 집이름(who.이름));
  $("map").append(home);
  // 첫 화면의 캐릭터: 누르면 지도로 내려가서 그 집을 열어요
  const friend = document.createElement("li");
  friend.innerHTML = '<a class="friend" href="#forest"><img alt=""><span></span></a>';
  friend.querySelector("img").src = "main/그림/" + who.전신;
  friend.querySelector("span").textContent = who.이름;
  friend.firstChild.onclick = () => pick(n);
  $("friends").append(friend);
  // 왼쪽 주민 목록
  const li = document.createElement("li");
  li.innerHTML = '<button type="button" class="person"><img alt=""><span></span></button>';
  li.firstChild.dataset.n = n;
  li.querySelector("img").src = "main/그림/" + who.얼굴;
  li.querySelector("span").textContent = who.이름;
  $("people").append(li);
  home.onclick = li.firstChild.onclick = () => pick(n);
  home.setAttribute("aria-pressed", "false"); li.firstChild.setAttribute("aria-pressed", "false");
});
