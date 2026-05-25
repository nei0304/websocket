import { type ChatMessage } from "../types/chat";

interface MessageListProps {
  messages: ChatMessage[];
}

export function MessageList({ messages }: MessageListProps) {
  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <p className="empty-state">Sem mensagens ainda. Envie a primeira.</p>
      ) : null}

      {messages.map((msg, i) => (
        <div className="message-item" key={`${msg.timestamp}-${msg.user}-${i}`}>
          <strong className="message-user">{msg.user}</strong>
          <span className="message-text">{msg.text}</span>
        </div>
      ))}
    </div>
  );
}
