// The island ad as a blocky 3D diorama. All positions come in as the 2D art's pixel coordinates
// (the choreography is shared with ../island/IslandAd.tsx) and are mapped into 3D here.
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { clamp, lerp } from "../ledger3d/anim";
import { CameraRig, Phone } from "../ledger3d/Scene3D";
import { useCanvasTex } from "./SceneBlocky";
import { Mascot } from "./BlockyMascot";
import { Student } from "./BlockyStudent";

export const K = 0.0065;
export const X = (x: number) => (x - 540) * K;
export const Y = (y: number) => -(y - 1270) * K;
type V3 = [number, number, number];

const Box: React.FC<{ s: V3; p: V3; c: string; r?: V3; o?: number }> = ({ s, p, c, r = [0, 0, 0], o = 1 }) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.6} transparent={o < 1} opacity={o} />
  </mesh>
);

export type WorldProps = {
  t: number; ended: boolean; cam: readonly [number, number, number]; shake: [number, number];
  castaway: { pose: Record<string, number | [number, number]>; jump: number };
  topple: number; cardsGone: boolean;
  coco: { x: number; y: number; rot: number; blink: number; air: boolean };
  flyingCards: { x: number; y: number; rot: number }[];
  gull: { x: number; y: number; flap: number; card: boolean; show: boolean };
  wave: { front: number; fade: number; show: boolean };
  phone: { x: number; show: boolean; draw: (c: CanvasRenderingContext2D, w: number, h: number) => void; k: string };
  rafts: { x: number; y: number; pop: number; shirt: string; skin: string; hair: string }[];
  book: { scale: number; cheer: number; wave: number; mouth: number };
  wide: boolean;
};

const Sea: React.FC<{ sunset: boolean; t: number }> = ({ sunset, t }) => {
  const tex = useCanvasTex(16, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, sunset ? "#ff9a72" : "#38cfdc"); g.addColorStop(1, sunset ? "#6a3f8f" : "#0e86b4");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }, sunset ? "sea-s" : "sea-d");
  return (
    <group>
      <mesh position={[0, Y(900) - 16, -3]}><planeGeometry args={[90, 32]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[Math.sin(t * (0.5 + i * 0.05) + i) * 1.2, Y(940 + i * 100), -2.9]}>
          <boxGeometry args={[40, 0.09, 0.05]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.16 + (i % 3) * 0.05} />
        </mesh>
      ))}
    </group>
  );
};

const Sky: React.FC<{ sunset: boolean; t: number }> = ({ sunset, t }) => {
  const tex = useCanvasTex(16, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, sunset ? "#ff8c60" : "#6fd0ff"); g.addColorStop(1, sunset ? "#ffd08a" : "#fff1b8");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }, sunset ? "sky-s" : "sky-d");
  const sun: V3 = sunset ? [X(560), Y(820), -8] : [X(210), Y(300), -8];
  const cloud = (x0: number, y2: number, s: number, sp: number) => {
    const x = (((x0 + t * sp) % 2000) - 400 - 540) * K;
    return (
      <group key={x0} position={[x, Y(y2), -7]} scale={s}>
        {[[0, 0, 2.4], [-1.3, -0.2, 1.5], [1.4, -0.2, 1.7], [0.1, 0.5, 1.3]].map(([a, b, w], i) => <Box key={i} s={[w, 0.7, 0.8]} p={[a, b, 0]} c={sunset ? "#ffd7c2" : "#ffffff"} />)}
      </group>
    );
  };
  return (
    <group>
      <mesh position={[0, 6, -9]}><planeGeometry args={[90, 40]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <group position={sun}>
        <mesh><boxGeometry args={[2.2, 2.2, 0.4]} /><meshBasicMaterial color={sunset ? "#ff9a3d" : "#ffd84a"} toneMapped={false} /></mesh>
        <group rotation={[0, 0, t * 0.1]}>{Array.from({ length: 8 }, (_, i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]} position={[Math.cos((i * Math.PI) / 4) * 2.1, Math.sin((i * Math.PI) / 4) * 2.1, 0]}><boxGeometry args={[0.5, 0.5, 0.3]} /><meshBasicMaterial color="#ffe27a" toneMapped={false} /></mesh>)}</group>
      </group>
      {cloud(120, 360, 1.1, 12)}{cloud(760, 220, 0.8, 8)}{cloud(1250, 520, 1.0, 10)}
    </group>
  );
};

const Palm: React.FC<{ t: number }> = ({ t }) => {
  const sway = Math.sin(t * 1.3) * 0.03;
  return (
    <group position={[X(900), 0.26, -0.2]}>
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} s={[0.5 - i * 0.02, 0.58, 0.5 - i * 0.02]} p={[-i * 0.16, 0.29 + i * 0.57, 0]} c={i % 2 ? "#a56a3a" : "#94592d"} />)}
      <group position={[-0.8, 3.0, 0]} rotation={[0, 0, sway]}>
        {[-160, -120, -75, -30, 15, 60].map((a, i) => (
          <group key={i} rotation={[0, (i - 2.5) * 0.4, (a * Math.PI) / 180 * 0.5]}>
            <Box s={[1.9, 0.12, 0.7]} p={[0.95, 0, 0]} c={i % 2 ? "#2fa36b" : "#27965f"} />
            <Box s={[0.9, 0.12, 0.55]} p={[2.2, -0.12, 0]} c="#1f7a4d" />
          </group>
        ))}
        {[[-0.2, -0.3, 0.2], [0.25, -0.35, 0.1], [-0.4, -0.45, -0.1]].map((p, i) => <Box key={i} s={[0.38, 0.38, 0.38]} p={p as V3} c="#6b4a2d" />)}
      </group>
    </group>
  );
};

const Gull: React.FC<{ flap: number; card: boolean }> = ({ flap, card }) => {
  const f = Math.sin(flap) * 0.9;
  return (
    <group>
      <Box s={[0.9, 0.45, 0.5]} p={[0, 0, 0]} c="#ffffff" />
      <Box s={[0.4, 0.4, 0.4]} p={[-0.6, 0.2, 0]} c="#ffffff" />
      <Box s={[0.3, 0.12, 0.18]} p={[-0.92, 0.16, 0]} c="#ffa726" />
      <Box s={[0.09, 0.09, 0.05]} p={[-0.62, 0.3, 0.2]} c="#1b1b24" />
      <group position={[0.1, 0.2, 0.1]} rotation={[0, 0, f]}><Box s={[1.5, 0.1, 0.5]} p={[0.75, 0, 0]} c="#e8eef2" /></group>
      <group position={[0.1, 0.2, 0.1]} rotation={[0, 0, Math.PI - f]}><Box s={[1.5, 0.1, 0.5]} p={[0.75, 0, 0]} c="#dde6ec" /></group>
      {card && <Box s={[0.8, 0.5, 0.05]} p={[-0.9, -0.3, 0.1]} r={[0, 0, -0.3]} c="#fffdf6" />}
    </group>
  );
};

const Coconut: React.FC<{ blink: number }> = ({ blink }) => (
  <group>
    <Box s={[0.85, 0.85, 0.85]} p={[0, 0, 0]} c="#8a5a31" />
    <Box s={[0.9, 0.12, 0.9]} p={[0, 0.4, 0]} c="#6b4a2d" />
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.2, 0.08, 0.435]}>
        <Box s={[0.2, 0.2 * (1 - blink * 0.8), 0.03]} p={[0, 0, 0]} c="#ffffff" />
        <Box s={[0.09, 0.1, 0.03]} p={[-0.03, 0, 0.02]} c="#1b1b24" />
      </group>
    ))}
    <Box s={[0.4, 0.06, 0.03]} p={[0, -0.22, 0.435]} c="#1b1b24" />
    <Box s={[0.06, 0.28, 0.06]} p={[-0.1, 0.57, 0]} c="#5a8f3a" />
  </group>
);

export const IslandWorld: React.FC<WorldProps> = (w) => {
  const { t, ended, cam, shake, wide } = w;
  const cx = X(cam[0]) + shake[0] * K, cy = Y(cam[1]) - shake[1] * K;
  const D = 23.3 / cam[2];
  const sunset = ended;
  const pose = w.castaway.pose as Record<string, number | [number, number]>;
  const num = (k: string) => (pose[k] as number) ?? 0;
  const sx = num("shake") ? Math.sin(t * 90) * 0.05 * num("shake") : 0;
  const slump = t < 9 ? 0.3 : 0.05;
  const cheer = Math.max(num("armL"), num("armR")) > 0.6 ? Math.max(num("armL"), num("armR")) : 0;
  return (
    <>
      <CameraRig pos={[cx, cy, D * (wide ? 1.25 : 1)]} look={[cx, cy, 0]} fov={wide ? 26 : 30} />
      <ambientLight intensity={sunset ? 0.9 : 1.1} color={sunset ? "#ffd2b0" : "#ffffff"} />
      <directionalLight position={[-4, 8, 8]} intensity={sunset ? 1.6 : 2.0} color={sunset ? "#ffb070" : "#fff6e0"} />
      <directionalLight position={[6, 3, 6]} intensity={0.6} color="#bfe6ff" />
      <Sky sunset={sunset} t={t} />
      <Sea sunset={sunset} t={t} />
      {/* shark fin circling */}
      {!ended && (() => { const a = t * 0.7 + 1.2, x2 = 540 + Math.cos(a) * 640, y2 = 1470 + Math.sin(a) * 120; return (
        <mesh position={[X(x2), Y(y2) + 0.3, 1.0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.7, 1.4, 4]} /><meshStandardMaterial color="#7d8c9a" roughness={0.6} /></mesh>); })()}
      {/* island */}
      <Box s={[6.7, 0.18, 3.9]} p={[0, -0.34, 0]} c="#ffffff" o={0.55} />
      <Box s={[6.4, 0.5, 3.4]} p={[0, -0.05, 0]} c="#e2b968" />
      <Box s={[6.2, 0.14, 3.2]} p={[0, 0.27, 0]} c="#f4d48f" />
      {[[-2.2, 1.1], [1.2, 1.3], [-0.5, 1.2]].map(([x, z], i) => <Box key={i} s={[0.3, 0.06, 0.3]} p={[x, 0.36, z]} c="#e2b968" />)}
      <Box s={[0.9, 0.5, 0.7]} p={[-2.6, 0.5, 0.9]} c="#9aa5ad" />
      {!ended && <Palm t={t} />}
      {ended ? (
        <>
          {w.rafts.map((r, i) => <Raft key={i} {...r} small />)}
          <group position={[0, 0.3, 0.8]} scale={w.book.scale * 1.7}>
            <Mascot cheer={w.book.cheer} wave={w.book.wave} waveT={t} mouth={w.book.mouth} happy={1} look={[0, 0]} />
          </group>
        </>
      ) : (
        <>
          {/* castaway at the crate */}
          <group position={[X(430) + sx, 1.8 - w.castaway.jump * K, -0.35]} scale={1.5}>
            <Student slump={slump} tired={num("tired")} sad={Math.max(0, num("brow")) * 0.7} surprise={num("wide")} smile={num("smile")} talk={num("mouth")} cheer={cheer} blink={num("blink")} look={pose.look as [number, number]} headTurn={0.1} />
          </group>
          <Box s={[3.05, 0.14, 1.4]} p={[X(430), 0.93, 0.1]} c="#d09b60" />
          <Box s={[3.0, 0.72, 1.3]} p={[X(430), 0.62, 0.1]} c="#b9854e" />
          {[0.35, 0.65].map((y, i) => <Box key={i} s={[3.02, 0.04, 1.32]} p={[X(430), y, 0.1]} c="#8f6234" />)}
          <Box s={[1.5, 0.05, 0.95]} p={[X(400), 1.03, 0.3]} c="#fffdf6" />
          {!w.cardsGone && <Box s={[0.7, 0.1, 0.45]} p={[X(550), 1.05, 0.3]} c="#fffdf6" r={[0, 0.2, 0]} />}
          {/* textbook stack: topples at the slam */}
          <group position={[X(140), 0.34, 0.1]} rotation={[0, 0, -Math.min(1, w.topple) * 0.6]}>
            {[["#c2410c", 1.5], ["#3f4bb5", 1.35], ["#0f766e", 1.45], ["#a14605", 1.3]].map(([c, wd], i) => <Box key={i} s={[wd as number, 0.26, 0.9]} p={[(i % 2) * 0.07, 0.13 + i * 0.27, 0]} c={c as string} />)}
          </group>
          {/* cards in the air */}
          {w.flyingCards.map((c, i) => <Box key={i} s={[0.45, 0.3, 0.04]} p={[X(c.x), Y(c.y), 0.6]} r={[c.rot, 0, c.rot]} c="#fffdf6" />)}
          <group position={[X(w.coco.x), Y(w.coco.y), 0.35]} rotation={[0, 0, (w.coco.rot * Math.PI) / 180]}><Coconut blink={w.coco.blink} /></group>
          {w.gull.show && <group position={[X(w.gull.x), Y(w.gull.y), 0.7]}><Gull flap={w.gull.flap} card={w.gull.card} /></group>}
          {w.wave.show && <Box s={[X(1800) - X(w.wave.front), 1.8, 3.4]} p={[(X(1800) + X(w.wave.front)) / 2, 0.1, 0.4]} c="#7fe3ee" o={0.6 * (1 - w.wave.fade)} />}
          {w.phone.show && (
            <group position={[X(w.phone.x), 1.3, 0.8]} rotation={[0, 0, -0.19]}>
              <Phone draw={w.phone.draw} drawKey={w.phone.k} position={[0, 0, 0]} rotation={[0, 0, 0]} scale={0.75} />
            </group>
          )}
          {w.rafts.map((r, i) => <Raft key={i} {...r} />)}
        </>
      )}
    </>
  );
};

const Raft: React.FC<{ x: number; y: number; pop: number; shirt: string; skin: string; hair: string; small?: boolean }> = ({ x, y, pop, shirt, skin, hair, small }) => {
  if (pop <= 0.01) return null;
  const s = (small ? 0.55 : 1) * pop;
  return (
    <group position={[X(x), Y(y), 1.4]} scale={s}>
      <Box s={[2.6, 0.3, 1.5]} p={[0, 0, 0]} c="#b9854e" />
      {[-0.9, 0, 0.9].map((a) => <Box key={a} s={[0.05, 0.31, 1.52]} p={[a, 0, 0]} c="#8f6234" />)}
      <Box s={[1.5, 0.5, 0.8]} p={[0, 0.4, 0.2]} c="#d09b60" />
      <group position={[0, 1.15, -0.1]} scale={0.8}>
        <Student slump={0.1} smile={1} talk={0} blink={0} look={[0, 0]} cheer={0} />
      </group>
      <Box s={[0.01, 0.01, 0.01]} p={[0, 0, 0]} c={skin + ""} />
      <Box s={[0.01, 0.01, 0.01]} p={[0, 0, 0]} c={hair + ""} />
      <Box s={[0.01, 0.01, 0.01]} p={[0, 0, 0]} c={shirt + ""} />
    </group>
  );
};

export { RoundedBox, THREE, clamp, lerp };
