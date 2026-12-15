// Vector painters for every warteg object. Each painter draws around
// the item centre (0,0) so scenes can place, scale and flip freely.

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function steam(x, y, s = 1, delay = 0) {
  return `<g class="steam" style="animation-delay:${delay}s" opacity=".7">
    <path d="M ${x - 14 * s} ${y} q ${-10 * s} ${-22 * s} 0 ${-40 * s} q ${10 * s} ${-18 * s} 0 ${-34 * s}"
      fill="none" stroke="#ffffff" stroke-width="${7 * s}" stroke-linecap="round"/>
    <path d="M ${x + 14 * s} ${y} q ${10 * s} ${-22 * s} 0 ${-40 * s} q ${-10 * s} ${-18 * s} 0 ${-34 * s}"
      fill="none" stroke="#ffffff" stroke-width="${7 * s}" stroke-linecap="round"/>
  </g>`;
}

function plateBase(rim = "#f7f2e2") {
  return `<ellipse cx="0" cy="16" rx="58" ry="17" fill="rgba(0,0,0,.25)"/>
    <ellipse cx="0" cy="8" rx="58" ry="19" fill="${rim}"/>
    <ellipse cx="0" cy="5" rx="47" ry="14" fill="#e8dfc8"/>`;
}

const painters = {
  lamp(it) {
    const shade = it.color || "#f4b63f";
    return `<line x1="0" y1="-190" x2="0" y2="-34" stroke="#2b2118" stroke-width="6"/>
      <circle cx="0" cy="18" r="86" fill="rgba(255,214,106,.20)"/><circle cx="0" cy="18" r="58" fill="rgba(255,214,106,.28)"/>
      <path d="M -52 8 L -22 -38 L 22 -38 L 52 8 Q 0 24 -52 8 Z" fill="${shade}" stroke="#7a5216" stroke-width="4"/>
      <circle cx="0" cy="16" r="17" fill="#fff3b0" stroke="#d9a441" stroke-width="4"/>`;
  },
  clock(it) {
    const h = it.hour ?? 12, m = it.minute ?? 5;
    const ha = ((h % 12) + m / 60) * 30 - 90, ma = m * 6 - 90;
    const hx = 26 * Math.cos(ha * Math.PI / 180), hy = 26 * Math.sin(ha * Math.PI / 180);
    const mx = 38 * Math.cos(ma * Math.PI / 180), my = 38 * Math.sin(ma * Math.PI / 180);
    let ticks = "";
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180;
      ticks += `<line x1="${42 * Math.cos(a)}" y1="${42 * Math.sin(a)}" x2="${48 * Math.cos(a)}" y2="${48 * Math.sin(a)}" stroke="#5b3a12" stroke-width="4"/>`;
    }
    return `<circle r="56" fill="#fff8e8" stroke="#8a4b12" stroke-width="9"/>${ticks}
      <line x1="0" y1="0" x2="${hx}" y2="${hy}" stroke="#33200a" stroke-width="9" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="${mx}" y2="${my}" stroke="#c93b2e" stroke-width="6" stroke-linecap="round"/>
      <circle r="7" fill="#33200a"/>`;
  },
  menu(it) {
    const rows = it.rows || ["NASI 5", "AYAM 12", "TELUR 6", "KOPI 5"];
    const lines = rows.map((r, i) =>
      `<text x="-62" y="${-6 + i * 30}" font-size="24" font-weight="900" fill="#fff7e6" font-family="Trebuchet MS, sans-serif">${esc(r)}</text>`).join("");
    return `<rect x="-82" y="-76" width="164" height="152" rx="10" fill="#27473d" stroke="#d9a441" stroke-width="7"/>
      <text x="0" y="-42" text-anchor="middle" font-size="27" font-weight="900" fill="#ffd76a" font-family="Georgia, serif">MENU</text>
      ${lines}`;
  },
  windowMoon(it) {
    const moon = it.moon === "full"
      ? `<circle cx="34" cy="-34" r="26" fill="#fff3b0"/>`
      : `<path d="M 52 -58 A 30 30 0 1 0 52 -8 A 24 24 0 1 1 52 -58 Z" fill="#fff3b0"/>`;
    return `<rect x="-78" y="-78" width="156" height="156" rx="8" fill="#16283f" stroke="#8a4b12" stroke-width="10"/>
      <circle cx="-44" cy="-46" r="4" fill="#ffffff"/><circle cx="-10" cy="-20" r="3" fill="#ffffff"/>
      <circle cx="-52" cy="18" r="3" fill="#ffffff"/><circle cx="8" cy="44" r="4" fill="#ffffff"/>
      ${moon}
      <path d="M -78 62 Q -30 30 8 56 Q 44 34 78 60 L 78 78 L -78 78 Z" fill="#0e1a16"/>
      <line x1="0" y1="-78" x2="0" y2="78" stroke="#8a4b12" stroke-width="8"/>
      <line x1="-78" y1="0" x2="78" y2="0" stroke="#8a4b12" stroke-width="8"/>`;
  },
  plateFood(it) {
    const food = it.color || "#d98a3d";
    const bits = [[-26, -2], [0, -8], [26, -2], [-12, 4], [14, 4]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="13" fill="${food}" stroke="rgba(90,45,10,.55)" stroke-width="3"/>`).join("");
    return `${plateBase()}${bits}
      <circle cx="-4" cy="-12" r="6" fill="#3f9e4d"/><circle cx="20" cy="-10" r="5" fill="#c93b2e"/>`;
  },
  eggPlate(it) {
    const n = it.count ?? 3;
    const spots = [[-28, 0], [0, -8], [28, 0]];
    const eggs = spots.slice(0, n).map(([x, y]) =>
      `<ellipse cx="${x}" cy="${y}" rx="17" ry="13" fill="#fff8e8" stroke="#d8c9a3" stroke-width="3"/>
       <circle cx="${x}" cy="${y}" r="7" fill="#f4a63f"/>`).join("");
    return `${plateBase()}${eggs}`;
  },
  fishPlate(it) {
    if (it.kind === "chicken") {
      return `${plateBase()}
        <path d="M -34 2 Q -10 -26 22 -14 Q 40 -4 26 8 Q -6 20 -34 2 Z" fill="#b85c28" stroke="#7a3a12" stroke-width="4"/>
        <line x1="24" y1="2" x2="46" y2="-12" stroke="#fff8e8" stroke-width="9" stroke-linecap="round"/>
        <circle cx="50" cy="-15" r="8" fill="#fff8e8"/>`;
    }
    return `${plateBase()}
      <path d="M -42 2 Q -8 -22 30 -6 L 48 -20 L 44 2 L 48 22 L 28 10 Q -10 24 -42 2 Z" fill="#7fb3c8" stroke="#3d6b80" stroke-width="4"/>
      <circle cx="-26" cy="-2" r="5" fill="#14303c"/>
      <path d="M -8 -12 Q 2 0 -8 12" fill="none" stroke="#3d6b80" stroke-width="4"/>`;
  },
  chiliBowl(it) {
    const c = it.color || "#d92b1f";
    const chilies = [[-24, -6, -30], [0, -12, 10], [24, -6, 35], [-10, 2, -8], [14, 2, 18]].map(([x, y, r]) =>
      `<path d="M 0 0 Q 8 16 2 34 Q -6 16 0 0" transform="translate(${x} ${y}) rotate(${r})" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width="2"/>
       <path d="M ${x} ${y} q 4 -8 10 -9" fill="none" stroke="#2e7d32" stroke-width="5" stroke-linecap="round"/>`).join("");
    return `<path d="M -52 -2 L 52 -2 L 38 34 Q 0 48 -38 34 Z" fill="#31556e" stroke="#17303f" stroke-width="4"/>
      <ellipse cx="0" cy="-2" rx="52" ry="13" fill="#8a2b1f"/>${chilies}`;
  },
  pot(it) {
    const lid = it.lid === false ? "" :
      `<path d="M -52 -34 Q 0 -62 52 -34 L 52 -26 L -52 -26 Z" fill="#cfd8dc" stroke="#607d8b" stroke-width="4"/>
       <circle cx="0" cy="-52" r="9" fill="#37474f"/>`;
    const soup = it.lid === false
      ? `<ellipse cx="0" cy="-28" rx="50" ry="13" fill="${it.color || "#e07b2a"}"/>
         <circle cx="-20" cy="-30" r="7" fill="#f4c95d"/><circle cx="16" cy="-26" r="6" fill="#3f9e4d"/>${steam(0, -44, .8)}`
      : "";
    return `<ellipse cx="0" cy="48" rx="58" ry="12" fill="rgba(0,0,0,.25)"/>
      <path d="M -56 -28 L 56 -28 L 48 42 Q 0 56 -48 42 Z" fill="#90a4ae" stroke="#546e7a" stroke-width="5"/>
      <path d="M -56 -12 L 54 -12" stroke="#eceff1" stroke-width="8"/>
      <path d="M -56 -18 q -22 8 -8 26 M 56 -18 q 22 8 8 26" fill="none" stroke="#37474f" stroke-width="8" stroke-linecap="round"/>
      ${soup}${lid}`;
  },
  kettle(it) {
    const c = it.color || "#c93b2e";
    return `<ellipse cx="0" cy="46" rx="52" ry="11" fill="rgba(0,0,0,.25)"/>
      <path d="M -42 42 L -34 -18 Q 0 -36 34 -18 L 42 42 Q 0 54 -42 42 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="4"/>
      <path d="M 34 -8 L 66 -30 L 72 -18 L 42 8 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="4"/>
      <path d="M -34 -20 Q 0 -66 34 -20" fill="none" stroke="#33200a" stroke-width="9" stroke-linecap="round"/>
      <circle cx="0" cy="-30" r="9" fill="#33200a"/>
      ${it.steam === false ? "" : steam(62, -44, .65, .7)}`;
  },
  jar(it) {
    const fill = it.fill ?? .85;
    const top = 34 - fill * 62;
    const lid = it.lid === false ? "" :
      `<rect x="-40" y="-52" width="80" height="18" rx="7" fill="#c93b2e" stroke="#7a1f16" stroke-width="4"/>`;
    const crackers = [[-20, 18], [8, 24], [24, 6], [-8, -2], [16, -14], [-24, -12]]
      .filter(([, y]) => y > top - 6)
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#f2d492" stroke="#c99b4a" stroke-width="4"/>`).join("");
    return `<rect x="-42" y="-36" width="84" height="82" rx="14" fill="rgba(190,230,240,.45)" stroke="#7fb3c8" stroke-width="5"/>
      ${crackers}
      <rect x="-42" y="-36" width="84" height="82" rx="14" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="3"/>
      ${lid}`;
  },
  cat(it) {
    const c = it.color || "#e8913a";
    return `<path d="M 30 26 Q 66 20 60 -18" fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round"/>
      <ellipse cx="0" cy="22" rx="42" ry="28" fill="${c}"/>
      <circle cx="-30" cy="-12" r="27" fill="${c}"/>
      <path d="M -52 -28 L -48 -52 L -30 -36 Z M -22 -36 L -8 -54 L -4 -30 Z" fill="${c}"/>
      <path d="M -48 -34 L -45 -46 L -36 -36 Z M -17 -38 L -10 -48 L -8 -34 Z" fill="#f6c6c6"/>
      <circle cx="-39" cy="-14" r="4" fill="#263238"/><circle cx="-20" cy="-14" r="4" fill="#263238"/>
      <path d="M -32 -4 q 3 4 7 0" fill="none" stroke="#263238" stroke-width="3" stroke-linecap="round"/>
      <path d="M -58 -6 L -44 -4 M -16 -4 L -2 -7" stroke="#fff8e8" stroke-width="3" stroke-linecap="round"/>
      <path d="M -14 8 q 6 10 2 20 M 8 4 q 8 12 4 24" fill="none" stroke="rgba(120,60,10,.5)" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="-24" cy="48" rx="15" ry="8" fill="${c}"/><ellipse cx="18" cy="48" rx="15" ry="8" fill="${c}"/>`;
  },
  stool(it) {
    const c = it.color || "#2e7d9e";
    return `<ellipse cx="0" cy="-24" rx="46" ry="15" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="4"/>
      <path d="M -34 -16 L -42 46 M 34 -16 L 42 46 M -12 -12 L -14 46 M 12 -12 L 14 46" stroke="#546e7a" stroke-width="9" stroke-linecap="round"/>
      <line x1="-40" y1="28" x2="40" y2="28" stroke="#546e7a" stroke-width="7"/>`;
  },
  banana(it) {
    const n = it.count ?? 4;
    const one = (r) => `<path d="M 0 -34 Q -30 6 -6 44 Q -44 8 -16 -30 Q -6 -40 0 -34" transform="rotate(${r})"
      fill="#ffd23f" stroke="#c99b12" stroke-width="4"/>`;
    const rs = [-38, -14, 12, 36].slice(0, n);
    return `${rs.map(one).join("")}<rect x="-8" y="-48" width="16" height="18" rx="5" fill="#6d4c1d"/>`;
  },
  glassTea(it) {
    const level = it.level ?? .85;
    const top = 34 - level * 58;
    return `<path d="M -30 -38 L 30 -38 L 24 42 Q 0 50 -24 42 Z" fill="rgba(190,230,240,.4)" stroke="#7fb3c8" stroke-width="5"/>
      <path d="M ${-28 + level * 3} ${top} L ${28 - level * 3} ${top} L 24 42 Q 0 50 -24 42 Z" fill="#b85c1e" opacity=".92"/>
      <line x1="12" y1="-58" x2="4" y2="20" stroke="#c93b2e" stroke-width="8" stroke-linecap="round"/>
      ${level > .5 && it.steam !== false ? steam(0, -52, .55, 1.2) : ""}`;
  },
  riceCooker(it) {
    const c = it.color || "#f2ede0";
    const light = it.light === "green" ? "#43c48d" : "#ff5a3d";
    return `<ellipse cx="0" cy="46" rx="56" ry="11" fill="rgba(0,0,0,.25)"/>
      <path d="M -54 -8 Q -54 -44 0 -46 Q 54 -44 54 -8 L 48 40 Q 0 52 -48 40 Z" fill="${c}" stroke="#9b8f74" stroke-width="5"/>
      <path d="M -54 -10 Q 0 6 54 -10" fill="none" stroke="#9b8f74" stroke-width="5"/>
      <rect x="-16" y="-56" width="32" height="14" rx="7" fill="#546e7a"/>
      <rect x="-26" y="12" width="52" height="22" rx="8" fill="#37474f"/>
      <circle cx="-12" cy="23" r="7" fill="${light}"/><circle cx="12" cy="23" r="7" fill="#eceff1"/>
      ${it.steam === false ? "" : steam(0, -62, .45, .3)}`;
  },
  bottle(it) {
    const c = it.color || "#7a3a12";
    const label = it.label || "KECAP";
    return `<path d="M -16 -58 L 16 -58 L 16 -34 Q 34 -20 34 8 L 34 44 Q 0 54 -34 44 L -34 8 Q -34 -20 -16 -34 Z"
      fill="${c}" stroke="rgba(0,0,0,.4)" stroke-width="4"/>
      <rect x="-17" y="-72" width="34" height="16" rx="4" fill="#f4b63f" stroke="#7a5216" stroke-width="3"/>
      <rect x="-34" y="-4" width="68" height="34" fill="#fff3d6"/>
      <text x="0" y="20" text-anchor="middle" font-size="17" font-weight="900" fill="#8a4b12" font-family="Trebuchet MS, sans-serif">${esc(label)}</text>`;
  },
  fan(it) {
    const blades = [0, 120, 240].map((a) =>
      `<path d="M 0 0 Q 34 -14 40 -44 Q 8 -48 0 0" transform="rotate(${a + (it.spin || 0)})" fill="#bfe3d2" stroke="#2e5a4c" stroke-width="4"/>`).join("");
    return `<circle r="58" fill="rgba(255,255,255,.16)" stroke="#546e7a" stroke-width="6"/>
      ${blades}<circle r="13" fill="#37474f"/>
      <path d="M -58 0 A 58 58 0 0 1 58 0 M 0 -58 L 0 58 M -41 -41 L 41 41 M 41 -41 L -41 41"
        fill="none" stroke="rgba(84,110,122,.55)" stroke-width="3"/>`;
  },
  poster(it) {
    const c = it.color || "#c93b2e";
    const word = it.word || "KOPI";
    return `<rect x="-56" y="-72" width="112" height="144" rx="6" fill="#fff3d6" stroke="#8a4b12" stroke-width="6"/>
      <rect x="-56" y="-72" width="112" height="44" fill="${c}"/>
      <text x="0" y="-40" text-anchor="middle" font-size="30" font-weight="900" fill="#ffffff" font-family="Georgia, serif">${esc(word)}</text>
      <path d="M -30 8 L 30 8 L 24 44 Q 0 54 -24 44 Z" fill="#ffffff" stroke="#8a4b12" stroke-width="5"/>
      <path d="M 30 14 q 24 4 12 24" fill="none" stroke="#8a4b12" stroke-width="6"/>
      <ellipse cx="0" cy="10" rx="30" ry="7" fill="#5b3413"/>
      <text x="0" y="68" text-anchor="middle" font-size="19" font-weight="900" fill="#8a4b12" font-family="Trebuchet MS, sans-serif">${esc(it.sub || "PANAS")}</text>`;
  },
  crate(it) {
    const fruit = it.fruit || "#f28c28";
    const balls = [[-34, -22], [0, -30], [34, -22], [-18, -6], [18, -6]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="19" fill="${fruit}" stroke="rgba(0,0,0,.25)" stroke-width="3"/>
       <path d="M ${x} ${y - 18} q 6 -10 16 -9" fill="none" stroke="#2e7d32" stroke-width="5" stroke-linecap="round"/>`).join("");
    return `${balls}
      <path d="M -62 -8 L 62 -8 L 52 48 L -52 48 Z" fill="#a9743a" stroke="#6d4c1d" stroke-width="5"/>
      <path d="M -58 12 L 58 12 M -54 32 L 54 32" stroke="#6d4c1d" stroke-width="6"/>`;
  },
  plant(it) {
    const leaves = [[-30, -34, -40], [0, -52, 0], [30, -34, 40], [-16, -20, -18], [16, -20, 18]].map(([x, y, r]) =>
      `<path d="M 0 0 Q 14 -30 0 -58 Q -14 -30 0 0" transform="translate(${x} ${y + 30}) rotate(${r})" fill="#3f9e4d" stroke="#256b31" stroke-width="3"/>`).join("");
    return `${leaves}
      <path d="M -36 6 L 36 6 L 28 48 Q 0 58 -28 48 Z" fill="${it.color || "#c95f2e"}" stroke="#7a3a12" stroke-width="4"/>
      <rect x="-40" y="-4" width="80" height="14" rx="6" fill="#a84e22"/>`;
  },
  mug(it) {
    const c = it.color || "#2e7d9e";
    return `<path d="M -34 -30 L 34 -30 L 28 40 Q 0 50 -28 40 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="4"/>
      <path d="M 34 -16 q 30 6 18 30 q -8 16 -26 12" fill="none" stroke="${c}" stroke-width="11"/>
      <ellipse cx="0" cy="-30" rx="34" ry="9" fill="#4a2a12"/>
      <circle cx="0" cy="8" r="15" fill="rgba(255,255,255,.85)"/>
      <text x="0" y="15" text-anchor="middle" font-size="19" font-weight="900" fill="#8a4b12" font-family="Georgia, serif">${esc(it.letter || "W")}</text>
      ${it.steam === false ? "" : steam(0, -46, .6, .5)}`;
  },
  radio(it) {
    const dial = it.dial ?? .3;
    return `<rect x="-64" y="-34" width="128" height="76" rx="14" fill="${it.color || "#8a4b12"}" stroke="#4a2a12" stroke-width="5"/>
      <line x1="40" y1="-34" x2="86" y2="-96" stroke="#546e7a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="88" cy="-99" r="7" fill="#37474f"/>
      <circle cx="-34" cy="4" r="25" fill="#5b3413"/>
      <circle cx="-34" cy="4" r="17" fill="none" stroke="#d9a441" stroke-width="4"/>
      <rect x="2" y="-20" width="52" height="20" rx="5" fill="#fff3d6"/>
      <line x1="${6 + dial * 44}" y1="-20" x2="${6 + dial * 44}" y2="0" stroke="#c93b2e" stroke-width="5"/>
      <circle cx="16" cy="22" r="10" fill="#f4b63f" stroke="#7a5216" stroke-width="3"/>
      <circle cx="44" cy="22" r="10" fill="#f4b63f" stroke="#7a5216" stroke-width="3"/>`;
  },
  wok(it) {
    const food = it.color || "#e07b2a";
    return `<ellipse cx="0" cy="34" rx="66" ry="12" fill="rgba(0,0,0,.3)"/>
      <path d="M -72 -12 Q 0 52 72 -12 Q 0 8 -72 -12 Z" fill="#37474f" stroke="#102027" stroke-width="5"/>
      <ellipse cx="0" cy="-12" rx="72" ry="16" fill="${food}"/>
      <circle cx="-30" cy="-16" r="9" fill="#f4c95d"/><circle cx="4" cy="-10" r="8" fill="#3f9e4d"/>
      <circle cx="34" cy="-16" r="9" fill="#c93b2e"/>
      <line x1="66" y1="-8" x2="104" y2="-30" stroke="#6d4c1d" stroke-width="11" stroke-linecap="round"/>
      ${steam(0, -34, 1, .2)}
      <path d="M -34 44 q 10 -20 20 0 q 10 -24 20 0 q 10 -20 20 0" fill="none" stroke="#ff8a3d" stroke-width="9" stroke-linecap="round"/>`;
  },
  gasTank(it) {
    const c = it.color || "#3f9e4d";
    return `<path d="M -38 46 L -38 -16 Q -38 -44 0 -46 Q 38 -44 38 -16 L 38 46 Q 0 56 -38 46 Z"
      fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="5"/>
      <rect x="-20" y="-66" width="40" height="22" rx="8" fill="none" stroke="#546e7a" stroke-width="8"/>
      <circle cx="0" cy="-52" r="9" fill="#f4b63f" stroke="#7a5216" stroke-width="3"/>
      <text x="0" y="18" text-anchor="middle" font-size="24" font-weight="900" fill="#ffffff" font-family="Trebuchet MS, sans-serif">GAS</text>`;
  },
  skewers(it) {
    const n = it.count ?? 4;
    const sticks = [-42, -14, 14, 42].slice(0, n).map((x, i) =>
      `<line x1="${x}" y1="52" x2="${x + (i - 1.5) * 7}" y2="-52" stroke="#d9b36a" stroke-width="6" stroke-linecap="round"/>
       ${[-38, -14, 10].map((y) => `<circle cx="${x + (i - 1.5) * 7 * (52 - y) / 104}" cy="${y}" r="14" fill="${it.color || "#a85b2a"}" stroke="#6d3410" stroke-width="3"/>`).join("")}`).join("");
    return `<path d="M -56 18 L 56 18 L 44 54 L -44 54 Z" fill="#31556e" stroke="#17303f" stroke-width="4"/>${sticks}`;
  },
  paperBag(it) {
    const c = it.color || "#e8d9b0";
    return `<path d="M -42 -34 L 42 -34 L 36 48 Q 0 58 -36 48 Z" fill="${c}" stroke="#b39b5e" stroke-width="4"/>
      <path d="M -42 -34 L 42 -34 L 38 -14 L -38 -14 Z" fill="rgba(160,120,50,.35)"/>
      <circle cx="0" cy="14" r="19" fill="none" stroke="#c93b2e" stroke-width="5"/>
      <text x="0" y="22" text-anchor="middle" font-size="20" font-weight="900" fill="#c93b2e" font-family="Georgia, serif">${esc(it.letter || "W")}</text>
      ${it.band === false ? "" : `<path d="M -40 -2 Q 0 10 40 -2" fill="none" stroke="#43c48d" stroke-width="8"/>`}`;
  },
  helmet(it) {
    const c = it.color || "#c93b2e";
    return `<path d="M -58 26 Q -58 -44 0 -48 Q 58 -44 58 26 L 30 26 Q 34 -6 8 -14 L -58 6 Z"
      fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="5"/>
      <path d="M -20 -12 Q 30 -18 34 22 L 6 22 Q 2 -4 -20 -12 Z" fill="rgba(160,220,240,.75)" stroke="#546e7a" stroke-width="4"/>
      <rect x="-60" y="24" width="122" height="14" rx="7" fill="#263238"/>
      <circle cx="-34" cy="-24" r="13" fill="rgba(255,255,255,.85)"/>`;
  },
  calculator(it) {
    const shown = it.shown || "25000";
    const keys = [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) =>
      `<rect x="${-40 + c * 22}" y="${-2 + r * 20}" width="17" height="15" rx="4" fill="${r === 2 && c === 3 ? "#f4b63f" : "#eceff1"}"/>`).join("")).join("");
    return `<rect x="-52" y="-58" width="104" height="122" rx="12" fill="#37474f" stroke="#102027" stroke-width="5"/>
      <rect x="-42" y="-48" width="84" height="32" rx="6" fill="#cfe8b8"/>
      <text x="36" y="-24" text-anchor="end" font-size="24" font-weight="900" fill="#263238" font-family="monospace">${esc(shown)}</text>
      ${keys}`;
  },
  calendar(it) {
    const day = it.day || "16";
    return `<rect x="-54" y="-66" width="108" height="136" rx="8" fill="#fff8e8" stroke="#8a4b12" stroke-width="6"/>
      <rect x="-54" y="-66" width="108" height="36" fill="#c93b2e"/>
      <text x="0" y="-40" text-anchor="middle" font-size="23" font-weight="900" fill="#ffffff" font-family="Trebuchet MS, sans-serif">${esc(it.month || "DESEMBER")}</text>
      <text x="0" y="34" text-anchor="middle" font-size="64" font-weight="900" fill="#27473d" font-family="Georgia, serif">${esc(day)}</text>
      <circle cx="-30" cy="-66" r="7" fill="#546e7a"/><circle cx="30" cy="-66" r="7" fill="#546e7a"/>`;
  },
  sign(it) {
    const c = it.color || "#f4b63f";
    return `<rect x="-86" y="-40" width="172" height="80" rx="12" fill="${c}" stroke="#7a5216" stroke-width="6"/>
      <text x="0" y="4" text-anchor="middle" font-size="34" font-weight="900" fill="#33200a" font-family="Georgia, serif">${esc(it.word || "WARTEG")}</text>
      <text x="0" y="30" text-anchor="middle" font-size="18" font-weight="900" fill="#7a3a12" font-family="Trebuchet MS, sans-serif">${esc(it.sub || "BUKA 24 JAM")}</text>`;
  },
};

const WALL_TYPES = new Set(["lamp", "clock", "windowMoon", "menu", "poster", "sign", "fan", "banana"]);

// Deterministic per-object jitter: same in both pictures, so objects sit
// like real shelf clutter instead of a neat grid, without moving any
// difference. Wall anchors stay put.
function jitter(it) {
  if (WALL_TYPES.has(it.type)) return { dx: 0, dy: 0, rot: 0, k: 1 };
  let h = 0;
  for (const ch of String(it.id || it.type)) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return {
    dx: (h % 21) - 10,
    dy: ((h >> 3) % 13) - 6,
    rot: ((h >> 5) % 5) - 2,
    k: 1 + (((h >> 7) % 9) - 4) / 100,
  };
}

export function drawItem(it) {
  const painter = painters[it.type];
  if (!painter) return "";
  const flip = it.flip ? -1 : 1;
  const j = jitter(it);
  const s = (it.s || 1) * j.k;
  const shadow = WALL_TYPES.has(it.type) ? "" :
    `<ellipse cx="${it.x + j.dx}" cy="${it.y + j.dy + 52 * s}" rx="${56 * s}" ry="${10 * s}" fill="rgba(0,0,0,.28)"/>`;
  return `${shadow}<g transform="translate(${it.x + j.dx} ${it.y + j.dy}) rotate(${j.rot}) scale(${flip * s} ${s})">${painter(it)}</g>`;
}

export function drawBackground(scene) {
  const p = scene.palette;
  let tiles = "";
  for (let x = 0; x < 640; x += 160) {
    tiles += `<line x1="${x}" y1="0" x2="${x}" y2="392" stroke="rgba(255,255,255,.05)" stroke-width="3"/>`;
  }
  let dots = "";
  for (let x = 40; x < 640; x += 80) {
    for (let y = 52; y < 392; y += 68) {
      dots += `<circle cx="${x}" cy="${y}" r="3" fill="rgba(255,255,255,.05)"/>`;
    }
  }
  const shelfRows = (scene.shelves || []).map((y) =>
    `<rect x="24" y="${y + 18}" width="592" height="26" fill="rgba(0,0,0,.22)"/>
     <rect x="24" y="${y}" width="592" height="16" rx="6" fill="${p.wood}"/>
     <rect x="24" y="${y}" width="592" height="5" rx="2" fill="rgba(255,230,170,.35)"/>
     <path d="M 70 ${y + 16} l 26 30 l -26 0 Z M 544 ${y + 16} l 26 30 l -26 0 Z" fill="rgba(0,0,0,.4)"/>`).join("");
  // String lights sagging across the top wall: warm bulbs, same both sides.
  let bulbs = "";
  for (let i = 0; i <= 10; i++) {
    const x = 30 + i * 58, sag = Math.sin(i / 10 * Math.PI) * 26;
    bulbs += `<circle cx="${x}" cy="${44 + sag}" r="7" fill="#ffd76a" opacity=".9"/>
      <circle cx="${x}" cy="${44 + sag}" r="15" fill="rgba(255,214,106,.18)"/>`;
  }
  // Counter front paneling and floor planks running to a vanishing point.
  let slats = "";
  for (let x = 24; x < 640; x += 64) {
    slats += `<rect x="${x}" y="438" width="44" height="110" rx="8" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="5"/>
      <rect x="${x}" y="438" width="44" height="110" rx="8" fill="none" stroke="rgba(255,230,170,.1)" stroke-width="2"/>`;
  }
  let planks = "";
  for (let i = -4; i <= 4; i++) {
    planks += `<line x1="${320 + i * 46}" y1="426" x2="${320 + i * 118}" y2="560" stroke="rgba(0,0,0,.16)" stroke-width="4"/>`;
  }
  return `
    <defs>
      <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.wall}"/>
        <stop offset=".72" stop-color="${p.wall}"/>
        <stop offset="1" stop-color="rgba(0,0,0,.55)"/>
      </linearGradient>
      <radialGradient id="vig" cx=".5" cy=".42" r=".85">
        <stop offset=".62" stop-color="rgba(0,0,0,0)"/>
        <stop offset="1" stop-color="rgba(0,0,0,.38)"/>
      </radialGradient>
      <radialGradient id="glow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="rgba(255,214,106,.30)"/>
        <stop offset="1" stop-color="rgba(255,214,106,0)"/>
      </radialGradient>
    </defs>
    <rect width="640" height="560" fill="${p.wall}"/>
    <rect width="640" height="392" fill="url(#wallg)" opacity=".55"/>
    ${tiles}${dots}
    <rect x="18" y="34" width="604" height="340" rx="18" fill="none" stroke="rgba(255,240,200,.10)" stroke-width="6"/>
    <path d="M 30 38 Q 320 96 610 38" fill="none" stroke="rgba(20,12,6,.65)" stroke-width="4"/>
    ${bulbs}
    <ellipse cx="320" cy="150" rx="300" ry="190" fill="url(#glow)"/>
    <rect x="0" y="0" width="640" height="26" fill="${p.trim}"/>
    <rect x="0" y="26" width="640" height="7" fill="rgba(0,0,0,.35)"/>
    ${shelfRows}
    <rect x="0" y="392" width="640" height="34" fill="${p.counterTop}"/>
    <rect x="0" y="392" width="640" height="8" fill="rgba(255,255,255,.35)"/>
    <rect x="0" y="418" width="640" height="10" fill="rgba(0,0,0,.3)"/>
    <rect x="0" y="426" width="640" height="134" fill="${p.counter}"/>
    ${planks}${slats}
    <g opacity=".6">
      <path d="M 132 560 L 196 472 L 444 472 L 508 560 Z" fill="#7a3b2e"/>
      <path d="M 164 560 L 216 488 L 424 488 L 476 560 Z" fill="none" stroke="#d9a441" stroke-width="4"/>
      <path d="M 248 488 L 272 560 M 320 488 L 320 560 M 392 488 L 368 560" stroke="rgba(255,220,150,.45)" stroke-width="5"/>
    </g>
    <rect width="640" height="560" fill="url(#vig)"/>`;
}
