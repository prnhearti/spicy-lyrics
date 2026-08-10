import { $saved } from "./store";
import React from "react";
import { createRoot } from "react-dom/client";
import CreateTTMLs from "../index.ts";
import { IconButton } from "../../Styling/IconButton";
import { PopupModal } from "../../Modal";
import Session from "../../Global/Session";
import { saveCurrentDocument } from "../lib/ttml";

const CreateTTMLsActions = {
  onClose: onClose,
  onSave: onSave,
  attachCloseGuard: attachCloseGuard,
  detachCloseGuard: detachCloseGuard,
};

let unblock: (() => void) | null = null;
let pendingLocation: { pathname: string } | null = null;

function leave(goToSpicy: boolean, confirmCallback?: (ok: boolean) => void) {
  detachCloseGuard();
  CreateTTMLs.Close();

  if (goToSpicy) {
    Session.Navigate({ pathname: "/SpicyLyrics" });
  } else if (pendingLocation) {
    Session.Navigate({ pathname: pendingLocation.pathname });
  }

  pendingLocation = null;
}

function attachCloseGuard() {
  unblock = Spicetify.Platform.History.block((location) => {
    if ($saved.get()) return true; // let it through untouched
    pendingLocation = location;
    onClose(false);
    return false; // cancel this attempt; we'll manually navigate once the user decides
  });
}

function detachCloseGuard() {
  unblock?.();
  unblock = null;
}

function onClose(goToSpicy: boolean = true) {
  if ($saved.get()) {
    leave(goToSpicy);
    return;
  }

  const container = document.createElement("div");
  const root = createRoot(container);

  PopupModal.display({
    title: "Unsaved changes",
    content: container,
    onClose: () => {
      root.unmount();
    },
  });

  root.render(
    <>
      <p>You have unsaved changes. What would you like to do before closing?</p>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
          marginTop: "16px",
        }}
      >
        <IconButton
          value="save"
          label="Save"
          variant="primary"
          onClick={async () => {
            await onSave();
            PopupModal.hide();
          }}
        />

        <IconButton
          value="save-close"
          label="Save & Close"
          variant="primary"
          onClick={async () => {
            await onSave();
            PopupModal.hide();
            leave(goToSpicy);
          }}
        />

        <IconButton
          value="close-anyway"
          label="Close Anyway"
          variant="danger"
          onClick={() => {
            PopupModal.hide();
            leave(goToSpicy);
          }}
        />
      </div>
    </>
  );
}

async function onSave() {
  const ok = await saveCurrentDocument();
  if (ok) {
    $saved.set(true);
  }
  console.log(ok ? "Saved!" : "Save failed");
}

export default CreateTTMLsActions;
