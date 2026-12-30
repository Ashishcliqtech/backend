import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import serverRoutes from './routes/serverRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import userRoutes from './routes/userRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import {errorMiddleware} from './middleware/errorMiddleware.js';

export function createApp(){
  const app=express();
  app.use(helmet());
  const allowedOrigins=(process.env.FRONTEND_URL||'http://localhost:5173').split(',').map(origin=>origin.trim()).filter(Boolean);
  app.use(cors({
    origin(origin,callback){
      if(!origin||allowedOrigins.includes(origin)||allowedOrigins.includes('*'))return callback(null,true);
      callback(new Error('Origin not allowed'));
    },
    credentials:true
  }));
  app.use(express.json({limit:'32kb'}));
  app.use(rateLimit({windowMs:60_000,max:200,standardHeaders:true,legacyHeaders:false}));
  app.use('/api/auth',authRoutes());
  app.use('/api/server',serverRoutes());
  app.use('/api/activity',activityRoutes());
  app.use('/api/users',userRoutes());
  app.use('/api/dashboard',dashboardRoutes());
  app.get('/health',(_req,res)=>res.json({success:true}));
  app.use(errorMiddleware);
  return app;
}
