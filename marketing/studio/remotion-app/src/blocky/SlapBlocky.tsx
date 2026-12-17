// "Slap" ad: he's scrolling at 1 a.m. when his textbook (Ledger) hops in and slaps
// the phone out of frame. Then it tells him off, introduces itself, and gets him to hit start.
import { backOut, clamp, easeIn, easeInOut, easeOut, lerp, noise, prog, shake, V3 } from "../ledger3d/anim";
import { Timeline, wordAt } from "../ledger3d/data";
import { Mascot } from "./BlockyMascot";
import { CameraRig, Glow, Phone } from "../ledger3d/Scene3D";
import { screenFeed, screenRoom, screenStart } from "../ledger3d/screens";
import { blinkAt, mouthFor, Room, Shot, shotAt } from "./StoryBlocky";
import { Student } from "./BlockyStudent";

export const SLAP_AT = 0.5; // the hit
export const slapBeats = (tl: Timeline) => {
  const L = tl.L;
  return {
    slap: SLAP_AT,
    hookEnd: L.huh.start - 0.08,
    huh: L.huh.start,
    exam: L.exam.start,
    defend: L.defend.start,
    intro: L.intro.start,
    wait: L.wait.start,
    start: L.start.start,
    press: wordAt(tl, "start", /^start/i),
    fine: L.fine.start,
    end: L.brand.start,
    cta: L.cta.start,
    D: tl.duration,
  };
};

const PHONE_POS: V3 = [0.3, -0.62, 0.76];
const PHONE_ROT: V3 = [-0.28, -0.12, 0];
const DESK_Y = -0.8;
const STACK_TOP = DESK_Y + 0.07 + 2 * 0.14 + 0.065;

/** Where the phone is while it's being launched at the lens. */
const flight = (tau: number): { pos: V3; rot: V3 } => ({
  pos: [PHONE_POS[0] + 0.5 * tau, PHONE_POS[1] + 2.6 * tau - 0.5 * 5.5 * tau * tau, PHONE_POS[2] + 8.5 * tau],
  rot: [PHONE_ROT[0] + 11 * tau, PHONE_ROT[1] + 6 * tau, PHONE_ROT[2] + 17 * tau],
});

export const SlapScene3D: React.FC<{ t: number; tl: Timeline; aspect: number }> = ({ t, tl, aspect }) => {
  const B = slapBeats(tl);
  const wide = aspect > 1;
  const inRoom = t < B.end;
  const tau = t - B.slap;
  const phoneBack = t >= B.intro - 0.35;
  const phoneFlying = tau >= 0 && tau < 0.47;
  const phoneOnStand = t < B.slap || phoneBack;

  /* ---- Ledger: hops in, slaps, shouts, then hops up on the book stack ---- */
  const HAND_X = 0.66, hopK = prog(t, -0.35, 0.85); // already mid-air at frame 0
  const hopUp = prog(t, B.huh - 0.15, 0.4);
  const atStack = t >= B.huh - 0.15;
  const mx = !atStack ? lerp(1.75, HAND_X, easeOut(hopK)) : lerp(HAND_X, 0.85, easeInOut(hopUp));
  const my = !atStack ? DESK_Y + Math.sin(Math.PI * clamp(hopK, 0, 1)) * 0.42 : lerp(DESK_Y, STACK_TOP, easeInOut(hopUp)) + Math.sin(Math.PI * hopUp) * 0.35;
  const mz = !atStack ? 0.76 : lerp(0.76, 0.45, easeInOut(hopUp));
  const land = t - (B.slap - 0.06);
  // arm: cocked overhead on the way in, one hard chop at the hit, then it stays out, shaking
  const cocked = t < B.slap - 0.1 ? 1 : lerp(1, 0.16, easeIn(prog(t, B.slap - 0.1, 0.1)));
  const afterSlap = t >= B.slap ? lerp(0.16, 0, easeOut(prog(t, B.slap + 0.05, 0.4))) : cocked;
  const finger = t >= B.slap + 0.5 && t < B.huh - 0.15 ? 0.5 + Math.sin(t * 9) * 0.04 : 0; // scolding arm
  const intro = t >= B.intro && t < B.wait;
  const ledgerPose = {
    wave: (t < B.slap + 0.45 ? afterSlap : finger) || 0,
    waveT: 0,
    point: intro ? easeOut(prog(t, B.intro + 1.9, 0.35)) * (1 - easeOut(prog(t, B.wait - 0.3, 0.25))) : 0,
    cheer: t >= B.fine + 0.35 && t < B.end ? easeOut(prog(t, B.fine + 0.35, 0.35)) * (0.85 + Math.sin(t * 7) * 0.15) : 0,
    mouth: t >= B.slap + 0.3 && t < B.huh - 0.1 ? Math.min(1, mouthFor(tl, "L", t) * 1.6 + 0.3) : mouthFor(tl, "L", t),
    happy: t >= B.fine + 0.35 ? 1 : 0,
    blink: blinkAt(t, 23),
    look: (t < B.slap + 0.2 ? [-1, -0.7] : t < B.huh ? [0, 0.1] : [-0.8, 0.3]) as [number, number],
    squash: land > 0 && land < 0.5 ? Math.sin(land * 20) * Math.exp(-land * 8) * 0.18 : 0,
  };
  const ledgerYaw = !atStack ? lerp(-0.7, -0.25, easeOut(prog(t, B.slap, 0.5))) + (t > B.slap + 0.5 ? 0.3 * easeOut(prog(t, B.slap + 0.5, 0.4)) : 0) : -0.45 + noise(t * 0.4, 13) * 0.08;

  /* ---- camera ---- */
  const FACE: V3 = [0, 0.55, -0.6];
  const PH: V3 = [PHONE_POS[0], PHONE_POS[1] + 0.02, PHONE_POS[2]];
  const shots: Shot[] = [
    // frame 0: the phone, the book already in the air
    { at: 0, p0: [0.58, -0.05, 4.75], p1: [0.56, -0.08, 4.5], l0: [0.52, 0.1, 0.7], l1: [0.52, 0.08, 0.7] },
    // it yells at the lens
    { at: B.slap + 0.5, p0: [0.56, -0.02, 4.3], p1: [0.62, -0.08, 3.8], l0: [0.7, 0.02, 0.76], l1: [0.72, -0.02, 0.76] },
    // him: what?
    { at: B.huh, p0: [0.3, 0.58, 3.45], p1: [0.27, 0.56, 3.25], l0: FACE, l1: FACE },
    // deadpan book on the stack, him behind
    { at: B.exam, p0: [0.5, 0.2, 3.9], p1: [0.48, 0.18, 3.6], l0: [0.4, -0.05, 0.1], l1: [0.42, -0.08, 0.1] },
    // excuses
    { at: B.defend, p0: [0.12, 0.58, 3.2], p1: [0.1, 0.56, 3.0], l0: FACE, l1: FACE },
    // the phone is back: friends studying
    { at: B.intro, p0: [0.33, -0.5, 1.95], p1: [0.32, -0.53, 1.72], l0: PH, l1: PH },
    // two-shot as Ledger points at it
    { at: B.intro + 1.9, p0: [0.55, 0.22, 3.9], p1: [0.5, 0.2, 3.65], l0: [0.42, -0.05, 0.1], l1: [0.42, -0.08, 0.1] },
    // him, hooked
    { at: B.wait, p0: [0.18, 0.58, 3.3], p1: [0.15, 0.56, 3.1], l0: FACE, l1: FACE },
    // insert: hit start
    { at: B.start, p0: [0.33, -0.5, 1.9], p1: [0.32, -0.53, 1.72], l0: PH, l1: PH },
    // him, giving in, the timer running in the foreground
    { at: B.fine, p0: [0.18, 0.2, 3.3], p1: [0.14, 0.24, 3.0], l0: [0.08, 0.2, -0.4], l1: [0.06, 0.26, -0.45] },
    { at: B.end, p0: [0, 0.2, 9.0], p1: [0, 0.15, 8.4], l0: [0, -0.6, 0], l1: [0, -0.6, 0] },
  ];
  const cam = shotAt(shots, t);
  const [sx, sy] = shake(t, [B.slap, B.slap + 0.42], 0.09, 0.32);
  const camPos: V3 = [cam.pos[0] + sx, cam.pos[1] + sy, cam.pos[2] * (wide ? 1.25 : 1)];
  const camLook: V3 = [cam.look[0] + sx * 0.5, cam.look[1] + sy * 0.5, cam.look[2]];
  const punch = t >= B.slap && t < B.slap + 0.18 ? Math.sin(prog(t, B.slap, 0.18) * Math.PI) * 3.5 : 0; // quick fov kick on the hit

  /* ---- student ---- */
  const startled = easeOut(prog(t, B.slap, 0.08)) * (1 - 0.55 * easeInOut(prog(t, B.huh + 1.2, 1.2)));
  const surprise = t < B.slap ? 0 : t < B.defend ? startled : t < B.wait ? 0.1 : t < B.start ? 0.55 * easeOut(prog(t, B.wait, 0.2)) * (1 - easeInOut(prog(t, B.wait + 1.5, 0.5))) : 0;
  const grin = easeOut(prog(t, B.fine - 0.1, 0.4));
  const onPhone = t < B.slap || (t >= B.start && t < B.fine);
  const studentPose = {
    slump: (t < B.slap ? 0.38 : lerp(0.38, 0.1, easeOut(prog(t, B.slap, 0.4)))) + noise(t * 0.3, 3) * 0.04,
    tired: t < B.slap ? 0.5 : t >= B.exam && t < B.intro ? 0.35 : 0,
    sad: t >= B.defend && t < B.intro ? 0.3 : 0,
    surprise,
    smile: Math.max(grin, t < B.slap ? 0.14 : 0),
    talk: mouthFor(tl, "S", t),
    cheer: 0,
    blink: t < B.slap || (t > B.slap + 0.4) ? blinkAt(t, 17) : 0,
    look: (onPhone ? [0.45, -0.85] : t >= B.defend && t < B.intro ? [-0.7, -0.3] : [noise(t * 0.5, 5) * 0.25 + 0.6, -0.1]) as [number, number],
    headTurn: (t >= B.slap && t < B.defend ? 0.25 * easeOut(prog(t, B.slap, 0.3)) : t >= B.defend && t < B.intro ? -0.2 : 0) + noise(t * 0.35, 7) * 0.05,
  };
  const breath = 1 + Math.sin(t * 2.3) * 0.008;

  /* ---- phone ---- */
  let screen: { draw: (c: CanvasRenderingContext2D, w: number, h: number) => void; key: string };
  if (t < B.intro - 0.05) {
    const scroll = easeInOut(prog(t, 0.05, 0.3));
    screen = { draw: (c, w, h) => screenFeed(c, w, h, { scroll, notif: 0, likes: 0 }), key: `f${scroll.toFixed(2)}` };
  } else if (t < B.start - 0.05) {
    const joined = 1 + Math.max(0, (t - B.intro) / 0.5), left = 50 * 60 - (t - B.intro), pulse = (Math.sin(t * 6) + 1) / 2;
    screen = { draw: (c, w, h) => screenRoom(c, w, h, { joined, left, pulse }), key: `r${joined.toFixed(1)}-${Math.floor(left)}-${pulse.toFixed(1)}` };
  } else {
    const press = prog(t, B.press, 0.45), running = t > B.press + 0.15;
    const el = running ? t - B.press - 0.15 : 0;
    screen = { draw: (c, w, h) => screenStart(c, w, h, { press, elapsed: el, running }), key: `s${Math.floor(el * 10)}-${press.toFixed(2)}` };
  }
  const fl = flight(Math.max(0, tau));

  return (
    <>
      <CameraRig pos={camPos} look={camLook} fov={wide ? 26 : cam.fov + punch} />
      {inRoom && <fog attach="fog" args={["#0d0c16", 6, 16]} />}
      <hemisphereLight args={[inRoom ? "#a9b8ff" : "#ffffff", "#3a2c4a", inRoom ? 1.15 : 0.7]} />
      <directionalLight position={[-3, 2.5, -1]} intensity={inRoom ? 1.3 : 2.0} color={inRoom ? "#b6c2ff" : "#ffbf80"} />
      <directionalLight position={[3, 2, 4]} intensity={inRoom ? 1.0 : 1.4} color="#fff1e0" />
      {inRoom && (
        <>
          <Room t={t} day={0} flash={0} bookGlow={0} bookShake={0} rain={false} />
          <pointLight position={[0.12, 0.25, -0.28]} intensity={phoneOnStand ? 1.2 : 0.35} distance={1.6} color="#cfd8ff" />
          <group position={[0, -0.15, -0.6]} scale={[1, breath, 1]}>
            <Student {...studentPose} />
          </group>
          <Mascot {...ledgerPose} position={[mx, my, mz]} rotation={[0, ledgerYaw, t >= B.slap + 0.45 && t < B.huh - 0.15 ? Math.sin(t * 46) * 0.035 : 0]} scale={0.42 * (t >= B.slap + 0.45 && t < B.huh - 0.15 ? 1.04 + Math.sin(t * 23) * 0.02 : 1)} />
          {/* the stand stays on the desk, empty, after the phone is gone */}
          <mesh position={[PHONE_POS[0], -0.78, PHONE_POS[2] - 0.05]} rotation={[-0.5, -0.12, 0]}>
            <boxGeometry args={[0.12, 0.05, 0.14]} />
            <meshStandardMaterial color="#2d2a33" roughness={0.5} />
          </mesh>
          {phoneOnStand && <Phone draw={screen.draw} drawKey={screen.key} position={PHONE_POS} rotation={PHONE_ROT} scale={0.11} />}
          {phoneFlying && <Phone draw={screen.draw} drawKey={screen.key} position={fl.pos} rotation={fl.rot} scale={0.11} />}
        </>
      )}
      {!inRoom && (
        <>
          <Mascot wave={t > B.cta - 0.2 ? easeOut(prog(t, B.cta - 0.2, 0.3)) : 0} waveT={t} cheer={t < B.cta - 0.2 ? easeOut(prog(t, B.end + 0.3, 0.3)) * (0.85 + Math.sin(t * 7) * 0.15) : 0}
            mouth={mouthFor(tl, "L", t)} happy={t < B.cta - 0.2 ? 1 : 0} blink={blinkAt(t, 29)}
            position={[0, lerp(-5, -2.05, backOut(prog(t, B.end, 0.7), 1.2)), 0.6]} rotation={[0, noise(t * 0.6, 4) * 0.12, 0]} scale={0.92}
            squash={(() => { const l = t - (B.end + 0.45); return l > 0 && l < 0.6 ? Math.sin(l * 18) * Math.exp(-l * 7) * 0.16 : 0; })()} />
          <Glow color="rgba(255,240,210,0.9)" size={6} opacity={0.25} position={[0, -0.4, -1]} />
        </>
      )}
    </>
  );
};
