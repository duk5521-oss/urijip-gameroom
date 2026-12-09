// (임시) 화면 배치 확인용 — Task 10에서 게임 흐름으로 바뀐다
import { newGame } from './engine.js';
import { renderBoard, renderCard } from './board.js';
const $ = s => document.querySelector(s);
const q = new URLSearchParams(location.search);
const s = Object.assign(newGame({ innings: +(q.get('inn') || 3), starter: 'won' }), q.get('half') === '0' ? {} :
  { inning: 3, half: 1, outs: 1, balls: 2, strikes: 1, bases: [{ team: 1, idx: 2 }, null, null], score: [2, 3], hits: [4, 5], line: [[1, 0, 1], [0, 3, 0]], order: [5, 3] });
renderBoard($('#board'), s); renderCard($('#card'), s);
$('#msg').textContent = '중견수 쪽 안타! 1루까지 · 1사 1루';
$('#field').innerHTML = '<rect width="1000" height="1000" rx="40" fill="#2F8A3F"/><path d="M500 880 L780 600 L500 320 L220 600Z" fill="#C98149"/>';
$('#pad').innerHTML = s.half ? '<button>스윙!</button><button>번트</button><button>기다리기</button><button class="steal">도루</button>'
  : '<button>직구</button><button>슬라이더</button><button>커브</button><button>체인지업</button>';
