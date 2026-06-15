export interface SubtitleCue {
  id: string;
  start: number; // in seconds
  end: number;   // in seconds
  text: string;
  highlightedWords: string[];
}

/**
 * Splits a long segment text into subtitle cues.
 * Distributes time evenly based on character count.
 */
export function splitTextToCues(
  text: string,
  startTime: number,
  duration: number,
  emphasisWords: string[] = []
): SubtitleCue[] {
  // Clean text and split by punctuation first
  const clauses = text
    .split(/[,.?!;，。？！；\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const subClauses: string[] = [];
  for (const clause of clauses) {
    let current = clause;
    // Further split long clauses to fit 8-14 character limits
    while (current.length > 14) {
      // Prefer breaking at 10-12 chars
      const len = current.length >= 20 ? 10 : Math.ceil(current.length / 2);
      subClauses.push(current.substring(0, len));
      current = current.substring(len);
    }
    if (current.length > 0) {
      subClauses.push(current);
    }
  }

  if (subClauses.length === 0) return [];

  // Distribute time proportionally to character length
  const totalChars = subClauses.reduce((sum, s) => sum + s.length, 0);
  let currentStart = startTime;
  const cues: SubtitleCue[] = [];

  for (let i = 0; i < subClauses.length; i++) {
    const sText = subClauses[i]!;
    const share = sText.length / totalChars;
    const sDuration = duration * share;
    const sEnd = currentStart + sDuration;

    // Find highlighted words present in this cue
    const highlights = emphasisWords.filter((w) => sText.includes(w));

    cues.push({
      id: `${startTime.toFixed(2)}_${i}`,
      start: Number(currentStart.toFixed(3)),
      end: Number(sEnd.toFixed(3)),
      text: sText,
      highlightedWords: highlights,
    });

    currentStart = sEnd;
  }

  return cues;
}

/**
 * Formats seconds into SRT timestamp: HH:MM:SS,mmm
 */
export function formatTimeSrt(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  const pad = (n: number) => n.toString().padStart(2, "0");
  const padMs = (n: number) => n.toString().padStart(3, "0");

  return `${pad(h)}:${pad(m)}:${pad(s)},${padMs(ms)}`;
}

/**
 * Formats seconds into ASS timestamp: H:MM:SS.cc
 */
export function formatTimeAss(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.floor((seconds % 1) * 100);

  const pad = (n: number) => n.toString().padStart(2, "0");

  return `${h}:${pad(m)}:${pad(s)}.${pad(cs)}`;
}

/**
 * Generates SubRip (SRT) format file content.
 */
export function generateSrt(cues: SubtitleCue[]): string {
  let srt = "";
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i]!;
    srt += `${i + 1}\n`;
    srt += `${formatTimeSrt(cue.start)} --> ${formatTimeSrt(cue.end)}\n`;
    // For SRT, bold highlights can be represented via <b> tags
    let text = cue.text;
    for (const hw of cue.highlightedWords) {
      text = text.replace(hw, `<b>${hw}</b>`);
    }
    srt += `${text}\n\n`;
  }
  return srt;
}

/**
 * Generates SubStation Alpha (ASS) format file content with customizable style and styles variables.
 */
export function generateAss(cues: SubtitleCue[], fontFamily = "Plus Jakarta Sans"): string {
  let ass = `[Script Info]
Title: AI 科普平台字幕
ScriptType: v4.00+
WrapStyle: 0
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontFamily},72,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,3,0,2,20,20,160,1
Style: Highlight,${fontFamily},72,&H0000F5FF,&H000000FF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,3,0,2,20,20,160,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  for (const cue of cues) {
    const startStr = formatTimeAss(cue.start);
    const endStr = formatTimeAss(cue.end);

    // Apply inline colour overrides for highlights using ASS tag {\c&H[BB][GG][RR]&} (Yellow/Gold color: &H00F5FF&)
    let text = cue.text;
    for (const hw of cue.highlightedWords) {
      text = text.replace(hw, `{\\c&H00F5FF&}${hw}{\\c&HFFFFFF&}`);
    }

    ass += `Dialogue: 0,${startStr},${endStr},Default,,0000,0000,0000,,${text}\n`;
  }

  return ass;
}
