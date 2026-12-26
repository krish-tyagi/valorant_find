import { io } from 'socket.io-client';
import { getStoredToken } from '../api/client';

let socketInstance = null;

function resolveSocketUrl() {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  return import.meta.env.PROD ? window.location.origin : 'http://localhost:5000';
}

export function getSocket() {
  const token = getStoredToken();
  if (!token) return null;

  if (!socketInstance) {
    socketInstance = io(resolveSocketUrl(), {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  } else if (socketInstance.auth?.token !== token) {
    socketInstance.auth = { token };
    if (socketInstance.connected) {
      socketInstance.disconnect();
    }
    socketInstance.connect();
  } else if (!socketInstance.connected) {
    socketInstance.connect();
  }

  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
