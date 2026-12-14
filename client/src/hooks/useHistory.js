// Reading history for one calendar year.

import { useEffect, useState } from "react";
import api from "../api/axios";
import { yearRange } from "../lib/history";

const useHistory = (year) => {
  // Tagged with the year so switching never shows the previous year's entries
  const [state, setState] = useState({ year: null, events: [], firstReadAt: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/history", { params: yearRange(year) })
      .then(({ data }) => {
        if (!cancelled) setState({ year, ...data, error: "" });
      })
      .catch((err) => {
        if (!cancelled) {
          setState((s) => ({
            ...s,
            year,
            events: [],
            error: err.response?.data?.message || "Couldn't load your history.",
          }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [year, attempt]);

  const remove = async (ids) => {
    await api.delete("/history", { data: { ids } });
    setState((s) => ({ ...s, events: s.events.filter((e) => !ids.includes(e._id)) }));
  };

  return {
    events: state.events,
    firstReadAt: state.firstReadAt,
    error: state.error,
    loading: state.year !== year,
    reload: () => {
      setState((s) => ({ ...s, year: null }));
      setAttempt((n) => n + 1);
    },
    remove,
  };
};

export default useHistory;
