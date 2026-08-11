import type { TTMLResult } from "@applemusic-like-lyrics/ttml";
import { LocalLyricsManager } from "../../../utils/Lyrics/manager/index.ts";
import { SpotifyPlayer } from "../../Global/SpotifyPlayer.ts";
import { $ttml, $targetUri, $saved } from "../state/store";

export async function loadForCurrentTrack(): Promise<boolean> {
  const uri = SpotifyPlayer.GetUri();
  $targetUri.set(uri ?? null);
  if (!uri) {
    $ttml.set({ metadata: {}, lines: [] } as TTMLResult);
    $saved.set(true);
    return false;
  }
  const raw = await LocalLyricsManager.getRaw(uri);
  if (!raw) {
    $ttml.set({ metadata: {}, lines: [] } as TTMLResult);
    $saved.set(true);
    return false;
  }
  $ttml.set(TTMLParser.parse(raw));
  $saved.set(true);
  return true;
}

export async function saveCurrentTTML(): Promise<boolean> {
  const uri = $targetUri.get() ?? SpotifyPlayer.GetUri();
  const ttml = $ttml.get();
  if (!uri || !ttml) return false;

  const ttmlString = TTMLGenerator.generate(ttml);
  await LocalLyricsManager.put(uri, ttmlString);
  return true;
}
