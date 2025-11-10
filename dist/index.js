import { WebSocketServer, WebSocket } from "ws";
const wss = new WebSocketServer({ port: 8080 });
let allSockets = [];
let messageHistory = []; // Store all messages
wss.on("connection", (socket) => {
    socket.on("message", (message) => {
        // @ts-ignore
        const parsedMessage = JSON.parse(message);
        if (parsedMessage.type == "join") {
            const roomId = parsedMessage.payload.roomId;
            allSockets.push({
                socket,
                room: roomId,
            });
            console.log(`user joined ${roomId} room`);
            // Send previous messages from this room to the new user
            const roomMessages = messageHistory.filter((msg) => msg.room === roomId);
            roomMessages.forEach((msg) => {
                socket.send(msg.message);
            });
        }
        if (parsedMessage.type == "chat") {
            const currentUserRoom = allSockets.find((x) => x.socket == socket)?.room;
            if (currentUserRoom) {
                const chatMessage = parsedMessage.payload.message;
                // Store message in history
                messageHistory.push({
                    room: currentUserRoom,
                    message: chatMessage,
                    timestamp: Date.now(),
                });
                // Send to all users in the same room
                allSockets.forEach((s) => {
                    if (s.room == currentUserRoom) {
                        s.socket.send(chatMessage);
                    }
                });
            }
        }
    });
    socket.on("close", () => {
        // Remove disconnected socket from allSockets
        allSockets = allSockets.filter((s) => s.socket !== socket);
        console.log("User disconnected");
    });
});
//# sourceMappingURL=index.js.map