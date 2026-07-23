import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  createProfile,
  selectProfiles,
  selectActiveProfileId,
  setActiveProfileId,
} from "@/features/profiles/profileSlice";
import { useFixedMenuStyle } from "@/hooks/useFixedMenuStyle";

function ProfileSwitcher() {
  const dispatch = useDispatch();
  const profiles = useSelector(selectProfiles);
  const activeProfileId = useSelector(selectActiveProfileId);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuStyle = useFixedMenuStyle(open, triggerRef, {
    matchWidth: false,
    menuWidth: 280,
    align: "end",
  });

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
      const inTrigger = rootRef.current?.contains(event.target);
      const inMenu = menuRef.current?.contains(event.target);
      if (!inTrigger && !inMenu) setOpen(false);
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
        ref={triggerRef}
        className="btn btn-outline dropdown-trigger"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>
          {activeProfile ? activeProfile.name : "Select current profile..."}
        </span>
        <ChevronsUpDown />
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            className="dropdown-menu dropdown-menu-fixed"
            ref={menuRef}
            style={menuStyle}
          >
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
          </div>,
          document.body,
        )}
    </div>
  );
}

export default ProfileSwitcher;
