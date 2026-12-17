// Game-style HUD on top of the 3D scene: a "studying now" leaderboard and join toasts.
import { backOut, easeIn, prog } from "../ledger3d/anim";
import { SANS } from "../ledger3d/screens";

const PLAYERS = [
  { name: "Sarah", sec: "FAR", base: 2 * 3600 + 41 * 60, color: "#8a5fd0" },
  { name: "Jordan", sec: "AUD", base: 1 * 3600 + 12 * 60, color: "#e0457b" },
  { name: "Priya", sec: "REG", base: 52 * 60, color: "#2a9d8f" },
];
const clock = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export const GameHud: React.FC<{ t: number; from: number; until: number; W: number; H: number; top?: number }> = ({ t, from, until, W, H, top = 0.06 }) => {
  if (t < from || t > until + 0.3) return null;
  const out = easeIn(prog(t, until - 0.15, 0.3));
  const k = backOut(prog(t, from, 0.4), 2);
  return (
    <>
      {/* leaderboard */}
      <div style={{ position: "absolute", right: W * 0.04, top: H * top, width: W * 0.4, transform: `scale(${k * (1 - out * 0.3)})`, transformOrigin: "100% 0", opacity: 1 - out, fontFamily: SANS }}>
        <div style={{ background: "rgba(14,10,40,.82)", border: "4px solid #fff", borderRadius: 18, padding: "14px 16px", boxShadow: "0 8px 0 rgba(0,0,0,.35)" }}>
          <div style={{ color: "#37e07a", fontWeight: 900, fontSize: W * 0.03, letterSpacing: "0.08em", marginBottom: 8 }}>STUDYING NOW</div>
          {PLAYERS.map((p) => (
            <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
              <div style={{ width: W * 0.055, height: W * 0.055, background: p.color, border: "3px solid #fff", borderRadius: 8, color: "#fff", fontWeight: 900, fontSize: W * 0.03, display: "flex", alignItems: "center", justifyContent: "center" }}>{p.name[0]}</div>
              <div style={{ flex: 1, color: "#fff", fontWeight: 800, fontSize: W * 0.032 }}>{p.name}<span style={{ opacity: 0.6, fontWeight: 700, fontSize: W * 0.024, marginLeft: 8 }}>{p.sec}</span></div>
              <div style={{ color: "#ffe14d", fontWeight: 900, fontSize: W * 0.03, fontVariantNumeric: "tabular-nums" }}>{clock(p.base + (t - from))}</div>
            </div>
          ))}
        </div>
      </div>
      {/* join toasts */}
      {PLAYERS.map((p, i) => {
        const a = from + 0.35 + i * 0.45, kk = backOut(prog(t, a, 0.3), 2), o2 = easeIn(prog(t, a + 1.6, 0.3));
        if (t < a || o2 >= 1) return null;
        return (
          <div key={p.name} style={{ position: "absolute", left: W * 0.04, top: H * top + i * (W * 0.1), transform: `translateX(${(1 - kk) * -W * 0.4}px)`, opacity: 1 - o2, fontFamily: SANS, background: "rgba(14,10,40,.82)", border: "4px solid #fff", borderRadius: 16, padding: "10px 18px", color: "#fff", fontWeight: 900, fontSize: W * 0.03, boxShadow: "0 6px 0 rgba(0,0,0,.35)" }}>
            <span style={{ color: p.color === "#8a5fd0" ? "#c9a8ff" : p.color === "#e0457b" ? "#ff9dbf" : "#7ff0dc" }}>{p.name}</span> joined the study room
          </div>
        );
      })}
    </>
  );
};
