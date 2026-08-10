import React, { useState } from "react";
import { useStore } from "@nanostores/react";
import { IconButton } from "../../Styling/IconButton";
import { $activeTab, $saved } from "../state/store";
import CreateTTMLs from "../index.ts";
import { createRoot } from "react-dom/client";
import { PopupModal } from "../../Modal";
import CreateTTMLsActions from "../state/actions.tsx";

export default function TopBar() {
  const activeTab = useStore($activeTab);
  const saved = useStore($saved);

  return (
    <div className="sl-ttml-topbar">
      <div className="sl-ttml-topbar__left" />
      <div className="sl-ttml-topbar__right">
        <div className="separator" />
        <IconButton label="Edit" variant="primary" onClick={() => $activeTab.set("edit")} />
        <IconButton label="Sync" variant="primary" onClick={() => $activeTab.set("sync")} />
        <IconButton label="Preview" variant="primary" onClick={() => $activeTab.set("preview")} />
        <div className="separator" />
        <IconButton
          label="Save TTML"
          variant="primary"
          onClick={() => CreateTTMLsActions.onSave()}
        />
        <IconButton
          label="Close"
          variant={saved ? "default" : "danger"}
          onClick={() => CreateTTMLsActions.onClose()}
        />
      </div>
    </div>
  );
}
