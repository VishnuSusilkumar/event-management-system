import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  createProfile,
  selectProfiles,
  selectActiveProfileId,
  setActiveProfileId,
} from "@/features/profiles/profileSlice";

function ProfileSwitcher() {
  const dispatch = useDispatch();
  const profiles = useSelector(selectProfiles);
  const activeProfileId = useSelector(selectActiveProfileId);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const rootRef = useRef(null);

  const activeProfile = profiles.find(
    (profile) => profile._id === activeProfileId,
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return profiles;
    return profiles.filter((profile) =>
      profile.name.toLowerCase().includes(query),
    );
  }, [profiles, search]);

  useEffect(() => {
    const handleClick = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target))
        setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleAdd = async () => {
    if (!newName.trim()) return;

    const result = await dispatch(
      createProfile({ name: newName.trim(), timezone: "America/New_York" }),
    );

    if (createProfile.fulfilled.match(result)) setNewName("");
  };

  return (
    <div className="dropdown" ref={rootRef}>
      <button
        type="button"
        className="btn btn-outline dropdown-trigger"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>
          {activeProfile ? activeProfile.name : "Select current profile..."}
        </span>
        <ChevronsUpDown />
      </button>

      {open && (
        <div className="dropdown-menu align-end">
          <input
            className="input dropdown-search"
            placeholder="Search current profile..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <ul className="dropdown-list">
            {filtered.length === 0 && (
              <li className="dropdown-empty">No profiles found.</li>
            )}
            {filtered.map((profile) => {
              const selected = profile._id === activeProfileId;
              return (
                <li key={profile._id}>
                  <button
                    type="button"
                    className={
                      selected ? "dropdown-item selected" : "dropdown-item"
                    }
                    onClick={() => {
                      dispatch(setActiveProfileId(profile._id));
                      setOpen(false);
                      setSearch("");
                    }}
                  >
                    <span>{profile.name}</span>
                    <Check className="check" />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="dropdown-footer">
            <div className="dropdown-add-row">
              <input
                className="input"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="New profile"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAdd();
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAdd}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileSwitcher;
