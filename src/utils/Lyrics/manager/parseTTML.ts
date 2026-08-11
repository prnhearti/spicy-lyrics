import {
  parseTTML as parseAMLLTTML,
  type AmllMetadata,
  type AmllLyricLine,
  type AmllLyricWord,
} from "@applemusic-like-lyrics/ttml";
import Logger from "../../Logger.ts";

const logger = new Logger("TTML Parser");

const TIMING_MODE_KEY = "timingMode";
const SONGWRITERS_KEY = "songwriters";
const WORD_TIMING = "Word";
const MILLISECONDS_PER_SECOND = 1000;

const metadataValue = (metadata: AmllMetadata[], key: string): string[] =>
  metadata.find(([entryKey]) => entryKey === key)?.[1] ?? [];

// The AMLL package parses TTML times into milliseconds (see its `parseTime`),
// while the internal format the applyers consume uses seconds. Convert here so
// the rest of the app can compare directly against the player position (which
// is also reduced to seconds, see `lyrics.ts`).
const toSeconds = (time: number): number => time / MILLISECONDS_PER_SECOND;

// AMLL encodes a word boundary as a trailing space on the word's text (see
// `toAmllLyrics`); split that back into the syllable text plus IsPartOfWord.
const wordToSyllable = (word: AmllLyricWord) => {
  const hasBoundarySpace = word.word.endsWith(" ");
  const syllable: any = {
    Text: hasBoundarySpace ? word.word.slice(0, -1) : word.word,
    StartTime: toSeconds(word.startTime),
    EndTime: toSeconds(word.endTime),
    IsPartOfWord: !hasBoundarySpace,
  };
  if (word.romanWord) syllable.TransliteratedText = word.romanWord;
  return syllable;
};

// Joining the word texts back together reproduces the original line text:
// boundary spaces were baked into the words, so concatenation (not join " ")
// is what restores them.
const lineTextFromWords = (words: AmllLyricWord[]): string =>
  words
    .map((word) => word.word)
    .join("")
    .replace(/ {2,}/g, " ")
    .trim();

const buildSyllableLyrics = (lines: AmllLyricLine[], songWriters: string[]): any => {
  const content: any[] = [];
  let lastLeadGroup: any = null;

  for (const line of lines) {
    const words = line.words ?? [];
    if (words.length === 0) continue;

    const syllables = words.map(wordToSyllable);

    // Background-vocal lines are attached to the preceding lead vocal group,
    // matching how the renderer shows them as sub-lines below their lead line.
    if (line.isBG) {
      if (lastLeadGroup) {
        lastLeadGroup.Background ??= [];
        lastLeadGroup.Background.push({
          StartTime: toSeconds(line.startTime),
          EndTime: toSeconds(line.endTime),
          Syllables: syllables,
        });
        continue;
      }
      // A background line with no preceding lead — fall through and render as a lead line.
    }

    const group: any = {
      Type: "Vocal",
      Lead: {
        StartTime: toSeconds(line.startTime),
        EndTime: toSeconds(line.endTime),
        Syllables: syllables,
      },
    };
    if (line.isDuet) group.OppositeAligned = true;

    content.push(group);
    lastLeadGroup = group;
  }

  const lyrics: any = { Type: "Syllable", Content: content };
  if (songWriters.length > 0) lyrics.SongWriters = songWriters;
  if (content.length > 0) lyrics.StartTime = content[0].Lead.StartTime;
  return lyrics;
};

const buildLineLyrics = (lines: AmllLyricLine[], songWriters: string[]): any => {
  const content = lines
    .map((line) => {
      const text = lineTextFromWords(line.words ?? []);
      if (!text) return null;

      const vocal: any = {
        Type: "Vocal",
        Text: text,
        StartTime: toSeconds(line.startTime),
        EndTime: toSeconds(line.endTime),
      };
      if (line.isDuet) vocal.OppositeAligned = true;
      if (line.romanLyric) vocal.TransliteratedText = line.romanLyric;
      return vocal;
    })
    .filter((vocal): vocal is any => vocal !== null);

  const lyrics: any = { Type: "Line", Content: content };
  if (songWriters.length > 0) lyrics.SongWriters = songWriters;
  if (content.length > 0) lyrics.StartTime = content[0].StartTime;
  return lyrics;
};

/**
 * Parse TTML into the internal (AMLL `ILyric`) format the rest of the app
 * consumes. Replaces the previous server-side `parseTTML` round-trip; the
 * heavy lifting is done locally by `@applemusic-like-lyrics/ttml`.
 */
export async function ParseTTML(ttml: string): Promise<any | null> {
  try {
    const result = parseAMLLTTML(ttml);

    const songWriters = metadataValue(result.metadata, SONGWRITERS_KEY);
    const timingMode = metadataValue(result.metadata, TIMING_MODE_KEY)[0];

    if (timingMode === WORD_TIMING) {
      return buildSyllableLyrics(result.lines, songWriters);
    }
    return buildLineLyrics(result.lines, songWriters);
  } catch (error) {
    logger.error("Failed to parse TTML", error);
    return null;
  }
}
