import { Server, Socket } from 'socket.io';
import { Server as Engine } from "@socket.io/bun-engine";
import logger from '@/utils/logger';
import { priceUpdater } from './price-updater';


export const io = new Server({
    path: "/socket.io/",
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    }
});
export const engine = new Engine({ 
  path: "/socket.io/"
});

io.bind(engine);


const onConnection = (socket: Socket) => {
  logger.info(`New client connected: ${socket.id}`);

    socket.on("join-rooms", (symbols: string[]) => {
    if (Array.isArray(symbols)) {
      symbols.forEach(symbol => {
        logger.info(`Client ${socket.id} joining room: ${symbol}`);
        socket.join(symbol);
      });
    }
  });

  socket.on("disconnect", () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
};

export function setupSocketIO() {
  io.on("connection", onConnection);
  priceUpdater(io);
  // ..another handler 
  logger.info("Socket.IO logic initialized and ready for connections.");
}
