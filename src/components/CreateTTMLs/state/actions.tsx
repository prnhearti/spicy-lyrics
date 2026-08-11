import { $saved, $targetUri } from "./store";
import React from "react";
import { createRoot, type Root } from "react-dom/client";
import CreateTTMLs from "../index.ts";
import { IconButton } from "../../Styling/IconButton";
import { PopupModal } from "../../Modal";
import Session from "../../Global/Session";
import { SpotifyPlayer } from "../../Global/SpotifyPlayer.ts";
import { saveCurrentTTML } from "../lib/ttml";

type ModalAction = {
  label: string;
  variant?: "default" | "primary" | "danger";
  onClick: () => void | Promise<void>;
};

const CreateTTMLsActions = {
  onClose,
  onSave,
  confirmTrackSwitch,
  attachCloseGuard,
  detachCloseGuard,
};

let unblock: (() => void) | null = null;
let pendingLocation: { pathname: string } | null = null;
let unsavedModalOpen = false;

function leave(goToSpicy: boolean) {
  dismissUnsavedModal();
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
    if ($saved.get()) return true;
    pendingLocation = location;
    onClose(false);
    return false;
  });
}

function detachCloseGuard() {
  unblock?.();
  unblock = null;
}

function dismissUnsavedModal() {
  unsavedModalOpen = false;
  PopupModal.hide();
}

function showUnsavedModal(message: string, actions: ModalAction[]) {
  if (unsavedModalOpen) return;
  unsavedModalOpen = true;

  const container = document.createElement("div");
  const root: Root = createRoot(container);

  PopupModal.display({
    title: "Unsaved changes",
    content: container,
    onClose: () => {
      unsavedModalOpen = false;
      root.unmount();
    },
  });

  root.render(
    <>
      <p>{message}</p>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
          marginTop: "16px",
        }}
      >
        {actions.map((action) => (
          <IconButton
            key={action.label}
            value={action.label}
            label={action.label}
            variant={action.variant ?? "default"}
            onClick={async () => {
              await action.onClick();
            }}
          />
        ))}
      </div>
    </>
  );
}

function onClose(goToSpicy: boolean = true) {
  if ($saved.get()) {
    leave(goToSpicy);
    return;
  }

  showUnsavedModal("You have unsaved changes. What would you like to do before closing?", [
    {
      label: "Save",
      variant: "primary",
      onClick: async () => {
        await onSave();
        dismissUnsavedModal();
      },
    },
    {
      label: "Save & Close",
      variant: "primary",
      onClick: async () => {
        await onSave();
        leave(goToSpicy);
      },
    },
    {
      label: "Close Anyway",
      variant: "danger",
      onClick: () => {
        leave(goToSpicy);
      },
    },
  ]);
}

function confirmTrackSwitch(onSwitch: () => void | Promise<void>) {
  if ($saved.get()) {
    void onSwitch();
    return;
  }

  const previousUri = $targetUri.get() ?? SpotifyPlayer.GetUri();

  showUnsavedModal(
    "You have unsaved changes for this track. What would you like to do before switching?",
    [
      {
        label: "Save",
        variant: "primary",
        onClick: async () => {
          await onSave();
          dismissUnsavedModal();
          await onSwitch();
        },
      },
      {
        label: "Switch Anyway",
        variant: "danger",
        onClick: async () => {
          dismissUnsavedModal();
          await onSwitch();
        },
      },
      {
        label: "Stay on Track",
        onClick: () => {
          dismissUnsavedModal();
          if (previousUri) {
            Spicetify.Player.playUri(previousUri);
          }
        },
      },
    ]
  );
}

async function onSave() {
  const ok = await saveCurrentTTML();
  if (ok) {
    $saved.set(true);
  }
}

export default CreateTTMLsActions;
