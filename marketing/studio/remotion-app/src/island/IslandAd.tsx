// Island ad: a castaway has been studying for the CPA alone for 94 days. A phone washes
// ashore: friends are studying too. He hits start; the island fills up. Pure 2D vector art.
import { useMemo } from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { backOut, clamp, easeIn, easeInOut, easeOut, lerp, noise, prog, rand, shake } from "../ledger3d/anim";
import { Timeline, Word, wordAt } from "../ledger3d/data";
import { useFonts } from "../ledger3d/LedgerAd";
import { grainURL } from "../ledger3d/Overlay";
import { SANS, SERIF, screenRoom, screenStart } from "../ledger3d/screens";
import { Backdrop, Castaway, CanvasImg, Coconut, Desk, Island, LedgerBook, lockScreen, Palm, Raft, Seagull, SharkFin } from "./Art";
import { islandTimeline } from "./islandData";

export type IslandAdProps = { withAudio?: boolean };

export const islandBeats = (tl: Timeline) => {
  const L = tl.L;
  return {
    hookEnd: L.coco.start - 0.05,
    coco: L.coco.start, say: L.say.start, slam: wordAt(tl, "say", /^anything/i) - 0.05,
    wave: L.ping.start - 0.85, ping: L.ping.start, room: L.ping.start + 2.75, what: L.what.start, start: L.start.start,
    press: wordAt(tl, "start", /^start/i), saved: L.saved.start, end: L.brand.start, cta: L.cta.start, D: tl.duration,
  };
};

const mouthFor = (tl: Timeline, who: string, t: number) => {
  const m = tl.mouth, arr = m?.[who];
  if (!m || !Array.isArray(arr)) return 0;
  const x = t * m.fps, i = Math.floor(x), k = x - i;
  return (arr[i] ?? 0) + ((arr[i + 1] ?? 0) - (arr[i] ?? 0)) * k;
};
const blinkAt = (t: number, seed: number) => {
  let at = 0.6 + rand(seed) * 1.5, n = 0;
  while (at < t + 1) {
    const d = t - at;
    if (d >= 0 && d < 0.16) return Math.sin((d / 0.16) * Math.PI);
    at += 1.6 + rand(seed + ++n * 3.7) * 3 + (rand(seed + n * 5.1) > 0.85 ? -1.2 : 0);
  }
  return 0;
};

type Shot = { at: number; a: [number, number, number]; b: [number, number, number] };
const camAt = (shots: Shot[], t: number) => {
  let i = 0;
  while (i + 1 < shots.length && t >= shots[i + 1].at) i++;
  const s = shots[i], end = shots[i + 1]?.at ?? s.at + 3;
  const k = easeInOut(clamp((t - s.at) / Math.max(0.6, end - s.at)));
  return [lerp(s.a[0], s.b[0], k), lerp(s.a[1], s.b[1], k), lerp(s.a[2], s.b[2], k)] as const;
};

/* ---------- captions: boxed, active word lit ---------- */
type Chunk = { words: Word[]; start: number; end: number };
const chunks = (words: Word[]): Chunk[] => {
  const out: Chunk[] = []; let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; };
  words.forEach((w, i) => {
    if (cur.length && cur[0].line !== w.line) push();
    cur.push(w);
    const chars = cur.map((x) => x.word).join(" ").length, next = words[i + 1];
    if (/[.,?!]$/.test(w.word) || cur.length >= 3 || chars > 17 || (next && next.start - w.end > 0.22)) push();
  });
  push();
  return out;
};

export const IslandAd: React.FC<IslandAdProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps, width: Wd, height: Ht } = useVideoConfig();
  const t = frame / fps;
  const tl = useMemo(() => islandTimeline(), []);
  const B = islandBeats(tl);
  const fonts = useFonts();
  const cap = useMemo(() => chunks(tl.words.filter((w) => w.line !== "hook" && w.line !== "brand" && w.line !== "cta")), [tl]);
  const ended = t >= B.end - 0.05;

  /* ---- camera ---- */
  const shots: Shot[] = [
    { at: 0, a: [540, 1010, 1.0], b: [540, 1010, 1.1] },
    { at: 1.5, a: [440, 880, 1.65], b: [440, 880, 1.85] },
    { at: B.coco, a: [520, 960, 1.9], b: [500, 950, 2.25] },
    { at: B.say, a: [430, 800, 2.8], b: [430, 800, 3.3] },
    { at: B.slam + 0.05, a: [500, 1060, 1.3], b: [560, 1090, 1.15] },
    { at: B.wave + 0.5, a: [760, 1230, 1.9], b: [790, 1230, 2.4] },
    { at: B.ping, a: [800, 1235, 2.5], b: [800, 1235, 2.7] },
    { at: B.ping + 1.9, a: [430, 790, 3.0], b: [430, 800, 3.3] },
    { at: B.room, a: [800, 1235, 2.5], b: [800, 1235, 2.7] },
    { at: B.what, a: [430, 790, 3.5], b: [430, 800, 3.9] },
    { at: B.start, a: [800, 1235, 2.5], b: [800, 1235, 2.7] },
    { at: B.saved, a: [540, 1220, 1.0], b: [540, 1230, 1.06] },
  ];
  const [cx0, cy0, cz] = camAt(shots, t);
  const [shx, shy] = shake(t, [B.slam], 18, 0.45);
  const hh = noise(t * 0.5, 9) * 4;
  const cam = `translate(${540 - cx0 * cz + shx + hh} ${960 - cy0 * cz + shy}) scale(${cz})`;

  /* ---- castaway ---- */
  const S = mouthFor(tl, "S", t);
  const inCoco = t >= B.coco && t < B.say, inSay = t >= B.say && t < B.slam + 0.9;
  const afterSlam = t >= B.slam + 0.9 && t < B.ping;
  const listening = t >= B.ping && t < B.what, whatT = t >= B.what && t < B.start, startT = t >= B.start && t < B.saved, savedT = t >= B.saved;
  const jump = savedT ? Math.max(0, Math.sin(prog(t, B.saved, 0.55) * Math.PI)) * 120 + (t > B.saved + 0.7 ? Math.max(0, Math.sin(prog(t, B.saved + 0.7, 0.5) * Math.PI)) * 60 : 0) : 0;
  const slamK = t >= B.slam - 0.35 && t < B.slam ? easeIn(prog(t, B.slam - 0.35, 0.35)) : 0;
  const pose = {
    t,
    mouth: Math.min(1, S * (inSay ? 1.5 : 1.2)),
    brow: t < B.coco ? 0.3 : inCoco ? lerp(0.2, 0.9, prog(t, B.coco, 3.2)) : inSay ? 1 : afterSlam ? 0.5 : listening ? lerp(0.2, -0.6, prog(t, B.ping, 2.5)) : -0.8,
    look: (t < 1.6 ? [0.2, 0.4] : inCoco || t < B.coco ? [0.7, 0.45] : inSay ? [0.2, 0] : afterSlam ? [0.9, -0.3] : listening || whatT ? [0.85, 0.7] : startT ? [0.8, 0.8] : [0, 0]) as [number, number],
    blink: blinkAt(t, 41),
    wide: inSay ? 0.8 : whatT ? 1 : listening ? easeOut(prog(t, B.ping + 1, 1.4)) * 0.8 : savedT ? 0.5 : 0,
    tired: t < B.ping ? 1 : lerp(1, 0, easeOut(prog(t, B.ping, 1.4))),
    armL: inSay ? (t < B.slam ? 0.9 : lerp(0.9, 0.05, easeIn(prog(t, B.slam, 0.12)))) : savedT || t >= B.end ? 1 : whatT ? 0.35 : 0.06 + slamK * 0,
    armR: inSay ? (t < B.slam ? 0.95 : lerp(0.95, 0.05, easeIn(prog(t, B.slam, 0.12)))) : savedT ? 1 : startT ? 0.42 * easeOut(prog(t, B.press - 0.4, 0.3)) : whatT ? 0.35 : 0.08,
    shake: inSay ? 0.8 : inCoco ? lerp(0, 0.45, prog(t, B.say - 2, 2)) : whatT ? 0.3 : 0,
    sweat: t < B.ping ? 0.8 : 0,
    tears: afterSlam ? 0.7 : listening || startT ? 0.4 : savedT ? 1 : 0,
    smile: startT ? easeOut(prog(t, B.press, 0.5)) : savedT ? 1 : 0,
  };

  /* ---- coconut: sits on the desk, gets launched by the slam, rolls into the sea ---- */
  const coconutAir = t >= B.slam;
  const cT = Math.max(0, t - B.slam);
  const cX = 590 + (coconutAir ? 90 * cT + (cT > 1.0 ? 160 * (cT - 1.0) : 0) : 0);
  const cYraw = 1056 + (coconutAir ? (cT < 1.0 ? Math.abs(Math.sin(cT * 3.2)) * -(1 - cT) * 280 + (cT > 0.5 ? 150 * Math.min(1, (cT - 0.5) * 1.4) : 0) : 280 + (cT - 1) * 5) : 0);
  const cY = Math.min(cYraw, 1340);
  const cRot = coconutAir ? cT * 420 : 0;
  const cBlink = t < B.slam ? (Math.sin(t * 1.3) > 0.97 ? 1 : 0) : 0;

  /* ---- seagull steals a flashcard in the hook ---- */
  const gT = t - 0.75;
  const gX = gT < 0 ? 790 : gT < 0.7 ? lerp(790, 560, easeInOut(gT / 0.7)) : lerp(560, 1500, easeIn(prog(t, 1.5, 1.4)));
  const gY = gT < 0 ? 686 : gT < 0.7 ? lerp(686, 1090, easeInOut(gT / 0.7)) : lerp(1090, 250, easeIn(prog(t, 1.5, 1.4)));
  const gHas = t >= 1.45;

  /* ---- phone washes ashore ---- */
  const wk = prog(t, B.wave, 0.85);
  const phoneX = t < B.wave ? 1500 : lerp(1500, 800, easeOut(wk));
  const phoneVisible = t >= B.wave && t < B.saved;
  const wfront = lerp(1500, 520, easeOut(wk)) + (t > B.wave + 1.1 ? (t - B.wave - 1.1) * 900 : 0);
  const wavePath = (() => {
    let d = `M ${wfront} 1130`;
    for (let y = 1130; y <= 1420; y += 24) d += ` L ${wfront + Math.sin(y / 26 + t * 7) * 18} ${y}`;
    return `${d} L 1700 1420 L 1700 1130 Z`;
  })();
  const screen = (() => {
    if (t < B.room) { const n = prog(t, B.ping + 0.05, 0.4); return { draw: (c: CanvasRenderingContext2D, w: number, h: number) => lockScreen(c, w, h, { notif: n }), k: `l${n.toFixed(2)}` }; }
    if (t < B.start - 0.05) { const joined = 1 + Math.max(0, (t - B.room) / 0.5), left = 3000 - (t - B.room), pulse = (Math.sin(t * 6) + 1) / 2; return { draw: (c: CanvasRenderingContext2D, w: number, h: number) => screenRoom(c, w, h, { joined, left, pulse }), k: `r${joined.toFixed(1)}-${Math.floor(left)}-${pulse.toFixed(1)}` }; }
    const press = prog(t, B.press, 0.45), running = t > B.press + 0.15, el = running ? t - B.press - 0.15 : 0;
    return { draw: (c: CanvasRenderingContext2D, w: number, h: number) => screenStart(c, w, h, { press, elapsed: el, running }), k: `s${Math.floor(el * 10)}-${press.toFixed(2)}` };
  })();

  /* ---- rafts of students ---- */
  const raft = (i: number, at: number) => backOut(prog(t, at, 0.5), 1.6);

  /* ---- captions ---- */
  const ci = cap.findIndex((c) => t >= c.start - 0.03 && t < (cap[cap.indexOf(c) + 1]?.start ?? c.end + 0.3) && t < c.end + 0.4);
  const cc = ci >= 0 ? cap[ci] : null;
  const capIn = cc ? backOut(prog(t, cc.start - 0.03, 0.14), 2.2) : 0;

  /* ---- hook strips ---- */
  const hookOut = easeIn(prog(t, B.hookEnd - 0.1, 0.2));
  const strips = tl.hookScreen;
  const stripStyle = [
    { size: 70, bg: "#fff", fg: "#15101f", rot: -2.5, y: 0 },
    { size: 108, bg: "#FFE600", fg: "#15101f", rot: 1.6, y: 106 },
    { size: 168, bg: "#e2231a", fg: "#fff", rot: -3, y: 262 },
  ];

  /* ---- end card ---- */
  const endK = easeOut(prog(t, B.end, 0.35));
  const book = lerp(0, 1, backOut(prog(t, B.end + 0.05, 0.6), 1.5));

  return (
    <AbsoluteFill style={{ background: "#7fd6ff" }}>
      {fonts && (
        <svg width={Wd} height={Ht} viewBox={`0 0 ${Wd} ${Ht}`} style={{ position: "absolute", inset: 0 }}>
          <g transform={cam}>
            <Backdrop t={t} sunset={ended ? 1 : 0} />
            {!ended && <SharkFin t={t} />}
            <Island t={t} />
            {!ended && <Palm t={t} />}
            {!ended && (
              <>
                <g transform={`translate(430 ${1120 - jump})`}>
                  <Castaway {...pose} />
                </g>
                <g transform="translate(430 1120)">
                  <Desk topple={t >= B.slam ? prog(t, B.slam, 0.5) : 0} t={t} cardsGone={gHas} />
                </g>
                <g transform={`translate(${cX} ${cY}) rotate(${cRot})`}>
                  <Coconut t={t} look={[-0.7, -0.3]} blink={cBlink} />
                </g>
                {/* cards explode off the desk at the slam */}
                {t >= B.slam && t < B.slam + 1.3 && [0, 1, 2, 3, 4, 5].map((i) => {
                  const k = t - B.slam, vx = (i - 2.5) * 150, vy = -520 - i * 40;
                  return <rect key={i} x={-34} y={-22} width="68" height="44" rx="5" fill="#fffdf6" stroke="#e6dcc3" strokeWidth="3" transform={`translate(${560 + vx * k} ${1090 + vy * k + 900 * k * k}) rotate(${k * (360 + i * 90)})`} />;
                })}
                {t < 2.7 && <g transform={`translate(${gX} ${gY}) scale(1.05)`}><Seagull flap={gT < 0 ? t * 3 : t * 22} card={gHas} /></g>}
                {t >= B.wave - 0.2 && t < B.wave + 3 && <path d={wavePath} fill="#7fe3ee" opacity={0.75 * (1 - prog(t, B.wave + 1.5, 1.2))} />}
                {phoneVisible && (
                  <g transform={`translate(${phoneX} ${1260}) rotate(-11)`}>
                    <ellipse cx="0" cy="190" rx="90" ry="14" fill="#000" opacity="0.2" />
                    <rect x="-88" y="-188" width="176" height="378" rx="38" fill="#1b1824" />
                    <foreignObject x="-79" y="-179" width="158" height="349"><CanvasImg w={158} h={349} draw={screen.draw} k={screen.k} /></foreignObject>
                    <circle cx="-70" cy="200" r="22" fill="#f4d48f" /><circle cx="64" cy="196" r="26" fill="#f4d48f" />
                  </g>
                )}
                {[{ x: 190, y: 1610, at: B.saved + 0.05, shirt: "#8a5fd0", hair: "#2b1d16", skin: "#d9a27c", name: "Sarah", sub: "FAR · 2h 41m", f: 1 },
                  { x: 900, y: 1690, at: B.saved + 0.22, shirt: "#e0457b", hair: "#1c1410", skin: "#f1c9a5", name: "Jordan", sub: "AUD · 1h 12m", f: 2 },
                  { x: 530, y: 1790, at: B.saved + 0.4, shirt: "#2a7fd0", hair: "#6b3a1d", skin: "#c68a5f", name: "Priya", sub: "REG · 52m", f: 3 }].map((r) => {
                  const p = raft(0, r.at);
                  return p > 0 ? <g key={r.name} transform={`translate(${r.x} ${r.y})`}><Raft t={t} shirt={r.shirt} hair={r.hair} skin={r.skin} name={r.name} sub={r.sub} pop={p} flip={r.f} /></g> : null;
                })}
              </>
            )}
            {ended && (
              <>
                {[{ x: 150, y: 1010, s: 0.55, shirt: "#8a5fd0", hair: "#2b1d16", skin: "#d9a27c", name: "Sarah", sub: "FAR", f: 1 },
                  { x: 930, y: 1010, s: 0.55, shirt: "#e0457b", hair: "#1c1410", skin: "#f1c9a5", name: "Jordan", sub: "AUD", f: 2 },
                  { x: 540, y: 1590, s: 0.6, shirt: "#2a7fd0", hair: "#6b3a1d", skin: "#c68a5f", name: "Priya", sub: "REG", f: 3 }].map((r) => (
                  <g key={r.name} transform={`translate(${r.x} ${r.y}) scale(${r.s})`}><Raft t={t} shirt={r.shirt} hair={r.hair} skin={r.skin} name={r.name} sub={r.sub} pop={1} flip={r.f} chip={false} /></g>
                ))}
                <g transform={`translate(540 ${1085}) scale(${0.98 * book})`}>
                  <LedgerBook t={t} cheer={t < B.cta - 0.1 ? easeOut(prog(t, B.end + 0.4, 0.4)) : 0} wave={t >= B.cta - 0.1 ? 1 : 0} mouth={mouthFor(tl, "L", t)} />
                </g>
              </>
            )}
          </g>
        </svg>
      )}

      {fonts && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {t < B.hookEnd + 0.2 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 120, transform: `scale(${1 + hookOut * 0.2})`, opacity: 1 - hookOut }}>
              {strips.map((ln, i) => {
                const st = stripStyle[i] || stripStyle[2];
                const k = backOut(prog(t, i * 0.16 - 0.1, 0.22), 2.4);
                return (
                  <div key={i} style={{ position: "absolute", left: 0, right: 0, top: st.y, display: "flex", justifyContent: "center" }}>
                    <div style={{ transform: `rotate(${st.rot}deg) scale(${k})`, opacity: clamp(k * 3), background: st.bg, color: st.fg, fontFamily: SANS, fontWeight: 900, fontSize: st.size, lineHeight: 1, padding: `${st.size * 0.12}px ${st.size * 0.3}px`, borderRadius: st.size * 0.14, boxShadow: "0 12px 0 rgba(20,10,30,.28)", letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{ln}</div>
                  </div>
                );
              })}
            </div>
          )}

          {cc && !ended && (
            <div style={{ position: "absolute", left: 0, right: 0, top: Ht * 0.745, display: "flex", justifyContent: "center", transform: `scale(${capIn})` }}>
              <div style={{ background: tl.L[cc.words[0].line]?.who === "L" ? "#e2551c" : "rgba(20,14,34,.82)", borderRadius: 34, padding: "20px 38px", fontFamily: SANS, fontWeight: 900, fontSize: 82, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: "-0.01em", color: "#fff", boxShadow: "0 10px 0 rgba(0,0,0,.25)", whiteSpace: "nowrap" }}>
                {cc.words.map((w, i) => <span key={i} style={{ color: t >= w.start - 0.02 && t < w.end + 0.08 ? "#FFE600" : "#fff", marginRight: i < cc.words.length - 1 ? 18 : 0 }}>{w.word.replace(/^\.+/, "")}</span>)}
              </div>
            </div>
          )}

          {ended && (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: endK, transform: `translateY(${(1 - endK) * -30}px)` }}>
                <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 210, color: "#fff", letterSpacing: "-0.02em", textShadow: "0 8px 0 rgba(150,50,10,.35)" }}>Ledger</div>
                <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 70, color: "#fff7ea", marginTop: -10 }}>Study together.</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, display: "flex", justifyContent: "center", opacity: easeOut(prog(t, B.cta - 0.05, 0.3)), transform: `translateY(${(1 - easeOut(prog(t, B.cta - 0.05, 0.3))) * 40}px) scale(${0.9 + 0.1 * easeOut(prog(t, B.cta - 0.05, 0.3))})` }}>
                <div style={{ background: "#fff", borderRadius: 999, padding: "30px 64px", textAlign: "center", boxShadow: "0 14px 0 rgba(120,40,0,.3)" }}>
                  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 68, color: "#e2551c", letterSpacing: "-0.01em" }}>Start free → ledgercpa.app</div>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#6a5244", marginTop: 6 }}>Free plan, no card needed</div>
                </div>
              </div>
            </>
          )}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(20,10,40,.32) 100%)" }} />
          <AbsoluteFill style={{ backgroundImage: `url(${grainURL})`, backgroundPosition: `${Math.floor(rand(frame) * 256)}px ${Math.floor(rand(frame + 7) * 256)}px`, mixBlendMode: "overlay", opacity: 0.22 }} />
        </AbsoluteFill>
      )}
      {withAudio && <Html5Audio src={staticFile("ledger-island/mix-A.wav")} />}
    </AbsoluteFill>
  );
};

export const islandDuration = (fps: number) => Math.ceil(islandTimeline().duration * fps);
