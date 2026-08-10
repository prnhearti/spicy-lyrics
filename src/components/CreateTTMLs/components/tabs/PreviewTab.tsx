import { useEffect, useRef, useState } from "react";
import { useStore } from "@nanostores/react";
import { $document } from "../../state/store";
import PageView, { skipLiveLyricsFetch } from "../../../Pages/PageView.ts";
import ApplyDynamicBackground, { KawarpMap } from "../../../DynamicBG/dynamicBackground.ts";
import ApplyLyrics from "../../../../utils/Lyrics/Global/Applyer.ts";
import { generateTTMLString } from "../../lib/ttml";
import { ParseTTML } from "../../../../utils/Lyrics/manager/parseTTML";

const BG_TAG = "ttml-preview-bg";

export default function PreviewTab() {
  const document_ = useStore($document);
  const wrapRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [pipelineReady, setPipelineReady] = useState(false);

  useEffect(() => {
    if (!mountRef.current || !wrapRef.current) return;
    let cancelled = false;

    if (PageView.IsOpened) {
      return;
    }

    ApplyDynamicBackground(wrapRef.current, BG_TAG);

    (async () => {
      await PageView.Open(mountRef.current!, {
        cardMode: true,
        skipLiveLyricsFetch: true,
      });
      if (cancelled) {
        PageView.Destroy();
        return;
      }
      setPipelineReady(true);
    })();

    return () => {
      cancelled = true;
      setPipelineReady(false);
      PageView.Destroy();
      KawarpMap.get(BG_TAG)?.dispose();
      KawarpMap.delete(BG_TAG);
    };
  }, []);

  useEffect(() => {
    if (!document_ || !pipelineReady) return;

    const timer = setTimeout(async () => {
      const ttmlString = generateTTMLString(document_);
      const parsed = await ParseTTML(ttmlString);
      const result =
        parsed && typeof parsed === "object" && "Result" in parsed
          ? (parsed as Record<string, unknown>).Result
          : null;

      ApplyLyrics(result ? [result as object, 200] : ["unknown-error", 500], {
        source: "external",
      });
    }, 400);

    return () => clearTimeout(timer);
  }, [document_, pipelineReady]);

  return (
    <div ref={wrapRef} class="sl-ttml-preview-wrap">
      <div ref={mountRef} class="sl-ttml-preview-mount" />
    </div>
  );
}
