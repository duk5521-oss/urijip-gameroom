// 섬 그림을 재어 둔 값(월드 단위: 무대 높이 = 1). 단청 한 칸 192px
const PX = 1130;   // 월드 1 = 그림 1130px
export const ART = {
  ground: { w: 1344 / PX, h: 654 / PX, lip: 54 / PX, band: 180 / PX, stoneY: 234, slab: [26, 118] },   // lip: 발이 닿는 선 위로 올라온 풀, band: 발 아래 풀길+단청, slab: 돌길(판)의 위와 아래(그림 px), stoneY: 이 아래 돌벽을 거울처럼 이어 붙임
  millHub: { x: 0.498, y: 0.274 },
};
// 섬마다 다른 겉모습: 그림 이름 앞글자, 하늘과 바다 색, 장식
export const SKINS = {
  wind: { p: 'w', ground: ART.ground, skyHi: '#1f6fc4', sky: ['#2f86d6', '#7cc3ee', '#d3eef6', '#eef7ee'], seaBack: ['#bfe6e4', '#6cc6cf', '#1f8aa6'],
    far: ['#58bcc9', '#3a9fb6', 'rgba(255,250,225,.5)'], near: ['#2aa3b5', '#137c98', 'rgba(255,243,205,.8)'], deep: '#137c98', shade: '12,42,70',
    deco: { tree: ['pine', 'pine'], h: 0.42 }, wheels: [1.1, 4.5, 8.4, 11.3, 13.4, 22.0, 27.0, 28.6, 30.4, 32.2, 36.4] },
  band: { p: 'e', ground: { w: 768 / PX, h: 1149 / PX, lip: 55 / PX, band: 225 / PX, stoneY: 620, slab: [86, 178] }, tower: true, skyHi: '#d9793f', sky: ['#ef9a4a', '#fbc673', '#fde3a6', '#fff3d2'], sun: true, seaBack: ['#ffdf9e', '#8fc0a8', '#2d8590'],
    far: ['#8fc7b2', '#4f9f9f', 'rgba(255,240,190,.7)'], near: ['#2f9a9c', '#14647c', 'rgba(255,214,120,.9)'], deep: '#14647c', shade: '66,24,44',
    deco: { tree: ['tree', 'persimmon'], h: 0.44 }, wheels: [] },
  // 화산섬: 노을 하늘과 용암 호수. hot이면 바람 기둥을 더운 공기(주황 김)로 그림
  fire: { p: 'v', ground: { w: 768 / PX, h: 1157 / PX, lip: 55 / PX, band: 225 / PX, stoneY: 620, slab: [80, 166] }, tower: true, hot: true, skyHi: '#4a3a86', sky: ['#75589f', '#d9706a', '#ffab5c', '#ffe2a2'], sun: true, seaBack: ['#ffd27a', '#e8662c', '#8f2214'],
    far: ['#ef8a3a', '#c9431f', 'rgba(255,226,130,.75)'], near: ['#f0692a', '#a8240f', 'rgba(255,224,100,.95)'], deep: '#a8240f', shade: '58,12,30',
    deco: { tree: ['tree', 'tree2'], h: 0.44 }, wheels: [] },
  // 번개 구름섬: 별과 달, 너울거리는 오로라, 구름 바다
  storm: { p: 'n', ground: { w: 768 / PX, h: 1285 / PX, lip: 55 / PX, band: 225 / PX, stoneY: 620, slab: [86, 168] }, tower: true, night: true, skyHi: '#0a0e36', sky: ['#121a56', '#26388c', '#4a68b8', '#9fbde4'], seaBack: ['#a9bfec', '#6078c8', '#222e74'],
    far: ['#7f96dc', '#4357ae', 'rgba(255,240,190,.5)'], near: ['#7a91e0', '#3d50ac', 'rgba(255,234,165,.9)'], deep: '#3d50ac', shade: '10,12,50',
    deco: { tree: ['tree', 'tree2'], h: 0.44 }, wheels: [] },
  // 로켓섬: 하늘 끝. 보랏빛 새벽, 은하수와 고리 달린 별, 분홍 구름 바다
  rocket: { p: 'r', ground: { w: 768 / PX, h: 1378 / PX, lip: 60 / PX, band: 212 / PX, stoneY: 620, slab: [71, 153] }, tower: true, night: true, space: true, mist: '244,190,206', skyHi: '#0b0726', sky: ['#1a1046', '#40257e', '#8a57a8', '#f3b7bd'], seaBack: ['#f7c6c6', '#ad80c6', '#3c2a72'],
    far: ['#cf9fd2', '#7f5aaa', 'rgba(255,236,190,.6)'], near: ['#bf95dc', '#6f4dab', 'rgba(255,228,170,.9)'], deep: '#6f4dab', shade: '26,12,58',
    deco: { tree: ['tree', 'tree2'], h: 0.44 }, wheels: [] },
};
