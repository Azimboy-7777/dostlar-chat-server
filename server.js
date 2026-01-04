const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const PORT = process.env.PORT || 10000;

// 📁 Chat tarixini saqlash
const FILE = "messages.json";
let messages = [];
let users = [];

if (fs.existsSync(FILE)) {
  messages = JSON.parse(fs.readFileSync(FILE));
}

io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);

  // 👤 Chatga qo‘shilish
  socket.on("join", (username) => {
    socket.username = username;
    users.push(username);

    // 📜 Oldingi xabarlar
    socket.emit("chat-history", messages);

    // 👥 Online users
    io.emit("users", users);
  });

  // 💬 Xabar yuborish
  socket.on("message", (text) => {
    const message = {
      text,
      time: new Date().toLocaleTimeString("uz-UZ", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    messages.push(message);
    fs.writeFileSync(FILE, JSON.stringify(messages, null, 2));

    io.emit("message", message);
  });

  // ❌ Ulanish uzildi
  socket.on("disconnect", () => {
    if (socket.username) {
      users = users.filter((u) => u !== socket.username);
      io.emit("users", users);
    }
    console.log("❌ User disconnected");
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
