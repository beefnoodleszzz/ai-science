import { Composition } from "remotion";
import { VideoComposition } from "./VideoComposition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ScienceVideo"
      component={VideoComposition as any}
      durationInFrames={1500} // fallback default (50 seconds at 30fps)
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        scriptSegments: [
          {
            id: "1",
            order: 1,
            role: "hook",
            voiceText: "这是一个默认的科普口播示例。",
            subtitleText: "这是一个默认的科普口播示例。",
            visualIntent: "大字卡",
            evidenceRequired: false,
            estimatedSeconds: 4,
            emphasisWords: ["科普口播"],
            emotion: "neutral",
          },
        ],
        scenes: [
          {
            id: "scene_1",
            segmentId: "1",
            order: 1,
            startTime: 0,
            endTime: 4,
            visualType: "hook_card",
            templateId: "hook_big_text_v1",
            assetIds: [],
            layoutConfig: {},
            motionConfig: {},
          },
        ],
        voiceAudioPath: "",
        bgmAudioPath: "",
      }}
    />
  );
};
