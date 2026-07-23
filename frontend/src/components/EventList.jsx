import { useDispatch, useSelector } from "react-redux";
import { CalendarDays, Clock, FileText, Pencil, Users } from "lucide-react";
import {
  selectEvents,
  selectEventsLoading,
  fetchEventLogs,
  setSelectedEventId,
} from "@/features/events/eventSlice";
import {
  selectActiveProfile,
  updateProfile,
} from "@/features/profiles/profileSlice";
import {
  formatDateInTimezone,
  formatInTimezone,
  formatTimeInTimezone,
} from "@/utils/timezone";
import TimezoneSelect from "@/components/TimezoneSelect";

function EventList({ onEdit, onViewLogs }) {
  const dispatch = useDispatch();
  const events = useSelector(selectEvents);
  const loading = useSelector(selectEventsLoading);
  const activeProfile = useSelector(selectActiveProfile);
  const viewerTz = activeProfile?.timezone || "UTC";

  const handleViewLogs = (eventId) => {
    dispatch(setSelectedEventId(eventId));
    dispatch(fetchEventLogs(eventId));
    onViewLogs();
  };

  const handleTimezoneChange = (timezone) => {
    if (!activeProfile) return;
    dispatch(updateProfile({ id: activeProfile._id, timezone }));
  };

  return (
    <section className="card card-events">
      <h2>Events</h2>

      <TimezoneSelect
        id="view-timezone"
        label="View in Timezone"
        value={viewerTz}
        onChange={handleTimezoneChange}
      />

      <div
        className={events.length > 0 ? "events-body has-scroll" : "events-body"}
      >
        {!activeProfile && (
          <p className="empty-state">Select a profile to view events.</p>
        )}

        {activeProfile && loading && events.length === 0 && (
          <p className="empty-state">Loading events...</p>
        )}

        {activeProfile && !loading && events.length === 0 && (
          <p className="empty-state">No events found</p>
        )}

        {activeProfile && events.length > 0 && (
          <ul className="event-list">
            {events.map((event) => {
              const profileNames = event.profiles
                .map((profile) =>
                  typeof profile === "object" ? profile.name : profile,
                )
                .join(", ");

              return (
                <li key={event._id} className="event-item">
                  <div className="event-profiles">
                    <Users size={16} />
                    {profileNames}
                  </div>

                  <div className="event-row">
                    <span>
                      <CalendarDays size={16} />
                      Start: {formatDateInTimezone(event.startAt, viewerTz)}
                    </span>
                    <span>
                      <Clock size={16} />
                      {formatTimeInTimezone(event.startAt, viewerTz)}
                    </span>
                  </div>

                  <div className="event-row">
                    <span>
                      <CalendarDays size={16} />
                      End: {formatDateInTimezone(event.endAt, viewerTz)}
                    </span>
                    <span>
                      <Clock size={16} />
                      {formatTimeInTimezone(event.endAt, viewerTz)}
                    </span>
                  </div>

                  <div className="event-meta">
                    <p>
                      Created: {formatInTimezone(event.createdAt, viewerTz)}
                    </p>
                    <p>
                      Updated: {formatInTimezone(event.updatedAt, viewerTz)}
                    </p>
                  </div>

                  <div className="event-actions">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => onEdit(event)}
                    >
                      <Pencil />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => handleViewLogs(event._id)}
                    >
                      <FileText />
                      View Logs
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export default EventList;
