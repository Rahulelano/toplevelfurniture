import { createContext, useContext, useState } from "react";

// { open, turn }: "turn" goes up each time the Open all button is pressed, which overrides doors clicked one by one
export const Openings = createContext({ open: false, turn: 0 });

function useOpen() {
  const all = useContext(Openings), [own, setOwn] = useState(null);
  const open = own?.turn === all.turn ? own.open : all.open;
  return [open, () => setOwn({ turn: all.turn, open: !open })];
}

const CLOTH = ["#8a3b2a", "#3f5a5c", "#c79a4b", "#5b6b48", "#d8cbb8", "#42506b"];
const row = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
const shelf = (x, y, w) => <rect x={x} y={y} width={w} height="5" fill="#b99b78" />;
const folded = (x, base, w, seed = 0) => row(3, i => <rect key={i} x={x} y={base - 9 * (i + 1)} width={w - (i % 2) * 4} height="8" rx="3" fill={CLOTH[(i + seed) % 6]} />);

function Contents({ kind, x, y, w, h }) {
  const l = x + 10, iw = w - 20, mid = y + h * 0.5, floor = y + h - 6;
  if (kind === "clothes" && h > 250) {
    const low = y + h * 0.66;
    return <g>
      <rect x={l - 4} y={y + 30} width={iw + 8} height="4" fill="#8d9296" />
      {row(Math.floor(iw / 15), i => <g key={i}><path d={`M${l + 7 + i * 15} ${y + 32}v10`} stroke="#6b7073" strokeWidth="2" /><path d={`M${l + 1 + i * 15} ${y + 48}l6 -7l6 7v${h * 0.36 - ((i * 13) % 5) * 9}h-12z`} fill={CLOTH[i % 6]} /></g>)}
      {shelf(x + 4, low, w - 8)}{folded(l + 4, low + h * 0.16, iw * 0.42, 1)}{folded(l + iw * 0.54, low + h * 0.16, iw * 0.42, 3)}{shelf(x + 4, low + h * 0.16, w - 8)}{folded(l + 4, floor, iw * 0.8, 4)}
    </g>;
  }
  if (kind === "plates") return <g>
    {shelf(x + 3, mid, w - 6)}
    {row(Math.max(2, Math.floor(iw / 20)), i => <circle key={i} cx={l + 9 + i * 18} cy={mid - 13} r="12" fill="#f8f6f2" stroke="#b8c4c6" strokeWidth="2.5" />)}
    {row(Math.max(2, Math.floor(iw / 17)), i => <g key={i}><rect x={l + i * 17} y={floor - 26} width="13" height="26" rx="2" fill={CLOTH[(i + 2) % 6]} /><rect x={l + i * 17 + 1} y={floor - 30} width="11" height="5" fill="#6d5a4a" /></g>)}
  </g>;
  if (kind === "files") return <g>
    {row(Math.max(1, Math.round(h / 95)), s => { const base = y + ((s + 1) * h) / Math.max(1, Math.round(h / 95)) - 6; return <g key={s}>{row(Math.floor(iw / 12), i => <rect key={i} x={l + i * 12} y={base - 44 + ((i * 7) % 4) * 3} width="10" height={44 - ((i * 7) % 4) * 3} fill={CLOTH[(i + s) % 6]} />)}{shelf(x + 3, base, w - 6)}</g>; })}
  </g>;
  return <g>{folded(l + 2, floor, iw * 0.44, 2)}{folded(l + iw * 0.52, floor, iw * 0.44, 5)}</g>;
}

// side: the edge the handle is on. The hinge is on the other edge.
export function SwingDoor({ x, y, w, h, side = "r", inside = "clothes", children }) {
  const [open, flip] = useOpen();
  return (
    <g className="opens" onClick={flip}>
      <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} fill="#eadfce" /><rect x={x + 2} y={y + 2} width={w - 4} height="9" fill="#000" opacity=".16" />
      <Contents kind={inside} x={x} y={y} w={w} h={h} />
      <g className={`leaf ${side === "l" ? "hinge-r" : "hinge-l"} ${open ? "open" : ""}`}>{children}<rect className="shade" x={x + 2} y={y + 2} width={w - 4} height={h - 4} fill="#1d120b" /></g>
    </g>
  );
}

export function PullDrawer({ x, y, w, h, children }) {
  const [open, flip] = useOpen();
  return (
    <g className="opens" onClick={flip}>
      <rect x={x + 5} y={y + 3} width={w - 10} height={h - 6} fill="#4a382b" />
      {row(Math.max(2, Math.floor((w - 24) / 22)), i => <rect key={i} x={x + 12 + i * 22} y={y + 6} width="18" height={h - 14} rx="3" fill={CLOTH[i % 6]} />)}
      <g className={open ? "front open" : "front"} style={{ "--pull": `${Math.min(h * 0.42, 26)}px` }}>{children}</g>
    </g>
  );
}
