import { Composition } from "remotion";
import { adDuration, LedgerAd, LedgerAdProps } from "./ledger3d/LedgerAd";
import { StoryAd, StoryAdProps, storyDuration } from "./ledger3d/StoryAd";
import { HusAd, HusAdProps, husDuration } from "./ledger3d/HusAd";
import { ScrollAd, ScrollAdProps, scrollDuration } from "./ledger3d/ScrollAd";
import { SlapAd, SlapAdProps, slapDuration } from "./ledger3d/SlapAd";
import { StoryBlockyAd, StoryBlockyAdProps, storyBlockyDuration } from "./blocky/StoryBlockyAd";
import { ScrollBlockyAd, ScrollBlockyAdProps, scrollBlockyDuration } from "./blocky/ScrollBlockyAd";
import { SlapBlockyAd, SlapBlockyAdProps, slapBlockyDuration } from "./blocky/SlapBlockyAd";
import { LedgerBlockyAd, LedgerBlockyAdProps, ledgerBlockyDuration } from "./blocky/LedgerBlockyAd";
import { IslandBlockyAd, IslandBlockyAdProps, islandBlockyDuration } from "./blocky/IslandBlockyAd";
import { IslandAd, IslandAdProps, islandDuration } from "./island/IslandAd";
import { HussAd, HussAdProps, hussDuration } from "./ledger3d/HussAd";

const FPS = 30;
const meta = ({ props }: { props: LedgerAdProps }) => ({ durationInFrames: adDuration(props.variant, FPS) });

export const RemotionRoot: React.FC = () => (
  <>
    {/* Studio presets: vertical for TikTok / Reels / Shorts, widescreen for YouTube / Meta feed */}
    <Composition id="ViralVertical3D" component={LedgerAd} fps={FPS} width={1080} height={1920} durationInFrames={840}
      defaultProps={{ variant: "A", withAudio: true } as LedgerAdProps} calculateMetadata={meta} />
    <Composition id="WidescreenAd3D" component={LedgerAd} fps={FPS} width={1920} height={1080} durationInFrames={840}
      defaultProps={{ variant: "A", withAudio: true } as LedgerAdProps} calculateMetadata={meta} />
    {/* Hook A/B/C test cuts of the Ledger ad */}
    {(["A", "B", "C"] as const).map((v) => (
      <Composition key={v} id={`Ledger3D-${v}`} component={LedgerAd} fps={FPS} width={1080} height={1920} durationInFrames={840}
        defaultProps={{ variant: v, withAudio: true } as LedgerAdProps} calculateMetadata={meta} />
    ))}
    {/* Story cut: failed exam on a rainy night -> Ledger -> pass */}
    {(["A", "B", "C"] as const).map((v) => (
      <Composition key={`s${v}`} id={`LedgerStory3D-${v}`} component={StoryAd} fps={FPS} width={1080} height={1920} durationInFrames={840}
        defaultProps={{ variant: v, withAudio: true } as StoryAdProps}
        calculateMetadata={({ props }: { props: StoryAdProps }) => ({ durationInFrames: storyDuration(props.variant, FPS) })} />
    ))}
    {/* "One more video": caught scrolling at 11:47 PM, Sarah is studying, hit start */}
    <Composition id="LedgerScroll-A" component={ScrollAd} fps={FPS} width={1080} height={1920} durationInFrames={690}
      defaultProps={{ variant: "A", withAudio: true } as ScrollAdProps}
      calculateMetadata={({ props }: { props: ScrollAdProps }) => ({ durationInFrames: scrollDuration(props.variant, FPS) })} />
    <Composition id="LedgerSlap-A" component={SlapAd} fps={FPS} width={1080} height={1920} durationInFrames={930}
      defaultProps={{ variant: "A", withAudio: true } as SlapAdProps}
      calculateMetadata={({ props }: { props: SlapAdProps }) => ({ durationInFrames: slapDuration(props.variant, FPS) })} />
    {(["A", "B", "C"] as const).map((v) => (
      <Composition key={`sb${v}`} id={`LedgerStoryBlocky-${v}`} component={StoryBlockyAd} fps={FPS} width={1080} height={1920} durationInFrames={840}
        defaultProps={{ variant: v, withAudio: true } as StoryBlockyAdProps}
        calculateMetadata={({ props }: { props: StoryBlockyAdProps }) => ({ durationInFrames: storyBlockyDuration(props.variant, FPS) })} />
    ))}
    <Composition id="LedgerScrollBlocky-A" component={ScrollBlockyAd} fps={FPS} width={1080} height={1920} durationInFrames={690}
      defaultProps={{ variant: "A", withAudio: true } as ScrollBlockyAdProps}
      calculateMetadata={({ props }: { props: ScrollBlockyAdProps }) => ({ durationInFrames: scrollBlockyDuration(props.variant, FPS) })} />
    <Composition id="LedgerSlapBlocky-A" component={SlapBlockyAd} fps={FPS} width={1080} height={1920} durationInFrames={930}
      defaultProps={{ variant: "A", withAudio: true } as SlapBlockyAdProps}
      calculateMetadata={({ props }: { props: SlapBlockyAdProps }) => ({ durationInFrames: slapBlockyDuration(props.variant, FPS) })} />
    {(["A", "B", "C"] as const).map((v) => (
      <Composition key={`lb${v}`} id={`LedgerBlocky-${v}`} component={LedgerBlockyAd} fps={FPS} width={1080} height={1920} durationInFrames={900}
        defaultProps={{ variant: v, withAudio: true } as LedgerBlockyAdProps}
        calculateMetadata={({ props }: { props: LedgerBlockyAdProps }) => ({ durationInFrames: ledgerBlockyDuration(props.variant, FPS) })} />
    ))}
    <Composition id="LedgerIslandBlocky-A" component={IslandBlockyAd} fps={FPS} width={1080} height={1920} durationInFrames={800}
      defaultProps={{ withAudio: true } as IslandBlockyAdProps}
      calculateMetadata={() => ({ durationInFrames: islandBlockyDuration(FPS) })} />
    <Composition id="LedgerIsland-A" component={IslandAd} fps={FPS} width={1080} height={1920} durationInFrames={800}
      defaultProps={{ withAudio: true } as IslandAdProps}
      calculateMetadata={() => ({ durationInFrames: islandDuration(FPS) })} />
    {/* Meme cut: "huss huss huss / while they're out partying" */}
    {(["A", "B", "C"] as const).map((v) => (
      <Composition key={`hs${v}`} id={`LedgerHuss-${v}`} component={HussAd} fps={FPS} width={1080} height={1920} durationInFrames={510}
        defaultProps={{ variant: v, withAudio: true } as HussAdProps}
        calculateMetadata={({ props }: { props: HussAdProps }) => ({ durationInFrames: hussDuration(props.variant, FPS) })} />
    ))}
    {/* Bonus cut: Ledger sprints the desk to save the streak */}
    {(["A", "B", "C"] as const).map((v) => (
      <Composition key={`h${v}`} id={`LedgerHus-${v}`} component={HusAd} fps={FPS} width={1080} height={1920} durationInFrames={540}
        defaultProps={{ variant: v, withAudio: true } as HusAdProps}
        calculateMetadata={({ props }: { props: HusAdProps }) => ({ durationInFrames: husDuration(props.variant, FPS) })} />
    ))}
  </>
);
