// Shared PWA setup — 2410376

import { useOnlineStatus } from "../hooks/useOnlineStatus.js";

function OfflineBanner() {
  const online = useOnlineStatus();

  if (online) return null;

  return (
    <div className="offline-banner" role="status">
      <strong>You are offline.</strong>{" "}
      Previously loaded data may be available.
      Some actions need a connection.
    </div>
  );
}

export default OfflineBanner;