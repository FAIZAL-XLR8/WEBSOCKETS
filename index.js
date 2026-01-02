const express = require("express");
const app = express();
const http = require("http");
const { Server } = require("socket.io");
const path = require('path');
const httpServer = http.createServer(app);
// socketio is a libarary built on websocket
const io = new Server(httpServer);
// the above lin upgrades http to socket.io now http req is handles by app.use and websocket part by socket io

app.get("/", (req, res)=>{
    res.sendFile(path.join(__dirname, 'index.html'));
    // we can send html file directly via frontend to backend if no react is involved
})
io.on('connection', (socket) => {
  console.log("✅ Client connected:", socket.id);
   socket.on('join-room', (data)=>{
    socket.join(data);
    console.log(`${socket.id} joined room ${data}`)
    socket.room = data;
  })
  socket.on('message', (data) => {
    console.log("📨 Received:", data, "from", socket.id);
    if(socket.room) return;
    //io.emit('new-message', data);
    //io.emit sends to all the connected users
    //below sends to everyone and doesnt shoews my sent message in my display
    socket.broadcast.emit('new-message',data);

  });
 
  socket.on('message', (data)=>{
    if(!socket.room) return;
    socket.to(socket.room).emit('new-message', data);
  })
  socket.on('message', (data) =>{
    const roomId = data.roomId;
    socket.to(roomId).emit(data.message);
  })
  socket.on('disconnect', () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

httpServer.listen(3000, () => {
  console.log("🚀 Server running on port 3000");
});