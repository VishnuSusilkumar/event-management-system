import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProfiles,
  selectActiveProfileId,
} from "@/features/profiles/profileSlice";
import { fetchEvents } from "@/features/events/eventSlice";
import ProfileSwitcher from "@/components/ProfileSwitcher";
import EventForm from "@/components/EventForm";
import EventList from "@/components/EventList";
import EditEventModal from "@/components/EditEventModal";
import EventUpdateLogs from "@/components/EventUpdateLogs";

function HomePage() {
  const dispatch = useDispatch();
  const activeProfileId = useSelector(selectActiveProfileId);
  const [editingEvent, setEditingEvent] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProfiles());
  }, [dispatch]);

  useEffect(() => {
    if (activeProfileId) {
      dispatch(fetchEvents(activeProfileId));
      setEditingEvent(null);
      setEditOpen(false);
    }
  }, [dispatch, activeProfileId]);

  useEffect(() => {
    const createCard = document.querySelector(".card-create");
    const eventsCard = document.querySelector(".card-events");

    if (!createCard || !eventsCard) return;

    const syncHeight = () => {
      if (window.innerWidth < 900) {
        eventsCard.style.height = "";
        return;
      }

      eventsCard.style.height = `${createCard.offsetHeight}px`;
    };

    syncHeight();

    const observer = new ResizeObserver(syncHeight);
    observer.observe(createCard);
    window.addEventListener("resize", syncHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncHeight);
      eventsCard.style.height = "";
    };
  }, [activeProfileId]);

  const handleEdit = (event) => {
    setEditingEvent(event);
    setEditOpen(true);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Event Management</h1>
          <p>Create and manage events across multiple timezones</p>
        </div>
        <ProfileSwitcher />
      </header>

      <div className="content-grid">
        <EventForm />
        <EventList onEdit={handleEdit} onViewLogs={() => setLogsOpen(true)} />
      </div>

      <EditEventModal
        event={editingEvent}
        open={editOpen}
        onOpenChange={(open) => {
          setEditOpen(open);
          if (!open) setEditingEvent(null);
        }}
      />

      <EventUpdateLogs open={logsOpen} onOpenChange={setLogsOpen} />
    </div>
  );
}

export default HomePage;
