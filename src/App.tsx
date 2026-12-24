import { useMemo } from "react";
import { parseOverlayConfig } from "./lib/config";
import { OverlayPage, OverlayView } from "./pages/OverlayPage";
import { StudioPage } from "./pages/StudioPage";
import { createScenarioPayload } from "./lib/simulator";

export function App() {
  const config = useMemo(() => parseOverlayConfig(), []);

  // Support pure simulated snapshot preview for automated E2E / resize testing:
  // /demo-overlay?stage=prematch|live|break|postmatch&long=1&banner=FOUR&popup=OVER_COMPLETE
  const isDemoOverlay =
    typeof window !== "undefined" &&
    window.location.pathname.replace(/\/$/, "") === "/demo-overlay";

  if (isDemoOverlay) {
    const params = new URLSearchParams(window.location.search);
    const rawStage = params.get("stage");
    const scenario =
      rawStage === "prematch" ||
      rawStage === "break" ||
      rawStage === "postmatch"
        ? rawStage
        : "live";
    const longNames = params.get("long") === "1";
    const forcedBanner = params.get("banner") as
      | "FOUR"
      | "SIX"
      | "WICKET"
      | "FIFTY"
      | "UNDO"
      | null;
    const forcedPopup = params.get("popup") as
      | "BOUNDARY_BREAKDOWN"
      | "FALL_OF_WICKETS"
      | "OVER_COMPLETE"
      | null;
    const slideRaw = params.get("slide");
    const forcedSlide = slideRaw !== null ? Number(slideRaw) : undefined;
    const payload = createScenarioPayload(scenario, longNames);
    return (
      <OverlayView
        config={config}
        externalPayload={payload}
        externalConnection="live"
        forcedBannerKind={forcedBanner}
        forcedPopupKind={forcedPopup}
        forcedSlide={Number.isFinite(forcedSlide) ? forcedSlide : undefined}
      />
    );
  }

  // Pure broadcast overlay mode when accessed via /overlay/:matchId or ?matchId=...
  if (config.matchId) {
    return <OverlayPage config={config} />;
  }

  return <StudioPage initialConfig={config} />;
}

export default App;
