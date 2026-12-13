// Flat vector art for the island ad: sky, sea, island, palm, desk, the castaway, a coconut,
// a seagull, a shark fin, a phone washed ashore, rafts of students and a 2D Ledger book.
import { useLayoutEffect, useRef } from "react";
import { backOut, clamp, easeInOut, easeOut, lerp, noise, prog } from "../ledger3d/anim";
import { SANS, SERIF } from "../ledger3d/screens";

export const C = {
  skyTop: "#6fd0ff", skyLow: "#fff1b8", sea0: "#38cfdc", sea1: "#0e86b4", sand: "#f4d48f", sandD: "#e2b968",
  wood: "#b9854e", woodD: "#8f6234", palm: "#2fa36b", palmD: "#1f7a4d", skin: "#e9b88a", skinD: "#c98f63",
  hair: "#3a2416", beard: "#5a3b25", shirt: "#3f9a9a", ink: "#2a1407", orange: "#e2551c", cream: "#fff6e6",
};

const W = 1080;

/* ------------------------------ sky + sea ------------------------------ */

export const Backdrop: React.FC<{ t: number; sunset: number }> = ({ t, sunset }) => {
  const mix = (a: string, b: string) => (sunset < 0.5 ? a : b);
  const cloud = (x: number, y: number, s: number, sp: number) => {
    const cx = ((x + t * sp) % 2000) - 400;
    return (
      <g key={x} transform={`translate(${cx} ${y}) scale(${s})`} opacity={0.95 - sunset * 0.35}>
        <ellipse cx="0" cy="0" rx="120" ry="42" fill={mix("#fff", "#ffd7c2")} />
        <ellipse cx="-70" cy="10" rx="70" ry="34" fill={mix("#fff", "#ffd7c2")} />
        <ellipse cx="80" cy="8" rx="80" ry="36" fill={mix("#fff", "#ffd7c2")} />
        <ellipse cx="10" cy="-30" rx="70" ry="40" fill={mix("#fff", "#ffd7c2")} />
      </g>
    );
  };
  const waves = Array.from({ length: 11 }, (_, i) => {
    const y = 930 + i * 95;
    const amp = 8 + i * 1.6, ph = t * (0.9 + i * 0.07) + i * 1.7;
    let d = `M -300 ${y}`;
    for (let x = -300; x <= 1500; x += 50) d += ` L ${x} ${y + Math.sin(x / 90 + ph) * amp}`;
    return <path key={i} d={d} fill="none" stroke="#fff" strokeOpacity={0.16 + (i % 3) * 0.05} strokeWidth={5 + i * 0.5} strokeLinecap="round" />;
  });
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sunset ? `rgb(${lerp(111, 255, sunset)},${lerp(208, 140, sunset)},${lerp(255, 96, sunset)})` : C.skyTop} />
          <stop offset="1" stopColor={sunset ? `rgb(255,${lerp(241, 196, sunset)},${lerp(184, 120, sunset)})` : C.skyLow} />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sunset ? "#ff9a72" : C.sea0} />
          <stop offset="1" stopColor={sunset ? "#6a3f8f" : C.sea1} />
        </linearGradient>
        <radialGradient id="sunglow"><stop offset="0" stopColor="#fff6c0" stopOpacity="0.95" /><stop offset="1" stopColor="#ffe28a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-1600" y="-1200" width="4300" height="2160" fill="url(#sky)" />
      <rect x="-1600" y="900" width="4300" height="2400" fill="url(#sea)" />
      {/* sun */}
      <g transform={`translate(${lerp(210, 560, sunset)} ${lerp(300, 820, sunset)})`}>
        <circle r="330" fill="url(#sunglow)" />
        <g transform={`rotate(${t * 6})`}>
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x="-7" y="-196" width="14" height="52" rx="7" fill="#ffd84a" opacity="0.85" transform={`rotate(${(i * 360) / 14})`} />)}
        </g>
        <circle r="118" fill={sunset ? "#ff9a3d" : "#ffd84a"} />
      </g>
      {cloud(120, 360, 1.15, 12)}{cloud(760, 220, 0.8, 8)}{cloud(1250, 520, 1.0, 10)}
      {waves}
    </g>
  );
};

/* ------------------------------ island ------------------------------ */

export const Island: React.FC<{ t: number }> = ({ t }) => {
  const foam = 1 + Math.sin(t * 1.6) * 0.012;
  return (
    <g>
      <ellipse cx="540" cy="1300" rx={520 * foam} ry={150 * foam} fill="#fff" opacity="0.5" />
      <ellipse cx="540" cy="1290" rx="470" ry="132" fill={C.sandD} />
      <ellipse cx="540" cy="1272" rx="460" ry="124" fill={C.sand} />
      {[[300, 1330, 6], [420, 1352, 5], [700, 1338, 7], [860, 1310, 4], [600, 1250, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={C.sandD} opacity="0.7" />)}
      <ellipse cx="180" cy="1330" rx="40" ry="20" fill="#9aa5ad" /><ellipse cx="170" cy="1318" rx="28" ry="14" fill="#b5bec6" />
    </g>
  );
};

export const Palm: React.FC<{ t: number }> = ({ t }) => {
  const sway = Math.sin(t * 1.3) * 2.2;
  const frond = (a: number, len: number, flip = 1) => (
    <g transform={`rotate(${a + sway * flip})`}>
      <path d={`M 0 0 Q ${len * 0.5} -${len * 0.34} ${len} ${len * 0.18} Q ${len * 0.5} -${len * 0.08} 0 14 Z`} fill={C.palm} />
      <path d={`M 0 0 Q ${len * 0.5} -${len * 0.2} ${len * 0.96} ${len * 0.14}`} stroke={C.palmD} strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform="translate(900 1260)">
      <path d="M -26 0 Q -20 -240 -90 -470 L -60 -480 Q 14 -250 28 0 Z" fill="#a56a3a" />
      {[...Array(9)].map((_, i) => <path key={i} d={`M ${-30 + i * -6} ${-30 - i * 52} q 30 -8 58 0`} stroke="#7b4c26" strokeWidth="5" fill="none" opacity="0.55" />)}
      <g transform={`translate(-76 -480) rotate(${sway * 0.6})`}>
        {frond(-155, 250, -1)}{frond(-120, 270)}{frond(-80, 250, -1)}{frond(-35, 250)}{frond(10, 240, -1)}{frond(-195, 220)}
        <circle cx="-8" cy="22" r="22" fill="#6b4a2d" /><circle cx="26" cy="30" r="22" fill="#6b4a2d" /><circle cx="-30" cy="38" r="20" fill="#5a3d24" />
      </g>
    </g>
  );
};

/* ------------------------------ props ------------------------------ */

export const Desk: React.FC<{ topple: number; t: number; cardsGone: boolean }> = ({ topple, t, cardsGone }) => {
  const books: [string, string, number, number][] = [["FAR", "#c2410c", 238, 40], ["AUD", "#3f4bb5", 214, 36], ["REG", "#0f766e", 226, 38], ["BAR", "#a14605", 204, 34]];
  let y = 0;
  return (
    <g>
      {/* crate */}
      <rect x="-210" y="0" width="460" height="150" rx="10" fill={C.wood} />
      {[0, 50, 100].map((yy) => <rect key={yy} x="-210" y={yy} width="460" height="4" fill={C.woodD} opacity="0.55" />)}
      <rect x="-210" y="0" width="460" height="22" rx="10" fill="#d09b60" />
      <rect x="-190" y="150" width="30" height="92" fill={C.woodD} /><rect x="206" y="150" width="30" height="92" fill={C.woodD} />
      {/* notebook with scribbles */}
      <g transform="translate(-30 -4)"><rect x="-110" y="-16" width="220" height="22" rx="4" fill="#fffdf6" />
        {[...Array(5)].map((_, i) => <path key={i} d={`M ${-98 + i * 40} -8 q 12 -8 24 0 t 18 0`} stroke="#3b3b6d" strokeWidth="3" fill="none" />)}
      </g>
      {/* flashcards */}
      {!cardsGone && (
        <g transform="translate(120 -14)">
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-50 + i * 4} y={-14 - i * 5} width="100" height="62" rx="6" fill="#fffdf6" stroke="#e6dcc3" strokeWidth="3" transform={`rotate(${(i - 1.5) * 3})`} />)}
        </g>
      )}
      {/* textbook stack (topples at the slam) */}
      <g transform={`translate(-300 0) rotate(${easeOut(topple) * -34} 40 0) translate(${topple * -60} ${topple * 50})`}>
        {books.map(([lbl, col, w, h], i) => {
          const g = (
            <g key={lbl} transform={`translate(${(i % 2 ? 8 : -6) + (i === 2 ? 5 : 0)} ${-(y += h)})`}>
              <rect x={-w / 2 + 40} y="0" width={w} height={h} rx="5" fill={col} />
              <rect x={-w / 2 + 40} y={h * 0.3} width={w} height="3" fill="#fff" opacity="0.5" /><rect x={-w / 2 + 40} y={h * 0.62} width={w} height="3" fill="#fff" opacity="0.5" />
              <text x="40" y={h * 0.58} textAnchor="middle" fontFamily={SANS} fontWeight="900" fontSize="22" fill="#fff" letterSpacing="3">{lbl}</text>
            </g>
          );
          return g;
        })}
      </g>
    </g>
  );
};

/* ------------------------------ castaway ------------------------------ */

export type CastawayPose = {
  mouth?: number; brow?: number; look?: [number, number]; blink?: number; wide?: number; tired?: number;
  armL?: number; armR?: number; shake?: number; sweat?: number; tears?: number; smile?: number;
};

export const Castaway: React.FC<CastawayPose & { t: number }> = ({
  t, mouth = 0, brow = 0, look = [0, 0], blink = 0, wide = 0, tired = 1, armL = 0, armR = 0, shake = 0, sweat = 0, tears = 0, smile = 0,
}) => {
  const sx = shake ? Math.sin(t * 90) * 5 * shake : 0, sy = shake ? Math.cos(t * 73) * 4 * shake : 0;
  const bob = Math.sin(t * 2.2) * 2.5;
  const eyeR = 27 + wide * 8, lid = clamp(blink + tired * 0.28);
  const mh = 6 + mouth * 40;
  return (
    <g transform={`translate(${sx} ${sy + bob})`}>
      {/* torso: ragged teal shirt */}
      <path d="M -112 0 L -104 -150 Q -100 -214 -40 -226 L 40 -226 Q 100 -214 104 -150 L 112 0 L 96 8 L 80 -6 L 60 8 L 40 -4 L 20 8 L 0 -6 L -22 8 L -44 -4 L -64 8 L -84 -6 L -96 8 Z" fill={C.shirt} />
      <path d="M -40 -226 Q 0 -190 40 -226 L 28 -232 L -28 -232 Z" fill="#2f7d7d" />
      <rect x="-14" y="-262" width="28" height="42" rx="10" fill={C.skinD} />
      {/* arms */}
      <g transform={`translate(-104 -176) rotate(${lerp(38, -158, armL)})`}>
        <rect x="-22" y="0" width="44" height="116" rx="22" fill={C.shirt} />
        <rect x="-19" y="96" width="38" height="70" rx="19" fill={C.skin} />
        <circle cy="168" r="27" fill={C.skin} />
      </g>
      <g transform={`translate(104 -176) rotate(${lerp(-38, 158, armR)})`}>
        <rect x="-22" y="0" width="44" height="116" rx="22" fill={C.shirt} />
        <rect x="-19" y="96" width="38" height="70" rx="19" fill={C.skin} />
        <circle cy="168" r="27" fill={C.skin} />
      </g>
      {/* head */}
      <g transform={`translate(0 -338) rotate(${Math.sin(t * 1.1) * 1.5 + smile * 0})`}>
        <circle r="108" fill={C.skin} />
        <circle cx="-72" cy="26" r="26" fill="#e58c6b" opacity="0.55" /><circle cx="72" cy="26" r="26" fill="#e58c6b" opacity="0.55" />
        {/* messy hair */}
        <path d="M -112 -22 Q -128 -112 -44 -126 Q -10 -156 38 -130 Q 112 -124 110 -26 Q 92 -70 40 -78 Q 0 -96 -40 -74 Q -92 -76 -112 -22 Z" fill={C.hair} />
        <path d="M -40 -126 q -18 -36 6 -52 q 4 28 20 40 Z" fill={C.hair} /><path d="M 30 -128 q 14 -40 40 -34 q -14 20 -10 44 Z" fill={C.hair} /><path d="M 80 -104 q 40 -30 50 2 q -24 -2 -36 24 Z" fill={C.hair} />
        {/* beard */}
        <path d="M -106 10 Q -104 112 0 118 Q 104 112 106 10 Q 80 56 44 52 Q 0 40 -44 52 Q -80 56 -106 10 Z" fill={C.beard} />
        {/* eyes */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 42} -22)`}>
            <circle r={eyeR} fill="#fff" />
            <circle cx={look[0] * 9} cy={look[1] * 9} r={11 + wide * 2} fill={C.ink} />
            <circle cx={look[0] * 9 - 4} cy={look[1] * 9 - 5} r="4" fill="#fff" />
            <path d={`M ${-eyeR} ${eyeR * 0.5} q ${eyeR} ${eyeR * 0.7} ${eyeR * 2} 0`} stroke="#b9764f" strokeWidth="6" fill="none" opacity={0.5 * tired} strokeLinecap="round" />
            <path d={`M ${-eyeR - 2} ${-eyeR - 2} h ${eyeR * 2 + 4} v ${(eyeR * 2 + 4) * lid * 0.5 + (lid > 0.02 ? 2 : 0)} q ${-eyeR - 2} ${lid * 14} ${-(eyeR * 2 + 4)} 0 Z`} fill={C.skin} opacity={lid > 0.02 ? 1 : 0} />
            {tears > 0.05 && <ellipse cx={s * 14} cy={eyeR + 12 + ((t * 120) % 50) * tears} rx="6" ry="10" fill="#7fd6ff" opacity={0.9 * tears} />}
            <path d={`M ${-eyeR - 4} ${-eyeR - 14 - wide * 14 + s * brow * 0} L ${eyeR + 4} ${-eyeR - 14 - wide * 14 - s * brow * 16}`} stroke={C.hair} strokeWidth="11" strokeLinecap="round" transform={`scale(${s} 1) translate(0 ${brow * 4})`} />
          </g>
        ))}
        <path d="M -12 4 Q 0 22 12 4" fill={C.skinD} />
        {/* mouth */}
        <g transform="translate(0 66)">
          <ellipse rx={26 + mouth * 12 + smile * 14} ry={mh} fill="#3a1510" />
          {mouth > 0.2 && <rect x="-18" y={-mh + 2} width="36" height="9" rx="4" fill="#fff6e6" />}
          {mouth > 0.45 && <ellipse cy={mh * 0.45} rx="14" ry={mh * 0.4} fill="#d9685e" />}
        </g>
        {/* sweat */}
        {sweat > 0.05 && [0, 1, 2].map((i) => <path key={i} d="M 0 -14 q 10 14 0 22 q -10 -8 0 -22 Z" fill="#9be0ff" opacity={0.85 * sweat} transform={`translate(${-96 + i * 8} ${-70 + ((t * 70 + i * 40) % 90)})`} />)}
      </g>
    </g>
  );
};

/* ------------------------------ other characters ------------------------------ */

export const Coconut: React.FC<{ t: number; look?: [number, number]; blink?: number }> = ({ t, look = [0, 0], blink = 0 }) => (
  <g>
    <ellipse cx="0" cy="62" rx="52" ry="10" fill="#000" opacity="0.18" />
    <circle r="64" fill="#7b4c26" />
    {[...Array(26)].map((_, i) => { const a = (i / 26) * Math.PI * 2; return <path key={i} d={`M ${Math.cos(a) * 58} ${Math.sin(a) * 58} l ${Math.cos(a) * 12} ${Math.sin(a) * 12}`} stroke="#5a371a" strokeWidth="5" strokeLinecap="round" />; })}
    <circle r="56" fill="#8a5a31" />
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 22} -8)`}>
        <circle r="15" fill="#fff" /><circle cx={look[0] * 5} cy={look[1] * 5} r="7" fill={C.ink} />
        {blink > 0.1 && <rect x="-16" y="-16" width="32" height="32" rx="8" fill="#8a5a31" opacity={blink} />}
      </g>
    ))}
    <path d="M -22 30 q 22 6 44 0" stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d={`M -14 -62 q 14 -26 ${6 + Math.sin(t * 2) * 2} -40`} stroke="#5a8f3a" strokeWidth="7" fill="none" strokeLinecap="round" />
  </g>
);

export const Seagull: React.FC<{ flap: number; card?: boolean }> = ({ flap, card }) => {
  const f = Math.sin(flap) * 34;
  return (
    <g>
      <path d={`M -6 0 Q -90 ${-60 + f} -170 ${-20 + f * 1.4} Q -100 ${-10 + f * 0.4} -10 12 Z`} fill="#eef3f6" />
      <path d={`M 6 0 Q 90 ${-60 + f} 170 ${-20 + f * 1.4} Q 100 ${-10 + f * 0.4} 10 12 Z`} fill="#dfe8ee" />
      <ellipse rx="52" ry="30" fill="#fff" /><circle cx="-46" cy="-20" r="24" fill="#fff" />
      <path d="M -66 -22 l -36 8 l 34 8 Z" fill="#ffa726" /><circle cx="-50" cy="-26" r="5" fill={C.ink} />
      {card && <rect x="-130" y="-6" width="76" height="48" rx="5" fill="#fffdf6" stroke="#e6dcc3" strokeWidth="3" transform="rotate(-18 -90 18)" />}
    </g>
  );
};

export const SharkFin: React.FC<{ t: number }> = ({ t }) => {
  const a = t * 0.7 + 1.2;
  const x = 540 + Math.cos(a) * 640, y = 1470 + Math.sin(a) * 120;
  const dir = -Math.sin(a) > 0 ? 1 : -1;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <ellipse cx="-30" cy="6" rx="110" ry="14" fill="#fff" opacity="0.28" />
      <path d="M -40 8 Q -26 -64 34 -78 Q 20 -30 52 8 Z" fill="#6e7f8f" /><path d="M -40 8 Q -26 -64 34 -78 Q 6 -30 -10 8 Z" fill="#8396a7" />
    </g>
  );
};

/** A small student on a raft: head, hair, shirt, book, desk. */
export const Raft: React.FC<{ t: number; shirt: string; hair: string; skin: string; name: string; sub: string; pop: number; flip?: number; chip?: boolean }> = ({ t, shirt, hair, skin, name, sub, pop, flip = 1, chip = true }) => {
  const bob = Math.sin(t * 2 + flip) * 5;
  const wave = Math.sin(t * 6 + flip * 2) * 0.5 + 0.5;
  return (
    <g transform={`translate(0 ${bob}) scale(${pop})`}>
      <ellipse cx="0" cy="84" rx="170" ry="26" fill="#fff" opacity="0.5" />
      <rect x="-150" y="52" width="300" height="38" rx="12" fill={C.wood} />
      {[-90, -30, 30, 90].map((x) => <rect key={x} x={x - 2} y="52" width="4" height="38" fill={C.woodD} opacity="0.6" />)}
      <rect x="-120" y="22" width="240" height="30" rx="8" fill="#d09b60" /><rect x="-110" y="52" width="16" height="26" fill={C.woodD} /><rect x="94" y="52" width="16" height="26" fill={C.woodD} />
      <rect x="-70" y="-60" width="140" height="84" rx="34" fill={shirt} />
      <circle cx="0" cy="-102" r="50" fill={skin} />
      <path d="M -54 -108 Q -52 -158 0 -156 Q 54 -158 54 -108 Q 30 -134 0 -128 Q -30 -134 -54 -108 Z" fill={hair} />
      <circle cx="-18" cy="-102" r="5" fill={C.ink} /><circle cx="18" cy="-102" r="5" fill={C.ink} />
      <path d="M -14 -80 q 14 12 28 0" stroke={C.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="-48" y="2" width="96" height="22" rx="4" fill="#fffdf6" /><rect x="-40" y="-8" width="80" height="12" rx="3" fill="#c2410c" />
      <g transform={`translate(78 -30) rotate(${-24 + wave * 22})`}><rect x="-12" y="0" width="24" height="64" rx="12" fill={shirt} /><circle cy="66" r="16" fill={skin} /></g>
      {/* name chip, like the app's study rooms */}
      {chip && <g transform="translate(0 -196)" opacity={clamp(pop * 1.4)}>
        <rect x="-150" y="-30" width="300" height="60" rx="30" fill="#16102e" stroke="#37d67a" strokeWidth="3" />
        <circle cx="-122" cy="0" r="8" fill="#37d67a" />
        <text x="-104" y="8" fontFamily={SANS} fontWeight="800" fontSize="26" fill="#fff">{name}</text>
        <text x="132" y="8" textAnchor="end" fontFamily={SANS} fontWeight="700" fontSize="22" fill="#9be8b7">{sub}</text>
      </g>}
    </g>
  );
};

/** The 2D Ledger book: orange cover, cream pages, ribbon, little arms and legs. */
export const LedgerBook: React.FC<{ t: number; cheer: number; mouth?: number; wave?: number }> = ({ t, cheer, mouth = 0, wave = 0 }) => {
  const bob = Math.sin(t * 3) * 6 * cheer;
  return (
    <g transform={`translate(0 ${bob})`}>
      <ellipse cx="0" cy="388" rx="150" ry="24" fill="#000" opacity="0.2" />
      {[-60, 60].map((x) => <g key={x}><rect x={x - 12} y="300" width="24" height="70" rx="12" fill="#b23a08" /><rect x={x - 34} y="352" width="68" height="34" rx="16" fill="#3d3f9e" /></g>)}
      <g transform={`translate(-150 40) rotate(${lerp(18, 150, cheer) + wave * 20 * Math.sin(t * 12)})`}><rect x="-14" y="0" width="28" height="130" rx="14" fill="#b23a08" /><circle cy="136" r="26" fill="#f47a3f" /></g>
      <g transform={`translate(150 40) rotate(${-lerp(18, 150, cheer)})`}><rect x="-14" y="0" width="28" height="130" rx="14" fill="#b23a08" /><circle cy="136" r="26" fill="#f47a3f" /></g>
      <rect x="-146" y="-210" width="292" height="520" rx="22" fill="#fff6e6" transform="translate(14 8)" />
      <rect x="-150" y="-216" width="292" height="520" rx="22" fill={C.orange} />
      <rect x="-150" y="-216" width="52" height="520" rx="22" fill="#b23a08" />
      <rect x="-70" y="-190" width="190" height="22" rx="8" fill="#f47a3f" opacity="0.7" />
      <path d="M 60 -216 v -64 h 44 v 64 l -22 -18 Z" fill="#5a5fcf" />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 52 + 22} -62)`}><ellipse rx="30" ry="34" fill="#fff" /><circle cx="3" cy="3" r="15" fill={C.ink} /><circle cx="-3" cy="-4" r="6" fill="#fff" /></g>)}
      {[-1, 1].map((s) => <circle key={s} cx={s * 96 + 22} cy="26" r="20" fill="#ffb199" opacity="0.85" />)}
      <path d={`M ${-34 + 22} 22 q 34 ${34 + mouth * 24} 68 0 q -34 ${-6} -68 0 Z`} fill={C.ink} />
    </g>
  );
};

/* ------------------------------ canvas (phone screens) ------------------------------ */

export const CanvasImg: React.FC<{ w: number; h: number; draw: (c: CanvasRenderingContext2D, w: number, h: number) => void; k: string }> = ({ w, h, draw, k }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (ctx) draw(ctx, c.width, c.height);
  }, [k]);
  return <canvas ref={ref} width={720} height={1590} style={{ width: w, height: h, display: "block" }} />;
};

/** Lock screen with a notification card (drawn to a canvas). */
export const lockScreen = (ctx: CanvasRenderingContext2D, W: number, H: number, s: { notif: number }) => {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); (ctx as CanvasRenderingContext2D & { roundRect: (...a: number[]) => void }).roundRect(0, 0, W, H, 92); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#2a2252"); g.addColorStop(1, "#0f0b22");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff"; ctx.textAlign = "center";
  ctx.font = `600 180px "${SERIF}"`; ctx.fillText("9:41", W / 2, 400);
  ctx.font = `600 38px "${SANS}"`; ctx.globalAlpha = 0.8; ctx.fillText("Monday, December 14", W / 2, 470); ctx.globalAlpha = 1;
  const k = easeOut(s.notif);
  const y = 620 + (1 - k) * -120;
  ctx.globalAlpha = k;
  ctx.fillStyle = "rgba(255,255,255,.16)";
  ctx.beginPath(); (ctx as CanvasRenderingContext2D & { roundRect: (...a: number[]) => void }).roundRect(40, y, W - 80, 250, 44); ctx.fill();
  ctx.fillStyle = C.orange; ctx.beginPath(); (ctx as CanvasRenderingContext2D & { roundRect: (...a: number[]) => void }).roundRect(70, y + 36, 88, 88, 22); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = `900 60px "${SERIF}"`; ctx.fillText("L", 114, y + 100);
  ctx.textAlign = "left";
  ctx.font = `800 34px "${SANS}"`; ctx.fillText("Ledger", 182, y + 70);
  ctx.font = `600 30px "${SANS}"`; ctx.globalAlpha = k * 0.7; ctx.fillText("now", W - 130, y + 70);
  ctx.globalAlpha = k; ctx.font = `700 36px "${SANS}"`; ctx.fillText("Sarah is studying FAR right now", 182, y + 130);
  ctx.font = `500 32px "${SANS}"`; ctx.globalAlpha = k * 0.85; ctx.fillText("Jordan and Priya are studying too.", 182, y + 180);
  ctx.restore();
};

export { backOut, easeInOut, easeOut, noise, prog, W };
