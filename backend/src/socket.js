const socketIo = require('socket.io');

module.exports = (server) => {
  const io = socketIo(server, { 
    cors: { origin: '*', methods: ['GET', 'POST'] } 
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join_group', (groupId) => {
      socket.join(groupId);
      console.log(`Socket ${socket.id} joined group ${groupId}`);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};
