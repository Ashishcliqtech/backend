import mongoose from 'mongoose';

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured in backend/.env');
  if (!/^mongodb(\+srv)?:\/\//.test(process.env.MONGODB_URI)) {
    throw new Error('MONGODB_URI must be a MongoDB or mongodb+srv connection URI');
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
  } catch (error) {
    if (error?.code===8000 || error?.name==='MongoServerError') {
      throw new Error('MongoDB Atlas authentication failed. Verify the database username and password, URL-encode special characters, and confirm the user can access this database.');
    }
    if (error?.name==='MongooseServerSelectionError') {
      throw new Error('MongoDB could not be reached. Check the Atlas network access allowlist and cluster status.');
    }
    throw error;
  }
}
