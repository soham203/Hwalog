// Edit panel for the user's name and picture.
// Mounted only while open, so it always starts from the saved profile.

import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { avatarOf, prepareAvatar } from "../lib/avatars";
import Avatar from "./Avatar";
import Dialog from "./Dialog";

const MIN_NAME = 3;
const MAX_NAME = 30;

const buttonClass =
  "min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border text-sm font-semibold disabled:opacity-60";

const ProfileEditor = ({ onClose }) => {
  const { user, updateUsername, updateAvatar } = useAuth();
  const { showToast } = useToast();
  const fileInput = useRef(null);
  const [username, setUsername] = useState(user.username);
  // undefined = no change, { blob, url } = new picture, null = remove it
  const [picture, setPicture] = useState(undefined);
  const [preparing, setPreparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [error, setError] = useState("");

  const url = picture?.url;
  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url);
  }, [url]);

  const name = username.trim();
  const nameDirty = name !== user.username;
  const dirty = nameDirty || picture !== undefined;
  const src = picture === undefined ? avatarOf(user) : url;

  const edited = () => {
    setError("");
    setConfirmDiscard(false);
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // so choosing the same file again still counts
    if (!file) return;
    edited();
    setPreparing(true);
    try {
      const blob = await prepareAvatar(file);
      setPicture({ blob, url: URL.createObjectURL(blob) });
    } catch (err) {
      setError(err.message);
    } finally {
      setPreparing(false);
    }
  };

  const requestClose = () => {
    if (saving) return;
    if (dirty && !confirmDiscard) setConfirmDiscard(true);
    else onClose();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || preparing || !dirty) return;
    if (name.length < MIN_NAME) {
      setError(`Your username needs at least ${MIN_NAME} characters.`);
      return;
    }
    setSaving(true);
    setError("");
    try {
      // Name first: it's the one that can be refused, and then nothing is saved
      if (nameDirty) await updateUsername(name);
      if (picture !== undefined) await updateAvatar(picture?.blob ?? null);
      showToast("Profile updated", "success");
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Your changes weren't saved. Try again.");
      setSaving(false);
    }
  };

  return (
    <Dialog title="Edit profile" side="panel" onClose={requestClose}>
      <form onSubmit={handleSave} className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-7">
          <div className="flex items-center gap-5">
            <Avatar src={src} name={name} className="size-24 text-4xl" />
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
                aria-label="Profile picture file"
              />
              <button
                type="button"
                disabled={preparing || saving}
                onClick={() => fileInput.current.click()}
                className={buttonClass}
              >
                {preparing ? "Preparing…" : src ? "Change picture" : "Upload picture"}
              </button>
              {src && (
                <button
                  type="button"
                  disabled={preparing || saving}
                  onClick={() => {
                    edited();
                    setPicture(user.avatar ? null : undefined);
                  }}
                  className={buttonClass}
                >
                  Remove picture
                </button>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="profile-username" className="block text-sm font-semibold mb-2">Username</label>
            <input
              id="profile-username"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={MAX_NAME}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                edited();
              }}
              aria-describedby="profile-username-hint"
              className="block w-full h-12 px-3 rounded-lg bg-bg-primary border border-border hover:border-border-hover focus:border-accent focus:outline-none"
            />
            <p id="profile-username-hint" className="mt-2 text-sm text-text-muted">
              {MIN_NAME} to {MAX_NAME} characters. You still log in with your email.
            </p>
          </div>
        </div>

        <div className="shrink-0 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {error && <p role="alert" className="mb-3 text-sm text-error">{error}</p>}
          {confirmDiscard ? (
            <div role="alert" className="flex flex-wrap items-center gap-3">
              <p className="flex-1 min-w-40 text-sm font-medium">Discard your changes?</p>
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="min-h-11 px-4 rounded-lg border border-border hover:border-border-hover font-semibold"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 px-4 rounded-lg bg-error text-bg-primary font-semibold"
              >
                Discard
              </button>
            </div>
          ) : (
            <button
              type="submit"
              disabled={saving || preparing || !dirty}
              className="w-full min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold disabled:bg-bg-elevated disabled:text-text-muted"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
};

export default ProfileEditor;
