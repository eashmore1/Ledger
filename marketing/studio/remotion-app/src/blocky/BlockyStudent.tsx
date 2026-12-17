// The CPA candidate as a chunky blocky game avatar: cube head with a pixel face, box torso
// and limbs. Same props as ledger3d/Student so every scene can swap it in.
import { RoundedBox } from "@react-three/drei";
import type { StudentPose } from "../ledger3d/Student";

const SKIN = "#f2c28b", SKIN_D = "#d9a06a", HAIR = "#3b2a20", HOODIE = "#2a7fd6", HOODIE_D = "#1f63a8", INK = "#1b1b24";
const mat = (c: string, r = 0.55) => <meshStandardMaterial color={c} roughness={r} />;

export const Student: React.FC<StudentPose & { position?: [number, number, number]; scale?: number }> = ({
  slump = 0, tired = 0, sad = 0, surprise = 0, smile = 0, talk = 0, cheer = 0, blink = 0, look = [0, 0], headTurn = 0,
  position = [0, 0, 0], scale = 1,
}) => {
  const headTilt = slump * 0.38 - surprise * 0.08 - cheer * 0.1;
  const lid = Math.min(1, Math.max(tired * 0.55, blink));
  const eyeOpen = 1 + surprise * 0.25;
  const browIn = (sad - surprise * 0.2) * 0.4;
  const armUp = cheer;
  const open = Math.max(talk, surprise * 0.8);
  return (
    <group position={position} scale={scale}>
      <group rotation={[slump * 0.18, 0, 0]}>
        {/* torso: blue hoodie block */}
        <RoundedBox args={[1.15, 1.25, 0.6]} radius={0.05} smoothness={2} position={[0, -0.32, 0]}>{mat(HOODIE, 0.7)}</RoundedBox>
        <RoundedBox args={[0.95, 0.2, 0.3]} radius={0.04} position={[0, 0.26, -0.2]}>{mat(HOODIE_D, 0.8)}</RoundedBox>
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, 0.02, 0.31]}><boxGeometry args={[0.035, 0.24, 0.03]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
        ))}
        <mesh position={[0, 0.33, 0]}><boxGeometry args={[0.3, 0.22, 0.3]} />{mat(SKIN_D)}</mesh>
        {/* arms */}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.62, 0.05, 0]} rotation={[-(1 - armUp) * 0.9 + armUp * 0.2, 0, sd * (0.15 + armUp * 2.5)]}>
            <RoundedBox args={[0.27, 0.66, 0.27]} radius={0.03} position={[0, -0.32, 0]}>{mat(HOODIE, 0.7)}</RoundedBox>
            <group position={[0, -0.62, 0]} rotation={[-(1 - armUp) * 0.9, 0, -sd * armUp * 0.3]}>
              <RoundedBox args={[0.25, 0.62, 0.25]} radius={0.03} position={[0, -0.28, 0]}>{mat(HOODIE, 0.7)}</RoundedBox>
              <RoundedBox args={[0.23, 0.22, 0.23]} radius={0.03} position={[0, -0.62, 0]}>{mat(SKIN)}</RoundedBox>
            </group>
          </group>
        ))}
        {/* head: a cube */}
        <group position={[0, 0.48, 0.02]} rotation={[headTilt, headTurn, 0]}>
          <group position={[0, 0.32, 0]}>
            <RoundedBox args={[0.88, 0.9, 0.82]} radius={0.06} smoothness={2}>{mat(SKIN, 0.5)}</RoundedBox>
            {/* hair: block cap, fringe, side blocks */}
            <RoundedBox args={[0.94, 0.26, 0.88]} radius={0.04} position={[0, 0.46, -0.01]}>{mat(HAIR, 0.8)}</RoundedBox>
            <RoundedBox args={[0.92, 0.16, 0.16]} radius={0.03} position={[0.02, 0.32, 0.42]} rotation={[0, 0, -0.06]}>{mat(HAIR, 0.8)}</RoundedBox>
            {[-1, 1].map((sd) => <RoundedBox key={sd} args={[0.1, 0.5, 0.84]} radius={0.03} position={[sd * 0.47, 0.18, -0.02]}>{mat(HAIR, 0.8)}</RoundedBox>)}
            {/* eyes */}
            {[-1, 1].map((sd) => (
              <group key={sd} position={[sd * 0.2, 0.05, 0.415]}>
                <mesh scale={[1, eyeOpen, 1]}><boxGeometry args={[0.2, 0.22, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>
                <mesh position={[look[0] * 0.04, look[1] * 0.04, 0.014]}><boxGeometry args={[0.1, 0.13, 0.02]} /><meshStandardMaterial color={INK} /></mesh>
                <mesh position={[look[0] * 0.04 - 0.02, look[1] * 0.04 + 0.03, 0.026]}><boxGeometry args={[0.035, 0.035, 0.01]} /><meshBasicMaterial color="#fff" /></mesh>
                {lid > 0.02 && <mesh position={[0, 0.11 * eyeOpen - 0.11 * eyeOpen * lid, 0.03]}><boxGeometry args={[0.22, 0.22 * lid + 0.01, 0.02]} />{mat(SKIN)}</mesh>}
                {tired > 0.1 && <mesh position={[0, -0.15, 0.012]}><boxGeometry args={[0.18, 0.03, 0.01]} /><meshBasicMaterial color="#b9764f" transparent opacity={tired * 0.7} /></mesh>}
                <mesh position={[0, 0.2 + surprise * 0.07 - tired * 0.02, 0.02]} rotation={[0, 0, -sd * browIn]}><boxGeometry args={[0.24, 0.05, 0.03]} />{mat(HAIR)}</mesh>
              </group>
            ))}
            {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.3, -0.12, 0.412]}><boxGeometry args={[0.12, 0.09, 0.01]} /><meshBasicMaterial color="#ff8a7a" transparent opacity={0.4 + smile * 0.3} /></mesh>)}
            {/* mouth: pixel smile / frown, or an open box */}
            <group position={[0, -0.24, 0.415]}>
              {open > 0.08 ? (
                <group>
                  <mesh><boxGeometry args={[0.24 + smile * 0.06, 0.04 + open * 0.24, 0.02]} /><meshBasicMaterial color="#3d1510" /></mesh>
                  <mesh position={[0, 0.02 + open * 0.1, 0.012]}><boxGeometry args={[0.18, 0.035, 0.01]} /><meshBasicMaterial color="#f6efe8" /></mesh>
                  {open > 0.4 && <mesh position={[0, -0.03 - open * 0.06, 0.012]}><boxGeometry args={[0.14, 0.05, 0.01]} /><meshBasicMaterial color="#e0665c" /></mesh>}
                </group>
              ) : Math.max(smile, sad) < 0.2 ? (
                <mesh><boxGeometry args={[0.26, 0.04, 0.02]} /><meshBasicMaterial color={INK} /></mesh>
              ) : (
                <group>
                  {[0, 1, 2, 3, 4].map((i) => {
                    const edge = Math.abs(i - 2) / 2; // 0 centre .. 1 ends
                    const y = smile > sad ? edge * 0.06 : (1 - edge) * 0.05;
                    return <mesh key={i} position={[(i - 2) * 0.065, y, 0]}><boxGeometry args={[0.07, 0.04, 0.02]} /><meshBasicMaterial color={INK} /></mesh>;
                  })}
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
