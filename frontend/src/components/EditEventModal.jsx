import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";
import {
  updateEvent,
  fetchEvents,
  fetchEventLogs,
  selectEventsError,
  clearEventError,
} from "@/features/events/eventSlice";
import {
  selectProfiles,
  selectActiveProfile,
} from "@/features/profiles/profileSlice";
import {
  combineLocalPartsToUtcIso,
  splitUtcToLocalParts,
} from "@/utils/timezone";
import ProfileMultiSelect from "@/components/ProfileMultiSelect";
import TimezoneSelect from "@/components/TimezoneSelect";
import DateTimeFields from "@/components/DateTimeFields";

function EditEventModal({ event, open, onOpenChange }) {
  const dispatch = useDispatch();
  const profiles = useSelector(selectProfiles);
  const activeProfile = useSelector(selectActiveProfile);
  const error = useSelector(selectEventsError);

  const [form, setForm] = useState({
    profileIds: [],
    timezone: "America/New_York",
    startDate: "",
    startTime: "09:00",
    endDate: "",
    endTime: "09:00",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!event) return;

    const timezone = event.timezone || "UTC";
    const start = splitUtcToLocalParts(event.startAt, timezone);
    const end = splitUtcToLocalParts(event.endAt, timezone);

    setForm({
      profileIds: event.profiles.map((profile) =>
        typeof profile === "object" ? profile._id : profile,
      ),
      timezone,
      startDate: start.date,
      startTime: start.time,
      endDate: end.date,
      endTime: end.time,
    });
    setFormError("");
  }, [event]);

  useEffect(() => {
    if (!open) return;

    const handleKey = (keyEvent) => {
      if (keyEvent.key === "Escape") onOpenChange(false);
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onOpenChange]);

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    setFormError("");
    dispatch(clearEventError());

    if (!event) return;

    if (form.profileIds.length === 0) {
      setFormError("Select at least one profile");
      return;
    }

    if (!form.startDate || !form.endDate) {
      setFormError("Start and end dates are required");
      return;
    }

    const startAt = combineLocalPartsToUtcIso(
      form.startDate,
      form.startTime,
      form.timezone,
    );
    const endAt = combineLocalPartsToUtcIso(
      form.endDate,
      form.endTime,
      form.timezone,
    );

    if (!startAt || !endAt || new Date(endAt) <= new Date(startAt)) {
      setFormError("End date/time must be after start date/time");
      return;
    }

    const result = await dispatch(
      updateEvent({
        id: event._id,
        profiles: form.profileIds,
        timezone: form.timezone,
        startAt,
        endAt,
        updatedByProfileId: activeProfile?._id,
      }),
    );

    if (updateEvent.fulfilled.match(result)) {
      if (activeProfile) dispatch(fetchEvents(activeProfile._id));
      dispatch(fetchEventLogs(event._id));
      onOpenChange(false);
    }
  };

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={() => onOpenChange(false)}>
      <div
        className="modal"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Edit Event</h3>
          <button
            type="button"
            className="modal-close"
            onClick={() => onOpenChange(false)}
          >
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <ProfileMultiSelect
            profiles={profiles}
            value={form.profileIds}
            onChange={(profileIds) =>
              setForm((prev) => ({ ...prev, profileIds }))
            }
          />

          <TimezoneSelect
            id="edit-timezone"
            label="Timezone"
            value={form.timezone}
            onChange={(timezone) => setForm((prev) => ({ ...prev, timezone }))}
          />

          <DateTimeFields
            label="Start Date & Time"
            date={form.startDate}
            time={form.startTime}
            onDateChange={(startDate) =>
              setForm((prev) => ({ ...prev, startDate }))
            }
            onTimeChange={(startTime) =>
              setForm((prev) => ({ ...prev, startTime }))
            }
          />

          <DateTimeFields
            label="End Date & Time"
            date={form.endDate}
            time={form.endTime}
            onDateChange={(endDate) =>
              setForm((prev) => ({ ...prev, endDate }))
            }
            onTimeChange={(endTime) =>
              setForm((prev) => ({ ...prev, endTime }))
            }
          />

          {(formError || error) && (
            <p className="error-text">{formError || error}</p>
          )}

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Update Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditEventModal;
