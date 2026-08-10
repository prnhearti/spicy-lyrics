import CreateTTMLsPageView from "./PageView.ts";
import { SpotifyPlayer } from "../Global/SpotifyPlayer.ts";
import CreateTTMLsActions from "./state/actions.tsx";
import { loadForCurrentTrack } from "./lib/ttml.ts";

const CreateTTMLs = {
  Open: Open,
  Close: Close,
  get IsOpened() {
    return CreateTTMLsPageView.IsOpened;
  },
};

async function Open() {
  const contentType = SpotifyPlayer.GetContentType();
  if (contentType === "episode" || contentType === "video") return;

  await loadForCurrentTrack();
  CreateTTMLsPageView.Open();
  CreateTTMLsActions.attachCloseGuard();
}

async function Close() {
  CreateTTMLsActions.detachCloseGuard();
  CreateTTMLsPageView.Destroy();
}

export default CreateTTMLs;
