import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import useAuth from "./useAuth";
import { getGuestSandboxSources } from "../utils/guestSandboxData";

function useNetworkSources() {
  const { isGuest } = useAuth();

  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const guestSources = useMemo(
    () => (isGuest ? getGuestSandboxSources() : null),
    [isGuest]
  );

  // Manual refresh
  const fetchSources = useCallback(async () => {
    if (isGuest) return;

    setRefreshing(true);
    setError("");

    try {
      const response = await api.get("/api/network-sources");

      if (!Array.isArray(response.data.sources)) {
        throw new Error("Unexpected response from network sources API.");
      }

      setSources(response.data.sources);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load network sources."
      );
    } finally {
      setRefreshing(false);
    }
  }, [isGuest]);

  // Initial API fetch (Admin only)
  useEffect(() => {
    if (isGuest) return;

    let cancelled = false;

    async function loadSources() {
      try {
        const response = await api.get("/api/network-sources");

        if (!Array.isArray(response.data.sources)) {
          throw new Error("Unexpected response from network sources API.");
        }

        if (!cancelled) {
          setSources(response.data.sources);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load network sources."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSources();

    return () => {
      cancelled = true;
    };
  }, [isGuest]);

  const activeSources = guestSources ?? sources;

  const totalEvents = activeSources.reduce(
    (sum, source) => sum + Number(source.total_events || 0),
    0
  );

  const criticalEvents = activeSources.reduce(
    (sum, source) => sum + Number(source.critical_events || 0),
    0
  );

  return {
    sources: activeSources,
    loading: isGuest ? false : loading,
    refreshing: isGuest ? false : refreshing,
    error: isGuest ? "" : error,
    totalEvents,
    criticalEvents,
    refreshSources: fetchSources,
  };
}

export default useNetworkSources;