import { TTMLParser, TTMLGenerator } from "@applemusic-like-lyrics/ttml";
import type { TTMLResult } from "@applemusic-like-lyrics/ttml";
import { LocalLyricsManager } from "../../../utils/Lyrics/manager/index.ts";
import { SpotifyPlayer } from "../../Global/SpotifyPlayer.ts";
import { $document } from "../state/store";

export function parseTTMLString(ttml: string): TTMLResult {
  return TTMLParser.parse(ttml);
}

export function generateTTMLString(result: TTMLResult): string {
  return TTMLGenerator.generate(result);
}

export async function loadForCurrentTrack(): Promise<boolean> {
  const uri = SpotifyPlayer.GetUri();
  if (!uri) {
    $document.set({ metadata: {}, lines: [] } as TTMLResult);
    return false;
  }

  const raw = await LocalLyricsManager.getRaw(uri);
  if (!raw) {
    $document.set({ metadata: {}, lines: [] } as TTMLResult);
    return false;
  }

  const parsed = parseTTMLString(raw);
  $document.set(parsed);
  return true;
}

export async function saveCurrentDocument(): Promise<boolean> {
  const uri = SpotifyPlayer.GetUri();
  const doc = $document.get();
  if (!uri || !doc) return false;

  const ttmlString = generateTTMLString(doc);
  await LocalLyricsManager.put(uri, ttmlString);
  return true;
}
