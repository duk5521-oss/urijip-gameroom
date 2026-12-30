import { STATION_SCENES } from './learn/station.js';
import { ROCKET_SCENES } from './learn/rocket.js';
import { LEVER_SCENES } from './learn/lever.js';
import { FLOAT_SCENES } from './learn/float.js';
import { PULLEY_SCENES } from './learn/pulley.js';
import { LIGHT_SCENES } from './learn/light.js';
import { MAGNET_SCENES } from './learn/magnet.js';
import { WIND_SCENES } from './learn/wind.js';
import { BAND_SCENES } from './learn/band.js';
import { FIRE_SCENES } from './learn/fire.js';
import { STORM_SCENES } from './learn/storm.js';
// 스테이지 정의. 지도 길 순서(산, 강 다리, 탑, 동굴, 성)를 따른다. 시연 범위: 1번만 관문이 있고 2-5는 준비 중
const G = (x0, x1, h = 0) => ({ x0, x1, h });
const R = (x0, x1, h, h1) => ({ x0, x1, h, h1 });      // 부드러운 비탈
const H = (x, kind) => ({ x, kind });
const B = (x, y, box = false) => (box ? { x, y, box } : { x, y });
const F = (x0, x1, kind) => ({ x0, x1, kind });
const BOTTLE = x => ({ x, y: -0.02, bottle: true });
export const STAGES = [
  { id: 1, name: '바위 산길', principle: '지렛대', gate: 'lever', gateSprite: 'rock', bg: 'bg-1', land: 'trail',
    learn: { title: '지렛대의 비밀', scenes: LEVER_SCENES },
    course: {
      gateX: 30,
      ground: [G(-1, 3.2), R(3.2, 4.0, 0, 0.12), R(4.0, 4.9, 0.12, 0.04), G(4.9, 6, 0.04), G(6.25, 9, 0.04), G(9, 11, 0.22), G(11, 13.5), G(13.5, 14.1, 0.18),
        G(14.1, 16, 0.36), R(16, 17, 0.36, 0.1), G(17, 18.5, 0.1), G(19.35, 22.94), G(22.94, 23, 0.2), G(23.9, 23.96, 0.2), G(23.96, 26, 0.05),
        R(26, 26.6, 0.05, 0.2), G(26.6, 27, 0.2), R(27, 27.9, 0.2, 0), G(27.9, 31.5)],
      platforms: [G(18.7, 19.1, 0.16)],
      seesaw: { x0: 11, x1: 11.8, base: 0, lift: 0.16, box: { x: 11.8, y: 0.74 } },          // 널뛰기
      bridge: { x0: 23, x1: 23.9, h: 0.2, tip: 0.35, rise: 0.14 },                            // 지렛대 다리
      hazards: [H(2.5, 'spike'), H(7.5, 'spike'), H(12.8, 'spike'), H(17.8, 'barrel'), H(21, 'spike'), H(25.6, 'barrel'), H(28.5, 'spike')],
      bolts: [B(1.5, 0.1), B(4.5, 0.38), B(10, 0.34), B(11.8, 0.74, true), B(11.72, 0.8, true), B(11.88, 0.8, true),
        B(15, 0.48), B(17, 0.52), B(18.9, 0.3), B(21, 0.45)],
      prompts: [{ x: 8.3, voice: 'jump1' }, { x: 9.8, voice: 'neol' }, { x: 18.0, voice: 'jump2' }, { x: 21.0, voice: 'bridge' }],   // 설명이 끝난 뒤에 널뛰기, 다리에 닿게(2026-12-09)
    } },
  { id: 2, name: '강가 다리', principle: '뜨고 가라앉기', gate: 'float', bgm: 'run2', gateSprite: 'none', bg: 'bg-2', land: 'river',
    learn: { title: '뜨고 가라앉기의 비밀', scenes: FLOAT_SCENES },
    sprites: ['lily', 'raft', 'buoy', 'bottle', 'fish', 'crab', 'bush', 'frog',
      'item-big-log', 'item-bottle', 'item-apple', 'item-iron-bowl', 'item-pebble', 'item-brick', 'item-iron-ball', 'raft-done'],   // 관문 그림도 미리
    course: {
      gateX: 30, water: true,
      ground: [G(-1, 3.2), G(7.32, 8.1, 0.2), R(8.1, 8.6, 0.2, 0.24), G(8.6, 9.6, 0.24), G(14.0, 15.4), G(15.4, 16.0, 0.18), G(16.0, 16.7, 0.36),
        G(17.55, 20.4, 0.56), R(20.4, 21.3, 0.56, 0.16), G(21.3, 21.6, 0.16), G(24.7, 30.6)],
      floats: [F(3.33, 3.85, 'lily'), F(4.0, 4.5, 'lily'), F(4.65, 5.9, 'raft'), F(6.05, 6.55, 'lily'), F(6.7, 7.25, 'lily'),   // 첫 강
        F(9.78, 10.28, 'lily'), F(10.43, 10.93, 'lily'), F(11.08, 11.58, 'lily'), F(11.73, 13.85, 'raft'),                         // 둘째 강: 연잎 리듬 + 긴 뗏목
        F(16.95, 17.3, 'buoy'),                                                                                                   // 부표 점프
        F(21.75, 22.25, 'lily'), F(22.4, 23.9, 'raft'), F(24.05, 24.55, 'lily')],                                                  // 셋째 강
      hazards: [H(1.8, 'bush'), H(9.0, 'crab'), H(13.2, 'fish'), H(14.7, 'crab'), H(19.2, 'bush'), H(23.4, 'fish'), H(27.6, 'bush')],
      bolts: [B(1.8, 0.42), B(3.92, 0.38), BOTTLE(5.3), B(7.3, 0.62), B(10.35, 0.38), BOTTLE(12.4),
        B(17.42, 1.22), B(17.58, 1.28), B(17.74, 1.2), BOTTLE(22.9)],
      frogs: [{ x: 11.3 }, { x: 24.3 }],
      prompts: [{ x: 2.9, voice: 'lily' }, { x: 16.2, voice: 'buoy' }],
    } },
  { id: 3, name: '도르래 탑', principle: '도르래', gate: 'pulley', bgm: 'run3', gateSprite: 'none', bg: 'bg-3', land: 'tower',
    learn: { title: '도르래의 비밀', scenes: PULLEY_SCENES },
    sprites: ['pulley', 'sandbag', 'lift', 'portcullis', 'handle', 'bucket', 'gear', 'swingbag', 'tower-door', 'pulley-fixed', 'pulley-move', 'rope', 'arch'],
    course: {
      gateX: 31, bgFixed: true,          // 탑을 오르는 길: 배경은 화면에 고정, 땅만 올라감
      ground: [G(-1, 3.0), G(3.0, 4.2, 0.22), G(4.36, 6.6, 0.22), G(6.6, 7.0, 0.22), G(7.45, 8.6, 0.84), G(9.42, 10.2, 0.84),       // 출발 → 첫 승강기
        R(10.2, 10.9, 0.84, 0.6), G(10.9, 11.6, 0.6), G(11.76, 16.5, 0.6),                                                                // 내려와서 손잡이 문
        G(16.5, 19.2, 0.8), G(19.65, 20.5, 1.42), G(21.32, 22.6, 1.42),                                                              // 둘째 승강기
        R(22.6, 23.1, 1.42, 1.2), G(23.1, 24.0, 1.2), G(24.16, 26.0, 1.2), R(26.0, 26.6, 1.2, 1.38), G(26.6, 33, 1.38)],                                            // 꼭대기 문 앞
      lifts: [{ x0: 7.0, x1: 7.45, h0: 0.22, h1: 0.84 }, { x0: 19.2, x1: 19.65, h0: 0.8, h1: 1.42 }],
      handles: [{ x0: 14.3, x1: 14.6, top: 0.96, bot: 0.64, gx: 14.64 }],
      swings: [{ x: 9.22, base: 0.84 }, { x: 21.12, base: 1.42 }],                                           // 줄 그네로 넓은 구덩이 건너기
      hazards: [H(1.6, 'spike'), H(6.3, 'gear'), H(12.7, 'spike'), H(17.4, 'spike'), H(18.2, 'gear'),
        H(22.2, 'spike'), H(23.4, 'spike'), H(25.6, 'spike'), H(27.3, 'spike')],
      bolts: [{ x: 2.4, y0: 0.05, y1: 0.55, period: 3, basket: true }, B(3.6, 0.66), B(7.38, 0.55), B(7.38, 0.95),
        { x: 13.2, y0: 0.65, y1: 1.15, period: 3.4, basket: true }, B(9.22, 1.09), B(19.58, 1.15), B(19.58, 1.5),
        { x: 25.2, y0: 1.25, y1: 1.75, period: 3, basket: true }, B(21.12, 1.67)],
      prompts: [{ x: 5.3, voice: 'lift' }, { x: 13.9, voice: 'handle' }, { x: 21.0, voice: 'jump2' }],   // 승강기 설명은 타기 전에 끝까지. 승강기 위에서 나오던 '뛰어!'는 뺌, '점프!'는 둘째 그네 바로 앞(2026-12-09)
    } },
  { id: 4, name: '빛의 동굴', principle: '빛 반사', gate: 'light', bgm: 'run4', gateSprite: 'none', bg: 'bg-4', land: 'cave', bgFixed: true,
    learn: { title: '빛 반사의 비밀', scenes: LIGHT_SCENES },
    sprites: ['cart', 'boulder', 'mirror', 'bat', 'spider', 'stalactite', 'mirror-top', 'lantern', 'gem', 'cave-door', 'rock-top', 'cave-door-open'],
    course: {
      gateX: 34, bgFixed: true, theme: 'cave',
      ground: [G(-1, 3.1), R(3.1, 3.6, 0, 0.1), G(3.6, 6.5, 0.1), G(6.65, 10.0, 0.1),                   // 입구, 작은 구덩이, 빛다리 1 앞
        G(11.0, 14.6, 0.1), G(14.95, 17.6, 0.1), G(17.95, 20.4, 0.1), G(20.75, 27.6, 0.1),   // 수레 레일(끊긴 곳 3), 빛다리 2 앞
        G(28.7, 31.0, 0.1), R(31.0, 31.5, 0.1, 0), G(31.5, 36)],
      beams: [
        { mirrors: [{ x: 9.55, y: 0.72 }], bridge: { x0: 10.0, x1: 11.0, h: 0.1 }, src: { x: 10.9, y: 1.3 } },
        { mirrors: [{ x: 25.2, y: 0.72 }, { x: 27.15, y: 0.72 }], bridge: { x0: 27.6, x1: 28.7, h: 0.1 }, src: { x: 24.0, y: 1.3 } },
      ],
      cart: { x0: 12.0, x1: 22.6 },
      hazards: [H(1.8, 'spike'), H(4.2, 'bat'), H(5.6, 'stalactite'), H(8.2, 'spider'), H(16.4, 'stalactite'), H(19.6, 'stalactite'),
        H(26.3, 'spike'), H(29.6, 'spider'), H(30.6, 'stalactite'), H(31.8, 'bat'), H(33.3, 'spike')],
      bolts: [B(3.0, 0.35), B(4.9, 0.5), B(10.5, 0.45), B(13.4, 0.35), B(14.9, 0.55), B(16.9, 0.35), B(17.9, 0.6), B(20.7, 0.55), B(28.2, 0.45), B(32.8, 0.5)],
      prompts: [{ x: 8.9, voice: 'mirror' }, { x: 11.9, voice: 'cart' }, { x: 24.6, voice: 'mirror2' }],   // '빛이 튕겨서 다리가 생겼다'가 끝난 뒤 수레
    } },
  { id: 5, name: '철문 성', principle: '자석', gate: 'magnet', bgm: 'run5', gateSprite: 'none', bg: 'bg-5', land: 'castle', bgFixed: true,
    learn: { title: '자석의 비밀', scenes: MAGNET_SCENES },
    sprites: ['rail-iron', 'beam-wood', 'mag-pad', 'knight1', 'knight2', 'drawbridge', 'portcullis', 'arch',
      'glove', 'key-iron', 'key-wood', 'key-gold', 'ball', 'coin', 'can-alu', 'nail', 'can-tin', 'clip', 'pencil', 'basket', 'iron-door', 'iron-door-open', 'lock', 'lock-open'],
    course: {
      gateX: 36.8, bgFixed: true, theme: 'castle',     // 다리를 건넌 뒤 "휴, 살았다" 대사가 끝날 만큼 달리고 관문
      ground: [G(-1, 9.2), G(10.8, 13.8), G(13.8, 19.9, 0.62), R(19.9, 21.1, 0.62, 0),            // 성 앞(쇠창살, 나무 천장), 쇠 천장 밑 구덩이, 성벽
        G(21.1, 22.9), G(22.9, 25.4, 0.62), R(25.4, 26.6, 0.62, 0), G(26.6, 31.2), G(33.4, 38)],     // 내려와서 다시 성벽, 추격 길, 해자(도개교), 성 안
      ceils: [{ x0: 6.3, x1: 7.6, y: 0.7, kind: 'wood' }, { x0: 8.85, x1: 11.0, y: 0.7, kind: 'iron' }],
      pads: [{ x: 13.68 }, { x: 22.78 }],   // 벽 바로 앞: 점프로 발판을 건너뛰어도 벽 앞에 멈춘 자리가 발판 위라서 갇히지 않음
      portcullis: [{ x: 3.4, phase: 0 }, { x: 15.4, phase: 1.1 }, { x: 18.3, phase: 2.2 }],
      chase: { x0: 27.0, bridge: { x0: 31.2, x1: 33.4, h: 0 } },
      moats: [{ x0: 31.2, x1: 33.4 }],
      hazards: [H(1.6, 'spike'), H(5.0, 'spike'), H(12.2, 'spike'), H(16.8, 'spike'), H(21.5, 'spike'), H(24.6, 'spike'), H(28.6, 'spike'), H(30.0, 'spike'), H(34.6, 'spike')],
      bolts: [B(2.5, 0.35), B(4.4, 0.5), B(9.8, 0.5), B(10.5, 0.5), B(13.75, 1.05), B(17.6, 0.95), B(19.6, 1.0), B(22.85, 1.1), B(29.3, 0.45), B(32.3, 0.5)],
      prompts: [{ x: 2.4, voice: 'gate-drop' }, { x: 5.6, voice: 'wood-ceil' }, { x: 8.6, voice: 'iron-ceil' }, { x: 12.7, voice: 'pad' }],
    } },
  // ---- 2장 섬 여행 ----
  { id: 6, name: '바람섬', principle: '바람의 힘', gate: 'sail', bgm: 'run6', gateSprite: 'none', bg: 'w-isles', hero: 'h6', formVoice: 's6-form',
    learn: { title: '바람의 비밀', scenes: WIND_SCENES },
    sprites: ['h6-stand', 'h6-bump', 'h6-kick', 'h6-cheer', 'h6-glide', 'h6-hang', 'h6-anim',
      'w-isles', 'w-ground', 'w-cloud1', 'w-cloud2', 'w-cloud3', 'w-cloud4', 'w-fan', 'w-mill', 'w-blade', 'w-tumble', 'w-cone', 'w-pinwheel', 'w-spike',
      'w-cliff', 'w-rock1', 'w-rock2', 'w-pine', 'w-flower1', 'w-flower2', 'w-grass', 'w-wave', 'w-leaf', 'w-dragon', 'w-boat', 'w-sail-flat', 'w-sail-big', 'w-sail-small', 'w-sail-net'],
    course: {
      gateX: 37, theme: 'wind', sea: -0.1,
      ground: [G(-1, 3.2), G(3.5, 4.1), R(4.1, 4.9, 0, 0.12), G(4.9, 5.6, 0.12), R(5.6, 6.4, 0.12, 0), G(6.4, 7.8),       // 모래톱: 야트막한 언덕, 첫 바람 기둥
        G(7.8, 9.4, 0.7), R(9.4, 10.6, 0.7, 0.3), G(10.6, 13.0, 0.3), R(13.0, 13.7, 0.3, 0.38), R(13.7, 14.4, 0.38, 0.3), G(14.4, 15.6, 0.3),   // 맞바람 길
        G(16.8, 18.2, 0.9),                                                                                                 // 바람 기둥 사이 섬
        G(19.6, 21.5, 1.0), R(21.5, 22.6, 1.0, 0.6), G(22.6, 23.2, 0.6),                                                   // 풍차 언덕
        G(25.6, 27.2, 0.3), R(27.2, 27.8, 0.3, 0.38), R(27.8, 28.4, 0.38, 0.3), G(28.4, 28.9, 0.3),                       // 등바람 길
        G(29.6, 31.1, 0.3), G(31.8, 33.1, 0.3), R(33.1, 34.0, 0.3, 0.1), G(34.0, 38.6, 0.1)],                             // 선착장
      winds: [{ kind: 'up', x0: 6.6, x1: 7.8, base: 0, top: 1.0 }, { kind: 'up', x0: 15.6, x1: 16.8, base: -0.1, top: 1.35 }, { kind: 'up', x0: 18.2, x1: 19.6, base: -0.1, top: 1.5 },
        { kind: 'flow', x0: 10.8, x1: 15.4, k: 0.75 }, { kind: 'flow', x0: 26.8, x1: 33.4, k: 1.5 }],
      mills: [{ x: 24.4, y: 1.0, r: 1.2 }],
      hazards: [H(2.0, 'spike'), H(5.2, 'spike'), H(9.0, 'spike'), H(12.2, 'tumble'), H(14.6, 'tumble'), H(20.9, 'spike'), H(26.2, 'spike'),
        { ...H(32.7, 'stalactite'), look: 'cone' }, H(34.6, 'spike'), { ...H(35.9, 'stalactite'), look: 'cone' }],
      bolts: [B(2.0, 0.45), B(7.2, 0.62), B(10.1, 0.75), B(11.5, 0.6), B(16.2, 1.3), B(18.9, 1.6), B(23.95, 1.95), B(24.85, 1.95), B(29.25, 0.72), B(35.9, 0.55)],
      prompts: [{ x: 5.9, voice: 'wind-up' }, { x: 11.3, voice: 'wind-head' }, { x: 23.0, voice: 'mill' }, { x: 27.3, voice: 'wind-tail' }],
    } },
  { id: 7, name: '고무줄섬', principle: '고무줄의 힘', gate: 'sling', bgm: 'run7', voice: 'voice7.mp3', gateSprite: 'none', bg: 'e-isles', hero: 'h7', formVoice: 's7-form',
    learn: { title: '고무줄의 비밀', scenes: BAND_SCENES },
    sprites: ['h7-stand', 'h7-bump', 'h7-kick', 'h7-cheer', 'h7-pull', 'h7-fly', 'h7-anim',
      'e-isles', 'e-ground', 'e-cloud1', 'e-cloud2', 'e-cloud3', 'e-cloud4', 'e-tree', 'e-persimmon', 'e-rock1', 'e-rock2', 'e-tower', 'e-flower1', 'e-flower2', 'e-grass', 'e-leaf',
      'e-wave', 'e-spike', 'e-ball', 'e-tramp', 'e-post', 'e-big', 'e-pouch', 'e-volcano', 'w-boat', 'w-sail-flat'],
    course: {
      gateX: 37, theme: 'band', sea: -0.1,
      ground: [G(-1, 2.6), R(2.6, 3.4, 0, 0.1), G(3.4, 3.9, 0.1), R(3.9, 4.5, 0.1, 0), G(4.5, 5.2),                    // 도착 해변, 첫 발판
        G(5.2, 7.4, 0.7), R(7.4, 8.6, 0.7, 0.2), G(8.6, 11.0, 0.2),                                                          // 은행나무 언덕, 고무공
        G(11.0, 12.6, 1.3), G(14.2, 15.6, 1.3), G(17.3, 17.9, 1.3), R(17.9, 19.1, 1.3, 0.6), G(19.1, 20.0, 0.6),             // 높은 절벽, 고무줄 다리 둘, 첫 새총
        G(21.5, 23.0, 0.6), R(23.0, 23.8, 0.6, 0.3), G(23.8, 28.3, 0.3),                                                      // 공놀이 길, 큰 새총
        G(30.05, 31.6, 0.7), G(34.0, 35.2, 0.5), R(35.2, 35.8, 0.5, 0.2), G(35.8, 38.8, 0.2)],                                // 바다 발판 셋, 새총 언덕
      tramps: [{ x: 5.02 }, { x: 10.82 }, { x: 31.84, hw: 0.25, base: 0.65, to: 32.6 }, { x: 32.6, hw: 0.25, base: 0.65, to: 33.36 }, { x: 33.36, hw: 0.25, base: 0.65, to: 34.2, toH: 0.5 }],
      slings: [{ x: 19.65 }, { x: 27.95 }],
      bands: [{ x0: 12.6, x1: 14.2, h: 1.3, sag: 0.13 }, { x0: 15.6, x1: 17.3, h: 1.3, sag: 0.15 }],
      hazards: [H(2.0, 'spike'), H(6.3, 'spike'), H(10.2, 'ball'), H(12.1, 'spike'), H(14.95, 'spike'), H(25.2, 'ball'), H(25.4, 'spike'), H(27.3, 'ball'), H(35.0, 'spike'), H(36.9, 'ball')],
      bolts: [B(2.0, 0.45), B(5.15, 1.15), B(6.3, 1.15), B(10.95, 1.65), B(13.4, 1.75), B(16.45, 1.75), B(20.8, 1.55), B(28.9, 1.25), B(29.45, 1.35), B(32.22, 1.95)],
      prompts: [{ x: 4.3, voice: 'tramp' }, { x: 8.5, voice: 'ball' }, { x: 10.55, voice: 'tramp-hi' }, { x: 13.3, voice: 'band' }, { x: 19.6, voice: 'sling' }],
    } },
  { id: 8, name: '화산섬', principle: '더운 공기', gate: 'balloon', bgm: 'run8', voice: 'voice8.mp3', gateSprite: 'none', bg: 'v-isles', hero: 'h8', formVoice: 's8-form',
    learn: { title: '더운 공기의 비밀', scenes: FIRE_SCENES },
    sprites: ['h8-stand', 'h8-bump', 'h8-kick', 'h8-cheer', 'h8-glide', 'h8-ride', 'h8-anim',
      'v-isles', 'v-ground', 'v-cloud1', 'v-cloud2', 'v-cloud3', 'v-cloud4', 'v-tree', 'v-tree2', 'v-rock1', 'v-rock2', 'v-tower', 'v-spire', 'v-flower1', 'v-flower2', 'v-grass', 'v-leaf',
      'v-wave', 'v-spike', 'v-bomb', 'v-hot', 'v-vent', 'v-balloon', 'v-basket', 'v-burner', 'v-cold', 'v-sky'],
    course: {
      gateX: 44, theme: 'fire', sea: -0.1,
      ground: [G(-1, 3.0), G(3.3, 4.4), R(4.4, 5.2, 0, 0.12), G(5.2, 5.6, 0.12), R(5.6, 6.3, 0.12, 0), G(6.3, 7.8),        // 도착, 좁은 용암 틈, 더운 공기 구멍
        G(7.8, 9.2, 0.7), R(9.2, 10.3, 0.7, 0.35), G(10.3, 12.9, 0.35),                                                        // 뜨거운 돌 비탈, 첫 나루
        G(15.5, 17.4, 0.7), R(17.4, 18.3, 0.7, 0.3), G(18.3, 19.0, 0.3), G(21.45, 23.2, 0.3),                                 // 화산돌 길, 징검돌, 큰 나루
        G(28.4, 30.0, 1.0), G(31.2, 32.4, 1.1), R(32.4, 32.9, 1.1, 0.95), G(32.9, 33.6, 0.95),                               // 높은 길, 더운 공기 기둥
        G(39.4, 41.0, 1.3), R(41.0, 42.0, 1.3, 0.95), G(42.0, 45.8, 0.95)],                                                    // 분화구 언덕
      platforms: [G(19.25, 19.7, 0.34), G(19.98, 20.43, 0.42), G(20.71, 21.16, 0.36)],
      winds: [{ kind: 'up', x0: 6.6, x1: 7.8, base: 0, top: 1.0 }, { kind: 'up', x0: 30.0, x1: 31.2, base: -0.1, top: 1.65 }],
      balloons: [{ x0: 12.75, x1: 15.5, top: 1.6 }, { x0: 23.05, x1: 28.4, top: 2.0, spires: [{ x: 24.95, h: 0.85 }, { x: 26.95, h: 1.3 }] },
        { x0: 33.45, x1: 39.4, top: 1.95, colds: [{ x: 35.3, y: 1.95 }, { x: 37.3, y: 0.95 }] }],
      spouts: [3.15, 14.2, 19.12, 21.3, 25.9, 27.8, 30.6, 34.4, 36.3, 38.6],
      hazards: [H(2.2, 'spike'), H(8.7, 'spike'), { ...H(11.6, 'tumble'), look: 'hot' }, { ...H(16.9, 'stalactite'), look: 'bomb' }, { ...H(22.5, 'tumble'), look: 'hot' },
        H(29.2, 'spike'), H(40.2, 'spike'), { ...H(42.4, 'stalactite'), look: 'bomb' }, { ...H(43.4, 'tumble'), look: 'hot' }],
      bolts: [B(2.2, 0.45), B(7.2, 0.62), B(14.1, 1.05), B(20.2, 0.92), B(24.95, 1.35), B(26.0, 0.75), B(26.95, 1.8), B(30.6, 1.6), B(35.3, 0.95), B(37.3, 1.75)],
      prompts: [{ x: 4.0, voice: 'vent' }, { x: 10.3, voice: 'hotrock' }, { x: 12.6, voice: 'balloon' }, { x: 19.0, voice: 'steps' }],
    } },
  { id: 9, name: '번개 구름섬', principle: '전기 길', gate: 'circuit', bgm: 'run9', voice: 'voice9.mp3', gateSprite: 'none', bg: 'n-isles', hero: 'h9', formVoice: 's9-form',
    learn: { title: '전기 길의 비밀', scenes: STORM_SCENES },
    sprites: ['h9-stand', 'h9-bump', 'h9-kick', 'h9-cheer', 'h9-ride', 'h9-fly', 'h9-anim',
      'n-isles', 'n-ground', 'n-cloud1', 'n-cloud2', 'n-cloud3', 'n-cloud4', 'n-tree', 'n-tree2', 'n-rock1', 'n-rock2', 'n-tower', 'n-flower1', 'n-flower2', 'n-grass', 'n-star',
      'n-wave', 'n-spike', 'n-storm', 'n-ball', 'n-car', 'n-roof', 'n-pulley', 'n-battery', 'n-lamp', 'n-lampon', 'n-plate', 'n-clamp', 'n-post', 'n-lift', 'n-step', 'n-watch', 'n-rocket'],
    course: {
      gateX: 49.6, theme: 'storm', sea: -0.1,
      ground: [G(-1, 3.0), G(3.35, 4.1), R(4.1, 4.8, 0, 0.1), R(4.8, 5.5, 0.1, 0), G(5.5, 7.2),                    // 도착, 첫 스위치
        G(9.2, 11.6), G(12.25, 14.6, 0.8),                                                                              // 먹구름 길, 전기 승강기, 첫 케이블카
        G(18.2, 19.3, 0.6), R(19.3, 20.2, 0.6, 0.3), G(20.2, 21.8, 0.3),                                               // 찌릿공 비탈, 번개 질주 다리
        G(27.0, 29.2, 0.5), G(31.7, 34.4, 0.4),                                                                         // 구름 징검다리, 찌릿 문, 큰 케이블카
        G(40.4, 42.9, 1.1), G(47.5, 51.4, 0.9)],                                                                        // 마지막 질주 다리, 케이블카 정거장
      platforms: [G(29.47, 29.92, 0.54), G(30.22, 30.67, 0.62), G(30.97, 31.42, 0.54)],
      plates: [{ x0: 6.1, x1: 6.75, bridge: { x0: 7.2, x1: 9.2, h: 0 } }, { x0: 20.9, x1: 21.55, T: 8, bridge: { x0: 21.8, x1: 25.4, h: 0.3, k: 1.7, to: 27.4, vy: 2.8 } },
        { x0: 32.3, x1: 32.95, fence: 33.4 }, { x0: 42.0, x1: 42.65, T: 8, bridge: { x0: 42.9, x1: 46.0, h: 1.1, k: 1.7, to: 48.0, vy: 2.8 } }],
      lifts: [{ x0: 11.6, x1: 12.25, h0: 0, h1: 0.8 }],
      cars: [{ x0: 14.45, x1: 18.2, arc: 0.2, storms: [{ x: 16.5, phase: 0 }] }, { x0: 34.25, x1: 40.4, arc: 0.4, storms: [{ x: 35.95, phase: 0.8 }, { x: 37.5, phase: 2.3 }, { x: 39.05, phase: 1.2 }] }],
      hazards: [H(2.0, 'spike'), { ...H(10.6, 'stalactite'), look: 'strike' }, H(13.3, 'spike'), { ...H(20.0, 'tumble'), look: 'spark' }, { ...H(23.6, 'spike'), look: 'spark', on: 1 },
        { ...H(28.6, 'stalactite'), look: 'strike' }, H(41.2, 'spike'), { ...H(44.5, 'spike'), look: 'spark', on: 3 }],
      bolts: [B(2.0, 0.45), B(8.2, 0.22), B(11.95, 0.95), B(15.6, 1.1), B(23.6, 0.78), B(26.35, 1.25), B(30.45, 0.86), B(36.7, 1.1), B(38.3, 1.35), B(47.0, 2.05)],
      prompts: [{ x: 5.7, voice: 'switch' }, { x: 9.6, voice: 'strike' }, { x: 14.0, voice: 'car' }, { x: 18.9, voice: 'sparkball' }, { x: 29.2, voice: 'clouds' }, { x: 31.9, voice: 'fence' }],
    } },
  { id: 10, name: '로켓섬', principle: '로켓의 힘', gate: 'launch', bgm: 'run10', voice: 'voice10.mp3', gateSprite: 'none', bg: 'r-isles', hero: 'h10', formVoice: 's10-form',
    learn: { title: '로켓의 비밀', scenes: ROCKET_SCENES },
    sprites: ['h10-stand', 'h10-bump', 'h10-kick', 'h10-cheer', 'h10-cart', 'h10-jet', 'h10-anim',
      'r-isles', 'r-ground', 'r-cloud1', 'r-cloud2', 'r-cloud3', 'r-cloud4', 'r-tree', 'r-tree2', 'r-rock1', 'r-rock2', 'r-tower', 'r-flower1', 'r-flower2', 'r-grass', 'r-star', 'r-wave', 'r-spike',
      'r-meteor', 'r-ball', 'r-cart', 'r-wheel', 'r-tank', 'r-sign', 'r-step', 'r-pad', 'r-banner', 'r-obs', 'r-drop', 'r-puff', 'r-arch', 'r-trophy', 'r-rocket', 'r-dragon'],
    course: {
      gateX: 50.2, theme: 'rocket', sea: -0.1, jet: true,
      ground: [G(-1, 4.6), G(4.6, 6.4, 0.62), R(6.4, 7.3, 0.62, 0.25), G(7.3, 8.6, 0.25), G(9.32, 11.0, 0.25),                        // 도착, 높은 벽(공중 톡), 넓은 구덩이
        G(13.95, 16.2, 0.6), R(16.2, 17.4, 0.6, 0.2), G(17.4, 18.8, 0.2), R(18.8, 19.5, 0.2, 0.6),                                      // 뜬 돌판 뒤 첫 물로켓 수레
        G(21.2, 24.8, 0.5), G(24.8, 25.7, 1.1), G(25.7, 27.0, 1.7), R(27.0, 28.6, 1.7, 1.0), G(28.6, 30.0, 1.0),                         // 계단 탑
        G(30.75, 31.6, 1.0), G(32.35, 34.6, 0.9), R(34.6, 36.0, 0.9, 0.35), G(36.0, 37.4, 0.35), R(37.4, 38.2, 0.35, 0.8),              // 구덩이 둘, 두 번째 수레
        G(40.0, 41.6, 0.6), R(41.6, 42.6, 0.6, 0.25), G(42.6, 43.6, 0.25), R(43.6, 44.5, 0.25, 0.85), G(46.8, 52.2, 0.7)],               // 크게 두 번 날아서 로켓 앞
      platforms: [G(11.7, 12.15, 0.45), G(12.85, 13.3, 0.7)],
      rcarts: [{ x0: 15.0, x1: 22.4, ramps: [{ x0: 18.8, x1: 19.5, to: 21.5, arc: 0.4 }], rocks: [{ x: 18.0 }] },
        { x0: 33.6, x1: 47.9, ramps: [{ x0: 37.4, x1: 38.2, to: 40.3, arc: 0.42 }, { x0: 43.6, x1: 44.5, to: 47.1, arc: 0.55 }], rocks: [{ x: 36.7 }, { x: 41.3 }, { x: 42.9 }] }],
      hazards: [H(2.0, 'spike'), { ...H(10.2, 'stalactite'), look: 'meteor' }, { ...H(24.0, 'tumble'), look: 'starball' }, { ...H(29.4, 'stalactite'), look: 'meteor' }, H(49.0, 'spike')],
      bolts: [B(2.0, 0.45), B(4.85, 1.05), B(8.96, 0.95), B(12.5, 1.15), B(18.0, 0.42), B(20.5, 1.1), B(26.3, 2.05), B(30.37, 1.75), B(39.25, 1.25), B(45.8, 1.45)],
      prompts: [{ x: 4.2, voice: 'jet' }, { x: 8.2, voice: 'jet-pit' }, { x: 10.0, voice: 'meteor' }, { x: 14.9, voice: 'wcart' }, { x: 23.3, voice: 'starball' }, { x: 24.9, voice: 'tower10' }, { x: 35.7, voice: 'rock10' }],
    } },
  { id: 11, name: '우주 정거장', principle: '계속 가는 힘', gate: 'dock', bgm: 'run11', voice: 'voice11.mp3', gateSprite: 'none', bg: 'k-space', hero: 'h11', formVoice: 's11-form',
    learn: { title: '둥둥 떠 있는 비밀', scenes: STATION_SCENES },
    sprites: ['h11-stand', 'h11-bump', 'h11-kick', 'h11-cheer', 'h11-fly', 'h11-hang', 'h11-push', 'h11-seat', 'h11-anim', 'k-space', 'k-wall', 'k-floor', 'k-water', 'k-bowl', 'k-pot', 'k-book', 'k-box', 'k-zap', 'k-bot', 'k-ring',
      'k-wrench', 'k-star', 'k-fan', 'k-ship', 'k-port'],
    course: {
      gateX: 49.4, theme: 'station', ceil: 0.95, ground: [G(-3, 54)],
      gaps: [{ x0: 11.4, x1: 13.8, side: 0 }, { x0: 30.2, x1: 32.0, side: 0 }, { x0: 30.2, x1: 32.0, side: 1 }],                              // 유리 자리
      blocks: [{ x0: 9.2, x1: 9.8, h: 0.3, side: 0 }, { x0: 34.2, x1: 34.8, h: 0.3, side: 1 }],                                             // 묶어 둔 짐
      pushes: [{ x: 18.6, to: 22.3 }, { x: 36.6, to: 40.0 }],
      rooms: [{ x0: 24.0, x1: 27.8, y0: -0.16, y1: 1.11, rings: [{ x: 24.7, y: 0.42 }, { x: 25.75, y: 0.8 }, { x: 26.85, y: 0.3 }] },
        { x0: 41.6, x1: 46.4, y0: -0.16, y1: 1.11, rings: [{ x: 42.3, y: 0.5 }, { x: 43.3, y: 0.2 }, { x: 44.35, y: 0.78 }, { x: 45.45, y: 0.36 }] }],
      hazards: [{ x: 5.9, kind: 'zap', side: 0 }, { x: 7.7, kind: 'zap', side: 1 }, { x: 15.2, kind: 'bot', y: 0.475, amp: 0.27, T: 3.2, phase: 0 }, { x: 16.5, kind: 'zap', side: 1 },
        { x: 20.3, kind: 'bot', y: 0.475, amp: 0.2, T: 2.4, phase: 0.2 }, { x: 21.5, kind: 'bot', y: 0.475, amp: 0.2, T: 2.4, phase: 0.6 }, { x: 29.2, kind: 'zap', side: 0 }, { x: 33.2, kind: 'bot', y: 0.475, amp: 0.27, T: 3.2, phase: 0.4 },
        { x: 37.9, kind: 'bot', y: 0.475, amp: 0.2, T: 2.4, phase: 0.1 }, { x: 39.0, kind: 'bot', y: 0.475, amp: 0.2, T: 2.4, phase: 0.5 }, { x: 47.7, kind: 'zap', side: 0 }],
      bolts: [B(3.0, 0.78), B(5.9, 0.62), B(9.5, 0.76), B(12.6, 0.17), B(16.5, 0.17), B(21.0, 0.78), B(25.22, 0.61), B(31.1, 0.17), B(34.5, 0.17), B(43.85, 0.5)],
      prompts: [{ x: 1.0, voice: 'magboot' }, { x: 5.0, voice: 'zap11' }, { x: 10.9, voice: 'glassgap' }, { x: 14.6, voice: 'bot11' }, { x: 18.6, voice: 'push11' }, { x: 24.0, voice: 'ring11' }],
    } },
  // 12~15번은 지금 만드는 중(지도 자리만)
  ...[[12, '달'], [13, '햇빛 돛길'], [14, '고리 행성'], [15, '지구로!']].map(([id, name]) => ({ id, name, principle: '곧 만나요', hero: 'h11' })),
];
// 지도를 장으로 나눔(산길, 바다, 우주)
export const CHAPTERS = [{ from: 0, to: 4, map: 'bg-map', path: 0 }, { from: 5, to: 9, map: 'bg-map2', path: 1 }, { from: 10, to: 14, map: 'bg-map3', path: 2 }];
export const chapterOf = i => Math.max(0, CHAPTERS.findIndex(c => i >= c.from && i <= c.to));
