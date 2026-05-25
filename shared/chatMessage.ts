export interface ChatMessage {
  user: string;
  text: string;
  timestamp: number;
}

export interface ChatServerNotice {
  type: "system";
  code: "RATE_LIMIT_CLIENT" | "RATE_LIMIT_IP" | "IP_TEMP_BLOCKED";
  message: string;
  retryAfterMs: number;
}

export type ChatWireMessage = ChatMessage | ChatServerNotice;

export const CHAT_LIMITS = {
  userMaxLength: 40,
  textMaxLength: 500,
} as const;

export function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<ChatMessage>;
  return (
    typeof candidate.user === "string" &&
    candidate.user.trim().length > 0 &&
    candidate.user.length <= CHAT_LIMITS.userMaxLength &&
    typeof candidate.text === "string" &&
    candidate.text.trim().length > 0 &&
    candidate.text.length <= CHAT_LIMITS.textMaxLength &&
    typeof candidate.timestamp === "number" &&
    Number.isFinite(candidate.timestamp)
  );
}

export function normalizeChatMessage(message: ChatMessage): ChatMessage {
  return {
    user: message.user.trim(),
    text: message.text.trim(),
    timestamp: message.timestamp,
  };
}

export function isChatServerNotice(value: unknown): value is ChatServerNotice {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<ChatServerNotice>;
  return (
    candidate.type === "system" &&
    (candidate.code === "RATE_LIMIT_CLIENT" ||
      candidate.code === "RATE_LIMIT_IP" ||
      candidate.code === "IP_TEMP_BLOCKED") &&
    typeof candidate.message === "string" &&
    typeof candidate.retryAfterMs === "number" &&
    Number.isFinite(candidate.retryAfterMs)
  );
}
