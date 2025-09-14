/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from 'react';
import { io, Socket } from 'socket.io-client';

const backendUrl = import.meta.env.VITE_API_URL || window.location.origin;

export const socket = io(backendUrl, {
  path: "/socket.io/",
  transports: ["websocket", "polling"],
});

export const WebsocketContext = createContext<Socket>(socket);
export const WebsocketProvider = WebsocketContext.Provider;
export const useWebsocket = () => useContext(WebsocketContext);
