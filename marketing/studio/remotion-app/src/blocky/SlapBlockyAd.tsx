// "Slap" ad: a textbook slaps a phone out of a student's hand -> Ledger intro -> hit start.
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { backOut, easeIn, easeInOut, easeOut, prog, rand } from "../ledger3d/anim";
import { Variant } from "../ledger3d/data";
import { useFonts } from "../ledger3d/LedgerAd";
import { GameHud } from "./GameHud";
import { Captions, EndCard, grainURL, Hook } from "../ledger3d/Overlay";
import { SANS } from "../ledger3d/screens";
import { slapTimeline } from "../ledger3d/slapData";
import { slapBeats, SlapScene3D } from "./SlapBlocky";

export type SlapBlockyAdProps = { variant: Variant; withAudio?: boolean };

const OUTLINE = "#0b0710";

export const SlapBlockyAd: React.FC<SlapBlockyAdProps> = ({ variant, withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const tl = useMemo(() => slapTimeline(), [variant]);
  const B = slapBeats(tl);
  const fonts = useFonts();
  const endK = easeInOut(prog(t, B.end - 0.05, 0.35));
  const gx = Math.floor(rand(frame) * 256), gy = Math.floor(rand(frame + 7) * 256);
  // SMACK! pops at the hit; a white flash when the phone hits the lens
  const sk = t >= B.slap && t < B.slap + 0.55 ? backOut(prog(t, B.slap, 0.14), 3) * (1 - easeIn(prog(t, B.slap + 0.4, 0.15))) : 0;
  const lens = t >= B.slap + 0.4 && t < B.slap + 0.56 ? 1 - prog(t, B.slap + 0.44, 0.12) : 0;
  return (
    <AbsoluteFill style={{ background: "#0a0705" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 42%, #5a52d6 0%, #2d2a8a 60%, #14124a 100%)" }} />
      <AbsoluteFill style={{ opacity: endK, background: "radial-gradient(ellipse 90% 70% at 50% 45%, #ff7a3d 0%, #e2551c 45%, #a83000 100%)" }} />
      {fonts && (
        <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 0, 10], near: 0.1, far: 100 }}>
          <SlapScene3D t={t} tl={tl} aspect={W / H} />
        </ThreeCanvas>
      )}
      {fonts && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <Hook t={t} tl={tl} W={W} H={H} until={B.hookEnd} />
          {sk > 0 && (
            <div style={{
              position: "absolute", left: W * 0.08, top: H * 0.5, fontFamily: SANS, fontWeight: 900, fontSize: 210, letterSpacing: "-0.03em",
              color: "#FFE600", transform: `rotate(-9deg) scale(${sk})`, transformOrigin: "30% 60%",
              WebkitTextStroke: `16px ${OUTLINE}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${OUTLINE}`,
            }}>SMACK!</div>
          )}
          <Captions t={t} tl={tl} W={W} H={H} hide={(x) => x < B.huh - 0.05 || x >= B.end - 0.05}
            tint={(w) => (tl.L[w.line]?.who === "L" ? "#ffc9a8" : "#ffffff")} />
          <EndCard t={t} a={B.end} cta={B.cta} W={W} H={H} />
          <GameHud t={t} from={B.intro + 0.3} until={B.end - 0.05} W={W} H={H} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
          <AbsoluteFill style={{ backgroundImage: `url(${grainURL})`, backgroundPosition: `${gx}px ${gy}px`, mixBlendMode: "overlay", opacity: 0.45 }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,110,.05), rgba(40,60,120,.06))", mixBlendMode: "soft-light" }} />
          <AbsoluteFill style={{ background: "rgba(24,16,40,.06)" }} />
          {lens > 0 && <AbsoluteFill style={{ background: "#fff", opacity: easeOut(lens) * 0.95 }} />}
        </AbsoluteFill>
      )}
      {withAudio && <Html5Audio src={staticFile(`ledger-slap/mix-A.wav`)} />}
    </AbsoluteFill>
  );
};

export const slapBlockyDuration = (variant: Variant, fps: number) => Math.ceil(slapTimeline().duration * fps);
