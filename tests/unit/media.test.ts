import { describe, it, expect } from "vitest";
import { assertPublishable, MediaProbe } from "../../packages/media/src/probe";

describe("Media Utilities - assertPublishable", () => {
  it("should pass when video and audio streams are fully populated and valid", () => {
    const validProbe: MediaProbe = {
      format: {
        duration: "15.5",
        bit_rate: "5000000",
        format_name: "mov,mp4,m4a,3gp,3g2,mj2",
      },
      streams: [
        {
          codec_type: "video",
          width: 1080,
          height: 1920,
          codec_name: "h264",
        },
        {
          codec_type: "audio",
          codec_name: "aac",
        },
      ],
    };

    expect(() => assertPublishable(validProbe)).not.toThrow();
  });

  it("should throw error if video stream is missing", () => {
    const invalidProbe: MediaProbe = {
      format: { duration: "10.0" },
      streams: [
        { codec_type: "audio", codec_name: "aac" },
      ],
    };

    expect(() => assertPublishable(invalidProbe)).toThrow("缺少视频流");
  });

  it("should throw error if audio stream is missing", () => {
    const invalidProbe: MediaProbe = {
      format: { duration: "10.0" },
      streams: [
        { codec_type: "video", width: 1920, height: 1080 },
      ],
    };

    expect(() => assertPublishable(invalidProbe)).toThrow("缺少音频流");
  });

  it("should throw error if duration is missing", () => {
    const invalidProbe: MediaProbe = {
      format: {},
      streams: [
        { codec_type: "video", width: 1920, height: 1080 },
        { codec_type: "audio" },
      ],
    };

    expect(() => assertPublishable(invalidProbe)).toThrow("时长为空");
  });
});
