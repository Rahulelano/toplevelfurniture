// Drawing parts used by every design. The picture is 720 x 640 and the floor is at y = 556.
import { PullDrawer, SwingDoor } from "./Opening.jsx";

const FLOOR = 556, METAL = "#8d9296", GLASS = "#cfe0e4";

const each = (n, draw) => Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
const centre = width => 360 - width / 2;

const wood = (f, x, y, w, h) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={f.colour} />
    {f.grain && <rect x={x} y={y} width={w} height={h} filter="url(#grain)" opacity=".5" style={{ mixBlendMode: "multiply" }} />}
    <path d={`M${x + 0.5} ${y + h}V${y + 0.5}H${x + w}`} fill="none" stroke="#fff" strokeOpacity=".28" />
  </g>
);
const carcass = (x, y, w, h) => <rect x={x} y={y} width={w} height={h} fill="#241a14" />;
// side: which edge the handle sits on. extra: anything fixed to the door, such as a mirror
const door = (f, x, y, w, h, side = "r", inside = "clothes", extra = null) => {
  const long = Math.min(68, h * 0.4);
  return <SwingDoor x={x} y={y} w={w} h={h} side={side} inside={inside}>{wood(f, x + 2, y + 2, w - 4, h - 4)}{extra}<rect x={side === "l" ? x + 10 : x + w - 15} y={y + h / 2 - long / 2} width="5" height={long} rx="2" fill={f.handle} /></SwingDoor>;
};
const pair = (f, x, y, w, h, inside) => <g>{door(f, x, y, w / 2, h, "r", inside)}{door(f, x + w / 2, y, w / 2, h, "l", inside)}</g>;
const drawer = (f, x, y, w, h) => {
  const long = Math.min(64, w * 0.4);
  return <PullDrawer x={x} y={y} w={w} h={h}>{wood(f, x + 2, y + 2, w - 4, h - 4)}<rect x={x + w / 2 - long / 2} y={y + Math.min(h / 2 - 2, 14)} width={long} height="5" rx="2" fill={f.handle} /></PullDrawer>;
};
// Drawn from the bottom up, so an open drawer sits in front of the one below
const drawers = (f, n, x, y, w, h) => <g>{carcass(x, y, w, h)}{each(n, i => drawer(f, x, y + ((n - 1 - i) * h) / n, w, h / n))}</g>;
const SPINES = ["#8a3b2a", "#3f5a5c", "#c79a4b", "#5b6b48", "#ddd3c3", "#42506b"];
const books = (x, base, w, tall = 44) => each(Math.floor(w / 11), i => <rect x={x + i * 11} y={base - tall + ((i * 7) % 5) * 3} width="9" height={tall - ((i * 7) % 5) * 3} fill={SPINES[i % 6]} />);
const openShelves = (f, x, y, w, h, n) => (
  <g>{carcass(x, y, w, h)}<rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} fill="#f0ebe4" />
    {each(n, i => { const base = y + ((i + 1) * h) / n - 6; return <g>{books(x + 14, base, (w - 24) * (i % 2 ? 0.55 : 0.8), Math.min(44, h / n - 20))}{wood(f, x, base, w, 7)}</g>; })}
    {wood(f, x, y, 7, h)}{wood(f, x + w - 7, y, 7, h)}{wood(f, x, y, w, 7)}</g>
);
const leg = (x, y, w = 10) => <rect x={x} y={y} width={w} height={FLOOR - y} fill="#3a3f42" />;
const monitor = (x, base, w = 78) => <g><rect x={x - 5} y={base - 16} width="10" height="16" fill="#4a4f52" /><rect x={x - 18} y={base - 3} width="36" height="3" fill="#4a4f52" /><rect x={x - w / 2} y={base - 62} width={w} height="48" rx="3" fill="#1f2426" /></g>;

function wardrobe(f, o) {
  const w = 116, x = centre(w * o.doors), top = o.loft ? 172 : 92, mirrorAt = Math.floor((o.doors - 1) / 2);
  return <g>{carcass(x - 6, 86, w * o.doors + 12, FLOOR - 86)}
    {each(o.doors, i => <g>
      {o.loft && door(f, x + i * w, 92, w, 80, i % 2 ? "l" : "r", "boxes")}
      {door(f, x + i * w, top, w, 544 - top, i % 2 ? "l" : "r", "clothes", o.mirror && i === mirrorAt && <g><rect x={x + i * w + 20} y={top + 20} width={w - 48} height={504 - top} fill={GLASS} /><path d={`M${x + i * w + 26} ${top + 130}l44 -70M${x + i * w + 26} ${top + 170}l60 -96`} stroke="#fff" strokeWidth="4" opacity=".7" /></g>)}
    </g>)}</g>;
}

function kitchen(f, o) {
  const w = 126, W = w * o.units, x = centre(W), mid = Math.floor(o.units / 2);
  const top = { black: "#25282a", white: "#f7f5f1", brown: "#6e4a35" }[o.counter];
  return <g>
    <rect x={x} y="222" width={W} height="150" fill="#eae5dd" />
    <path d={Array.from({ length: 4 }, (_, i) => `M${x} ${252 + i * 30}h${W}`).join("") + Array.from({ length: W / 42 - 1 }, (_, i) => `M${x + (i + 1) * 42} 222v150`).join("")} stroke="#d3cbc0" />
    {o.overhead && each(o.units, i => (o.chimney && i === mid ? null : <g>{carcass(x + i * w, 104, w, 122)}{pair(f, x + i * w, 104, w, 122, "plates")}</g>))}
    {o.chimney && <g><rect x={x + mid * w + 45} y="104" width="36" height="92" fill="#a9aeb1" /><path d={`M${x + mid * w + 42} 190h42l34 38h-110z`} fill="#8f9598" /><rect x={x + mid * w + 8} y="228" width="110" height="9" fill="#5b6164" /></g>}
    {carcass(x, 386, W, FLOOR - 386)}
    {each(o.units, i => (i % 2 ? drawers(f, 3, x + i * w, 386, w, 154) : pair(f, x + i * w, 386, w, 154, "plates")))}
    <rect x={x - 8} y="370" width={W + 16} height="16" fill={top} stroke="#00000022" />
    <rect x={x + mid * w + 18} y="364" width="90" height="6" fill="#111" /><path d={`M${x + mid * w + 30} 361h24M${x + mid * w + 72} 361h24`} stroke="#555" strokeWidth="5" />
    <path d={`M${x + 50} 370v-34q0 -14 14 -14t14 14v6`} fill="none" stroke={METAL} strokeWidth="6" />
  </g>;
}

function bed(f, o) {
  const W = { single: 260, queen: 400, king: 510 }[o.size], x = centre(W), pillows = o.size === "single" ? 1 : 2, pw = W / pillows - 40;
  return <g>
    {wood(f, x - 16, 230, W + 32, 250)}
    {o.head === "panel" && each(pillows + 1, i => { const w = (W - 10) / (pillows + 1); return <rect x={x + 8 + i * w} y="250" width={w - 12} height="140" fill="none" stroke="#00000055" strokeWidth="3" />; })}
    {o.head === "cushion" && <g><rect x={x} y="246" width={W} height="160" rx="10" fill="#d8cbbb" />{each(Math.round(W / 65) - 1, i => <path d={`M${x + (i + 1) * (W / Math.round(W / 65))} 250v150`} stroke="#b9a893" strokeWidth="3" />)}</g>}
    {each(pillows, i => <rect x={x + 20 + (i * W) / pillows} y="370" width={pw} height="58" rx="18" fill="#fff" stroke="#ddd6cd" />)}
    <rect x={x - 4} y="414" width={W + 8} height="66" rx="12" fill="#f4f0ea" /><path d={`M${x - 6} 438h${W + 12}v44h-${W + 12}z`} fill="#6f7f68" /><path d={`M${x - 6} 438h${W + 12}v9h-${W + 12}z`} fill="#8b9a83" />
    {leg(x - 8, 536, 20)}{leg(x + W - 12, 536, 20)}
    {o.storage ? <g>{carcass(x - 14, 478, W + 28, 64)}{each(2, i => drawer(f, x - 14 + (i * (W + 28)) / 2, 478, (W + 28) / 2, 64))}</g> : wood(f, x - 14, 478, W + 28, 64)}
  </g>;
}

function living(f, o) {
  const W = { small: 300, medium: 370, large: 440 }[o.size], x = centre(W), n = { small: 2, medium: 3, large: 4 }[o.size], tw = W * 0.7;
  return <g>
    {o.panel && each(3, i => wood(f, x + (i * W) / 3, 112, W / 3, 350))}
    {o.shelves && <g>{openShelves(f, x - 100, 112, 94, FLOOR - 112, 5)}{openShelves(f, x + W + 6, 112, 94, FLOOR - 112, 5)}</g>}
    <rect x={360 - tw / 2} y={300 - tw * 0.29} width={tw} height={tw * 0.57} rx="4" fill="#15191b" /><path d={`M${360 - tw / 2 + 12} ${300 + tw * 0.2}l${tw * 0.4} -${tw * 0.42}h${tw * 0.18}l-${tw * 0.42} ${tw * 0.44}z`} fill="#fff" opacity=".06" />
    {carcass(x, 458, W, FLOOR - 458)}
    {each(n, i => drawer(f, x + (i * W) / n, 458, W / n, 86))}
  </g>;
}

function pooja(f, o) {
  const x = 210, W = 300;
  const niche = o.shape === "arch" ? "M250 420V262Q250 158 360 142Q470 158 470 262V420z" : "M250 420V150H470V420z";
  return <g>
    {o.doors && [104, 514].map((dx, k) => <g key={k}>{wood(f, dx, 100, 102, 320)}<rect x={dx + 12} y="112" width="78" height="296" fill="#fbeccb" /><path d={Array.from({ length: 11 }, (_, i) => `M${dx + 12} ${112 + i * 26.9}l78 26.9M${dx + 90} ${112 + i * 26.9}l-78 26.9`).join("")} stroke={f.colour} strokeWidth="6" /><rect x={dx + 12} y="112" width="78" height="296" fill="none" stroke={f.colour} strokeWidth="6" /></g>)}
    {wood(f, x, 92, W, 330)}{wood(f, x - 12, 80, W + 24, 16)}
    <path d={niche} fill="#fdf1d4" stroke="#00000044" strokeWidth="3" /><circle cx="360" cy="270" r="74" fill="#fff" opacity=".65" />
    <path d="M300 420v-18h120v18z" fill="#e9dfd0" /><path d="M334 380q26 22 52 0l-8 18h-36z" fill="#b5822f" /><path d="M360 380q-9 -14 0 -30q9 16 0 30z" fill="#f08a24" />
    {[282, 438].map(b => <g key={b}><path d={`M${b} ${o.shape === "arch" ? 200 : 150}V232`} stroke="#b5822f" strokeWidth="2" /><path d={`M${b - 10} 250q2 -20 10 -20t10 20z`} fill="#b5822f" /></g>)}
    {carcass(x, 420, W, FLOOR - 420)}
    {pair(f, x, 466, W, 80, "boxes")}{each(o.drawers, i => drawer(f, x + (i * W) / o.drawers, 420, W / o.drawers, 46))}
  </g>;
}

function study(f, o) {
  const x = 120, W = 480, left = o.side === "left";
  return <g>
    {o.top === "open" && openShelves(f, x, 116, W, 150, 2)}
    {o.top === "closed" && <g>{carcass(x, 116, W, 130)}{each(2, i => pair(f, x + (i * W) / 2, 116, W / 2, 130, "files"))}</g>}
    {drawers(f, 3, left ? x + 8 : x + W - 138, 416, 130, FLOOR - 416)}
    {wood(f, left ? x + W - 24 : x + 8, 416, 16, FLOOR - 416)}
    {wood(f, x, 400, W, 16)}
    {monitor(360, 400, 96)}
    <path d={left ? "M520 400h44M542 400v-50l-28 -26" : "M156 400h44M178 400v-50l28 -26"} fill="none" stroke="#3a3f42" strokeWidth="5" /><path d={left ? "M496 330l26 -24l10 18z" : "M224 330l-26 -24l-10 18z"} fill="#c08a3a" />
  </g>;
}

function office(f, o) {
  if (o.style === "workstation") {
    const w = 152, x = centre(w * o.seats);
    return <g>{each(o.seats, i => <g>
      <rect x={x + i * w + 3} y="290" width={w - 6} height="112" fill="#8fa3a5" stroke="#dfe3e4" strokeWidth="5" />
      {monitor(x + i * w + 62, 400)}{drawers(f, 3, x + i * w + w - 56, 416, 50, FLOOR - 416)}{wood(f, x + i * w, 416, 8, FLOOR - 416)}{wood(f, x + i * w, 400, w, 16)}
    </g>)}{wood(f, x + w * o.seats - 6, 400, 8, FLOOR - 400)}</g>;
  }
  if (o.style === "conference") {
    const n = o.people / 2, W = 220 + n * 60, x = centre(W);
    return <g>{each(n, i => { const cx = x + ((i + 0.5) * W) / n; return <g><rect x={cx - 23} y="310" width="46" height="84" rx="12" fill="#2d3336" /><rect x={cx - 16} y="318" width="32" height="62" rx="8" fill="#454d51" /></g>; })}
      {wood(f, x + 50, 416, 60, FLOOR - 416)}{wood(f, x + W - 110, 416, 60, FLOOR - 416)}{wood(f, x + 110, 416, W - 220, 70)}{wood(f, x, 394, W, 24)}</g>;
  }
  if (o.style === "reception") {
    return <g>{monitor(300, 320)}{wood(f, 120, 330, 480, FLOOR - 330)}
      {o.front === "panel" && each(6, i => <rect x={132 + i * 77} y="366" width="70" height="160" fill="none" stroke="#00000055" strokeWidth="3" />)}
      {o.front === "light" && <g><rect x="120" y="420" width="480" height="40" fill="#fff4d6" /><rect x="120" y="436" width="480" height="8" fill="#ffd777" /></g>}
      <rect x="108" y="314" width="504" height="18" fill="#f5f2ed" stroke="#d6cfc6" /><rect x="120" y="546" width="480" height="10" fill="#241a14" /></g>;
  }
  const both = o.drawers === "both";
  return <g>{wood(f, 130, 414, 460, 92)}
    {o.drawers !== "right" ? drawers(f, 3, 124, 414, 116, FLOOR - 414) : wood(f, 124, 414, 18, FLOOR - 414)}
    {both || o.drawers === "right" ? drawers(f, 3, 480, 414, 116, FLOOR - 414) : wood(f, 578, 414, 18, FLOOR - 414)}
    {wood(f, 104, 394, 512, 20)}{monitor(360, 394, 104)}</g>;
}

function school(f, o) {
  if (o.style === "bookcase") {
    const w = 130, W = w * o.doors, x = centre(W);
    return <g>{carcass(x - 6, 110, W + 12, FLOOR - 110)}{each(o.doors, i => { const dx = x + i * w; return <g>
      <SwingDoor x={dx} y={114} w={w} h={432} side={i % 2 ? "l" : "r"} inside="files">
        {wood(f, dx + 2, 116, w - 4, 428)}<rect x={dx + 18} y="132" width={w - 36} height="396" fill="#e9eef0" />
        {each(4, s => <g>{books(dx + 24, 226 + s * 99, w - 48, 62)}<rect x={dx + 18} y={226 + s * 99} width={w - 36} height="5" fill="#6d5a4a" /></g>)}
        <path d={`M${dx + 30} 260l54 -90M${dx + 30} 300l64 -108`} stroke="#fff" strokeWidth="5" opacity=".45" /><rect x={i % 2 ? dx + 7 : dx + w - 12} y="300" width="5" height="60" rx="2" fill={f.handle} />
      </SwingDoor></g>; })}</g>;
  }
  if (o.style === "kids") {
    const chair = (x, c) => <g key={x}><rect x={x} y="380" width="64" height="66" rx="12" fill={c} /><rect x={x - 4} y="452" width="72" height="14" rx="6" fill={c} /><path d={`M${x + 4} 466l-8 90M${x + 60} 466l8 90`} stroke={c} strokeWidth="9" /></g>;
    return <g>{chair(264, "#2f7dc4")}{chair(392, "#d9402f")}{leg(236, 446)}{leg(474, 446)}{chair(108, "#e3a52a")}{chair(548, "#3f9b57")}<ellipse cx="360" cy="444" rx="180" ry="22" fill="#241a14" /><ellipse cx="360" cy="437" rx="180" ry="22" fill={f.colour} /><ellipse cx="360" cy="437" rx="168" ry="17" fill="#fff" opacity=".18" /></g>;
  }
  const W = 170 * o.seats, x = centre(W);
  return <g>{leg(x + 18, 400)}{leg(x + W - 28, 400)}<path d={`M${x + 22} 520h${W - 44}`} stroke="#3a3f42" strokeWidth="8" />
    {o.back && <g>{wood(f, x + 6, 300, W - 12, 34)}{leg(x + 40, 334, 8)}{leg(x + W - 48, 334, 8)}</g>}
    {wood(f, x + 14, 412, W - 28, 60)}{wood(f, x, 392, W, 18)}{wood(f, x + 10, 492, W - 20, 16)}
    {each(o.seats, i => <g><rect x={x + i * 170 + 58} y="384" width="54" height="8" fill={SPINES[i]} /><rect x={x + i * 170 + 62} y="378" width="46" height="6" fill="#fff" /></g>)}</g>;
}

function chair(f, o) {
  const base = o.base === "chrome" ? "#aab0b4" : "#2b2f31";
  return <g>
    <path d="M360 440v64M360 500l-104 36M360 500l104 36M360 500l-46 44M360 500l46 44" fill="none" stroke={base} strokeWidth="13" strokeLinecap="round" />
    {[256, 314, 406, 464].map((x, i) => <circle key={x} cx={x} cy={i % 3 ? 548 : 541} r="10" fill="#1e2122" />)}
    {o.head && <g><path d="M340 160v-30M380 160v-30" stroke="#2b2f31" strokeWidth="8" /><rect x="304" y="82" width="112" height="56" rx="20" fill={f.colour} /></g>}
    <rect x="348" y="330" width="24" height="70" fill="#2b2f31" />
    <rect x="276" y="152" width="168" height="204" rx="34" fill={f.colour} />
    {o.back === "mesh" ? <g><path d={Array.from({ length: 13 }, (_, i) => `M292 ${174 + i * 13}h136`).join("") + Array.from({ length: 11 }, (_, i) => `M${294 + i * 13} 172v164`).join("")} stroke="#fff" strokeOpacity=".28" strokeWidth="1.500" /><rect x="282" y="158" width="156" height="192" rx="29" fill="none" stroke="#1e2122" strokeWidth="11" /></g>
      : <path d="M296 214q64 18 128 0M296 268q64 18 128 0M296 318q64 14 128 0" fill="none" stroke="#000" strokeOpacity=".32" strokeWidth="4" />}
    {o.arms && <path d="M262 420v-82M458 420v-82M236 334h44M440 334h44" fill="none" stroke="#2b2f31" strokeWidth="14" strokeLinecap="round" />}
    <rect x="250" y="388" width="220" height="56" rx="26" fill={f.colour} /><path d="M268 400q92 -12 184 0" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="5" />
  </g>;
}

function steel(f, o) {
  const vents = (x, y) => <path d={`M${x} ${y}h34M${x} ${y + 9}h34M${x} ${y + 18}h34`} stroke="#00000066" strokeWidth="3" />;
  const lock = (x, y) => <g><circle cx={x} cy={y} r="6" fill="#d5dadc" /><circle cx={x} cy={y} r="2" fill="#333" /></g>;
  if (o.style === "locker") {
    const w = 126, h = 150, x = centre(w * o.columns);
    return <g>{carcass(x - 5, 90, w * o.columns + 10, FLOOR - 90)}{each(o.columns * 3, i => { const dx = x + (i % o.columns) * w, dy = 95 + Math.floor(i / o.columns) * h; return <SwingDoor x={dx} y={dy} w={w} h={h} inside="boxes">{wood(f, dx + 3, dy + 3, w - 6, h - 6)}{vents(dx + w / 2 - 17, dy + 22)}{lock(dx + w - 22, dy + 84)}</SwingDoor>; })}</g>;
  }
  const W = 300, x = centre(W);
  if (o.style === "cabinet") {
    return <g>{carcass(x - 5, 96, W + 10, FLOOR - 96)}{each(2, i => { const dx = x + (i * W) / 2; return <g><SwingDoor x={dx} y={99} w={W / 2} h={258} side={i ? "l" : "r"} inside="files">{wood(f, dx + 2, 101, W / 2 - 4, 254)}<rect x={dx + 16} y="116" width={W / 2 - 32} height="224" fill={GLASS} />{each(3, s => <g>{books(dx + 22, 186 + s * 74, W / 2 - 44, 50)}<rect x={dx + 16} y={186 + s * 74} width={W / 2 - 32} height="4" fill="#7b858a" /></g>)}<path d={`M${dx + 28} 260l60 -110`} stroke="#fff" strokeWidth="6" opacity=".5" /></SwingDoor>{door(f, dx, 358, W / 2, 190, i ? "l" : "r", "files", i === 1 && lock(dx + 28, 400))}</g>; })}</g>;
  }
  return <g>{carcass(x - 5, 80, W + 10, FLOOR - 80)}{door(f, x, 85, W / 2, 463, "r", "clothes", o.mirror && <rect x={x + 26} y="130" width={W / 2 - 62} height="300" fill={GLASS} stroke="#ffffff88" strokeWidth="3" />)}{door(f, x + W / 2, 85, W / 2, 463, "l", "clothes", <g>{vents(x + W - 92, 112)}{lock(x + W / 2 + 32, 370)}</g>)}</g>;
}

export const DRAW = { kitchen, wardrobe, bed, living, pooja, study, office, school, chair, steel };

// Whether the chosen design has a door or drawer to open
export const opens = (id, o) => ({ chair: false, bed: o.storage, school: o.style === "bookcase", office: ["desk", "workstation"].includes(o.style) })[id] ?? true;
