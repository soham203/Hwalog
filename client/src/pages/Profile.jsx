// Profile: name and picture, reading stats, the 18+ display setting, the
// user's data, password, and log out.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useMoments } from "../context/momentsContext";
import { useUi } from "../context/uiContext";
import useMangaList from "../hooks/useMangaList";
import { avatarOf } from "../lib/avatars";
import Avatar from "../components/Avatar";
import DataSection from "../components/DataSection";
import PasswordDialog from "../components/PasswordDialog";
import ProfileEditor from "../components/ProfileEditor";
import StatsStrip from "../components/StatsStrip";

const ADULT_OPTIONS = [
  { value: "show", label: "Show", hint: "Covers appear normally" },
  { value: "blur", label: "Blur covers", hint: "Titles stay listed, covers are blurred" },
  { value: "hide", label: "Hide", hint: "18+ titles are left out of your library" },
];

const accountButton =
  "min-h-11 px-5 rounded-lg border border-border hover:border-border-hover hover:bg-bg-card font-semibold";

export default function Profile() {
  const { user, logout } = useAuth();
  const { adult, setAdult, setQuery, setMomentQuery } = useUi();
  const { items, stats, loading, error, fetchList } = useMangaList();
  const { reload: reloadMoments } = useMoments();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const handleLogout = async () => {
    setQuery("");
    setMomentQuery("");
    await logout();
    navigate("/login");
  };

  return (
    <main className="max-w-2xl mx-auto px-4 md:px-6 pt-8 pb-28 md:pb-16 space-y-10">
      <header className="flex items-center gap-4 md:gap-6">
        <Avatar src={avatarOf(user)} name={user?.username} className="size-20 md:size-24 text-3xl" />
        <div className="min-w-0">
          <h1 className="font-heading text-2xl md:text-3xl font-semibold break-words">{user?.username}</h1>
          <p className="mt-1 text-text-muted break-words">{user?.email}</p>
          <button
            onClick={() => setEditing(true)}
            className="mt-3 min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border text-sm font-semibold"
          >
            Edit profile
          </button>
        </div>
      </header>

      <section aria-label="Reading stats" className="min-h-16">
        {error ? (
          <p className="text-error">
            {error}{" "}
            <button onClick={fetchList} className="underline font-semibold">Try again</button>
          </p>
        ) : (
          !loading && <StatsStrip stats={stats} />
        )}
      </section>

      <fieldset>
        <legend className="font-heading text-xl font-semibold mb-3">18+ titles</legend>
        <div className="rounded-xl bg-bg-card border border-border divide-y divide-border">
          {ADULT_OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center gap-4 px-4 py-3.5 cursor-pointer">
              <input
                type="radio"
                name="adult"
                value={option.value}
                checked={adult === option.value}
                onChange={() => setAdult(option.value)}
                className="size-5 accent-accent"
              />
              <span>
                <span className="block font-semibold">{option.label}</span>
                <span className="block text-sm text-text-muted">{option.hint}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-text-muted">Saved on this device only.</p>
      </fieldset>

      <DataSection
        items={items}
        onRestored={() => {
          fetchList();
          reloadMoments();
        }}
      />

      <section aria-labelledby="account-heading">
        <h2 id="account-heading" className="font-heading text-xl font-semibold mb-3">Account</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setChangingPassword(true)} className={accountButton}>Change password</button>
          <button onClick={handleLogout} className={accountButton}>Log out</button>
        </div>
      </section>

      <p className="text-sm text-text-muted">HwaLog {import.meta.env.VITE_APP_VERSION}</p>

      {changingPassword && <PasswordDialog onClose={() => setChangingPassword(false)} />}
      {editing && <ProfileEditor onClose={() => setEditing(false)} />}
    </main>
  );
}
