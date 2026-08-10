import { useState, useEffect } from "react";
import { SpotifyPlayer } from "../../Global/SpotifyPlayer.ts";
import "../style.css";
import TopBar from "./TopBar.tsx";
import TabPage from "./TabPage.tsx";

export default function CreateTTMLsPage() {
  return (
    <div class="sl-ttml-root">
      <TopBar />
      <TabPage />
    </div>
  );
}
