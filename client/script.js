const userList = document.getElementById("userList");
const socket = io();

const usernameInput = document.getElementById("usernameInput");
const joinButton = document.getElementById("joinButton");

const chatArea = document.getElementById("chatArea");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");

let username = "";

joinButton.addEventListener("click", () => {

    username = usernameInput.value.trim();

    if (username === "") {
        alert("Please enter your name");
        return;
    }

    usernameInput.style.display = "none";
    joinButton.style.display = "none";

    chatArea.style.display = "block";
socket.emit("joinChat", username);
    messageInput.focus();
});


sendButton.addEventListener("click", () => {

    const message = messageInput.value.trim();

    if (message === "") {
        return;
    }

    socket.emit("chatMessage", {
        username: username,
        message: message
    });

    messageInput.value = "";
    messageInput.focus();
});


messageInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        event.preventDefault();
        sendButton.click();
    }

});


socket.on("oldMessages", (messagesList) => {

    messagesList.forEach((data) => {

        const messageElement = document.createElement("p");

        messageElement.textContent =
            data.username + ": " + data.message;

        messages.appendChild(messageElement);
    });

});


socket.on("chatMessage", (data) => {

    const messageElement = document.createElement("p");

    messageElement.textContent =
        data.username + ": " + data.message;

    messages.appendChild(messageElement);

});
socket.on("userJoined", (username) => {

    const messageElement = document.createElement("p");

    messageElement.textContent = username + " joined the chat";

    messages.appendChild(messageElement);

});
socket.on("userLeft", (username) => {

    const messageElement = document.createElement("p");

    messageElement.textContent = username + " left the chat";

    messages.appendChild(messageElement);

});
socket.on("onlineUsers", (users) => {

    userList.innerHTML = "";

    users.forEach((user) => {

        const listItem = document.createElement("li");

        listItem.textContent = "🟢 " + user;

        userList.appendChild(listItem);

    });

});