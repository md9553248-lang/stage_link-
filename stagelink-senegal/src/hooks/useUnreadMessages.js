import { useEffect, useState } from "react";
import { usePolling } from "./usePolling";
import * as messageService from "../services/messageService";

export function useUnreadMessages(enabled) {
  const [count, setCount] = useState(0);
  const refresh = () => {
    if (enabled) messageService.getUnreadCount().then(setCount).catch(() => {});
  };
  usePolling(refresh, 30000, enabled);

  useEffect(() => {
    window.addEventListener("messages:read", refresh);
    return () => window.removeEventListener("messages:read", refresh);
  });
  return count;
}
