// First ad, blocky edition: same choreography and voice as Ledger3D, drawn as a game world.
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeInOut, prog } from "../ledger3d/anim";
import { timeline, Variant } from "../ledger3d/data";
import { useFonts } from "../ledger3d/LedgerAd";
import { Overlay } from "../ledger3d/Overlay";
import { GameHud } from "./GameHud";
import { beats, Scene3D } from "./SceneBlocky";

export type LedgerBlockyAdProps = { variant: Variant; withAudio?: boolean };

export const LedgerBlockyAd: React.FC<LedgerBlockyAdProps> = ({ variant, withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const tl = useMemo(() => timeline(variant), [variant]);
  const B = beats(tl);
  const fonts = useFonts();
  const hookK = 1 - easeInOut(prog(t, B.meet - 0.1, 0.3));
  const endK = easeInOut(prog(t, B.end - 0.05, 0.35));
  return (
    <AbsoluteFill style={{ background: "#14124a" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 42%, #7a4fe0 0%, #3a2a9a 55%, #181456 100%)" }} />
      <AbsoluteFill style={{ opacity: hookK, background: "radial-gradient(ellipse 80% 60% at 50% 40%, #3a6af0 0%, #1d2f9a 55%, #0c1250 100%)" }} />
      <AbsoluteFill style={{ opacity: endK, background: "radial-gradient(ellipse 90% 70% at 50% 45%, #ff8a4d 0%, #f06a24 45%, #b03800 100%)" }} />
      {fonts && (
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 0, 10], near: 0.1, far: 100 }}>
          <Scene3D t={t} tl={tl} aspect={width / height} />
        </ThreeCanvas>
      )}
      {fonts && <Overlay t={t} tl={tl} W={width} H={height} />}
      {fonts && <GameHud t={t} from={B.live} until={B.nobody + 0.5} W={width} H={height} top={0.13} />}
      {withAudio && <Html5Audio src={staticFile(`ledger-3d/mix-${variant}.wav`)} />}
    </AbsoluteFill>
  );
};

export const ledgerBlockyDuration = (variant: Variant, fps: number) => Math.ceil(timeline(variant).duration * fps);
