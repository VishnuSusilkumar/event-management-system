import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus } from "lucide-react";
import {
  createEvent,
  fetchEvents,
  selectEventsError,
  clearEventError,
} from "@/features/events/eventSlice";
import {
  selectProfiles,
  selectActiveProfile,
} from "@/features/profiles/profileSlice";
import { combineLocalPartsToUtcIso } from "@/utils/timezone";
import ProfileMultiSelect from "@/components/ProfileMultiSelect";
import TimezoneSelect from "@/components/TimezoneSelect";
import DateTimeFields from "@/components/DateTimeFields";

const emptyForm = {
  profileIds: [],
  timezone: "America/New_York",
  startDate: "",
  startTime: "09:00",
  endDate: "",
  endTime: "09:00",
};

function EventForm() {
  const dispatch = useDispatch();
  const profiles = useSelector(selectProfiles);
  const activeProfile = useSelector(selectActiveProfile);
  const error = useSelector(selectEventsError);

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  // prefill with the active profile when it changes
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      profileIds: activeProfile ? [activeProfile._id] : [],
      timezone: activeProfile?.timezone || prev.timezone || "America/New_York",
    }));
    setFormError("");
  }, [activeProfile?._id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    dispatch(clearEventError());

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
      createEvent({
        profiles: form.profileIds,
        timezone: form.timezone,
        startAt,
        endAt,
        updatedByProfileId: activeProfile?._id,
      }),
    );

    if (createEvent.fulfilled.match(result)) {
      if (activeProfile) dispatch(fetchEvents(activeProfile._id));

      setForm({
        ...emptyForm,
        profileIds: activeProfile ? [activeProfile._id] : [],
        timezone: activeProfile?.timezone || "America/New_York",
      });
    }
  };

  return (
    <section className="card card-create">
      <h2>Create Event</h2>
      <form className="form-stack" onSubmit={handleSubmit}>
        <ProfileMultiSelect
          profiles={profiles}
          value={form.profileIds}
          onChange={(profileIds) =>
            setForm((prev) => ({ ...prev, profileIds }))
          }
        />

        <TimezoneSelect
          id="create-timezone"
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
          onDateChange={(endDate) => setForm((prev) => ({ ...prev, endDate }))}
          onTimeChange={(endTime) => setForm((prev) => ({ ...prev, endTime }))}
        />

        {(formError || error) && (
          <p className="error-text">{formError || error}</p>
        )}

        <button type="submit" className="btn btn-primary btn-full">
          <Plus />
          Create Event
        </button>
      </form>
    </section>
  );
}

export default EventForm;
