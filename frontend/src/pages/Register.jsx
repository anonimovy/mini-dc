import { useState } from "react";
import axios from "axios";

export default function Register({ setPage }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3001/api/auth/register", { username, password });
      setSuccess("Zarejestrowano! Możesz się teraz zalogować.");
      setError("");
      setTimeout(() => setPage("login"), 1500);
    } catch {
      setError("Użytkownik już istnieje lub błąd");
      setSuccess("");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-800 text-white">
      <h2 className="text-2xl mb-4">Rejestracja</h2>
      <form onSubmit={handleRegister} className="flex flex-col gap-3">
        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Login"
          className="p-2 rounded bg-gray-700 outline-none"
        />
        <input
          value={password}
          onChange={e => setPassword(e.target.value)}
          type="password"
          placeholder="Hasło"
          className="p-2 rounded bg-gray-700 outline-none"
        />
        <button type="submit" className="bg-green-600 hover:bg-green-700 p-2 rounded">
          Zarejestruj się
        </button>
        {error && <p className="text-red-500">{error}</p>}
        {success && <p className="text-green-400">{success}</p>}
      </form>
    </div>
  );
}
