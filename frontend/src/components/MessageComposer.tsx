interface MessageComposerProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
}

export function MessageComposer({
  value,
  disabled,
  onChange,
  onSend,
}: MessageComposerProps) {
  return (
    <div className="message-composer">
      <input
        className="message-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSend()}
        placeholder="Digite sua msg"
        disabled={disabled}
      />
      <button className="send-button" onClick={onSend} disabled={disabled}>
        Enviar
      </button>
    </div>
  );
}
