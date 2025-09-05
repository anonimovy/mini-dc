import { useState, useEffect } from "react";
import axios from "axios";

export default function ChannelList({ currentChannel, setCurrentChannel, user, socket }) {
  const [channels, setChannels] = useState([]);
  const [unread, setUnread] = useState({});
  const [newChannelName, setNewChannelName] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = () => {
    axios
      .get("http://localhost:3001/api/channels", { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setChannels(res.data))
      .catch(console.error);
  };

  const selectChannel = (channel) => {
    setCurrentChannel(channel);
    setUnread(prev => ({ ...prev, [channel.id]: false }));
  };

  const createChannel = () => {
    if (!newChannelName) return;
    axios
      .post(
        "http://localhost:3001/api/channels",
        { name: newChannelName },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(() => {
        setNewChannelName("");
        fetchChannels();
      })
      .catch(console.error);
  };

  return (
    <div className="w-64 bg-gray-800 text-gray-300 p-4 flex flex-col">
      <h2 className="text-lg font-bold mb-4">Kanały</h2>

      <ul className="space-y-2 relative">
        {channels.map(channel => (
          <li
            key={channel.id}
            onClick={() => selectChannel(channel)}
            className={`relative cursor-pointer px-4 py-2 rounded-l-lg transition-all duration-300 
              ${currentChannel?.id === channel.id ? 'bg-blue-500 text-white' : 'hover:bg-gray-700 hover:text-white'}`}
          >
            {channel.name}
            {unread[channel.id] && (
              <span className="absolute right-2 top-2 h-2 w-2 bg-red-500 rounded-full animate-bounce"></span>
            )}
            {currentChannel?.id === channel.id && (
              <span className="absolute left-0 top-0 h-full w-1 bg-blue-400 animate-pulse rounded-r-full"></span>
            )}
          </li>
        ))}
      </ul>

      {/* Tworzenie kanału */}
      <div className="mt-4 flex space-x-2">
        <input
          value={newChannelName}
          onChange={e => setNewChannelName(e.target.value)}
          className="flex-1 p-1 rounded bg-gray-700 text-white focus:outline-none"
          placeholder="Nowy kanał"
        />
        <button
          onClick={createChannel}
          className="px-2 bg-blue-500 rounded hover:bg-blue-600 transition"
        >
          Dodaj
        </button>
      </div>
    </div>
  );
}
