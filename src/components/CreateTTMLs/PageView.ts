import ReactDOM from "react-dom/client";
import React from "react";
import CreateTTMLsPage from "./components/Page.tsx";

const CreateTTMLsPageView = {
  Open: OpenPage,
  Destroy: DestroyPage,
  IsOpened: false,
};

export const GetPageRoot = () =>
  /* document.querySelector<HTMLElement>(".QdB2YtfEq0ks5O4QbtwX .WRGTOibB8qNEkgPNtMxq") ?? */
  document.querySelector<HTMLElement>(
    ".Root__main-view .main-view-container div[data-overlayscrollbars-viewport]"
  ) ??
  (() => {
    const child = document.querySelector<HTMLElement>(
      ".Root__main-view .main-view-container .main-view-container__scroll-node-child"
    );
    return child?.parentElement as HTMLElement | null;
  })() ??
  document.querySelector<HTMLElement>(".Root__main-view .main-view-container .os-host") ??
  document.querySelector<HTMLElement>(
    ".Root__main-view .main-view-container .uGZUPBPcDpzSYqKcQT8r > div"
  );

let reactRoot: ReactDOM.Root | null = null;

async function OpenPage() {
  if (CreateTTMLsPageView.IsOpened) return;

  const root = document.createElement("div");
  root.id = "CreateTTMLsPage";
  GetPageRoot()?.appendChild(root);

  reactRoot = ReactDOM.createRoot(root);
  reactRoot.render(React.createElement(CreateTTMLsPage));

  CreateTTMLsPageView.IsOpened = true;
}

async function DestroyPage() {
  if (!CreateTTMLsPageView.IsOpened) return;

  reactRoot?.unmount();
  reactRoot = null;
  document.getElementById("CreateTTMLsPage")?.remove();
  CreateTTMLsPageView.IsOpened = false;
}

export default CreateTTMLsPageView;
