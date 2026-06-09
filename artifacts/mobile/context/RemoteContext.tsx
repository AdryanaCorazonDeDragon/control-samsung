import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export interface AppShortcut {
  label: string;
  appId: string;
  icon: string;
}

export type ConnectionMode = "wifi" | "bluetooth";
export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

interface RemoteContextType {
  status: ConnectionStatus;
  mode: ConnectionMode;
  tvIp: string;
  shortcuts: AppShortcut[];
  setTvIp: (ip: string) => void;
  toggleMode: () => void;
  connect: () => void;
  disconnect: () => void;
  sendKey: (key: string) => void;
  launchApp: (appId: string) => void;
  sendText: (text: string) => void;
  setShortcut: (index: number, shortcut: AppShortcut) => void;
}

const DEFAULT_SHORTCUTS: AppShortcut[] = [
  { label: "Netflix", appId: "11101200001", icon: "logo-netflix-style" },
  { label: "YouTube", appId: "111299001912", icon: "logo-youtube" },
  { label: "Prime", appId: "3201910019365", icon: "film-outline" },
  { label: "Disney+", appId: "3201901017640", icon: "tv-outline" },
];

const STORAGE_KEYS = {
  TV_IP: "@remote/tv_ip",
  MODE: "@remote/mode",
  SHORTCUTS: "@remote/shortcuts",
};

const RemoteContext = createContext<RemoteContextType | null>(null);

export function RemoteProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [mode, setMode] = useState<ConnectionMode>("wifi");
  const [tvIp, setTvIpState] = useState("192.168.1.100");
  const [shortcuts, setShortcuts] = useState<AppShortcut[]>(DEFAULT_SHORTCUTS);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      const [savedIp, savedMode, savedShortcuts] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.TV_IP),
        AsyncStorage.getItem(STORAGE_KEYS.MODE),
        AsyncStorage.getItem(STORAGE_KEYS.SHORTCUTS),
      ]);
      if (savedIp) setTvIpState(savedIp);
      if (savedMode === "wifi" || savedMode === "bluetooth") setMode(savedMode);
      if (savedShortcuts) {
        try {
          setShortcuts(JSON.parse(savedShortcuts));
        } catch {
          // ignore
        }
      }
    })();
  }, []);

  const setTvIp = useCallback(async (ip: string) => {
    setTvIpState(ip);
    await AsyncStorage.setItem(STORAGE_KEYS.TV_IP, ip);
  }, []);

  const toggleMode = useCallback(async () => {
    setMode((prev) => {
      const next: ConnectionMode = prev === "wifi" ? "bluetooth" : "wifi";
      AsyncStorage.setItem(STORAGE_KEYS.MODE, next);
      return next;
    });
  }, []);

  const setShortcut = useCallback(
    async (index: number, shortcut: AppShortcut) => {
      setShortcuts((prev) => {
        const updated = [...prev];
        updated[index] = shortcut;
        AsyncStorage.setItem(STORAGE_KEYS.SHORTCUTS, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const disconnect = useCallback(() => {
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close();
      wsRef.current = null;
    }
    setStatus("disconnected");
  }, []);

  const connect = useCallback(() => {
    if (mode === "bluetooth") {
      setStatus("error");
      return;
    }
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;
    disconnect();

    setStatus("connecting");
    const appName = btoa("ControlRemoto");
    const url = `ws://${tvIp}:8001/api/v2/channels/samsung.remote.control?name=${appName}`;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus("connected");
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string);
          if (data.event === "ms.channel.connect") {
            setStatus("connected");
          }
        } catch {
          // ignore
        }
      };

      ws.onerror = () => {
        setStatus("error");
      };

      ws.onclose = () => {
        if (status !== "disconnected") {
          setStatus("disconnected");
        }
      };
    } catch {
      setStatus("error");
    }
  }, [tvIp, mode, disconnect, status]);

  const sendKey = useCallback((key: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    const payload = JSON.stringify({
      method: "ms.remote.control",
      params: {
        Cmd: "Click",
        DataOfCmd: key,
        Option: "false",
        TypeOfRemote: "SendRemoteKey",
      },
    });
    wsRef.current.send(payload);
  }, []);

  const launchApp = useCallback((appId: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    const payload = JSON.stringify({
      method: "ms.channel.emit",
      params: {
        event: "ed.apps.launch",
        to: "host",
        data: { appId },
      },
    });
    wsRef.current.send(payload);
  }, []);

  const sendText = useCallback((text: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    for (const char of text) {
      const payload = JSON.stringify({
        method: "ms.channel.emit",
        params: {
          event: "ed.sendTVKey",
          to: "host",
          data: { key: `KEY_${char.toUpperCase()}` },
        },
      });
      wsRef.current.send(payload);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  return (
    <RemoteContext.Provider
      value={{
        status,
        mode,
        tvIp,
        shortcuts,
        setTvIp,
        toggleMode,
        connect,
        disconnect,
        sendKey,
        launchApp,
        sendText,
        setShortcut,
      }}
    >
      {children}
    </RemoteContext.Provider>
  );
}

export function useRemote() {
  const ctx = useContext(RemoteContext);
  if (!ctx) throw new Error("useRemote must be used inside RemoteProvider");
  return ctx;
}
