import { io } from 'socket.io-client';
import { API_BASE_URL } from './api';

const SOCKET_URL = API_BASE_URL.replace(/\/api$/, '');

export const createSocket = () => io(SOCKET_URL, { transports: ['websocket'] });
