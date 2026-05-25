import Fastify from "fastify";
import websocket from "@fastify/websocket";
import cors from "@fastify/cors";
import {
  isChatMessage,
  type ChatServerNotice,
  normalizeChatMessage,
  type ChatMessage,
} from "../../shared/chatMessage.js";

interface WebSocketClient {
  readyState: number;
  send: (payload: string) => void;
}

type RateLimitNoticeCode = ChatServerNotice["code"];

const WS_OPEN = 1;
const RATE_LIMIT_WINDOW_MS = 5000;
const RATE_LIMIT_MAX_MESSAGES_PER_CLIENT = 8;
const RATE_LIMIT_MAX_MESSAGES_PER_IP = 30;
const IP_BLOCK_BASE_MS = 10_000;
const IP_BLOCK_MAX_MS = 120_000;

const fastify = Fastify({ logger: true });
const clients = new Set<WebSocketClient>();
const rateLimitByClient = new Map<WebSocketClient, number[]>();
const rateLimitByIp = new Map<string, number[]>();
const ipPenaltyCount = new Map<string, number>();
const ipBlockedUntil = new Map<string, number>();

function rawMessageToText(rawMessage: unknown): string | null {
  if (typeof rawMessage === "string") {
    return rawMessage;
  }

  if (Buffer.isBuffer(rawMessage)) {
    return rawMessage.toString("utf-8");
  }

  return null;
}

function parseChatMessage(rawMessage: unknown): ChatMessage | null {
  try {
    const rawAsText = rawMessageToText(rawMessage);

    if (!rawAsText) {
      return null;
    }

    const parsedMessage: unknown = JSON.parse(rawAsText);

    if (!isChatMessage(parsedMessage)) {
      return null;
    }

    return normalizeChatMessage(parsedMessage);
  } catch {
    return null;
  }
}

function checkRateLimit<Key>(
  registry: Map<Key, number[]>,
  key: Key,
  maxMessages: number,
) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const history = registry.get(key) ?? [];
  const recent = history.filter((timestamp) => timestamp > windowStart);

  if (recent.length >= maxMessages) {
    registry.set(key, recent);
    const oldestInWindow = recent[0] ?? now;
    return {
      limited: true,
      retryAfterMs: Math.max(500, oldestInWindow + RATE_LIMIT_WINDOW_MS - now),
    };
  }

  recent.push(now);
  registry.set(key, recent);
  return { limited: false, retryAfterMs: 0 };
}

function sendRateLimitNotice(
  socket: WebSocketClient,
  code: RateLimitNoticeCode,
  message: string,
  retryAfterMs: number,
) {
  const payload: ChatServerNotice = {
    type: "system",
    code,
    message,
    retryAfterMs,
  };

  try {
    socket.send(JSON.stringify(payload));
  } catch {
    clients.delete(socket);
    rateLimitByClient.delete(socket);
  }
}

function getIpBlockRemainingMs(clientIp: string) {
  const now = Date.now();
  const blockedUntil = ipBlockedUntil.get(clientIp);

  if (!blockedUntil) {
    return 0;
  }

  const remaining = blockedUntil - now;
  if (remaining <= 0) {
    ipBlockedUntil.delete(clientIp);
    return 0;
  }

  return remaining;
}

function applyIpPenalty(clientIp: string) {
  const currentPenalty = ipPenaltyCount.get(clientIp) ?? 0;
  const nextPenalty = currentPenalty + 1;
  const duration = Math.min(
    IP_BLOCK_MAX_MS,
    IP_BLOCK_BASE_MS * 2 ** Math.max(0, nextPenalty - 1),
  );

  ipPenaltyCount.set(clientIp, nextPenalty);
  ipBlockedUntil.set(clientIp, Date.now() + duration);
  return duration;
}

function broadcastMessage(message: ChatMessage) {
  const payload = JSON.stringify(message);

  for (const client of clients) {
    if (client.readyState !== WS_OPEN) {
      continue;
    }

    try {
      client.send(payload);
    } catch {
      clients.delete(client);
    }
  }
}

await fastify.register(cors, { origin: "http://localhost:5173" });
await fastify.register(websocket);

fastify.register(async function registerChatRoutes(instance) {
  instance.get("/ws", { websocket: true }, (socket, request) => {
    const clientIp = request.ip || request.socket.remoteAddress || "unknown";

    clients.add(socket);
    rateLimitByClient.set(socket, []);
    instance.log.info({ activeClients: clients.size }, "Cliente conectado");

    socket.on("message", (rawMessage: unknown) => {
      const blockRemaining = getIpBlockRemainingMs(clientIp);
      if (blockRemaining > 0) {
        sendRateLimitNotice(
          socket,
          "IP_TEMP_BLOCKED",
          "Seu IP esta temporariamente bloqueado por excesso de mensagens.",
          blockRemaining,
        );
        instance.log.warn(
          {
            activeClients: clients.size,
            clientIp,
            retryAfterMs: blockRemaining,
          },
          "Mensagem rejeitada por bloqueio temporario de IP",
        );
        return;
      }

      const message = parseChatMessage(rawMessage);

      if (!message) {
        instance.log.warn("Mensagem websocket invalida recebida");
        return;
      }

      const byClient = checkRateLimit(
        rateLimitByClient,
        socket,
        RATE_LIMIT_MAX_MESSAGES_PER_CLIENT,
      );
      const byIp = checkRateLimit(
        rateLimitByIp,
        clientIp,
        RATE_LIMIT_MAX_MESSAGES_PER_IP,
      );

      if (byClient.limited || byIp.limited) {
        let code: RateLimitNoticeCode = "RATE_LIMIT_CLIENT";
        let messageText = "Voce esta enviando mensagens muito rapido.";
        let retryAfterMs = byClient.retryAfterMs;

        if (byIp.limited) {
          retryAfterMs = applyIpPenalty(clientIp);
          code = "RATE_LIMIT_IP";
          messageText =
            "Muitas mensagens deste IP. Um bloqueio temporario foi aplicado.";
        }

        sendRateLimitNotice(socket, code, messageText, retryAfterMs);
        instance.log.warn(
          { activeClients: clients.size, clientIp, retryAfterMs, code },
          "Cliente excedeu limite de mensagens",
        );
        return;
      }

      broadcastMessage(message);
    });

    socket.on("close", () => {
      clients.delete(socket);
      rateLimitByClient.delete(socket);
      instance.log.info(
        { activeClients: clients.size },
        "Cliente desconectado",
      );
    });

    socket.on("error", () => {
      clients.delete(socket);
      rateLimitByClient.delete(socket);
      instance.log.warn(
        { activeClients: clients.size },
        "Erro em cliente websocket",
      );
    });
  });
});

try {
  await fastify.listen({ port: 3001 });
} catch (error) {
  fastify.log.error(error, "Falha ao iniciar servidor");
  process.exit(1);
}
