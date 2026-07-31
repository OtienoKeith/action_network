import { useEffect, useState } from "react";
import { useRefreshOperations } from "./queries";

export function useRealtime() {
  const [connected, setConnected] = useState(false);
  const refresh = useRefreshOperations();

  useEffect(() => {
    const configured = import.meta.env.VITE_WS_URL as string | undefined;
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = configured || `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(url);
    socket.onopen = () => setConnected(true);
    socket.onmessage = () => refresh();
    socket.onclose = () => setConnected(false);
    return () => socket.close();
  }, []);

  return connected;
}

