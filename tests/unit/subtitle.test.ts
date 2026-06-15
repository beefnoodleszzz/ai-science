import { describe, it, expect } from "vitest";
import { splitTextToCues, formatTimeSrt, formatTimeAss, generateSrt, generateAss } from "../../packages/subtitle/src/index";

describe("Subtitle Utilities - splitTextToCues", () => {
  it("should split plain text by punctuation and limit character size", () => {
    const text = "这是一个比较长的句子，我们希望它可以被正确地拆分成短字幕。";
    const cues = splitTextToCues(text, 0, 10, ["拆分", "短字幕"]);

    expect(cues.length).toBeGreaterThan(1);
    
    // First cue should start at 0
    expect(cues[0]!.start).toBe(0);
    
    // End time of the last cue should equal start + duration
    expect(cues[cues.length - 1]!.end).toBeCloseTo(10, 1);

    // Verify highlights
    const hasHighlights = cues.some(c => c.highlightedWords.length > 0);
    expect(hasHighlights).toBe(true);
  });

  it("should return empty array for empty input text", () => {
    const cues = splitTextToCues("", 0, 10);
    expect(cues).toEqual([]);
  });
});

describe("Subtitle Utilities - Timestamps Formatting", () => {
  it("should correctly format SRT timestamp", () => {
    const srtTime = formatTimeSrt(3665.123); // 1h 1m 5s 123ms
    expect(srtTime).toBe("01:01:05,123");
  });

  it("should correctly format ASS timestamp", () => {
    const assTime = formatTimeAss(3665.123); // 1h 1m 5s 120ms (cs: centiseconds)
    expect(assTime).toBe("1:01:05.12");
  });
});

describe("Subtitle Utilities - File Generators", () => {
  const mockCues = [
    {
      id: "0_0",
      start: 1.2,
      end: 3.4,
      text: "首帧测试",
      highlightedWords: ["测试"],
    },
  ];

  it("should generate SRT content with bold tags for highlights", () => {
    const srt = generateSrt(mockCues);
    expect(srt).toContain("1\n");
    expect(srt).toContain("00:00:01,200 --> 00:00:03,400\n");
    expect(srt).toContain("首帧<b>测试</b>\n");
  });

  it("should generate ASS content with inline style color codes", () => {
    const ass = generateAss(mockCues);
    expect(ass).toContain("[Script Info]");
    expect(ass).toContain("[Events]");
    expect(ass).toContain("Dialogue: 0,0:00:01.20,0:00:03.40,Default,,0000,0000,0000,,首帧{\\c&H00F5FF&}测试{\\c&HFFFFFF&}");
  });
});
