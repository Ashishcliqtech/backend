import 'dotenv/config';
import http from 'http';
import {Server as SocketServer} from 'socket.io';
import mongoose from 'mongoose';
import {createApp} from './app.js';
import {connectDatabase} from './config/database.js';
import {initializeSocket} from './sockets/serverSocket.js';
import {initializeNotifications} from './services/notificationService.js';
import logger from './utils/logger.js';

try {
  await connectDatabase();
} catch (error) {
  logger.error(error.message);
  process.exitCode=1;
  throw error;
}
const app=createApp();
const server=http.createServer(app);
const io=new SocketServer(server,{cors:{origin:process.env.FRONTEND_URL||'http://localhost:5173',credentials:true}});
initializeSocket(io);
initializeNotifications(io);
global.onlineUsers=[];

const port=Number(process.env.PORT)||5000;
server.listen(port,()=>{
  logger.info(`OneZup backend listening on port ${port}`);
});

async function shutdown(signal){
  logger.info(`${signal} received`);
  await io.close();
  await mongoose.disconnect();
  server.close(()=>process.exit(0));
}
process.on('SIGINT',()=>shutdown('SIGINT'));
process.on('SIGTERM',()=>shutdown('SIGTERM'));
