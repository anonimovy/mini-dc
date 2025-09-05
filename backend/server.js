import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import http from "http";

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const DATA_DIR = path.join(".", "data");

// Tworzenie folderu i plików jeśli nie istnieją
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
const usersFile = path.join(DATA_DIR, "users.json");
const channelsFile = path.join(DATA_DIR, "channels.json");
const messagesFile = path.join(DATA_DIR, "messages.json");

if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, JSON.stringify([{ username: "test", password: "test" }], null, 2));
if (!fs.existsSync(channelsFile)) fs.writeFileSync(channelsFile, JSON.stringify([{ id: "1", name: "general" }], null, 2));
if (!fs.existsSync(messagesFile)) fs.writeFileSync(messagesFile, JSON.stringify([], null, 2));

const SECRET = "mini-discord-secret";

// Funkcje pomocnicze
const readJSON = (file) => JSON.parse(fs.readFileSync(file));
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// Middleware autoryzacji
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).send("No token");

  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (err) {
    res.status(401).send("Invalid token");
  }
};

// --- ROUTES ---

// Login
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const users = readJSON(usersFile);
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).send("Wrong credentials");

  const token = jwt.sign({ username }, SECRET);
  res.json({ token, username });
});

// Get channels
app.get("/api/channels", authMiddleware, (req, res) => {
  const channels = readJSON(channelsFile);
  res.json(channels);
});

// Create channel
app.post("/api/channels", authMiddleware, (req, res) => {
  const channels = readJSON(channelsFile);
  const { name } = req.body;
  const id = (channels.length + 1).toString();
  channels.push({ id, name });
  writeJSON(channelsFile, channels);
  res.json({ id, name });
});

// Get messages for channel
app.get("/api/messages/:channelId", authMiddleware, (req, res) => {
  const messages = readJSON(messagesFile).filter(m => m.channelId === req.params.channelId);
  res.json(messages);
});

// --- SOCKET.IO ---

const onlineUsers = {}; // { channelId: [username] }

io.on("connection", (socket) => {
  const { token } = socket.handshake.auth;
  if (!token) return socket.disconnect();
  let username;
  try {
    username = jwt.verify(token, SECRET).username;
  } catch {
    return socket.disconnect();
  }

  socket.on("joinChannel", (channelId) => {
    socket.join(channelId);
    if (!onlineUsers[channelId]) onlineUsers[channelId] = [];
    if (!onlineUsers[channelId].includes(username)) onlineUsers[channelId].push(username);

    io.to(channelId).emit("onlineUsers", onlineUsers[channelId]);
  });

  socket.on("sendMessage", ({ channelId, text }) => {
    const messages = readJSON(messagesFile);
    const message = { id: Date.now().toString(), channelId, user: username, text };
    messages.push(message);
    writeJSON(messagesFile, messages);
    io.to(channelId).emit("message", message);
  });

  socket.on("requestOnlineUsers", (channelId) => {
    if (!onlineUsers[channelId]) onlineUsers[channelId] = [];
    io.to(socket.id).emit("onlineUsers", onlineUsers[channelId]);
  });

  socket.on("disconnecting", () => {
    for (let room of socket.rooms) {
      if (onlineUsers[room]) {
        onlineUsers[room] = onlineUsers[room].filter(u => u !== username);
        io.to(room).emit("onlineUsers", onlineUsers[room]);
      }
    }
  });
});

// --- START SERVER ---
const PORT = 3001;
server.listen(PORT, () => console.log(`🚀 Backend działa na porcie ${PORT}`));
