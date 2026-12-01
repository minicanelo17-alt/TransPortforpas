import { useEffect, useState } from "react";
import Marketplace from "@/components/Marketplace";
import OwnerPortalScreen from "@/components/OwnerPortalScreen";
import type { AdminData } from "@/components/PartnerArea";
import { mockGet, publicAds, heroTagline, searchCatalog } from "@/lib/mock-server";
import { INITIAL_TRIP, type Workspace } from "@/lib/types";

const isOwnerRoute = () =>
  location.pathname.startsWith("/tp-owner") || location.hash.startsWith("#tp-owner");

export default function App() {
  const [owner, setOwner] = useState(isOwnerRoute());
  const [boot, setBoot] = useState<{ carrier: Workspace; admin: AdminData } | null>(null);

  useEffect(() => {
    const on = () => setOwner(isOwnerRoute());
    window.addEventListener("hashchange", on);
    window.addEventListener("popstate", on);
    Promise.all([mockGet("state", {}, "carrier"), mockGet("admin", {}, "admin")]).then(([c, a]) =>
      setBoot({ carrier: c as Workspace, admin: a as AdminData }),
    );
    return () => {
      window.removeEventListener("hashchange", on);
      window.removeEventListener("popstate", on);
    };
  }, []);

  if (!boot) return <div style={{ minHeight: "100vh", background: "#0B1F16" }} />;

  if (owner) return <OwnerPortalScreen autoSandboxLogin initialAdminData={boot.admin} />;

  return (
    <Marketplace
      catalog={searchCatalog()}
      available={searchCatalog(INITIAL_TRIP)}
      initialAds={publicAds()}
      initialHeroTagline={heroTagline()}
      initialPreviewSandbox
      sandboxCarrierWorkspace={boot.carrier}
      sandboxAdminData={boot.admin}
    />
  );
}
