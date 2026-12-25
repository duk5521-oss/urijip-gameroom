// 바람섬 그림을 재어 둔 값(월드 단위: 무대 높이 = 1). w-ground.webp는 1344x654, 단청 한 칸 192px
const PX = 1130;   // 월드 1 = 그림 1130px
export const ART = {
  ground: { w: 1344 / PX, h: 654 / PX, lip: 54 / PX, band: 180 / PX, stoneY: 234 },   // lip: 발이 닿는 선 위로 올라온 풀, band: 발 아래 풀길+단청
  millHub: { x: 0.498, y: 0.274 },
};
