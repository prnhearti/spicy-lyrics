import { useEffect, useRef, useState } from "react";
import { useStore } from "@nanostores/react";
import { $ttml } from "../../state/store";
import PageView from "../../../Pages/PageView.ts";
import ApplyDynamicBackground, { KawarpMap } from "../../../DynamicBG/dynamicBackground.ts";
import ApplyLyrics from "../../../../utils/Lyrics/Global/Applyer.ts";
import { ParseTTML, TTMLGenerator } from "../../../../utils/Lyrics/manager/parseTTML.ts";

const BG_TAG = "ttml-preview-bg";

export default function PreviewTab() {
  const ttml = useStore($ttml);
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
    if (!ttml || !pipelineReady) return;

    const timer = setTimeout(async () => {
      const ttmlString = TTMLGenerator.generate(ttml);
      const result = await ParseTTML(ttmlString);

      ApplyLyrics(result ? [result, 200] : ["unknown-error", 500]);
    }, 400);

    return () => clearTimeout(timer);
  }, [ttml, pipelineReady]);

  return (
    <div ref={wrapRef} className="sl-ttml-preview-wrap">
      <div ref={mountRef} className="sl-ttml-preview-mount" />
    </div>
  );
}
