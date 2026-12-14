// Log the next chapter of a title, with Undo. Used by the library and the
// detail page. Titles that were planned or on hold move to Reading.

import { useState } from "react";
import { useToast } from "../context/ToastContext";
import { useMoments } from "../context/momentsContext";
import { isCaughtUp } from "../lib/library";

const useAdvance = ({ updateItem, incrementChapter }) => {
  const { showToast } = useToast();
  const { openEditor } = useMoments();
  const [busyIds, setBusyIds] = useState([]);

  const undo = async (id, previous) => {
    try {
      await updateItem(id, previous);
    } catch {
      showToast("Couldn't undo that. Edit the title to fix it.", "error");
    }
  };

  const advance = async (item) => {
    if (busyIds.includes(item._id)) return;
    setBusyIds((ids) => [...ids, item._id]);
    const previous = { chaptersRead: item.chaptersRead, status: item.status };
    const next = item.chaptersRead + 1;

    try {
      let updated;
      if (isCaughtUp(item)) {
        updated = await updateItem(item._id, { status: "Completed" });
      } else if (item.status === "Reading") {
        updated = await incrementChapter(item._id);
      } else {
        const finished = item.totalChapters && next >= item.totalChapters;
        updated = await updateItem(item._id, {
          chaptersRead: next,
          status: finished ? "Completed" : "Reading",
        });
      }

      const message =
        updated.status === "Completed"
          ? `Finished ${item.title}`
          : updated.status !== previous.status
            ? `${item.title} moved to Reading, ch. ${updated.chaptersRead}`
            : `${item.title}: ch. ${updated.chaptersRead} read`;
      showToast(message, "success", {
        key: item._id,
        actions: [
          { label: "Undo", onClick: () => undo(item._id, previous) },
          {
            label: "Save moment",
            onClick: () => openEditor({ item: updated, chapter: updated.chaptersRead }),
          },
        ],
      });
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't save that chapter. Try again.", "error");
    } finally {
      setBusyIds((ids) => ids.filter((id) => id !== item._id));
    }
  };

  return { advance, isBusy: (id) => busyIds.includes(id) };
};

export default useAdvance;
