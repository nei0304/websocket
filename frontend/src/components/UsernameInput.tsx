interface UsernameInputProps {
  username: string;
  onUsernameChange: (value: string) => void;
}

export function UsernameInput({
  username,
  onUsernameChange,
}: UsernameInputProps) {
  return (
    <input
      className="username-input"
      value={username}
      onChange={(e) => onUsernameChange(e.target.value)}
      placeholder="Seu nome"
    />
  );
}
