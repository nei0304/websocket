import { useEffect, useMemo, useRef, useState } from "react";
import {
  CHAT_LIMITS,
  isChatMessage,
  isChatServerNotice,
  normalizeChatMessage,
  type ChatMessage,
} from "../../../shared/chatMessage";

const WS_URL = "ws://localhost:3001/ws";

const ReadyState = {
  CONNECTING: 0,
  OPEN: 1,
  CLOSING: 2,
  CLOSED: 3,
  UNINSTANTIATED: -1,
} as const;

type ReadyState = (typeof ReadyState)[keyof typeof ReadyState];

const connectionStatusMap: Record<ReadyState, string> = {
  [ReadyState.CONNECTING]: "Conectando",
  [ReadyState.OPEN]: "Conectado",
  [ReadyState.CLOSING]: "Fechando",
  [ReadyState.CLOSED]: "Desconectado",
  [ReadyState.UNINSTANTIATED]: "Nao iniciado",
};

type NoticeTone = "warning" | "danger" | "blocked";

interface ServerNoticeState {
  message: string;
  tone: NoticeTone;
}

export function useChatSocket() {
  const [messageHistory, setMessageHistory] = useState<ChatMessage[]>([]);
  const [serverNotice, setServerNotice] = useState<ServerNoticeState | null>(
    null,
  );
  const [readyState, setReadyState] = useState<ReadyState>(
    ReadyState.UNINSTANTIATED,
  );
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    let shouldReconnect = true;

    const clearReconnect = () => {
      if (reconnectTimeoutRef.current !== null) {
        window.clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };

    const handleMessage = (event: MessageEvent) => {
      try {
        const parsedMessage: unknown = JSON.parse(event.data);

        if (!isChatMessage(parsedMessage)) {
          if (isChatServerNotice(parsedMessage)) {
            const seconds = Math.max(
              1,
              Math.ceil(parsedMessage.retryAfterMs / 1000),
            );
            const suffix = `Tente novamente em ${seconds}s.`;
            switch (parsedMessage.code) {
              case "RATE_LIMIT_CLIENT":
                setServerNotice({
                  message: `Voce enviou mensagens muito rapido. ${suffix}`,
                  tone: "warning",
                });
                break;
              case "RATE_LIMIT_IP":
                setServerNotice({
                  message: `Muitas mensagens neste IP. ${suffix}`,
                  tone: "danger",
                });
                break;
              case "IP_TEMP_BLOCKED":
                setServerNotice({
                  message: `IP temporariamente bloqueado por seguranca. ${suffix}`,
                  tone: "blocked",
                });
                break;
              default:
                setServerNotice({
                  message: `${parsedMessage.message} ${suffix}`,
                  tone: "warning",
                });
            }
          }

          return;
        }

        const normalized = normalizeChatMessage(parsedMessage);
        setMessageHistory((prev) => [...prev, normalized]);
        setServerNotice(null);
      } catch {
        // Ignora mensagens malformadas para manter o chat funcional.
      }
    };

    const connect = () => {
      setReadyState(ReadyState.CONNECTING);
      const socket = new WebSocket(WS_URL);
      socketRef.current = socket;

      socket.onopen = () => {
        setReadyState(ReadyState.OPEN);
      };

      socket.onmessage = handleMessage;

      socket.onclose = () => {
        setReadyState(ReadyState.CLOSED);
        socketRef.current = null;

        if (shouldReconnect) {
          clearReconnect();
          reconnectTimeoutRef.current = window.setTimeout(connect, 1000);
        }
      };

      socket.onerror = () => {
        socket.close();
      };
    };

    connect();

    return () => {
      shouldReconnect = false;
      clearReconnect();
      socketRef.current?.close();
      socketRef.current = null;
      setReadyState(ReadyState.UNINSTANTIATED);
    };
  }, []);

  const isConnected = readyState === ReadyState.OPEN;
  const connectionStatus = useMemo(
    () => connectionStatusMap[readyState],
    [readyState],
  );

  const sendChatMessage = (username: string, messageText: string) => {
    const text = messageText.trim();
    const user = username.trim() || "User";

    if (!text || !isConnected) {
      return false;
    }

    if (
      user.length > CHAT_LIMITS.userMaxLength ||
      text.length > CHAT_LIMITS.textMaxLength
    ) {
      setServerNotice({
        message: `Limite de mensagem excedido (usuario: ${CHAT_LIMITS.userMaxLength}, texto: ${CHAT_LIMITS.textMaxLength}).`,
        tone: "warning",
      });
      return false;
    }

    socketRef.current?.send(
      JSON.stringify({
        user,
        text,
        timestamp: Date.now(),
      }),
    );

    return true;
  };

  return {
    messageHistory,
    serverNotice,
    connectionStatus,
    isConnected,
    sendChatMessage,
  };
}
