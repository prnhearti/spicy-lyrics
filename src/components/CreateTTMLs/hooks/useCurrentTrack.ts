import { useEffect } from "react";
import Global from "../../Global/Global.ts";
import { SpotifyPlayer } from "../../Global/SpotifyPlayer.ts";
import { loadForCurrentTrack } from "../lib/ttml.ts";
import { $targetUri } from "../state/store.ts";
import CreateTTMLsActions from "../state/actions.tsx";

export function useCurrentTrack() {
  useEffect(() => {
    async function reload() {
      const uri = SpotifyPlayer.GetUri();
      if (uri === $targetUri.get()) return;

      CreateTTMLsActions.confirmTrackSwitch(async () => {
        await loadForCurrentTrack();
      });
    }

    const id = Global.Event.listen("playback:songchange", () => {
      void reload();
    });

    void reload();

    return () => Global.Event.unListen(id);
  }, []);
}
