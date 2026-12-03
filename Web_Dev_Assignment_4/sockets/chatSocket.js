const jwt = require('jsonwebtoken');
const appEvents = require('../events/appEvents');
const { extractTokenFromCookie } = require('../middleware/authMiddleware');

/**
 * Extract JWT from Socket.IO handshake (auth object, Authorization header, or cookie).
 */
const getSocketToken = (socket) => {
  if (socket.handshake.auth && socket.handshake.auth.token) {
    return socket.handshake.auth.token;
  }

  const authHeader = socket.handshake.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return extractTokenFromCookie(socket.handshake.headers.cookie, 'token');
};

const setupChatSocket = (io) => {
  // Authenticate Socket.IO connections using JWT
  io.use((socket, next) => {
    const token = getSocketToken(socket);
    if (!token) {
      return next(new Error('No token provided'));
    }

    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      return next();
    } catch (error) {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('joinRoom', (roomName = 'general') => {
      const room = String(roomName).trim() || 'general';
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);

      io.to(room).emit('roomNotice', {
        room,
        message: `${socket.user.username} joined room ${room}`,
      });
    });

    socket.on('sendMessage', ({ room = 'general', message }) => {
      if (!message || !String(message).trim()) return;

      const targetRoom = String(room).trim() || 'general';
      const payload = {
        room: targetRoom,
        sender: socket.user.username,
        message: String(message).trim(),
        timestamp: new Date().toISOString(),
      };

      // Emit via EventEmitter so server console and listeners stay decoupled
      appEvents.emit('chat:message', payload);
      io.to(targetRoom).emit('receiveMessage', payload);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupChatSocket;
