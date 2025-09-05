import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./components/Chat";
import ChannelList from "./components/ChannelList";
import axios from "axios";

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login");
  const [currentChannel, setCurrentChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const username = localStorage.getItem("user");
      if (username) {
        setUser(username);
        setTimeout(() => setFadeIn(true), 100);
        setLoading(false);
      } else setLoading(false);
    } else {
      axios
        .post("http://localhost:3001/api/auth/login", { username: "test", password: "test" })
        .then(res => {
          localStorage.setItem("token", res.data.token);
          localStorage.setItem("user", res.data.username);
          setUser(res.data.username);
        })
        .catch(err => console.error("Auto-login failed:", err.message))
        .finally(() => {
          setLoading(false);
          setTimeout(() => setFadeIn(true), 100);
        });
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white flex-col">
        <div className="mb-8">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-24 w-24"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-3-3v6m0 0a9 9 0 11-9 9 9 9 0 019-9z" />
          </svg>
        </div>

        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-400 border-b-4 border-white mb-4"></div>
        <h1 className="text-2xl font-bold tracking-wide">Mini Discord</h1>
        <p className="mt-2 text-gray-200">Ładowanie interfejsu...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        {page === "login" ? <Login setUser={setUser} /> : <Register setPage={setPage} />}
        <div className="text-center mt-4">
          <button
            onClick={() => setPage(page === "login" ? "register" : "login")}
            className="text-blue-400 underline"
          >
            {page === "login" ? "Nie masz konta? Zarejestruj się" : "Masz konto? Zaloguj się"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-screen ${fadeIn ? "opacity-100 transition-opacity duration-700" : "opacity-0"}`}>
      <ChannelList
        currentChannel={currentChannel}
        setCurrentChannel={setCurrentChannel}
        user={user}
      />
      <Chat
        user={user}
        currentChannel={currentChannel}
      />
    </div>
  );
}
