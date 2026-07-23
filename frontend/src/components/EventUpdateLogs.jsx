import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { Clock, X } from "lucide-react";
import {
  selectEventLogs,
  selectLogsLoading,
  selectLogsError,
} from "@/features/events/eventSlice";
import {
  selectActiveProfile,
  selectProfiles,
} from "@/features/profiles/profileSlice";
import { formatInTimezone } from "@/utils/timezone";

const formatLogValue = (field, value, viewerTz, profiles) => {
  if (field === "startAt" || field === "endAt")
    return formatInTimezone(value, viewerTz);

  if (field === "profiles" && Array.isArray(value)) {
    return value
      .map((id) => {
        const profile = profiles.find((item) => item._id === id);
        return profile ? profile.name : id;
      })
      .join(", ");
  }

  return String(value ?? "");
};

const summarizeChange = (change, viewerTz, profiles) => {
  if (change.field === "event" && change.newValue === "created")
    return "Event created";

  if (change.field === "profiles") {
    return `Profiles changed to: ${formatLogValue(
      "profiles",
      change.newValue,
      viewerTz,
      profiles,
    )}`;
  }

  if (change.field === "startAt") return "Start date/time updated";

  if (change.field === "endAt") return "End date/time updated";

  if (change.field === "timezone")
    return `Timezone changed to: ${change.newValue}`;

  return `${change.field} updated`;
};

function EventUpdateLogs({ open, onOpenChange }) {
  const logs = useSelector(selectEventLogs);
  const loading = useSelector(selectLogsLoading);
  const error = useSelector(selectLogsError);
  const activeProfile = useSelector(selectActiveProfile);
  const profiles = useSelector(selectProfiles);
  const viewerTz = activeProfile?.timezone || "UTC";

  const historyCards = useMemo(() => {
    return logs.flatMap((log) =>
      (log.changes || []).map((change, index) => ({
        id: `${log._id}-${index}`,
        updatedAt: log.updatedAt,
        summary: summarizeChange(change, viewerTz, profiles),
      })),
    );
  }, [logs, viewerTz, profiles]);

  useEffect(() => {
    if (!open) return;

    const handleKey = (keyEvent) => {
      if (keyEvent.key === "Escape") onOpenChange(false);
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={() => onOpenChange(false)}>
      <div
        className="modal logs-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Event Update History</h3>
          <button
            type="button"
            className="modal-close"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {loading && (
          <div className="loader-wrap">
            <div className="loader-spinner" aria-label="Loading" />
          </div>
        )}
        {error && <p className="error-text">{error}</p>}

        {!loading && historyCards.length === 0 && (
          <p className="empty-state">No update history yet</p>
        )}

        {!loading && historyCards.length > 0 && (
          <div className="log-list">
            {historyCards.map((card) => (
              <div key={card.id} className="log-item">
                <div className="log-time">
                  <Clock size={15} strokeWidth={2} />
                  <span>{formatInTimezone(card.updatedAt, viewerTz)}</span>
                </div>
                <p className="log-summary">{card.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EventUpdateLogs;
