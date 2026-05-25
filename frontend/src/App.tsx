import { useState } from "react";
import { ConnectionBadge } from "./components/ConnectionBadge";
import { MessageComposer } from "./components/MessageComposer";
import { MessageList } from "./components/MessageList";
import { UsernameInput } from "./components/UsernameInput";
import { useChatSocket } from "./hooks/useChatSocket";
import "./chat.css";

function createRandomUsername() {
  return `User${Math.floor(Math.random() * 100)}`;
}

function App() {
  const [input, setInput] = useState("");
  const [username, setUsername] = useState(createRandomUsername);
  const {
    messageHistory,
    serverNotice,
    connectionStatus,
    isConnected,
    sendChatMessage,
  } = useChatSocket();

  const handleSend = () => {
    const wasSent = sendChatMessage(username, input);

    if (wasSent) {
      setInput("");
    }
  };

  return (
    <div className="chat-app">
      <ConnectionBadge status={connectionStatus} />
      {serverNotice ? (
        <p className={`chat-notice chat-notice--${serverNotice.tone}`}>
          {serverNotice.message}
        </p>
      ) : null}
      <UsernameInput username={username} onUsernameChange={setUsername} />
      <MessageList messages={messageHistory} />
      <MessageComposer
        value={input}
        onChange={setInput}
        onSend={handleSend}
        disabled={!isConnected}
      />
    </div>
  );
}

export default App;
