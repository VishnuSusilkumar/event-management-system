import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { createProfile } from "@/features/profiles/profileSlice";
import { useFixedMenuStyle } from "@/hooks/useFixedMenuStyle";

function ProfileMultiSelect({ profiles, value = [], onChange }) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuStyle = useFixedMenuStyle(open, triggerRef);

  const label = useMemo(() => {
    if (value.length === 0) return "Select profiles...";
    if (value.length === 1) {
      const profile = profiles.find((item) => item._id === value[0]);
      return profile?.name || "1 profile selected";
    }
    return `${value.length} profiles selected`;
  }, [profiles, value]);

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

  const toggleProfile = (profileId) => {
    if (value.includes(profileId))
      onChange(value.filter((id) => id !== profileId));
    else onChange([...value, profileId]);
  };

  const handleAddProfile = async () => {
    if (!newName.trim()) return;

    const result = await dispatch(
      createProfile({ name: newName.trim(), timezone: "UTC" }),
    );

    if (createProfile.fulfilled.match(result)) {
      onChange([...value, result.payload._id]);
      setNewName("");
      setAdding(false);
    }
  };

  return (
    <div className="field">
      <span className="label">Profiles</span>
      <div className="dropdown" ref={rootRef}>
        <button
          type="button"
          ref={triggerRef}
          className={
            value.length === 0
              ? "btn btn-outline dropdown-trigger placeholder"
              : "btn btn-outline dropdown-trigger"
          }
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>{label}</span>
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
                placeholder="Search profiles..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <ul className="dropdown-list">
                {filtered.length === 0 && (
                  <li className="dropdown-empty">No profiles found.</li>
                )}
                {filtered.map((profile) => {
                  const selected = value.includes(profile._id);
                  return (
                    <li key={profile._id}>
                      <button
                        type="button"
                        className={
                          selected ? "dropdown-item selected" : "dropdown-item"
                        }
                        onClick={() => toggleProfile(profile._id)}
                      >
                        <span>{profile.name}</span>
                        <Check className="check" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="dropdown-footer">
                {!adding ? (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setAdding(true)}
                  >
                    <Plus />
                    Add Profile
                  </button>
                ) : (
                  <div className="dropdown-add-row">
                    <input
                      className="input"
                      autoFocus
                      value={newName}
                      onChange={(event) => setNewName(event.target.value)}
                      placeholder="Profile name"
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          handleAddProfile();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleAddProfile}
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            </div>,
            document.body,
          )}
      </div>
    </div>
  );
}

export default ProfileMultiSelect;
