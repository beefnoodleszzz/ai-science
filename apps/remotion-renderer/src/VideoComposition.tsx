import React from "react";
import { AbsoluteFill, Sequence, Audio, Video, useCurrentFrame, useVideoConfig } from "remotion";
import { HookCard, InfoCard, EndingCard } from "@studio/templates";

export interface SubtitleCue {
  id: string;
  start: number;
  end: number;
  text: string;
  highlightedWords: string[];
}

export interface RemotionScene {
  id: string;
  segmentId: string;
  order: number;
  startTime: number; // in seconds
  endTime: number;   // in seconds
  visualType: string;
  templateId: string;
  assetPath?: string; // Local video or image path
  layoutConfig?: Record<string, any>;
}

export interface VideoCompositionProps {
  scenes: RemotionScene[];
  subtitles: SubtitleCue[];
  voiceAudioPath?: string;
  bgmAudioPath?: string;
}

export const VideoComposition: React.FC<VideoCompositionProps> = ({
  scenes,
  subtitles,
  voiceAudioPath,
  bgmAudioPath,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Find active subtitle cue for the current frame time
  const activeCue = subtitles.find(
    (cue) => currentTime >= cue.start && currentTime <= cue.end
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* 1. Main visual sequences based on storyboard scenes */}
      {scenes.map((scene) => {
        const startFrame = Math.round(scene.startTime * fps);
        const durationFrames = Math.max(
          1,
          Math.round((scene.endTime - scene.startTime) * fps)
        );

        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={durationFrames}
            layout="absolute-fill"
          >
            <SceneRenderer scene={scene} />
          </Sequence>
        );
      })}

      {/* 2. Audio tracks */}
      {voiceAudioPath && <Audio src={voiceAudioPath} volume={1.3} />}
      {bgmAudioPath && <Audio src={bgmAudioPath} volume={0.12} />}

      {/* 3. Subtitles Overlay Layer */}
      {activeCue && (
        <div
          style={{
            position: "absolute",
            bottom: "160px",
            left: "0",
            right: "0",
            display: "flex",
            justifyContent: "center",
            padding: "0 80px",
            zIndex: 10,
          }}
        >
          <div
            style={{
              background: "rgba(10, 14, 20, 0.85)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "14px",
              padding: "16px 30px",
              fontSize: "46px",
              fontWeight: 700,
              color: "#FFFFFF",
              textAlign: "center",
              lineHeight: "1.4",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
              maxWidth: "900px",
            }}
          >
            <SubtitleText cue={activeCue} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * Scene renderer helper
 */
const SceneRenderer: React.FC<{ scene: RemotionScene }> = ({ scene }) => {
  const layout = scene.layoutConfig || {};

  switch (scene.visualType) {
    case "hook_card":
      return (
        <HookCard
          title={layout.title || "今日AI重大更新"}
          subtitle={layout.subtitle || "看懂这招，效率翻倍"}
          theme={layout.theme || "dark_tech"}
        />
      );

    case "info_card":
      return (
        <InfoCard
          title={layout.title || "核心技术细节"}
          points={layout.points || ["支持多模态输入", "支持本地离线推理"]}
          type={layout.type}
        />
      );

    case "ending_card":
      return (
        <EndingCard
          claim={layout.claim || "工作流决定未来生产力"}
          cta={layout.cta}
          logoText={layout.logoText}
        />
      );

    case "screen_record":
      if (scene.assetPath) {
        return (
          <Video
            src={scene.assetPath}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              backgroundColor: "#131722",
            }}
            volume={0} // Muted because main voice track handles it
          />
        );
      }
      return <MediaPlaceholder label="录屏素材加载中..." />;

    case "screenshot":
      if (scene.assetPath) {
        return (
          <img
            src={scene.assetPath}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              backgroundColor: "#131722",
            }}
            alt="screenshot"
          />
        );
      }
      return <MediaPlaceholder label="截图素材加载中..." />;

    default:
      return <MediaPlaceholder label={`[${scene.visualType}] 场景内容`} />;
  }
};

const MediaPlaceholder: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill
    style={{
      backgroundColor: "#131722",
      border: "4px dashed rgba(255,255,255,0.06)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      color: "#6B7280",
      fontSize: "36px",
      fontFamily: "sans-serif",
    }}
  >
    {label}
  </AbsoluteFill>
);

/**
 * Renders subtitle text, highlighting specified words in gold.
 */
const SubtitleText: React.FC<{ cue: SubtitleCue }> = ({ cue }) => {
  if (cue.highlightedWords.length === 0) {
    return <span>{cue.text}</span>;
  }

  // Create a regex to match any of the highlighted words
  const pattern = new RegExp(`(${cue.highlightedWords.map((w) => escapeRegExp(w)).join("|")})`, "g");
  const parts = cue.text.split(pattern);

  return (
    <>
      {parts.map((part, i) => {
        const isHighlighted = cue.highlightedWords.includes(part);
        return (
          <span
            key={i}
            style={isHighlighted ? { color: "#F59E0B", textShadow: "0 0 10px rgba(245,158,11,0.2)" } : undefined}
          >
            {part}
          </span>
        );
      })}
    </>
  );
};

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
