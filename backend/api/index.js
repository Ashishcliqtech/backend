import 'dotenv/config';
import mongoose from 'mongoose';
import {createApp} from '../src/app.js';

const app=createApp();
let connected=false;

app.use(async (_req, _res, next) => {
  if (mongoose.connection.readyState===1) {
    connected=true;
  } else if (!connected) {
    try {
      await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
      connected=true;
    } catch (error) {
      return next(error);
    }
  }
  next();
});

export default app;
