import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { verifyAuthToken } from '../utils/jwt.js';
import { User } from '../modules/auth/auth.model.js';

export function initSocketIO(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl.split(',').map((url) => url.trim()),
      credentials: true,
    },
  });

  // Authenticate socket connections with the same JWT used for REST APIs
  io.use(async (socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers.authorization || '').replace(/^Bearer\s+/i, '');

    if (!token) {
      return next(new Error('Authentication required'));
    }

    let payload;
    try {
      payload = verifyAuthToken(token);
    } catch {
      return next(new Error('Invalid or expired token'));
    }

    try {
      const user = await User.findById(payload.sub).select('tokenVersion');
      if (!user || payload.tokenVersion !== user.tokenVersion) {
        return next(new Error('Invalid or expired token'));
      }

      socket.data.userId = payload.sub;
      socket.data.username = payload.username;
      return next();
    } catch (err) {
      return next(err);
    }
  });

  io.on('connection', (socket) => {
    const { userId } = socket.data;
    socket.join(`user:${userId}`);

    socket.on('lfg:join', () => {
      socket.join('lfg:board');
    });

    socket.on('lfg:leave', () => {
      socket.leave('lfg:board');
    });

    socket.on('disconnect', () => {
      // Presence & party/chat cleanup will be added in later modules
    });
  });

  return io;
}
