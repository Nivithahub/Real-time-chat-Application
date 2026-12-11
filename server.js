const mysql = require("mysql2");

const express = require("express");

const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(express.static("client"));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Sparkle@sql19",
    database: "chatapp"
});
db.connect((err) => {

    if (err) {
        console.log("MySQL connection failed:", err);
        return;
    }

    console.log("MySQL connected successfully");

});
const server = http.createServer(app);

const io = new Server(server);

app.get("/", (req, res) => {
    res.send("Chat Server is running!");
});

let onlineUsers = [];

io.on("connection", (socket) => {
    console.log("A user connected");
    db.query(
    "SELECT username, message, created_at FROM messages ORDER BY id ASC",
    (err, results) => {

        if (err) {
            console.log("Error loading messages:", err);
            return;
        }

        socket.emit("oldMessages", results);
    }
);
 socket.on("joinChat", (username) => {

    socket.username = username;

    onlineUsers.push(username);
    socket.broadcast.emit("userJoined", username);
     io.emit("onlineUsers", onlineUsers);


});

    socket.on("chatMessage", (data) => {

          const sql = "INSERT INTO messages (username, message) VALUES (?, ?)";

    db.query(sql, [data.username, data.message], (err, result) => {

        if (err) {
            console.log("Error saving message:", err);
            return;
        }

        console.log("Message saved to MySQL");

        io.emit("chatMessage", data);

    });
   
});

    socket.on("disconnect", () => {

    if (socket.username) {
        socket.broadcast.emit("userLeft", socket.username);
    }

        console.log("A user disconnected");
    });
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});