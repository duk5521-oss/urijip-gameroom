export const robots = [
  { id:'fire', name:'불사조', move:'불꽃탄', special:'태양 불사조', accent:'#ffbf58', halo:'#ff624779', shade:'#742c4d',
    colors:['#fff2b4','#ffac3b','#ad4a27','#ff987e','#f1423c','#681b46'], jewel:'#fff2a7' },
  { id:'dino', name:'공룡', move:'충격파', special:'강철 티라노', accent:'#b6ff79', halo:'#62eb7772', shade:'#26594d',
    colors:['#eeffaf','#b5ea47','#487633','#b7ee83','#3aaa61','#174b47'], jewel:'#edffad' },
  { id:'blue', name:'번개', move:'로켓 펀치', special:'폭풍 가디언', accent:'#8cecff', halo:'#508bff81', shade:'#273c80',
    colors:['#ddfaff','#64d1ff','#404cbe','#9bc8ff','#4272ed','#242c85'], jewel:'#a6f9ff' },
];
let serial = 0;
function shell(body, unit, view='0 0 240 220', classes='robot') {
  const key = 'r' + ++serial;
  const [light,mid,dark,lightArmor,armor,darkArmor] = unit.colors;
  const grad = (name,a,b,c) => `<linearGradient id="${key}-${name}" x2=".28" y2="1"><stop stop-color="${a}"/><stop offset=".53" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  return `<svg class="${classes}" viewBox="${view}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${grad('trim',light,mid,dark)}${grad('armor',lightArmor,armor,darkArmor)}${grad('metal','#d6efff','#779abd','#34446b')}${grad('glass','#344d73','#17294b','#111934')}</defs><g class="bob" stroke="#202543" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">${body.replace(/@([a-z]+)/g,(_,s)=>'url(#'+key+'-'+s+')')}</g></svg>`;
}
const bolt = (x,y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#e6f3ff" stroke-width="1.4"/>`;
const lightLine = d => `<path d="${d}" stroke="#fff8de" fill="none" opacity=".65" stroke-width="2.8"/>`;
const armor = (d, kind='armor') => `<path d="${d}" fill="@${kind}"/>`;
const core = (x,y,c) => `<path d="M${x} ${y-15}l13 8v14l-13 10-13-10v-14z" fill="@glass"/><path d="M${x} ${y-10}l8 5v9l-8 5-8-5v-9z" fill="${c}" stroke="#fff3d1" stroke-width="2"/>`;
function equipped(x,y,level,jewel) {
  if (level < 2) return '';
  return `<g transform="translate(${x} ${y})"><path d="M-21-7-13-14H13L21-7 13 5-1 13-13 5z" fill="@trim"/><path d="M0-8 4-2 11-1 6 4l1 6-7-3-7 3 1-6-5-5 7-1z" fill="${jewel}" stroke="#fff9d1" stroke-width="1.4"/>
    ${level>=3?'<path d="M-14 0h-8m36 0h8" stroke="#e6fbff" stroke-width="2"/>':''}
    ${level>=4?'<path d="m-18-5-10-6 2 10 10 6m34-10 10-6-2 10-10 6" fill="@metal" stroke-width="2"/>':''}
    ${level>=5?`<circle cx="-24" cy="-5" r="2.5" fill="${jewel}" stroke="none"/><circle cx="24" cy="-5" r="2.5" fill="${jewel}" stroke="none"/>`:''}</g>`;
}
export function robotArt(unit, level=1, powered=false) {
  if (powered) return powerArt(unit,level);
  const j = unit.jewel;
  if (unit.id==='fire') return shell(`
    <g><path d="M93 95 51 58 12 40l22 45-17-6 25 28-19 2 39 30 38-14zm55 0 33-51 46-21-21 51 18-10-18 34 15-4-25 39-38 6z" fill="@trim"/>
    <path d="m16 48 36 23 39 37-39-23-13-2zm208-18-31 36-37 43 28-47z" fill="#fff1b0" stroke="none"/>
    <path d="m35 96 36 20 18 3-9 11-37-21zm168-14-19 33-23 14 8-14 18-11z" fill="#e65b44" stroke="none"/>
    <path d="m86 100-35-33-17-4m51 51-28-18m101 11 30-44 18-13m-45 69 25-22" fill="none" stroke="#ffedab" stroke-width="3"/>
    <path d="m69 124-21-2-10 14 13 21 27-5m79-31 27 3 13 17-12 16-22-8" fill="@metal"/></g>
    ${armor('M78 152h35l-2 29-9 14H70l-7-10 9-10z','metal')}${armor('M125 150h35l6 24 11 9-8 13h-36l-10-12z','metal')}
    ${armor('M67 183h34l6 14-8 6H62l-5-8z','trim')}${armor('M137 181h30l14 10-5 12h-39l-6-9z','trim')}
    ${armor('M73 103 98 89h44l26 16-5 40-20 24h-43l-28-23z')}${armor('M86 110 110 103h21l24 7-10 30-23 17-22-17z','trim')}
    ${core(122,125,j)}${bolt(81,133)}${bolt(155,133)}
    ${armor('M44 117 61 108l15 11-5 20-14 8-18-10z')}${armor('M166 114 185 107l20 15-4 19-18 6-17-10z')}
    <g class="fist">${armor('M176 128 202 118l21 6 6 11-10 18-32 6-12-11z','trim')}${armor('M211 124h13l6 12-10 15-11-4z','glass')}<path d="m217 134 8-2" stroke="${j}"/></g>
    ${armor('M87 51 105 42h38l23 17 5 23-19 24h-45L86 89 81 69z')}${armor('M93 68 111 57h31l21 13-6 19-13 7h-34L94 86z','glass')}
    <path d="m99 73 21 4-2 6-16-4zm40 4 19-6-2 7-17 5z" fill="#ebffff" stroke="#76e6ff" stroke-width="2"/>
    ${armor('M114 58 114 43l-11-16 22 6 18-20 2 25-13 21-7 12z','trim')}
    <path d="M99 151h15l7 7 7-7h15M70 191h24m47 0h24" stroke="#fff2a7" stroke-width="2" fill="none"/>
    ${lightLine('M94 58l8-5m-56 72 9-6m128 16 15-6m-128 65h20m53 0h20')}
    ${equipped(122,153,level,j)}
  `,unit);
  if (unit.id==='dino') return shell(`
    <g class="tail">${armor('M101 139q-28 13-46-2L9 105q2 26 24 46l24 17q26 13 50-3z')}${armor('M25 129 21 112l20 16 3 14zm27 19-1-17 25 15-3 15z','trim')}${lightLine('M20 119q17 23 44 33')}</g>
    ${armor('M69 142h35l7 38-13 20H58l-7-12 11-13z','metal')}${armor('M124 145h34l8 31 19 8v16h-52l-11-14z','metal')}
    ${armor('M57 179h38l10 17-7 7H52l-5-11z')}${armor('M140 179h31l17 13-4 11h-46l-8-14z')}
    ${armor('M77 79 112 74l50 18 9 42-27 39H87l-21-21-1-45z')}${armor('M112 106l39 8-5 35-23 15-24-13-8-26z','trim')}
    ${armor('M65 96l-12-15 19 2-5-22 21 12 4-20 19 16-2 25z','trim')}
    ${armor('M73 102 51 101 38 117l14 17 29-1 13-19z','metal')}
    <path d="m46 116 17-9 17 2-11 8zm38 20-7 14 20 18 18 1-18-9z" fill="#bdff7c" stroke="none"/>
    ${core(124,130,j)}${bolt(78,141)}${bolt(153,109)}
    ${armor('M107 68l20-23 45-5 20 17 33 5 8 18-12 18-34 6-13 11-44-3-20-20z')}
    ${armor('M146 91 178 85l16 4 31-5-13 13-27 11-34-2-10-9z','glass')}
    <path d="m199 90 3 7 7-9m-22 4 2 7 6-7" fill="#fff1cf" stroke="#fff1cf" stroke-width="2"/>
    ${armor('M133 68l16-13 23-1 14 15-15 17-25-2z','glass')}
    <path d="m146 65 28 2-5 10-17 5z" fill="#c0ffc5" stroke="#b6f9d2" stroke-width="2"/>
    <circle cx="163" cy="71" r="3.6" fill="#263655" stroke="none"/>${bolt(218,73)}
    ${armor('M146 121h26l8 10 17-1 9 8-10 13-24 2-20-10z','metal')}${armor('M191 128l15-2 10 10-9 12-14 1-6-9z','trim')}
    ${lightLine('M119 70l12-13m59 13 16 1M67 187h17m63 1h17')}${equipped(113,158,level,j)}
  `,unit);
  return shell(`
    ${armor('M60 112 37 70l3-32 15 16 29 43zm112-10 22-41 14-18 4 30-20 42z','metal')}
    <path d="m43 55 8 20 13 18m140-33-10 21-12 18" stroke="#82deff" stroke-width="3" fill="none"/>
    ${armor('M82 148h35l-1 36-15 18H62v-17l15-9zm47 0h36l7 28 13 9v17h-42l-14-17z','metal')}
    ${armor('M73 183h31l5 13-10 9H61l-5-12zm70 0h29l16 10-5 12h-42l-7-12z')}
    ${armor('M66 92l37-12h36l38 10 5 40-23 34h-60l-26-24z')}
    ${armor('M89 104l30-13 37 9 11 20-15 30-25 12-30-14-12-28z','metal')}
    ${armor('M109 104l15-8 23 9 9 14-10 25-20 11-21-13-7-23z','glass')}
    <path d="m131 105-18 23h13l-6 19 23-25h-15l8-17z" fill="${j}" stroke="#e5ffff" stroke-width="1.5"/>
    ${armor('M29 100l17-14 32 4 12 20-10 23-35 4-14-13z')}${armor('M49 126l27 2 7 20-10 17-24-1-9-19z','metal')}
    ${armor('M160 93l35-10 22 12 4 23-13 14-39 1-11-20z')}
    <g class="fist">${armor('M176 128l22-7 27 3 13 16-3 20-19 12-31-7-13-16z')}${armor('M201 127h25l12 13-3 19-17 6-17-8z','metal')}
    <path d="m208 134 8 4m-9 6 9 4m-10 6 9 4" stroke="#c3efff" fill="none" stroke-width="2.8"/></g>
    ${armor('M83 51 99 33l34-7 31 11 12 30-9 23-16 11h-41L89 89z')}
    ${armor('M99 57l19-9 29 1 19 11-5 19-15 10h-31L99 79z','glass')}
    <path d="m105 63 21 6-3 7-15-5zm33 6 19-7-1 8-15 6z" fill="#e2ffff" stroke="#81e6ff" stroke-width="2"/>
    <path d="m88 54-13-8 5 29 10 6m77-37 13-9-1 29-8 7" fill="@trim"/>
    <path d="m130 29-12 13h10l-2 11 15-15h-9l5-8z" fill="${j}" stroke="#fff" stroke-width="1.4"/>
    ${bolt(49,105)}${bolt(191,99)}${lightLine('M105 40l12-4m-78 75 8-11m126 2 14-7m-117 98h20m58 0h20')}
    ${equipped(124,159,level,j)}
  `,unit);
}

const enemyPaint = {colors:['#fff0a9','#ffc162','#c46b62','#c6abd9','#89679d','#54466e']};
export function enemyArt(kind) {
  if (kind==='runner') return shell(`
    ${armor('M32 66 12 75l-8 17 19 9 25-20zm61 0 17 5 10 17-14 13-26-16z','metal')}
    ${armor('M22 49 48 38h30l27 11 10 25-23 20H36L11 73z')}
    ${armor('M29 54 51 46h28l19 10-4 17-20 10H48L28 73z','glass')}
    <path d="m37 60 18 3-5 9-12-4zm55-1-17 4 4 9 12-5z" fill="#ffb6a0" stroke="none"/>
    <path d="m16 64 13-9m76 10-10-10M40 87h17m13 0h17" stroke="#ffe486" stroke-width="3"/>
    ${armor('M40 42 47 24l11 6h15l11-6 7 18-14 7H54z','trim')}
  `,enemyPaint,'0 14 124 97','enemy-art');
  if (kind==='scout') return shell(`
    <path d="m37 44-12-15m57 14 13-17" stroke="#504465"/><circle cx="23" cy="27" r="6" fill="#ffbd64"/><circle cx="96" cy="24" r="6" fill="#ffbd64"/>
    ${armor('M39 87 32 91l-7 11 8 8h16l4-18zm35 0 7 6 14 11-8 7H70l-5-18z','metal')}
    ${armor('M38 45 58 36l32 10 12 26-13 25H35L22 79l4-23z')}
    ${armor('M32 56 51 49h29l17 11-4 20-16 8H48L31 76z','glass')}
    <path d="M42 63l12 4m20 0 12-4" stroke="#ffad83" stroke-width="5"/><path d="M57 77h13" stroke="#be91aa" stroke-width="3"/>
    ${armor('M21 65l-13 2-4 16 12 8 13-9zm79 0 14 1 5 14-9 11-13-8z','trim')}
    ${lightLine('M38 48l10-4m-36 31 5-2')}
  `,enemyPaint,'0 13 124 105','enemy-art');
  const boss = kind==='boss';
  return shell(`
    ${armor('M38 100h38l2 25-13 19H21l-5-12 17-10zm66 0h37l7 24 18 8-4 12h-44l-14-14z','metal')}
    ${armor('M36 60l23-11h72l23 18-8 49-26 15H67l-32-17z')}${armor('M69 78h54l13 19-22 23H75L57 98z','trim')}
    ${core(95,99,'#ffae85')}
    ${armor('M24 59 42 55l16 14-9 30-18 8-25-10-3-19zm120-4 20 1 20 18-3 23-22 9-21-15-3-21z','trim')}
    ${armor('M15 86l26 1 9 19-6 17-22 5-15-18zm134 1 28-4 8 10-5 24-21 10-15-13z','metal')}
    ${armor('M54 38 70 24h49l20 16 4 26-19 19H72L52 66z')}${armor('M64 47l14-9h39l16 12-2 14-17 10H81L66 65z','glass')}
    <path d="M75 51 89 57m15 0 15-7" stroke="#ffc698" stroke-width="5"/><path d="M87 67h17" stroke="#c9819f" stroke-width="3"/>
    ${boss?armor('M59 37 49 7l23 12 8 13 14-11 15 11 16-15 18-7-9 29-22 2-18-8-19 8z','trim'):armor('M55 28 61 13h62l13 15-8 13H65z','metal')}
    ${bolt(24,73)}${bolt(166,73)}${lightLine('M15 84l10-16m129-3 12 5M74 33h12m-61 103h27m79 0h23')}
  `,enemyPaint,'0 0 190 151','enemy-art');
}
function powerArt(unit,level) {
  if (unit.id==='fire') return shell(`
    <path d="M139 122 73 54 11 12l24 48-22-5 39 43-24-3 52 51 69 15zm39 4 53-75 76-40-30 48 23-7-41 45 25-8-49 50-57 25z" fill="@trim"/>
    <path d="M22 25 85 72l57 52-61-28L44 72zm278-1-55 40-65 64 61-32 40-37z" fill="#fff4b7" stroke="none"/>
    <path d="m53 105 51 29 22 24-42-14zm222-6-48 36-29 26 38-19z" fill="#ff6838" stroke="none"/>
    ${armor('M112 145h39l1 40-12 28H95l-9-12 15-14zm57 0h40l13 43 14 13-8 12h-50l-12-29z','metal')}
    ${armor('M112 90 137 78h47l25 17 12 29-16 40h-83l-19-37z')}
    ${armor('M121 101 159 91l35 8 12 27-24 31h-46l-24-30z','trim')}
    ${core(159,119,unit.jewel)}
    ${armor('M105 99 78 89l-13 22 12 29 23 11 24-22zm97 0 26-19 24 17 3 30-25 22-25-15z','metal')}
    ${armor('M78 126 57 139l-5 33 19 11 38-14 9-26-18-18zm144 1 43-16 35 16 7 25-27 24-48-8-17-21z','trim')}
    ${armor('m271 124 24 6 8 21-22 19-14-10 7-14z','glass')}
    <path d="m285 136 11 4-2 10-13 8-4-6z" fill="#fff5aa" stroke="#fff" stroke-width="2"/>
    ${armor('M122 57 142 45h39l21 17-2 24-19 16h-43l-21-18z')}
    ${armor('M128 65 151 58h24l18 10-9 18-18 6-27-6z','glass')}
    <path d="m132 68 22 7-4 7-14-5zm30 7 24-7-6 10-17 4z" fill="#deffff" stroke="none"/>
    ${armor('M144 60 130 39l21 5 11-24 12 23 21-7-19 25-14 9z','trim')}
    ${lightLine('M80 149l18-8m133 1 22-10m-154 69h32m54 0h34')}
    ${equipped(162,156,level,unit.jewel)}
  `,unit,'0 0 320 224','robot evolved');
  if (unit.id==='blue') return shell(`
    ${armor('M108 105 69 78 53 20l22 12 35 45zm105-5 35-28 16-53-25 15-28 39z','metal')}
    <path d="M59 35 78 55l15 38-11-6-14-22zm198 1-19 22-17 38 11-5 14-25z" fill="#8eecff" stroke="#eaffff" stroke-width="2"/>
    ${armor('M99 138h47l7 35-17 37H76l-6-15 17-15zm75 0h48l10 42 19 15-9 15h-60l-17-36z','metal')}
    ${armor('M90 180h43l8 17-10 17H73l-8-16zm96 0h45l25 18-8 16h-59l-10-17z')}
    ${armor('M109 81 140 69h44l30 12 17 41-22 44h-98l-21-45z')}
    ${armor('M118 98 158 83l37 13 15 25-22 35h-59l-25-35z','metal')}
    ${armor('M137 101 161 91l25 12 10 17-16 26h-35l-16-23z','glass')}
    <path d="m169 99-22 23h13l-7 18 24-24h-13l9-17z" fill="#b6ffff" stroke="#ecffff" stroke-width="2"/>
    ${armor('M108 83 74 71 43 80l-8 29 26 19 37-4zm106 1 36-17 35 10 12 29-23 23-45 1z','trim')}
    ${armor('M40 112 62 105l31 15 14 29-19 22-39-4-18-22zm199 13 31-15 37 7 11 17-6 28-22 19-45-9-13-18z')}
    ${armor('M277 119h26l15 15-6 28-20 14-20-11 4-16z','metal')}
    <path d="m286 129 16 4m-19 7 17 4m-19 7 15 4M51 119l24 11m41 66H85m109 0h36" stroke="#bbf8ff" stroke-width="3" fill="none"/>
    ${armor('M118 53 137 29h43l25 22 1 26-28 22h-35l-24-18z','metal')}
    ${armor('M129 55 147 45h27l22 14-7 20-18 10h-23l-18-15z','glass')}
    <path d="m132 58 23 7-3 8-16-5zm37 7 22-8-3 10-16 6z" fill="#cdffff" stroke="none"/>
    ${armor('M144 42 161 13l16 30-17 12z','trim')}
    ${equipped(160,155,level,unit.jewel)}
  `,unit,'0 0 320 224','robot evolved');
  return shell(`
    ${armor('M142 129 95 133 49 111 12 77l14 39 27 34 47 19 44-7z')}
    ${armor('m36 119-8-23 25 15 7 23zm29 24-4-23 27 15-1 21zm26 12 8-25 26 3-11 25z','trim')}
    ${armor('M110 87 94 57l28 10 2-32 22 20 14-29 15 24 23-20 9 30-41 45z','trim')}
    ${armor('M113 138h45l11 28-15 43H94l-12-13 14-14zm65 2h43l14 41 22 12-1 16h-63l-13-18z','metal')}
    ${armor('M96 183h50l12 15-10 15H88l-11-15zm101 0h38l27 15-7 15h-62l-7-15z')}
    ${armor('M106 92 141 69l49 2 31 28 6 32-21 39h-64l-39-28z')}
    ${armor('M129 109 164 97l37 14 9 25-24 25h-38l-24-22z','trim')}
    ${core(166,127,unit.jewel)}
    ${armor('M107 104 80 97l-16 16 10 26 26 9 25-22zm89 6 31-13 32 16 1 29-22 19-32-12z','metal')}
    ${armor('M234 129 258 119h29l16 17-11 23-27 11-29-12z','trim')}
    <path d="m274 128 10 4-5 13m14-10-4 12-12 8M95 195h41m62 0h42" stroke="#dfff9a" stroke-width="3" fill="none"/>
    ${armor('M154 63 177 32l49-9 32 13 44 8 11 22-12 22-46 6-23 19-59-12-26-17z')}
    ${armor('M193 62 208 45l27-2 12 13-11 15-24 5z','glass')}
    <path d="m206 57 31-3-8 11-19 5z" fill="#d3ffb5" stroke="#f0fcd6" stroke-width="2"/>
    ${armor('M206 85 257 72l22 4 30-13-9 21-44 10-20 17-24-8z','glass')}
    <path d="m241 81 7 10 10-13m9 0 6 8 8-10m8 1 5 5 7-10" fill="#fff6c6" stroke="#fff6c6" stroke-width="2"/>
    ${lightLine('M181 54l17-15m54 8 34 9m-149 50 10-5')}
    ${equipped(166,154,level,unit.jewel)}
  `,unit,'0 0 320 224','robot evolved');
}
