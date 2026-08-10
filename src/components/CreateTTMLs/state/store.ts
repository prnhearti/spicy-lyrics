import { atom } from "nanostores";
import type { TTMLResult } from "@applemusic-like-lyrics/ttml";

export type EditorLine = { text: string; begin?: number; end?: number };

export const $saved = atom(true);
export const $activeTab = atom<"edit" | "sync" | "preview">("edit");
export const $lines = atom<EditorLine[]>([]);
export const $document = atom<TTMLResult | null>(null);
export const $targetUri = atom<string | null>(null);
export const $useSpicyFont = atom(true);
