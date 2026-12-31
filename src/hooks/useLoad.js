import { useEffect, useState } from "react";
import Notification from "@/components/ui/Notification";

// Loads once when the page opens. data stays null until it arrives.
export const useLoad = (request, failure) => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;

    request()
      .then((res) => {
        if (!live) return;
        if (res.data?.code !== "OK") throw new Error(res.data?.error);
        setData(res.data.data);
      })
      .catch((err) => {
        if (!live) return;
        setFailed(true);
        Notification.error(err.response?.data?.error || failure);
      });

    return () => {
      live = false;
    };
    // The request is written inline by each page and only runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, failed };
};
