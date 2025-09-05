import { useState } from "react";
import axios from "axios";

export default function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:3001/api/auth/login", { username, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", res.data.username);
      setUser(res.data.username);
    } catch {
      setError("Nieprawidłowy login lub hasło");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-800 text-white">
      <h2 className="text-2xl mb-4">Zaloguj się</h2>
      <form onSubmit={handleLogin} className="flex flex-col gap-3">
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
          Zaloguj się
        </button>
        {error && <p className="text-red-500">{error}</p>}
      </form>
    </div>
  );
}
