import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./components/Chat";

export default function App() {
  const [user, setUser] = useState(localStorage.getItem("user") || null);
  const [page, setPage] = useState("login");

  if (!user) {
    return (
      <div>
        {page === "login" ? (
          <Login setUser={setUser} />
        ) : (
          <Register />
        )}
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

  return <Chat user={user} />;
}
