// art.js — every picture in ASHBOUND is hand-drawn SVG: the painted backdrop,
// the lantern-bearer hero, ten enemy portraits, card art and the icon set.

const P = {
  sword: 'M20.7 3.3a1 1 0 0 0-1.4 0L6 16.6V21h4.4L23.7 7.7a1 1 0 0 0 0-1.4l-3-3ZM8.6 18.4H7.6v-1l9.7-9.7.5.5-9.2 10.2Z',
  shield: 'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm0 2.2 6 2.2V11c0 4-2.6 7.6-6 9-3.4-1.4-6-5-6-9V6.4l6-2.2Z',
  flame: 'M12 2c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-1.5-.5-2.6-1.2-3.8C17.6 9.6 19 11.4 19 14a7 7 0 1 1-14 0C5 8 10.5 6.5 12 2Z',
  drop: 'M12 2.5S5.5 10 5.5 15a6.5 6.5 0 1 0 13 0C18.5 10 12 2.5 12 2.5Z',
  heart: 'M12 21S3.5 15.4 3.5 9.6A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 3.2C20.5 15.4 12 21 12 21Z',
  coin: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm.9 3.2c-.3-.2-.7-.3-1.1-.3-1 0-1.8.6-1.8 1.5 0 2.1 4.1 1.2 4.1 3.2 0 .9-.8 1.5-1.9 1.5-.5 0-1-.2-1.3-.4l-.5 1.6c.4.3 1 .5 1.7.5v1.2h1.7v-1.3c1.3-.3 2.1-1.2 2.1-2.4 0-2.2-4.1-1.4-4.1-3.1 0-.8.7-1.3 1.6-1.3.4 0 .8.1 1.1.3l.4-1.5Z',
  bolt: 'M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z',
  star: 'm12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2Z',
  moon: 'M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 1 0 11 11Z',
  eye: 'M12 5C6 5 2.4 12 2.4 12S6 19 12 19s9.6-7 9.6-7S18 5 12 5Zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  claw: 'M5 3c.6 6-.4 11-3 15 4-1.6 6.4-4.6 7.4-9 .8 3.6.2 8-1.8 12 4.4-2.6 6.8-7 7.2-13 .8 3.4 2.6 6.2 5.4 8.4C19.4 10.6 17 6 13.6 2.8 10.6 1.4 7.4 1.8 5 3Z',
  thorn: 'M12 2c.8 5-.6 8.6-3 11 2.4-.2 4-1.2 5-3 .4 4-1.4 7.6-4.6 10.4C13.6 19.6 16 16.8 16.6 13c1.2 1.6 2.8 2.6 4.8 3-2-3.6-5.2-6.4-9.4-7.4V2Z',
  wind: 'M3 8h9.5a2.5 2.5 0 1 0-2.4-3.2M2 12.5h14.5a2.5 2.5 0 1 1-2.4 3.2M3 17h7',
  book: 'M5 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5zM5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2V3Zm3 4h8v2H8V7Zm0 4h6v2H8v-2Z',
  crown: 'm3 18-1-9 5.5 4L12 5l4.5 8L22 9l-1 9H3Zm0 2h18v2H3v-2Z',
  potion: 'M10 2h4v3l3.2 4.2A7 7 0 1 1 6.8 9.2L10 5V2Zm2 7.2a4.6 4.6 0 1 0 3.4 7.6c-.4-2.6-1.8-4-3.4-4.6v-3Z',
  skull: 'M12 2a8 8 0 0 0-8 8c0 2.9 1.6 5 4 6.2V20a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-3.8c2.4-1.2 4-3.3 4-6.2a8 8 0 0 0-8-8ZM8.5 13.5A2.3 2.3 0 1 1 10.8 11a2.3 2.3 0 0 1-2.3 2.5Zm7 0A2.3 2.3 0 1 1 17.8 11a2.3 2.3 0 0 1-2.3 2.5ZM12 14l-1.2 2.6h2.4L12 14Z',
  boot: 'M6 3v10.5c0 1-.4 1.7-1.2 2.3C3.6 16.7 3 17.6 3 19v2h15v-2.6c0-1-.6-1.9-1.6-2.2L11 14V3H6Z',
  drum: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3v10c0 1.7-3.6 3-8 3s-8-1.3-8-3V7Zm8-1.2c-3.9 0-6.5 1-6.5 1.2S8.1 8.2 12 8.2s6.5-1 6.5-1.2S15.9 5.8 12 5.8ZM6 10.4l3 2.6-3 2.6v-5.2Zm12 0v5.2l-3-2.6 3-2.6Z',
  feather: 'M20 4c-6.5-.8-13 3.4-15.4 11L3 20.6 4.6 19 6 20.4l1.6-1.6C15.4 16.4 20 10.5 20 4ZM7.8 16.2c1.6-4.6 4.8-8 9.2-9.8-3 4.4-6.2 7.6-9.2 9.8Z',
  vial: 'M9 2h6v2.5L16.8 8a6.5 6.5 0 1 1-9.6 0L9 4.5V2Zm3 8.4c1.9.8 3 2.4 3.3 4.7a4.4 4.4 0 1 1-6.6 0c.3-2.3 1.4-3.9 3.3-4.7Z',
  acorn: 'M12 3c.4-1 1.4-1.6 2.6-1.6L14 3.6c3 .6 5 2.4 5 4.4H5c0-2 2-3.8 5-4.4L12 3Zm-6 6.6h12c0 5.4-2.6 9.6-6 11.4C8.6 19.2 6 15 6 9.6Z',
  lantern: 'M9 2h6v2h-6V2Zm-1.5 3h9L18 8v9l-1.5 3h-9L6 17V8L7.5 5Zm4.5 3.4c1.6 1.8 2.4 3.2 2.4 4.6a2.5 2.5 0 1 1-4.8 0c0-1.4.8-2.8 2.4-4.6Z',
  chart: 'M4 3h16v18H4V3Zm2 2v14h12V5H6Zm2 11 3-4 2.5 2.5L16 9l1.5 1.5-4 6-2.5-2.5L9.5 16 8 16Z',
  idol: 'M12 2 8 6v13h8V6l-4-4ZM9.5 10a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2Zm5 0a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2ZM9 15.5c1.8 1.2 4.2 1.2 6 0v2c-1.8 1.2-4.2 1.2-6 0v-2Z',
  chalice: 'M6 3h12c0 5-2.4 8-6 8S6 8 6 3Zm6 8v6h4v2H8v-2h4v-6Z',
  map: 'm8 3-5 2v16l5-2 8 2 5-2V3l-5 2-8-2Zm0 2.2 8 2v11.6l-8-2V5.2Z',
  campfire: 'M12 3c.8 3.4-3 4.8-3 8a3.4 3.4 0 0 0 6.8 0c0-1-.4-1.9-1-2.8 1.6 1 2.7 2.5 2.7 4.6A5.6 5.6 0 1 1 6.4 12C6.4 7.8 11 6.4 12 3ZM4 20l14-3.4.6 2L5.4 22 4 20Zm16.6 0-1.4 2L6 18.6l.6-2L20.6 20Z',
  chest: 'M4 8a8 5 0 0 1 16 0v3H4V8Zm0 5h16v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7Zm6-1h4v4h-4v-4Z',
  question: 'M12 3a5 5 0 0 1 5 5c0 3.4-4.4 3.9-4.4 7h-2.4c0-4.4 4.4-4.6 4.4-7a2.6 2.6 0 1 0-5.2 0H7a5 5 0 0 1 5-5Zm-1.2 15h2.4v3h-2.4v-3Z',
  bag: 'M7 8V7a5 5 0 0 1 10 0v1h3l-1.2 13H5.2L4 8h3Zm2 0h6V7a3 3 0 1 0-6 0v1Z',
  horns: 'M4 3c2 1 3.4 2.8 4 5.4C9.6 6.6 10.8 6 12 6s2.4.6 4 2.4C16.6 5.8 18 4 20 3c.4 4.6-1 8.4-4.4 10.6C14 14.8 13 15 12 15s-2-.2-3.6-1.4C5 11.4 3.6 7.6 4 3Zm4.4 13.4C9.8 15.6 10.8 15.2 12 15.2s2.2.4 3.6 1.2c-.6 2.4-1.8 4.2-3.6 5.6-1.8-1.4-3-3.2-3.6-5.6Z',
  cards: 'M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 2v14h11V5H7Zm-3.4 3.6L2 9.4V20a2 2 0 0 0 2 2h.6V8.6Z',
  fist: 'M7 11V6.5A1.5 1.5 0 0 1 10 6V5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v1.2a1.5 1.5 0 0 1 3 1.3V15a7 7 0 0 1-7 7h-.6A6.4 6.4 0 0 1 5 16.6v-4.1c0-1 .8-1.5 2-1.5Z',
  crack: 'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1 3 2.4 4-2.8 2 3 4.4L11.4 19l-2-3.4 2.6-2-2.8-3.6L11 5Z',
  up: 'M12 3l7 8h-4v10h-6V11H5l7-8Z',
  down: 'M12 21 5 13h4V3h6v10h4l-7 8Z',
  summon: 'M12 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm-7 20v-3c0-3.3 3.1-5 7-5s7 1.7 7 5v3H5Zm14.5-9.5 1.8-3.7 1.8 3.7-3.6 1.8 3.6 1.8-1.8 3.7-1.8-3.7-3.6-1.8 3.6-1.8Z',
  sun: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0-5 1.8 3.4h-3.6L12 2Zm7.8 2.2-.6 3.8-2.6-2.6 3.2-1.2ZM22 12l-3.4 1.8v-3.6L22 12Zm-2.2 7.8-3.8-.6 2.6-2.6 1.2 3.2ZM12 22l-1.8-3.4h3.6L12 22Zm-7.8-2.2.6-3.8 2.6 2.6-3.2 1.2ZM2 12l3.4-1.8v3.6L2 12Zm2.2-7.8 3.8.6-2.6 2.6-1.2-3.2Z',
  arrow: 'M4 11h11.2l-4.6-4.6L12.4 4.6 19.8 12l-7.4 7.4-1.8-1.8 4.6-4.6H4v-2Z',
};
export function icon(name, color = 'currentColor') {
  const d = P[name] || P.star;
  const stroke = name === 'wind';
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${stroke ? 'none' : color}" ${stroke ? `stroke="${color}" stroke-width="2.2" stroke-linecap="round"` : ''}/></svg>`;
}

// Painted backdrop: dusk sky, ember moon, ruined towers, layered ridges, ground mist.
export function backdrop(mood = 'dusk') {
  const sky = mood === 'boss'
    ? ['#160a1e', '#3a1030', '#7a2130', '#c4502e']
    : mood === 'map'
      ? ['#0a1026', '#18204a', '#3c3266', '#8a5a44']
      : ['#0b0f26', '#1d2350', '#4a3468', '#b45a34'];
  let stars = '';
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 110; i++) {
    const x = (rnd() * 1280).toFixed(0), y = (rnd() * 380).toFixed(0), r = (rnd() * 1.5 + .4).toFixed(1), o = (rnd() * .7 + .2).toFixed(2);
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9c4" opacity="${o}"/>`;
  }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky[0]}"/><stop offset=".42" stop-color="${sky[1]}"/>
      <stop offset=".72" stop-color="${sky[2]}"/><stop offset="1" stop-color="${sky[3]}"/>
    </linearGradient>
    <radialGradient id="moonglow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd9a0" stop-opacity=".85"/><stop offset=".35" stop-color="#ff9d5c" stop-opacity=".32"/>
      <stop offset="1" stop-color="#ff9d5c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#241a30"/><stop offset=".25" stop-color="#171126"/><stop offset="1" stop-color="#08060f"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#sky)"/>${stars}
  <circle cx="1015" cy="168" r="215" fill="url(#moonglow)"/>
  <circle cx="1015" cy="168" r="74" fill="#f7d9a8"/>
  <circle cx="985" cy="145" r="13" fill="#e8c491" opacity=".7"/><circle cx="1042" cy="192" r="9" fill="#e8c491" opacity=".6"/>
  <circle cx="1028" cy="132" r="6" fill="#e8c491" opacity=".55"/>
  <path d="M0 470 L150 360 L300 445 L470 330 L640 440 L820 345 L990 450 L1140 375 L1280 450 L1280 800 L0 800Z" fill="#2c2145" opacity=".85"/>
  <g fill="#1d1736">
    <path d="M120 520 V360 h16 v-22 h14 v22 h20 v-34 h14 v34 h18 v160Z"/>
    <path d="M1092 540 V395 h15 v-20 h13 v20 h19 v-30 h13 v30 h17 v145Z"/>
    <path d="M905 555 V455 h12 v-16 h11 v16 h15 v100Z"/>
    <path d="M330 560 V470 h11 v-14 h10 v14 h14 v90Z"/>
  </g>
  <g fill="#ffd98a" opacity=".9">
    <rect x="146" y="395" width="7" height="11"/><rect x="172" y="425" width="7" height="11"/><rect x="150" y="455" width="7" height="11"/>
    <rect x="1118" y="430" width="7" height="11"/><rect x="1142" y="462" width="7" height="11"/><rect x="918" y="482" width="6" height="9"/>
  </g>
  <path d="M0 565 L190 485 L390 555 L600 478 L830 560 L1040 492 L1280 560 L1280 800 L0 800Z" fill="#1a1330"/>
  <path d="M0 640 Q320 590 640 628 T1280 622 L1280 800 L0 800Z" fill="url(#ground)"/>
  <g stroke="#0d0a1a" stroke-width="7" stroke-linecap="round" fill="none">
    <path d="M84 668 q6-70-16-118 M84 620 q-30-16-48-44 M82 596 q26-20 30-52"/>
    <path d="M1206 676 q-4-76 20-126 M1208 626 q32-14 50-42 M1210 600 q-26-22-28-54"/>
  </g>
  <ellipse cx="640" cy="648" rx="700" ry="42" fill="#cdb8e8" opacity=".07"/>
  <ellipse cx="300" cy="700" rx="520" ry="36" fill="#cdb8e8" opacity=".06"/>
  <ellipse cx="1010" cy="716" rx="480" ry="34" fill="#ffb37a" opacity=".05"/>
  </svg>`;
}

// The hero: a hooded lantern-bearer with an ember scarf and a notched blade.
export function heroArt() {
  return `<svg viewBox="0 0 240 260">
  <defs>
    <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d4a7d"/><stop offset="1" stop-color="#161c38"/></linearGradient>
    <radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9bb"/><stop offset=".45" stop-color="#ffb37a" stop-opacity=".8"/><stop offset="1" stop-color="#ff7a33" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="186" cy="168" r="58" fill="url(#lamp)"/>
  <path d="M120 34 C84 44 70 84 76 128 L62 244 Q120 228 178 244 L164 128 C170 84 156 44 120 34Z" fill="url(#cloak)"/>
  <path d="M120 34 C92 42 80 72 82 104 L96 108 C94 78 104 54 120 46 C136 54 146 78 144 108 L158 104 C160 72 148 42 120 34Z" fill="#232c52"/>
  <ellipse cx="120" cy="86" rx="27" ry="31" fill="#0b0e1e"/>
  <circle cx="110" cy="84" r="3.4" fill="#ffc46b"/><circle cx="130" cy="84" r="3.4" fill="#ffc46b"/>
  <path d="M94 118 Q120 132 146 118 L152 140 Q120 156 88 140Z" fill="#c4502e"/>
  <path d="M146 128 q34 10 30 44 l-14 4 q2-30-22-38Z" fill="#a83e22"/>
  <path d="M104 148 h32 l4 92 h-40Z" fill="#1d2547"/>
  <rect x="100" y="182" width="40" height="9" rx="3" fill="#5a3d1e"/><rect x="114" y="180" width="12" height="13" rx="2" fill="#e8b34b"/>
  <path d="M84 140 q-26 34-20 74 l16 4 q0-38 14-64Z" fill="#2a3464"/>
  <path d="M58 214 l-8 34 10 3 12-30Z" fill="#c8d2ea"/><path d="M50 246 l14 5-3 8-13-5Z" fill="#e8b34b"/>
  <path d="M156 140 q30 8 34 34 l-14 8 q-6-20-26-28Z" fill="#2a3464"/>
  <path d="M186 178 v-16" stroke="#8a6a34" stroke-width="4"/>
  <rect x="172" y="160" width="28" height="36" rx="5" fill="#2a1c0c" stroke="#e8b34b" stroke-width="2.5"/>
  <path d="M186 168c5 6 7 9.5 7 13a7 7 0 1 1-14 0c0-3.5 2-7 7-13Z" fill="#ffc46b"/>
  <path d="M96 240 h20 v14 h-24Z M126 240 h20 l4 14 h-24Z" fill="#10142a"/>
  </svg>`;
}

// Enemy portraits, keyed by species. Flat-shaded silhouettes with ember rim light.
export function enemyArt(kind) {
  const art = {
    imp: `<path d="M70 96 Q26 70 20 26 Q58 44 82 78Z" fill="#5a2340"/><path d="M170 96 Q214 70 220 26 Q182 44 158 78Z" fill="#5a2340"/>
      <path d="M120 62 C88 62 72 92 76 126 L66 232 Q120 218 174 232 L164 126 C168 92 152 62 120 62Z" fill="#8a2f3d"/>
      <path d="M88 74 Q66 44 44 40 Q64 66 78 88Z M152 74 Q174 44 196 40 Q176 66 162 88Z" fill="#e8d9b8"/>
      <ellipse cx="120" cy="112" rx="38" ry="34" fill="#a83a4a"/>
      <circle cx="104" cy="106" r="6" fill="#ffd23e"/><circle cx="136" cy="106" r="6" fill="#ffd23e"/>
      <path d="M96 130 Q120 146 144 130 L138 142 Q120 152 102 142Z" fill="#fff3d6"/>
      <path d="M84 168 q36 14 72 0 l4 26 q-40 14-80 0Z" fill="#6e2434"/>
      <circle cx="196" cy="176" r="30" fill="#ff7a33" opacity=".35"/>
      <path d="M196 150c9 11 13 17 13 24a13 13 0 1 1-26 0c0-7 4-13 13-24Z" fill="#ffb37a"/>
      <path d="M164 150 q30 4 34 26 l-14 6 q-6-16-24-20Z" fill="#8a2f3d"/>
      <path d="M74 226 q-34 6-40 26 l16 2 q6-14 28-18Z" fill="#6e2434"/>`,
    slime: `<path d="M120 66 C70 66 44 116 46 168 Q48 226 84 238 L156 238 Q192 226 194 168 C196 116 170 66 120 66Z" fill="#3f7d5a"/>
      <path d="M120 66 C84 66 60 98 52 140 Q92 118 128 128 Q168 138 190 122 C180 88 154 66 120 66Z" fill="#57a874" opacity=".8"/>
      <path d="M92 62 l8-26 12 20 10-28 10 28 12-20 8 26 q-30 8-60 0Z" fill="#e8b34b"/>
      <circle cx="94" cy="150" r="10" fill="#0e2418"/><circle cx="146" cy="150" r="10" fill="#0e2418"/>
      <circle cx="97" cy="146" r="3.4" fill="#d8ffd8"/><circle cx="149" cy="146" r="3.4" fill="#d8ffd8"/>
      <ellipse cx="120" cy="188" rx="17" ry="12" fill="#0e2418"/>
      <circle cx="76" cy="196" r="8" fill="#9be15d" opacity=".65"/><circle cx="166" cy="204" r="6" fill="#9be15d" opacity=".65"/>
      <circle cx="150" cy="104" r="5" fill="#c8f5c8" opacity=".7"/><circle cx="84" cy="112" r="4" fill="#c8f5c8" opacity=".7"/>`,
    skeleton: `<path d="M66 238 L84 140 h72 L174 238 L146 238 L136 176 h-32 L94 238Z" fill="#3a3f5c"/>
      <g stroke="#e8e2cc" stroke-width="7" stroke-linecap="round"><path d="M92 150 q28 12 56 0"/><path d="M90 168 q30 12 60 0"/><path d="M92 186 q28 11 56 0"/></g>
      <path d="M120 34a42 40 0 0 1 42 40c0 14-7 24-16 30v16H94v-16c-9-6-16-16-16-30a42 40 0 0 1 42-40Z" fill="#efe8d2"/>
      <ellipse cx="102" cy="80" rx="10" ry="12" fill="#141830"/><ellipse cx="138" cy="80" rx="10" ry="12" fill="#141830"/>
      <circle cx="102" cy="80" r="3.6" fill="#3fd0c9"/><circle cx="138" cy="80" r="3.6" fill="#3fd0c9"/>
      <path d="M120 92 l-6 14 h12Z" fill="#141830"/>
      <g stroke="#b9b096" stroke-width="3"><path d="M100 112v14M112 114v14M124 114v14M136 112v14"/></g>
      <path d="M186 60 Q216 130 186 204" fill="none" stroke="#8a5a2e" stroke-width="7" stroke-linecap="round"/>
      <path d="M186 60 L186 204" stroke="#e8e2cc" stroke-width="2.5"/>
      <path d="M150 132 h52 M196 124 l12 8-12 8" stroke="#c8d2ea" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M156 140 q24-4 32-8 l4 14 q-16 8-34 6Z" fill="#e8e2cc"/>`,
    bat: `<path d="M104 118 Q44 66 8 84 Q30 108 24 140 Q48 128 62 152 Q70 128 96 140Z" fill="#3a2a5c"/>
      <path d="M136 118 Q196 66 232 84 Q210 108 216 140 Q192 128 178 152 Q170 128 144 140Z" fill="#3a2a5c"/>
      <ellipse cx="120" cy="146" rx="40" ry="52" fill="#4c3878"/>
      <path d="M92 104 L82 58 L112 88Z M148 104 L158 58 L128 88Z" fill="#4c3878"/>
      <path d="M94 96 L88 70 L106 88Z M146 96 L152 70 L134 88Z" fill="#c46a8a"/>
      <circle cx="104" cy="132" r="7" fill="#ff5252"/><circle cx="136" cy="132" r="7" fill="#ff5252"/>
      <path d="M100 162 Q120 176 140 162 L134 182 L126 168 L120 184 L114 168 L106 182Z" fill="#fff3d6"/>
      <path d="M104 196 q-4 22-14 34 M136 196 q4 22 14 34" stroke="#2c2050" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    cultist: `<path d="M120 52 C88 60 76 96 80 132 L64 244 Q120 230 176 244 L160 132 C164 96 152 60 120 52Z" fill="#33254f"/>
      <path d="M120 52 C96 58 86 84 88 108 L104 104 C104 82 110 66 120 60 C130 66 136 82 136 104 L152 108 C154 84 144 58 120 52Z" fill="#241a3d"/>
      <ellipse cx="120" cy="102" rx="25" ry="32" fill="#e8dcc0"/>
      <ellipse cx="110" cy="98" rx="4.6" ry="7" fill="#171126"/><ellipse cx="130" cy="98" rx="4.6" ry="7" fill="#171126"/>
      <path d="M112 122 q8 5 16 0" stroke="#8a2f3d" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M120 140 l-9 16 h18Z" fill="#b388ff"/>
      <path d="M92 168 h56 l3 12 H89Z" fill="#241a3d"/>
      <path d="M158 150 q28 14 30 40 l-16 4 q-4-20-22-30Z" fill="#33254f"/>
      <path d="M188 192 l14-34 8 4-10 36Z" fill="#c8d2ea"/><rect x="180" y="190" width="16" height="7" rx="3" fill="#e8b34b" transform="rotate(24 188 193)"/>
      <circle cx="52" cy="196" r="26" fill="#b388ff" opacity=".28"/>
      <path d="M52 176c6 8 9 12 9 17a9 9 0 1 1-18 0c0-5 3-9 9-17Z" fill="#cdb2ff"/>`,
    wolf: `<path d="M120 226 L84 150 Q60 128 66 92 L44 44 L92 72 Q120 58 148 72 L196 44 L174 92 Q180 128 156 150Z" fill="#3d4356"/>
      <path d="M66 66 L56 54 L84 68Z M174 66 L184 54 L156 68Z" fill="#c46a8a"/>
      <path d="M84 108 Q120 88 156 108 L146 168 Q120 196 94 168Z" fill="#565f78"/>
      <path d="M102 158 Q120 148 138 158 L132 196 Q120 206 108 196Z" fill="#2c3145"/>
      <ellipse cx="120" cy="162" rx="11" ry="8" fill="#14161f"/>
      <path d="M104 184 l6 16 6-13 4 15 4-15 6 13 6-16 q-16 8-32 0Z" fill="#fff3d6"/>
      <circle cx="94" cy="118" r="6.4" fill="#ffb37a"/><circle cx="146" cy="118" r="6.4" fill="#ffb37a"/>
      <path d="M80 104 l26 6 M160 104 l-26 6" stroke="#232838" stroke-width="7" stroke-linecap="round"/>
      <g fill="#2c3145"><path d="M70 140 l-26 10 22 12Z"/><path d="M170 140 l26 10-22 12Z"/><path d="M78 176 l-24 14 24 8Z"/><path d="M162 176 l24 14-24 8Z"/></g>
      <path d="M92 226 h18 v18 h-22Z M130 226 h18 l4 18 h-22Z" fill="#2c3145"/>`,
    witch: `<path d="M120 108 C92 118 82 152 86 186 L70 246 Q120 234 170 246 L154 186 C158 152 148 118 120 108Z" fill="#274d4a"/>
      <path d="M96 96 q-14 52 2 92 l14-4 q-12-44-4-84Z M144 96 q14 52-2 92 l-14-4 q12-44 4-84Z" fill="#7a4a8a"/>
      <ellipse cx="120" cy="102" rx="24" ry="29" fill="#e8c8a8"/>
      <circle cx="111" cy="100" r="3.4" fill="#1d3a38"/><circle cx="129" cy="100" r="3.4" fill="#1d3a38"/>
      <path d="M112 118 q8 5 16-1" stroke="#8a2f3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M64 84 Q120 62 176 84 Q120 96 64 84Z" fill="#1d3a38"/>
      <path d="M92 78 Q104 26 150 8 Q132 44 140 76 Q116 66 92 78Z" fill="#274d4a"/>
      <path d="M94 74 Q116 64 138 74 l2 10 Q117 74 96 84Z" fill="#e8b34b"/>
      <path d="M186 246 L168 92" stroke="#6e4a26" stroke-width="8" stroke-linecap="round"/>
      <circle cx="166" cy="76" r="30" fill="#9be15d" opacity=".3"/><circle cx="166" cy="76" r="16" fill="#b8f58a"/>
      <circle cx="160" cy="70" r="5" fill="#eaffd8"/>
      <path d="M150 150 q22 2 28 20 l-14 8 q-6-14-20-18Z" fill="#274d4a"/>`,
    golem: `<path d="M64 96 Q40 110 42 156 L48 226 h34 L76 160Z M176 96 Q200 110 198 156 L192 226 h-34 L164 160Z" fill="#4a4f63"/>
      <path d="M120 66 L172 84 L182 196 Q120 216 58 196 L68 84Z" fill="#5c627a"/>
      <path d="M84 84 h72 l6 44 H78Z" fill="#6b7190"/>
      <circle cx="104" cy="106" r="5.6" fill="#ffb37a"/><circle cx="136" cy="106" r="5.6" fill="#ffb37a"/>
      <path d="M102 128 h36" stroke="#2c3045" stroke-width="6" stroke-linecap="round"/>
      <path d="M96 148 l14 20-10 18 16 16 M146 142 l-12 22 14 16" stroke="#ff8a3d" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <circle cx="120" cy="170" r="13" fill="#ff8a3d"/><circle cx="120" cy="170" r="7" fill="#ffd9a0"/>
      <path d="M58 76 Q84 52 112 62 L104 84 Q78 80 62 92Z M182 76 Q156 52 128 62 L136 84 Q162 80 178 92Z" fill="#454a61"/>
      <path d="M78 224 h30 v22 H74Z M132 224 h30 l4 22 h-34Z" fill="#3d4257"/>`,
    knight: `<path d="M158 92 Q206 130 200 244 L164 244 Q168 160 146 116Z" fill="#6e2434"/>
      <path d="M120 84 L162 98 L168 196 h-96 L78 98Z" fill="#4c546e"/>
      <path d="M120 84 L146 92 L148 196 h-56 L94 92Z" fill="#626c8c"/>
      <path d="M120 118 l14 18-14 34-14-34Z" fill="#e8b34b"/>
      <path d="M88 62a32 34 0 0 1 64 0l4 34H84Z" fill="#39415e"/>
      <path d="M88 66 Q58 52 46 24 Q76 34 94 54Z M152 66 Q182 52 194 24 Q164 34 146 54Z" fill="#c8d2ea"/>
      <rect x="98" y="66" width="44" height="9" rx="4" fill="#0d1020"/>
      <circle cx="110" cy="70" r="3" fill="#ff5252"/><circle cx="130" cy="70" r="3" fill="#ff5252"/>
      <g stroke="#232838" stroke-width="4"><path d="M104 92v12M116 94v12M128 94v12M140 92v12"/></g>
      <path d="M74 104 Q48 128 52 168 l26 4 q-2-34 12-52Z" fill="#39415e"/>
      <path d="M40 160 h44 v62 q-22 16-44 0Z" fill="#2c3350" stroke="#8a94b8" stroke-width="3"/>
      <path d="M62 172 l10 14-10 26-10-26Z" fill="#e5484d"/>
      <path d="M166 108 q30 10 34 38 l-18 8 q-6-22-26-30Z" fill="#39415e"/>
      <path d="M196 146 L214 66 l10 2-8 84Z" fill="#d8e2f5"/><rect x="186" y="146" width="26" height="8" rx="4" fill="#e8b34b" transform="rotate(-8 199 150)"/>
      <path d="M88 222 h26 v24 H84Z M128 222 h26 l4 24 h-30Z" fill="#2c3350"/>`,
    ashking: `<path d="M52 60 Q14 140 30 246 L84 246 Q66 150 84 92Z M188 60 Q226 140 210 246 L156 246 Q174 150 156 92Z" fill="#241430"/>
      <path d="M120 78 L168 94 L176 246 H64 L72 94Z" fill="#33204a"/>
      <path d="M120 78 L146 88 L150 246 h-60 L94 88Z" fill="#452c63"/>
      <ellipse cx="120" cy="66" rx="27" ry="32" fill="#d8c8b0"/>
      <ellipse cx="110" cy="64" rx="4.6" ry="7" fill="#160a24"/><ellipse cx="130" cy="64" rx="4.6" ry="7" fill="#160a24"/>
      <circle cx="110" cy="64" r="2" fill="#ff8a3d"/><circle cx="130" cy="64" r="2" fill="#ff8a3d"/>
      <path d="M108 86 q12 7 24 0" stroke="#5c3a2e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M88 44 l6-30 14 20 12-34 12 34 14-20 6 30 q-32 9-64 0Z" fill="#e8b34b"/>
      <circle cx="120" cy="30" r="6" fill="#ff7a33"/>
      <path d="M92 108 Q120 124 148 108 L154 134 Q120 152 86 134Z" fill="#8a2f3d"/>
      <circle cx="120" cy="166" r="17" fill="#ff7a33" opacity=".4"/><circle cx="120" cy="166" r="10" fill="#ffb37a"/>
      <path d="M120 182 v64 M104 196 h32" stroke="#d8e2f5" stroke-width="7" stroke-linecap="round"/>
      <path d="M96 150 q-8 26 8 40 l12-8 q-12-12-8-28Z M144 150 q8 26-8 40 l-12-8 q12-12 8-28Z" fill="#33204a"/>`,
  };
  return `<svg viewBox="0 0 240 260">${art[kind] || art.imp}</svg>`;
}

// Card art window: a small painted scene — gradient sky, ridge silhouette, glowing sigil.
export function cardArt(iconName, c1, c2, glow) {
  return `<svg viewBox="0 0 140 92" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="ca-${iconName}-${c1.slice(1)}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
  <rect width="140" height="92" fill="url(#ca-${iconName}-${c1.slice(1)})"/>
  <circle cx="70" cy="44" r="34" fill="${glow}" opacity=".32"/>
  <circle cx="112" cy="18" r="9" fill="#f7d9a8" opacity=".85"/>
  <path d="M0 74 L34 52 L62 68 L94 48 L140 70 L140 92 L0 92Z" fill="rgba(8,8,20,.55)"/>
  <g transform="translate(46 16) scale(2)">${iconName === 'wind'
    ? `<path d="${P.wind}" fill="none" stroke="#fff3d6" stroke-width="2.4" stroke-linecap="round"/>`
    : `<path d="${P[iconName] || P.star}" fill="#fff3d6" stroke="rgba(0,0,0,.35)" stroke-width=".7"/>`}</g>
  </svg>`;
}

// Deck archetype sigils for the title screen.
export function deckSigil(kind) {
  if (kind === 'ember') return `<svg viewBox="0 0 120 100"><circle cx="60" cy="52" r="42" fill="#ff7a33" opacity=".22"/>
    <path d="M60 6c5 20-20 28-20 48a21 21 0 0 0 42 0c0-8-3-13-6-19 9 6 15 14 15 25a31 31 0 1 1-62 0C29 34 54 26 60 6Z" fill="#ff8a3d"/>
    <path d="M60 40c4 9-8 12-8 21a9 9 0 0 0 18 0c0-9-12-12-10-21Z" fill="#ffd9a0"/></svg>`;
  if (kind === 'venom') return `<svg viewBox="0 0 120 100"><circle cx="60" cy="52" r="42" fill="#9be15d" opacity=".18"/>
    <path d="M60 8S34 38 34 60a26 26 0 1 0 52 0C86 38 60 8 60 8Z" fill="#6ab84a"/>
    <circle cx="50" cy="60" r="5" fill="#d8ffd8"/><circle cx="70" cy="70" r="4" fill="#d8ffd8"/><circle cx="64" cy="50" r="3" fill="#d8ffd8"/>
    <path d="M44 34 Q60 24 76 34" stroke="#3f7d2e" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 120 100"><circle cx="60" cy="52" r="42" fill="#3fd0c9" opacity=".16"/>
    <path d="M60 6 24 20v28c0 24 16 40 36 46 20-6 36-22 36-46V20L60 6Z" fill="#3d5a8a"/>
    <path d="M60 16 34 26v22c0 18 12 30 26 35 14-5 26-17 26-35V26L60 16Z" fill="#5b7fb8"/>
    <path d="M60 30l9 12-9 24-9-24Z" fill="#e8b34b"/></svg>`;
}
