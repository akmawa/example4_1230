/* 마우스 커서: 잠자리채, 나무, 물고기 중 하나가 랜덤으로 나와요. 클릭할 때마다 다른 걸로 바뀌어요.
   x, y 는 그림에서 "콕 찍는 자리"예요 (그림 크기는 48 x 48) */
const 커서들 = [
  { 그림: "커서_잠자리채", x: 5,  y: 19 },
  { 그림: "커서_나무",     x: 24, y: 2 },
  { 그림: "커서_물고기",   x: 2,  y: 24 },
];

const 커서칸 = document.createElement("style");
document.head.append(커서칸);
let 지금커서 = null;

function 커서바꾸기() {
  const 다른커서들 = 커서들.filter((c) => c !== 지금커서);
  지금커서 = 다른커서들[Math.floor(Math.random() * 다른커서들.length)];
  const { 그림, x, y } = 지금커서;
  const 작은 = `url("main/그림/${그림}.png")`;
  const 큰 = `url("main/그림/${그림}_크게.png")`;
  // 둘째 줄은 선명한 화면용이에요. 모르는 브라우저는 첫째 줄을 써요
  커서칸.textContent = `* {
    cursor: ${작은} ${x} ${y}, auto !important;
    cursor: image-set(${작은} 1x, ${큰} 2x) ${x} ${y}, auto !important;
  }`;
}

커서바꾸기();
addEventListener("click", 커서바꾸기);
