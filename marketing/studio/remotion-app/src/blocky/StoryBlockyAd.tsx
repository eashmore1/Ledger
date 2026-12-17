// Ledger story ad: failed exam on a rainy night -> Ledger shows up -> study together -> pass.
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeInOut, prog, rand } from "../ledger3d/anim";
import { Variant } from "../ledger3d/data";
import { useFonts } from "../ledger3d/LedgerAd";
import { GameHud } from "./GameHud";
import { Captions, EndCard, grainURL, Hook } from "../ledger3d/Overlay";
import { storyTimeline } from "../ledger3d/storyData";
import { storyBeats, StoryScene3D } from "./StoryBlocky";

export type StoryBlockyAdProps = { variant: Variant; withAudio?: boolean };

export const StoryBlockyAd: React.FC<StoryBlockyAdProps> = ({ variant, withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const tl = useMemo(() => storyTimeline(variant), [variant]);
  const B = storyBeats(tl);
  const fonts = useFonts();
  const endK = easeInOut(prog(t, B.end - 0.05, 0.35));
  const gx = Math.floor(rand(frame) * 256), gy = Math.floor(rand(frame + 7) * 256);
  return (
    <AbsoluteFill style={{ background: "#0a0705" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 42%, #5a52d6 0%, #2d2a8a 60%, #14124a 100%)" }} />
      <AbsoluteFill style={{ opacity: endK, background: "radial-gradient(ellipse 90% 70% at 50% 45%, #ff7a3d 0%, #e2551c 45%, #a83000 100%)" }} />
      {fonts && (
        <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 0, 10], near: 0.1, far: 100 }}>
          <StoryScene3D t={t} tl={tl} aspect={W / H} />
        </ThreeCanvas>
      )}
      {fonts && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <Hook t={t} tl={tl} W={W} H={H} until={B.alone} />
          <Captions t={t} tl={tl} W={W} H={H} hide={(x) => x < B.alone - 0.05 || x >= B.end - 0.05}
            tint={(w) => (tl.L[w.line]?.who === "L" ? "#ffc9a8" : "#ffffff")} />
          <EndCard t={t} a={B.end} cta={B.cta} W={W} H={H} />
          <GameHud t={t} from={B.press + 0.2} until={B.end - 0.05} W={W} H={H} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
          <AbsoluteFill style={{ backgroundImage: `url(${grainURL})`, backgroundPosition: `${gx}px ${gy}px`, mixBlendMode: "overlay", opacity: 0.45 }} />
          {/* light film grade: lifted blacks, warm highlights, a touch of fade */}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,110,.05), rgba(40,60,120,.06))", mixBlendMode: "soft-light" }} />
          <AbsoluteFill style={{ background: "rgba(24,16,40,.06)" }} />
        </AbsoluteFill>
      )}
      {withAudio && <Html5Audio src={staticFile(`ledger-3d-story/mix-${variant}.wav`)} />}
    </AbsoluteFill>
  );
};

export const storyBlockyDuration = (variant: Variant, fps: number) => Math.ceil(storyTimeline(variant).duration * fps);
