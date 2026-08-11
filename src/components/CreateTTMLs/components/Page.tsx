import "../style.css";
import TopBar from "./TopBar.tsx";
import TabPage from "./TabPage.tsx";
import { useCurrentTrack } from "../hooks/useCurrentTrack.ts";

export default function CreateTTMLsPage() {
  useCurrentTrack();

  return (
    <div class="sl-ttml-root">
      <TopBar />
      <TabPage />
    </div>
  );
}
