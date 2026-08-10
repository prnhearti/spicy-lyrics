import { useStore } from "@nanostores/react";
import { $activeTab, $saved } from "../state/store";
import PreviewTab from "./tabs/PreviewTab";
import SyncTab from "./tabs/SyncTab";
import EditTab from "./tabs/EditTab";

export default function TabPage() {
  const activeTab = useStore($activeTab);

  return (
    <div className="sl-ttml-tabpage">
      {activeTab === "edit" && <EditTab />}
      {activeTab === "sync" && <SyncTab />}
      {activeTab === "preview" && <PreviewTab />}
    </div>
  );
}
