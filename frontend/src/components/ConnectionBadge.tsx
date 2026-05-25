interface ConnectionBadgeProps {
  status: string;
}

function getStatusClass(status: string) {
  switch (status) {
    case "Conectado":
      return "status-connected";
    case "Conectando":
      return "status-connecting";
    case "Fechando":
      return "status-closing";
    case "Desconectado":
      return "status-disconnected";
    default:
      return "status-idle";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "Conectando":
      return "Conectando...";
    case "Nao iniciado":
      return "Aguardando";
    default:
      return status;
  }
}

export function ConnectionBadge({ status }: ConnectionBadgeProps) {
  const statusClass = getStatusClass(status);
  const statusLabel = getStatusLabel(status);

  return (
    <h2 className="chat-title">
      Sala WebSocket
      <span className={`chat-status ${statusClass}`}>{statusLabel}</span>
    </h2>
  );
}
