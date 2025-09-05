import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import axios from "axios";
import EmojiPicker from "./EmojiPicker";

export default function Chat({ user, currentChannel }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [mentionSuggestions, setMentionSuggestions] = useState([]);
  const scrollRef = useRef(null);

  const token = localStorage.getItem("token");
  const socket = io("http://localhost:3001", { auth: { token } });

  useEffect(() => {
    if (!currentChannel) return;

    axios.get(`http://localhost:3001/api/messages/${currentChannel.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setMessages(res.data))
      .catch(console.error);

    socket.emit("joinChannel", currentChannel.id);

    socket.emit("requestOnlineUsers", currentChannel.id);

    socket.on("message", msg => {
      setMessages(prev => [...prev, msg]);
      scrollToBottom();
    });

    socket.on("onlineUsers", users => setOnlineUsers(users));

    return () => socket.disconnect();
  }, [currentChannel]);

  const sendMessage = () => {
    if (!text || !currentChannel) return;
    socket.emit("sendMessage", { channelId: currentChannel.id, text });
    setText("");
    setTyping(false);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setText(value);

    setTyping(value.includes("@"));

    if (value.includes("@")) {
      const query = value.split("@").pop();
      setMentionSuggestions(onlineUsers.filter(u => u.startsWith(query) && u !== user));
    } else {
      setMentionSuggestions([]);
    }
  };

  const selectMention = (name) => {
    const parts = text.split("@");
    parts[parts.length - 1] = name + " ";
    setText(parts.join("@"));
    setMentionSuggestions([]);
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-900 text-gray-100 p-4 relative">
      <h3 className="font-bold mb-2 flex justify-between items-center">
        {currentChannel?.name || "Wybierz kanał"}
        <span className="text-sm text-gray-400">{onlineUsers.length} online</span>
      </h3>

      {/* Wiadomości */}
      <div className="flex-1 overflow-y-auto space-y-2" ref={scrollRef}>
        {messages.map(msg => (
          <div
            key={msg.id}
            className="p-2 rounded-md hover:bg-gray-700 transition-colors duration-200 animate-slideFadeIn"
          >
            <strong className={msg.text.includes(`@${user}`) ? "text-blue-400 font-bold" : ""}>
              {msg.user}
            </strong>: {msg.text}
            <div className="flex space-x-1 mt-1">
              <span className="cursor-pointer hover:bg-gray-600 rounded-full px-1">👍</span>
              <span className="cursor-pointer hover:bg-gray-600 rounded-full px-1">❤️</span>
            </div>
          </div>
        ))}
      </div>

      {/* Typing indicator */}
      {typing && <p className="text-sm text-gray-400 mt-1">{user} pisze...</p>}

      {/* @mention suggestions */}
      {mentionSuggestions.length > 0 && (
        <div className="absolute bg-gray-700 text-white rounded p-2 shadow-lg mt-1 z-50">
          {mentionSuggestions.map((u, idx) => (
            <div key={idx} className="cursor-pointer hover:bg-gray-600 p-1" onClick={() => selectMention(u)}>
              {u}
            </div>
          ))}
        </div>
      )}

      {/* Input + EmojiPicker */}
      <div className="mt-2 flex items-center space-x-2">
        <EmojiPicker onSelect={emoji => setText(prev => prev + emoji)} />
        <input
          value={text}
          onChange={handleInputChange}
          className="flex-1 p-2 rounded-l-md bg-gray-700 text-white focus:outline-none"
          placeholder="Wpisz wiadomość..."
        />
        <button
          onClick={sendMessage}
          className="bg-blue-500 px-4 rounded-r-md hover:bg-blue-600 transition-colors"
        >
          Wyślij
        </button>
      </div>
    </div>
  );
}
